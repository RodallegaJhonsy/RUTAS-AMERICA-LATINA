import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from 'react';
import {
  Award,
  Box,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Image as ImageIcon,
  Lightbulb,
  Map as MapIcon,
  Move,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  Destination,
  RoomId,
  Station,
  StationHotspot,
  VerifiedPanorama,
} from '@/content/schemas';
import { audioService } from '@/experience/audioService';
import { useExperienceStore } from '@/stores/experienceStore';
import {
  AudioControls,
  BrandLogo,
  ExplorationMenu,
  FullscreenControl,
} from '@/components/ui';
import { AmbientEffectsLayer } from './AmbientEffectsLayer';
import GalleryViewer from './GalleryViewer';
import SketchfabViewer from './SketchfabViewer';

const PanoramaViewer = lazy(() => import('./PanoramaViewer'));

export type StationMode = 'experiencia' | '360' | '3d' | 'galeria';

export interface StationExperienceEngineProps {
  destination: Destination;
  station: Station;
  allDestinationStations: Station[];
  activeRoomId: RoomId;
  visitedRooms: string[];
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onNavigate: (path: string) => void;
  onOpenMap: () => void;
  onOpenPackage: () => void;
}

export function StationExperienceEngine({
  destination,
  station,
  allDestinationStations,
  activeRoomId,
  visitedRooms,
  menuOpen,
  onMenuOpenChange,
  onNavigate,
  onOpenMap,
  onOpenPackage,
}: StationExperienceEngineProps): ReactElement {
  const [mode, setMode] = useState<StationMode>('experiencia');
  const [hudHidden, setHudHidden] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<StationHotspot | null>(null);
  const [hotspotImgIdx, setHotspotImgIdx] = useState(0);
  const [hotspotExpanded, setHotspotExpanded] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [factsOpen, setFactsOpen] = useState(false);
  const [activeFactIdx, setActiveFactIdx] = useState(0);
  const [triviaOpen, setTriviaOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [completionBanner, setCompletionBanner] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
    caption: string;
    credit: string;
  } | null>(null);
  const [photoFeedback, setPhotoFeedback] = useState<string | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const stageLayerRef = useRef<HTMLDivElement | null>(null);

  // Progreso de puntos explorados por estación (se conserva al alternar entre Experiencia y Vista 360°)
  const [discoveredByStation, setDiscoveredByStation] = useState<
    Record<string, string[]>
  >({});

  // Estado de exploración interactiva (movimiento cinematográfico sutil + arrastre + zoom) en Experiencia
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.12);
  const [manualCamera, setManualCamera] = useState(false);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const quality = useExperienceStore((s) => s.quality);
  const setQuality = useExperienceStore((s) => s.setQuality);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const toggleReducedMotion = useExperienceStore((s) => s.toggleReducedMotion);
  const markStationVisited = useExperienceStore((s) => s.markStationVisited);
  const markStationCompleted = useExperienceStore((s) => s.markStationCompleted);
  const completedStations = useExperienceStore((s) => s.completedStations);
  const visitedStations = useExperienceStore((s) => s.visitedStations);

  const isCompleted = completedStations.includes(station.slug);
  const visitedInDest = allDestinationStations.filter((s) =>
    visitedStations.includes(s.slug),
  ).length;
  const discoveredIds = discoveredByStation[station.slug] ?? [];

  const stationPanoramas = useMemo<VerifiedPanorama[]>(() => {
    if (station.panoramas && station.panoramas.length > 0) {
      return station.panoramas;
    }
    return station.panorama ? [station.panorama] : [];
  }, [station.panorama, station.panoramas]);

  // Reinicio limpio al cambiar de estación
  useEffect(() => {
    setMode('experiencia');
    setActiveHotspot(null);
    setHotspotImgIdx(0);
    setHotspotExpanded(false);
    setTranscriptOpen(false);
    setFactsOpen(false);
    setActiveFactIdx(0);
    setTriviaOpen(false);
    setSelectedOption(null);
    setCompletionBanner(false);
    setPan({ x: 0, y: 0 });
    setZoom(1.12);
    setManualCamera(false);
    dragRef.current.active = false;
    markStationVisited(station.slug);
    audioService.stopNarration();
    audioService.setAmbientProfile(station.ambientProfile);

    return () => {
      audioService.stopNarration();
    };
  }, [station.slug, station.ambientProfile, markStationVisited]);

  useEffect(() => {
    const unsub = audioService.subscribe(() => {
      setSpeaking(audioService.isSpeaking());
    });
    return unsub;
  }, []);

  // Movimiento cinematográfico sutil de cámara únicamente en modalidad Experiencia
  useEffect(() => {
    if (
      mode !== 'experiencia' ||
      reducedMotion ||
      manualCamera ||
      activeHotspot ||
      hudHidden
    ) {
      return;
    }

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      if (!dragRef.current.active && stageLayerRef.current) {
        elapsed += dt;
        const driftX = Math.sin(elapsed * 0.24) * 2.4;
        const driftY = Math.cos(elapsed * 0.17) * 1.1;
        stageLayerRef.current.style.transform = `translate3d(${driftX.toFixed(3)}%, ${driftY.toFixed(3)}%, 0) scale(${zoom})`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, reducedMotion, manualCamera, activeHotspot, hudHidden, zoom]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (triviaOpen) setTriviaOpen(false);
        else if (activeHotspot) setActiveHotspot(null);
        else if (factsOpen) setFactsOpen(false);
        else if (transcriptOpen) setTranscriptOpen(false);
        else if (hudHidden) setHudHidden(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triviaOpen, activeHotspot, factsOpen, transcriptOpen, hudHidden]);

  // Transición controlada y limpia entre modalidades
  const handleModeChange = useCallback(
    (nextMode: StationMode) => {
      if (nextMode === mode) return;
      audioService.stopNarration();
      setActiveHotspot(null);
      setHotspotExpanded(false);
      setTranscriptOpen(false);
      setFactsOpen(false);
      setTriviaOpen(false);
      dragRef.current.active = false;
      setMode(nextMode);
    },
    [mode],
  );

  const handleToggleNarration = useCallback(() => {
    if (audioService.isSpeaking()) {
      audioService.stopNarration();
    } else {
      audioService.speak(station.narration.transcript);
    }
  }, [station.narration.transcript]);

  const clampPan = useCallback((nx: number, ny: number, z: number) => {
    const maxOffset = Math.max(4, (z - 1) * 42);
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, nx)),
      y: Math.max(-maxOffset * 0.7, Math.min(maxOffset * 0.7, ny)),
    };
  }, []);

  const handleSelectHotspot = useCallback(
    (h: StationHotspot) => {
      audioService.playInteractionCue();
      setActiveHotspot(h);
      setHotspotImgIdx(0);
      setHotspotExpanded(false);
      setFactsOpen(false);
      setTranscriptOpen(false);
      setManualCamera(true);
      // Acercamiento suave hacia el atractivo seleccionado
      const nextZoom = Math.max(zoom, 1.24);
      setZoom(nextZoom);
      const targetX = (50 - h.xPercent) * 0.18;
      const targetY = (50 - h.yPercent) * 0.14;
      setPan(clampPan(targetX, targetY, nextZoom));
      setDiscoveredByStation((prev) => {
        const current = prev[station.slug] ?? [];
        if (current.includes(h.id)) return prev;
        return { ...prev, [station.slug]: [...current, h.id] };
      });
    },
    [clampPan, station.slug, zoom],
  );

  // Captura fotográfica virtual segura (solo recursos locales propios; nunca iframes externos)
  const canCapturePhoto = mode === 'experiencia';
  const handleCapturePhoto = useCallback(() => {
    if (!canCapturePhoto || !heroImgRef.current) return;
    try {
      const img = heroImgRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1280;
      canvas.height = img.naturalHeight || 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      // Pie discreto de atribución y simulación académica
      const barH = Math.max(36, Math.round(canvas.height * 0.055));
      ctx.fillStyle = 'rgba(5, 14, 23, 0.78)';
      ctx.fillRect(0, canvas.height - barH, canvas.width, barH);
      ctx.fillStyle = '#F5F0E6';
      ctx.font = `600 ${Math.max(14, Math.round(barH * 0.38))}px Inter, sans-serif`;
      ctx.fillText(
        `Rutas de América Latina · ${station.name} · Foto: ${station.hero.credit} (${station.hero.license})`,
        18,
        canvas.height - Math.round(barH * 0.34),
      );
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const link = document.createElement('a');
      link.download = `rutas-${station.slug}-postal.jpg`;
      link.href = dataUrl;
      link.click();
      audioService.playInteractionCue();
      setPhotoFeedback('Postal guardada');
      window.setTimeout(() => setPhotoFeedback(null), 2200);
    } catch {
      setPhotoFeedback('No disponible en este visor');
      window.setTimeout(() => setPhotoFeedback(null), 2200);
    }
  }, [canCapturePhoto, station.hero.credit, station.hero.license, station.name, station.slug]);

  const handleCycleQuality = useCallback(() => {
    const order: ('bajo' | 'medio' | 'alto')[] = ['bajo', 'medio', 'alto'];
    const next = order[(order.indexOf(quality) + 1) % order.length]!;
    setQuality(next);
  }, [quality, setQuality]);

  const handleAnswerTrivia = (optionId: string) => {
    setSelectedOption(optionId);
    if (optionId === station.trivia.correctOptionId) {
      markStationCompleted(station.slug, station.stamp.id);
      if (station.slug === 'machu-picchu') {
        setCompletionBanner(true);
      }
    }
  };

  // Arrastre interactivo sobre el escenario cinematográfico de Experiencia
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    setManualCamera(true);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = ((e.clientX - dragRef.current.startX) / window.innerWidth) * 100;
    const dy = ((e.clientY - dragRef.current.startY) / window.innerHeight) * 100;
    setPan(
      clampPan(
        dragRef.current.originX + dx * 0.65,
        dragRef.current.originY + dy * 0.65,
        zoom,
      ),
    );
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleResetExperienceCamera = () => {
    setZoom(1.12);
    setPan({ x: 0, y: 0 });
    setManualCamera(false);
  };

  // Orden estandarizado: Experiencia | Vista 360° | Modelo 3D | Galería
  const availableModes: { id: StationMode; label: string; icon: ReactElement }[] = [
    {
      id: 'experiencia',
      label: 'Experiencia',
      icon: <Compass className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    ...(stationPanoramas.length > 0
      ? [
          {
            id: '360' as const,
            label: 'Vista 360°',
            icon: <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />,
          },
        ]
      : []),
    ...(station.model3d
      ? [
          {
            id: '3d' as const,
            label: 'Modelo 3D',
            icon: <Box className="h-3.5 w-3.5" aria-hidden="true" />,
          },
        ]
      : []),
    {
      id: 'galeria',
      label: 'Galería',
      icon: <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  const isPeru = destination.id === 'peru';
  const isExperienceMode = mode === 'experiencia';
  const activeHotspotImage = activeHotspot
    ? activeHotspot.images[hotspotImgIdx] ?? activeHotspot.images[0]
    : null;
  const activeFact = station.facts[activeFactIdx] ?? station.facts[0];

  return (
    <div
      data-destination-theme={destination.id}
      data-station-mode={mode}
      className="relative h-dvh w-screen overflow-hidden bg-[#030912] text-[#F5F0E6] select-none"
    >
      {/* ZONA CENTRAL: Escenario según modalidad activa */}
      <div className="absolute inset-0 h-full w-full">
        {mode === 'experiencia' && (
          /* MODALIDAD EXPERIENCIA: Visita guiada narrativa con cámara cinematográfica, exploración manual y hotspots */
          <div
            data-testid="experience-stage"
            className="relative h-full w-full overflow-hidden cursor-grab active:cursor-grabbing touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div
              ref={stageLayerRef}
              className="relative h-full w-full transition-transform duration-300 ease-out"
              style={{
                transform: `translate3d(${pan.x}%, ${pan.y}%, 0) scale(${zoom})`,
              }}
            >
              <img
                ref={heroImgRef}
                src={station.hero.src}
                alt={station.hero.alt}
                draggable={false}
                className="h-full w-full object-cover"
              />

              {/* Hotspots turísticos interactivos (exclusivos de modalidad Experiencia) */}
              {!hudHidden &&
                station.hotspots.map((hotspot, idx) => {
                  const isActive = activeHotspot?.id === hotspot.id;
                  const isExplored = discoveredIds.includes(hotspot.id);
                  return (
                    <button
                      key={hotspot.id}
                      type="button"
                      data-testid={`hotspot-${hotspot.id}`}
                      onClick={() => handleSelectHotspot(hotspot)}
                      style={{
                        left: `${hotspot.xPercent}%`,
                        top: `${hotspot.yPercent}%`,
                      }}
                      aria-label={`Punto de interés ${idx + 1}: ${hotspot.title}`}
                      aria-expanded={isActive}
                      className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'border-[#D9B77D] bg-[#050E17]/94 text-[#D9B77D] scale-105'
                          : isExplored
                            ? 'border-[#48B882]/70 bg-[#050E17]/78 text-[#E8F8EF] hover:border-[#D9B77D]'
                            : 'border-[#F5F0E6]/45 bg-[#050E17]/68 text-[#F5F0E6] hover:border-[#D9B77D] hover:bg-[#050E17]/88'
                      }`}
                    >
                      <span
                        className="relative flex h-2.5 w-2.5 shrink-0"
                        aria-hidden="true"
                      >
                        {!reducedMotion && !isExplored && (
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D9B77D] opacity-65" />
                        )}
                        <span
                          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                            isExplored ? 'bg-[#48B882]' : 'bg-[#D9B77D]'
                          }`}
                        />
                      </span>
                      <span className="hidden sm:inline whitespace-nowrap">
                        {hotspot.title}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Motor reutilizable de efectos ambientales por estación */}
            <AmbientEffectsLayer
              preset={station.ambientEffect}
              quality={quality}
              reducedMotion={reducedMotion}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030912]/65 via-transparent via-40% to-[#030912]/90"
            />

            {/* Controles discretos de exploración de cámara en Experiencia */}
            {!hudHidden && (
              <div className="absolute right-5 top-1/2 z-20 -translate-y-1/2 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setManualCamera(true);
                    const next = Math.min(1.6, +(zoom + 0.15).toFixed(2));
                    setZoom(next);
                    setPan((p) => clampPan(p.x, p.y, next));
                  }}
                  aria-label="Acercar escenario"
                  title="Acercar"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualCamera(true);
                    const next = Math.max(1.0, +(zoom - 0.15).toFixed(2));
                    setZoom(next);
                    setPan((p) => clampPan(p.x, p.y, next));
                  }}
                  aria-label="Alejar escenario"
                  title="Alejar"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleResetExperienceCamera}
                  aria-label="Restablecer encuadre"
                  title="Restablecer encuadre"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {!hudHidden && (
              <p className="pointer-events-none absolute top-20 right-6 z-10 hidden md:flex items-center gap-1.5 text-[10px] tracking-wide text-[#F5F0E6]/75 drop-shadow">
                <Move className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
                <span>
                  Arrastra para explorar · Foto: {station.hero.credit} (
                  {station.hero.license})
                </span>
              </p>
            )}
          </div>
        )}

        {mode === '360' && stationPanoramas.length > 0 && (
          /* MODALIDAD VISTA 360°: Exploración panorámica libre sin hotspots narrativos ni paneles */
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-[#030912] text-xs uppercase tracking-[0.2em] text-[#D9B77D]">
                Preparando vista 360° libre…
              </div>
            }
          >
            <PanoramaViewer panoramas={stationPanoramas} />
          </Suspense>
        )}

        {mode === '3d' && station.model3d && (
          <SketchfabViewer
            model={station.model3d}
            stationSlug={station.slug}
            quality={quality}
          />
        )}

        {mode === 'galeria' && (
          <GalleryViewer photos={station.gallery} stationName={station.name} />
        )}
      </div>

      {/* PANEL CONTEXTUAL VISUAL DEL HOTSPOT (exclusivo de modalidad Experiencia) */}
      {isExperienceMode && activeHotspot && activeHotspotImage && !hudHidden && (
        <aside
          role="dialog"
          aria-label={activeHotspot.title}
          data-testid="hotspot-panel"
          className="fixed right-4 top-20 z-40 w-[calc(100vw-2rem)] max-w-md overflow-hidden rounded-[6px] border border-[#D9B77D]/45 bg-[#050E17]/94 backdrop-blur-md shadow-2xl sm:right-8 sm:top-22"
        >
          <div className="relative h-44 w-full overflow-hidden bg-[#081522]">
            <img
              src={activeHotspotImage.src}
              alt={activeHotspotImage.title}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050E17] via-transparent to-[#050E17]/40"
            />
            <button
              type="button"
              onClick={() => setLightboxImage(activeHotspotImage)}
              aria-label="Ampliar fotografía del punto de interés"
              title="Ampliar fotografía"
              className="absolute right-12 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveHotspot(null);
                handleResetExperienceCamera();
              }}
              aria-label="Cerrar punto de interés"
              className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="absolute bottom-2 left-4 right-4 flex items-end justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#F5F0E6] drop-shadow">
                {activeHotspotImage.title}
              </span>
              <span className="text-[9px] text-[#C8C1B4] drop-shadow truncate max-w-[55%]">
                {activeHotspotImage.credit}
              </span>
            </div>
          </div>

          <div className="p-4 space-y-2.5 max-h-[52vh] overflow-y-auto">
            {activeHotspot.images.length > 1 && (
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Imágenes del punto de interés"
              >
                {activeHotspot.images.map((img, i) => (
                  <button
                    key={img.src + img.title}
                    type="button"
                    onClick={() => setHotspotImgIdx(i)}
                    aria-pressed={i === hotspotImgIdx}
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                      i === hotspotImgIdx
                        ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
                        : 'border-[#F5F0E6]/25 bg-[#081522]/80 text-[#F5F0E6]/85 hover:border-[#D9B77D]'
                    }`}
                  >
                    {img.title}
                  </button>
                ))}
              </div>
            )}

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
                Punto de interés
              </p>
              <h2 className="font-display text-lg text-[#F5F0E6]">
                {activeHotspot.title}
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-[#F5F0E6]/92">
              {activeHotspotImage.caption || activeHotspot.shortText}
            </p>

            {hotspotExpanded && (
              <p className="border-t border-[#D9B77D]/20 pt-2 text-xs leading-relaxed text-[#C8C1B4]">
                {activeHotspot.detailText}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D9B77D]/20 pt-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHotspotExpanded((v) => !v)}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#D9B77D] hover:underline cursor-pointer"
                >
                  {hotspotExpanded ? 'Ver menos' : 'Leer más'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    audioService.speak(
                      `${activeHotspot.title}. ${activeHotspot.shortText} ${activeHotspot.detailText}`,
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
                >
                  <Headphones className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
                  <span>Escuchar</span>
                </button>
                {activeHotspot.linkedMode === '3d' && station.model3d && (
                  <button
                    type="button"
                    onClick={() => handleModeChange('3d')}
                    className="inline-flex items-center gap-1 rounded-full bg-[#D9B77D] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
                  >
                    <Box className="h-3 w-3" aria-hidden="true" />
                    <span>Ver en 3D</span>
                  </button>
                )}
                {stationPanoramas.length > 0 && activeHotspot.linkedMode !== '3d' && (
                  <button
                    type="button"
                    onClick={() => handleModeChange('360')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D9B77D]/55 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#D9B77D] hover:bg-[#D9B77D]/15 cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>Vista 360°</span>
                  </button>
                )}
              </div>
              <span className="text-[10px] text-[#C8C1B4]/80">
                Fuente: {activeHotspot.source}
              </span>
            </div>
          </div>
        </aside>
      )}

      {/* TRANSCRIPCIÓN DE AUDIOGUÍA (exclusiva de modalidad Experiencia) */}
      {isExperienceMode && transcriptOpen && !hudHidden && (
        <aside
          aria-label="Transcripción de la narración"
          data-testid="transcript-panel"
          className="fixed bottom-44 left-5 z-40 w-[calc(100vw-2.5rem)] max-w-md rounded-[4px] border border-[#D9B77D]/35 bg-[#050E17]/94 p-4 backdrop-blur-md shadow-2xl sm:bottom-40 sm:left-8"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#D9B77D]/20 pb-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
              Transcripción · Audioguía (voz sintética)
            </span>
            <button
              type="button"
              onClick={() => setTranscriptOpen(false)}
              aria-label="Cerrar transcripción"
              className="text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#F5F0E6]/90">
            {station.narration.transcript}
          </p>
        </aside>
      )}

      {/* PANEL DE DATOS CURIOSOS (exclusivo de modalidad Experiencia) */}
      {isExperienceMode && factsOpen && activeFact && !hudHidden && (
        <aside
          aria-label="Datos curiosos de la estación"
          data-testid="facts-panel"
          className="fixed bottom-44 left-5 z-40 w-[calc(100vw-2.5rem)] max-w-md rounded-[4px] border border-[#D9B77D]/40 bg-[#050E17]/94 p-4 backdrop-blur-md shadow-2xl sm:bottom-40 sm:left-8"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#D9B77D]/20 pb-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Dato curioso {activeFactIdx + 1}/{station.facts.length}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setFactsOpen(false)}
              aria-label="Cerrar datos curiosos"
              className="text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2.5 space-y-1.5">
            <h2 className="font-display text-sm font-semibold text-[#F5F0E6]">
              {activeFact.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#F5F0E6]/90">
              {activeFact.text}
            </p>
            <div className="flex items-center justify-between gap-2 pt-2 text-[10px] text-[#C8C1B4]">
              <span>Fuente: {activeFact.source}</span>
              {station.facts.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveFactIdx((i) => (i + 1) % station.facts.length)
                  }
                  className="font-semibold uppercase tracking-wider text-[#D9B77D] hover:underline cursor-pointer"
                >
                  Siguiente dato
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* BARRA FLOTANTE EN MODO CONTEMPLACIÓN Y FOTOGRÁFICO */}
      {hudHidden && (
        <div
          data-testid="contemplation-photo-bar"
          className="fixed right-5 top-5 z-40 flex flex-wrap items-center gap-2 sm:right-6 sm:top-6"
        >
          {canCapturePhoto && (
            <button
              type="button"
              data-testid="capture-photo-btn"
              onClick={handleCapturePhoto}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/80 px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
              <span>{photoFeedback ?? 'Capturar foto'}</span>
            </button>
          )}
          {isExperienceMode && (
            <button
              type="button"
              onClick={handleResetExperienceCamera}
              aria-label="Restablecer encuadre"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <FullscreenControl />
          <button
            type="button"
            onClick={() => setHudHidden(false)}
            className="inline-flex items-center gap-2 rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/75 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
          >
            <Eye className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
            <span>Mostrar controles</span>
          </button>
        </div>
      )}

      {/* LIGHTBOX DE FOTOGRAFÍA AMPLIADA DEL HOTSPOT */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fotografía ampliada: ${lightboxImage.title}`}
          data-testid="hotspot-lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#02060D]/92 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxImage(null);
          }}
        >
          <div className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-[6px] border border-[#D9B77D]/45 bg-[#050E17] shadow-2xl">
            <img
              src={lightboxImage.src}
              alt={lightboxImage.title}
              className="max-h-[75vh] w-full object-contain bg-[#02060D]"
            />
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Cerrar vista ampliada"
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/85 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
              <div>
                <p className="font-display text-sm text-[#F5F0E6]">
                  {lightboxImage.title}
                </p>
                <p className="text-[#C8C1B4]">{lightboxImage.caption}</p>
              </div>
              <span className="text-[10px] text-[#D9B77D]">
                {lightboxImage.credit}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* HUD SUPERIOR */}
      {!hudHidden && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5">
          <div className="pointer-events-auto flex items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              aria-label="Volver al planeta Tierra"
              className="opacity-95 hover:opacity-100"
            >
              <BrandLogo variant="symbol" tone="dark" />
            </a>
            <div className="h-6 w-px bg-[#D9B77D]/35" aria-hidden="true" />
            <div className="leading-tight">
              <button
                type="button"
                onClick={() => onNavigate(`/sala/${destination.id}`)}
                className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9B77D] hover:underline cursor-pointer"
              >
                {destination.title}
              </button>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm text-[#F5F0E6] sm:text-base">
                  {station.name}
                </span>
                {mode === '360' && (
                  <span className="rounded-full border border-[#D9B77D]/50 bg-[#050E17]/75 px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#D9B77D]">
                    Vista 360° libre
                  </span>
                )}
                {isExperienceMode && station.optionalExtension && (
                  <span className="rounded-full border border-[#D48C54]/60 bg-[#050E17]/70 px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#E7CCA0]">
                    Extensión opcional
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <AudioControls compact />
            <FullscreenControl />
            <button
              type="button"
              data-testid="quality-profile-btn"
              onClick={handleCycleQuality}
              title={`Calidad gráfica: ${quality} (clic para cambiar)`}
              className="hidden lg:inline-flex h-8 items-center gap-1 rounded-[3px] border border-[#D9B77D]/25 bg-[#081522]/85 px-2 text-[10px] uppercase tracking-wider text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
              <span>{quality}</span>
            </button>
            {isExperienceMode && (
              <button
                type="button"
                onClick={toggleReducedMotion}
                aria-pressed={reducedMotion}
                aria-label="Alternar movimiento reducido"
                title="Reducir movimiento"
                className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[3px] border bg-[#081522]/85 transition-colors cursor-pointer ${
                  reducedMotion
                    ? 'border-[#D9B77D] text-[#D9B77D]'
                    : 'border-[#D9B77D]/25 text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6]'
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setHudHidden(true)}
              aria-label="Ocultar controles para contemplar"
              title="Contemplar sin distracciones"
              className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#D9B77D]/25 bg-[#081522]/85 text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
            >
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            </button>
            <ExplorationMenu
              open={menuOpen}
              onOpenChange={onMenuOpenChange}
              activeRoomId={activeRoomId}
              visitedRooms={visitedRooms}
              onNavigate={onNavigate}
            />
          </div>
        </header>
      )}

      {/* HUD INFERIOR */}
      {!hudHidden && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col gap-3 px-4 pb-4 sm:px-8 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
          {/* Bloque narrativo e interactivo: EXCLUSIVO de la modalidad Experiencia */}
          {isExperienceMode ? (
            <div
              data-testid="experience-narrative-hud"
              className="pointer-events-auto max-w-sm xl:max-w-md space-y-2"
            >
              <div>
                <h1 className="font-display text-xl font-semibold text-[#F5F0E6] sm:text-2xl drop-shadow">
                  {station.name}
                </h1>
                <p className="text-xs leading-relaxed text-[#F5F0E6]/85 drop-shadow">
                  {station.tagline}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleNarration}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/75 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
                >
                  {speaking ? (
                    <Square className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  ) : (
                    <Headphones className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  )}
                  <span>{speaking ? 'Detener guía' : 'Audioguía'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFactsOpen(false);
                    setTranscriptOpen((v) => !v);
                  }}
                  aria-expanded={transcriptOpen}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/65 px-3 py-1.5 text-[11px] text-[#C8C1B4] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Texto</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTranscriptOpen(false);
                    setFactsOpen((v) => !v);
                  }}
                  aria-expanded={factsOpen}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] backdrop-blur-md transition-colors cursor-pointer ${
                    factsOpen
                      ? 'border-[#D9B77D] bg-[#050E17]/88 text-[#D9B77D]'
                      : 'border-[#F5F0E6]/25 bg-[#050E17]/65 text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D]'
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  <span>Datos curiosos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTriviaOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition-colors cursor-pointer ${
                    isCompleted
                      ? 'border-[#48B882]/60 bg-[#276749]/45 text-[#C8F3DD]'
                      : 'border-[#F5F0E6]/25 bg-[#050E17]/65 text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D]'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Award className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  )}
                  <span>{isCompleted ? 'Sello obtenido' : 'Trivia y sello'}</span>
                </button>
                {station.optionalExtension && (
                  <button
                    type="button"
                    onClick={onOpenPackage}
                    className="rounded-full border border-[#D48C54]/55 bg-[#050E17]/70 px-3 py-1.5 text-[11px] text-[#E7CCA0] backdrop-blur-md hover:border-[#D48C54] cursor-pointer"
                  >
                    Ver paquete
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Espaciador vacío para mantener el selector de modalidades centrado y la vista 360°/3D/Galería limpia */
            <div className="hidden lg:block lg:min-w-[12rem]" aria-hidden="true" />
          )}

          {/* Selector de modalidades */}
          <div
            role="tablist"
            aria-label="Modalidades visuales de la estación"
            className="pointer-events-auto flex shrink-0 items-center gap-1 self-start rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/75 p-1 backdrop-blur-md lg:self-end"
          >
            {availableModes.map((m) => {
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => handleModeChange(m.id)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#D9B77D] text-[#081522]'
                      : 'text-[#F5F0E6]/85 hover:text-[#D9B77D]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Navegación y progreso */}
          <div className="pointer-events-auto flex items-center justify-between gap-2 lg:justify-end">
            {isExperienceMode && (
              <span
                data-testid="exploration-progress"
                className="hidden xl:inline text-[11px] tracking-wider text-[#C8C1B4]"
              >
                {visitedInDest}/{allDestinationStations.length} exploradas ·{' '}
                {discoveredIds.length}/{station.hotspots.length} puntos
              </span>
            )}
            <button
              type="button"
              onClick={onOpenMap}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
              <span>Mapa</span>
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!station.navigation.prevSlug}
                onClick={() => {
                  if (station.navigation.prevSlug) {
                    onNavigate(
                      `/sala/${destination.id}/${station.navigation.prevSlug}`,
                    );
                  }
                }}
                aria-label="Estación anterior"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (station.navigation.nextSlug) {
                    onNavigate(
                      `/sala/${destination.id}/${station.navigation.nextSlug}`,
                    );
                  } else if (destination.id === 'mexico') {
                    onNavigate('/sala/peru');
                  } else {
                    setCompletionBanner(true);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#D9B77D] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
              >
                <span>
                  {station.navigation.nextSlug
                    ? 'Siguiente'
                    : isPeru
                      ? 'Cierre'
                      : 'Ir a Perú'}
                </span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE TRIVIA Y SELLO (exclusivo de modalidad Experiencia) */}
      {isExperienceMode && triviaOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trivia-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030912]/80 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTriviaOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-[4px] border border-[#D9B77D]/45 bg-[#081522] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#D9B77D]/20 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
                  Desafío del explorador · {station.name}
                </p>
                <h2 id="trivia-title" className="mt-1 font-display text-lg text-[#F5F0E6]">
                  {station.trivia.question}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setTriviaOpen(false)}
                aria-label="Cerrar trivia"
                className="p-1 text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              {station.trivia.options.map((opt) => {
                const isChosen = selectedOption === opt.id;
                const isRight = opt.id === station.trivia.correctOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAnswerTrivia(opt.id)}
                    className={`w-full rounded-[3px] border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                      isChosen
                        ? isRight
                          ? 'border-[#48B882] bg-[#276749]/40 text-[#F5F0E6]'
                          : 'border-[#E57373] bg-[#5E1E22]/45 text-[#F5F0E6]'
                        : 'border-[#D9B77D]/25 bg-[#050E17]/75 text-[#F5F0E6] hover:border-[#D9B77D]'
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>

            {selectedOption && (
              <div className="rounded-[3px] border border-[#D9B77D]/30 bg-[#142C44]/55 p-3.5 text-xs leading-relaxed text-[#F5F0E6]">
                <p className="font-semibold text-[#D9B77D]">
                  {selectedOption === station.trivia.correctOptionId
                    ? `¡Correcto! Has desbloqueado el ${station.stamp.label}.`
                    : 'Intenta nuevamente para obtener el sello digital.'}
                </p>
                <p className="mt-1 text-[#C8C1B4]">
                  {station.trivia.explanation}
                </p>
                <p className="mt-1 text-[10px] text-[#C8C1B4]/75">
                  Fuente: {station.trivia.source}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PANTALLA DE FINALIZACIÓN EN MACHU PICCHU */}
      {completionBanner && station.slug === 'machu-picchu' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expedición Perú Ancestral completada"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030912]/88 p-6 backdrop-blur-sm"
        >
          <div className="max-w-lg space-y-5 rounded-[4px] border border-[#D9B77D]/45 bg-[#081522]/95 p-8 text-center shadow-2xl">
            <Award className="mx-auto h-10 w-10 text-[#D9B77D]" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#D9B77D]">
              Expedición culminada · Machu Picchu
            </p>
            <h2 className="font-display text-2xl text-[#F5F0E6] sm:text-3xl">
              Has recorrido el legado ancestral de los Andes
            </h2>
            <p className="text-sm leading-relaxed text-[#C8C1B4]">
              Continúa hacia el pasaporte turístico, consulta los detalles del
              paquete o regresa al planeta Tierra para explorar México Mágico.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/sala/pasaporte')}
                className="rounded-full bg-[#D9B77D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
              >
                Ver pasaporte
              </button>
              <button
                type="button"
                onClick={onOpenPackage}
                className="rounded-full border border-[#F5F0E6]/30 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
              >
                Ver paquete
              </button>
              <button
                type="button"
                onClick={() => setCompletionBanner(false)}
                className="rounded-full px-4 py-2.5 text-xs text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
              >
                Seguir explorando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
