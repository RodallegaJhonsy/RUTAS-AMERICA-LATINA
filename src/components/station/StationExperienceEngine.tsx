import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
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
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Image as ImageIcon,
  Lightbulb,
  Map as MapIcon,
  SlidersHorizontal,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type {
  Destination,
  RoomId,
  Station,
  StationScene,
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
import { CinematicExperience } from './CinematicExperience';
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
}: StationExperienceEngineProps): ReactElement {
  const [mode, setMode] = useState<StationMode>('experiencia');
  const [hudHidden, setHudHidden] = useState(false);
  const [selectedPanoramaId, setSelectedPanoramaId] = useState<string | null>(null);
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

  const quality = useExperienceStore((s) => s.quality);
  const setQuality = useExperienceStore((s) => s.setQuality);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const toggleReducedMotion = useExperienceStore((s) => s.toggleReducedMotion);
  const markStationVisited = useExperienceStore((s) => s.markStationVisited);
  const markStationCompleted = useExperienceStore((s) => s.markStationCompleted);
  const completedStations = useExperienceStore((s) => s.completedStations);
  const visitedStations = useExperienceStore((s) => s.visitedStations);

  // Construir escenas audiovisuales de la estación (usa `station.scenes` o genera desde hero + hotspots)
  const stationScenes = useMemo<StationScene[]>(() => {
    if (station.scenes && station.scenes.length > 0) {
      return station.scenes;
    }
    const mainScene: StationScene = {
      id: `${station.slug}-principal`,
      title: 'Presentación',
      subtitle: station.name,
      kind: 'principal',
      imageSrc: station.hero.src,
      credit: station.hero.credit,
      license: station.hero.license,
      description: station.summary,
      source: station.coordinates.sourceNote ?? 'Rutas de América Latina',
      ambientProfile: station.ambientProfile,
    };
    const hotspotScenes: StationScene[] = station.hotspots.map((h) => ({
      id: h.id,
      title: h.title,
      subtitle: 'Atractivo destacado',
      kind: 'atractivo',
      imageSrc: h.images[0]?.src ?? station.hero.src,
      secondaryImageSrc: h.images[1]?.src,
      secondaryLabel: h.images[1]?.title,
      credit: h.images[0]?.credit ?? station.hero.credit,
      license: 'Wikimedia Commons',
      description: `${h.shortText} ${h.detailText}`,
      source: h.source,
      linkedMode: h.linkedMode,
    }));
    return [mainScene, ...hotspotScenes];
  }, [station]);

  const [activeSceneId, setActiveSceneId] = useState<string>(
    stationScenes[0]?.id ?? '',
  );
  const [exploredScenesByStation, setExploredScenesByStation] = useState<
    Record<string, string[]>
  >({});

  const isCompleted = completedStations.includes(station.slug);
  const visitedInDest = allDestinationStations.filter((s) =>
    visitedStations.includes(s.slug),
  ).length;
  const exploredScenes = exploredScenesByStation[station.slug] ?? [];

  const stationPanoramas = useMemo<VerifiedPanorama[]>(() => {
    if (station.panoramas && station.panoramas.length > 0) {
      return station.panoramas;
    }
    return station.panorama ? [station.panorama] : [];
  }, [station.panorama, station.panoramas]);

  // Reinicio limpio al cambiar de estación
  useEffect(() => {
    setMode('experiencia');
    setActiveSceneId(stationScenes[0]?.id ?? '');
    setSelectedPanoramaId(null);
    setTranscriptOpen(false);
    setFactsOpen(false);
    setActiveFactIdx(0);
    setTriviaOpen(false);
    setSelectedOption(null);
    setCompletionBanner(false);
    setLightboxImage(null);
    markStationVisited(station.slug);
    audioService.stopNarration();
    audioService.setAmbientProfile(station.ambientProfile);

    return () => {
      audioService.stopNarration();
    };
  }, [station.slug, station.ambientProfile, markStationVisited, stationScenes]);

  useEffect(() => {
    const unsub = audioService.subscribe(() => {
      setSpeaking(audioService.isSpeaking());
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxImage) setLightboxImage(null);
        else if (triviaOpen) setTriviaOpen(false);
        else if (factsOpen) setFactsOpen(false);
        else if (transcriptOpen) setTranscriptOpen(false);
        else if (hudHidden) setHudHidden(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage, triviaOpen, factsOpen, transcriptOpen, hudHidden]);

  const handleModeChange = useCallback(
    (nextMode: StationMode) => {
      if (nextMode === mode) return;
      audioService.stopNarration();
      setTranscriptOpen(false);
      setFactsOpen(false);
      setTriviaOpen(false);
      setLightboxImage(null);
      setMode(nextMode);
    },
    [mode],
  );

  const handleSelectScene = useCallback(
    (sceneId: string) => {
      setActiveSceneId(sceneId);
      setFactsOpen(false);
      setTranscriptOpen(false);
      setExploredScenesByStation((prev) => {
        const cur = prev[station.slug] ?? [];
        if (cur.includes(sceneId)) return prev;
        return { ...prev, [station.slug]: [...cur, sceneId] };
      });
    },
    [station.slug],
  );

  const handleToggleNarration = useCallback(() => {
    if (audioService.isSpeaking()) {
      audioService.stopNarration();
    } else {
      audioService.speak(station.narration.transcript);
    }
  }, [station.narration.transcript]);

  const handleAnswerTrivia = (optionId: string) => {
    setSelectedOption(optionId);
    if (optionId === station.trivia.correctOptionId) {
      markStationCompleted(station.slug, station.stamp.id);
      if (station.slug === 'machu-picchu') {
        setCompletionBanner(true);
      }
    }
  };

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
      const barH = Math.max(36, Math.round(canvas.height * 0.055));
      ctx.fillStyle = 'rgba(5, 14, 23, 0.78)';
      ctx.fillRect(0, canvas.height - barH, canvas.width, barH);
      ctx.fillStyle = '#F5F0E6';
      ctx.font = `600 ${Math.max(14, Math.round(barH * 0.38))}px Inter, sans-serif`;
      ctx.fillText(
        `Rutas de América Latina · ${station.name} · Simulación académica`,
        18,
        canvas.height - Math.round(barH * 0.34),
      );
      const link = document.createElement('a');
      link.download = `rutas-${station.slug}-postal.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
      audioService.playInteractionCue();
      setPhotoFeedback('Postal guardada');
      window.setTimeout(() => setPhotoFeedback(null), 2200);
    } catch {
      setPhotoFeedback('No disponible');
      window.setTimeout(() => setPhotoFeedback(null), 2200);
    }
  }, [canCapturePhoto, station.name, station.slug]);

  const handleCycleQuality = useCallback(() => {
    const order: ('bajo' | 'medio' | 'alto')[] = ['bajo', 'medio', 'alto'];
    const next = order[(order.indexOf(quality) + 1) % order.length]!;
    setQuality(next);
  }, [quality, setQuality]);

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
          <CinematicExperience
            station={station}
            scenes={stationScenes}
            activeSceneId={activeSceneId}
            onSelectScene={handleSelectScene}
            quality={quality}
            reducedMotion={reducedMotion}
            hudHidden={hudHidden}
            heroImgRef={heroImgRef}
            onOpenPanorama={(panoId) => {
              if (panoId) setSelectedPanoramaId(panoId);
              handleModeChange('360');
            }}
            onOpen3D={() => handleModeChange('3d')}
            onOpenLightbox={(img) => setLightboxImage(img)}
          />
        )}

        {mode === '360' && stationPanoramas.length > 0 && (
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-[#030912] text-xs uppercase tracking-[0.2em] text-[#D9B77D]">
                Preparando vista 360° libre…
              </div>
            }
          >
            <PanoramaViewer
              panoramas={stationPanoramas}
              initialPanoramaId={selectedPanoramaId}
            />
          </Suspense>
        )}

        {mode === '3d' && station.model3d && (
          <SketchfabViewer model={station.model3d} />
        )}

        {mode === 'galeria' && (
          <GalleryViewer photos={station.gallery} stationName={station.name} />
        )}
      </div>

      {/* TRANSCRIPCIÓN DE AUDIOGUÍA (exclusiva de Experiencia) */}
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

      {/* DATOS CURIOSOS (exclusivo de Experiencia) */}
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

      {/* BARRA FLOTANTE EN MODO CONTEMPLACIÓN / FOTOGRÁFICO */}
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

      {/* LIGHTBOX DE FOTOGRAFÍA AMPLIADA */}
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
              </div>
            </div>
          ) : (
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
                {Math.max(1, exploredScenes.length)}/{stationScenes.length} escenas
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

      {/* MODAL DE TRIVIA Y SELLO */}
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

      {/* PANTALLA DE FINALIZACIÓN EN MACHU PICCHU (sin botón Ver paquete) */}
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
              Continúa hacia tu pasaporte turístico o regresa al planeta Tierra
              para explorar México Mágico.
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
                onClick={() => onNavigate('/')}
                className="rounded-full border border-[#F5F0E6]/30 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
              >
                Volver al planeta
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
