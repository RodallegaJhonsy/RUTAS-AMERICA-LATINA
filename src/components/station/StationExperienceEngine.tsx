import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useState,
  type ReactElement,
} from 'react';
import {
  Award,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Image as ImageIcon,
  Map as MapIcon,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type {
  Destination,
  RoomId,
  Station,
  StationHotspot,
} from '@/content/schemas';
import { audioService } from '@/experience/audioService';
import { useExperienceStore } from '@/stores/experienceStore';
import {
  AudioControls,
  BrandLogo,
  ExplorationMenu,
  FullscreenControl,
} from '@/components/ui';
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
  const [hotspotExpanded, setHotspotExpanded] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [triviaOpen, setTriviaOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [completionBanner, setCompletionBanner] = useState(false);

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

  // Reiniciar estado contextual al cambiar de estación y registrar visita + ambiente
  useEffect(() => {
    setMode('experiencia');
    setActiveHotspot(null);
    setHotspotExpanded(false);
    setTranscriptOpen(false);
    setTriviaOpen(false);
    setSelectedOption(null);
    setCompletionBanner(false);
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (triviaOpen) setTriviaOpen(false);
        else if (activeHotspot) setActiveHotspot(null);
        else if (transcriptOpen) setTranscriptOpen(false);
        else if (hudHidden) setHudHidden(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triviaOpen, activeHotspot, transcriptOpen, hudHidden]);

  const handleToggleNarration = useCallback(() => {
    if (audioService.isSpeaking()) {
      audioService.stopNarration();
    } else {
      audioService.speak(station.narration.transcript);
    }
  }, [station.narration.transcript]);

  const handleSelectHotspot = useCallback((h: StationHotspot) => {
    setActiveHotspot(h);
    setHotspotExpanded(false);
  }, []);

  const handleAnswerTrivia = (optionId: string) => {
    setSelectedOption(optionId);
    if (optionId === station.trivia.correctOptionId) {
      markStationCompleted(station.slug, station.stamp.id);
      if (station.slug === 'machu-picchu') {
        setCompletionBanner(true);
      }
    }
  };

  const availableModes: { id: StationMode; label: string; icon: ReactElement }[] = [
    {
      id: 'experiencia',
      label: 'Experiencia',
      icon: <Compass className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    ...(station.panorama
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

  return (
    <div
      data-destination-theme={destination.id}
      className="relative h-dvh w-screen overflow-hidden bg-[#030912] text-[#F5F0E6] select-none"
    >
      {/* ZONA CENTRAL: Escenario inmersivo a pantalla completa */}
      <div className="absolute inset-0 h-full w-full">
        {mode === 'experiencia' && (
          <div className="relative h-full w-full overflow-hidden">
            <img
              src={station.hero.src}
              alt={station.hero.alt}
              className={`h-full w-full object-cover ${
                reducedMotion ? '' : 'ken-burns-slow'
              }`}
            />

            {/* Capa atmosférica sutil según el lugar (neblina andina, luz dorada o brisa costera) */}
            {station.atmosphere === 'mist' && !reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mist-layer opacity-40"
              />
            )}
            {station.atmosphere === 'golden' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(217,183,125,0.16),transparent_60%)]"
              />
            )}
            {station.atmosphere === 'coastal' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(88,184,214,0.12),transparent_60%)]"
              />
            )}

            {/* Degradados sutiles superior e inferior solo para legibilidad */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030912]/65 via-transparent via-40% to-[#030912]/88"
            />

            {/* Hotspots interactivos sobre el escenario */}
            {!hudHidden &&
              station.hotspots.map((hotspot, idx) => {
                const isActive = activeHotspot?.id === hotspot.id;
                return (
                  <button
                    key={hotspot.id}
                    type="button"
                    onClick={() => handleSelectHotspot(hotspot)}
                    style={{
                      left: `${hotspot.xPercent}%`,
                      top: `${hotspot.yPercent}%`,
                    }}
                    aria-label={`Punto de interés ${idx + 1}: ${hotspot.title}`}
                    aria-expanded={isActive}
                    className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'border-[#D9B77D] bg-[#050E17]/92 text-[#D9B77D] scale-105'
                        : 'border-[#F5F0E6]/45 bg-[#050E17]/65 text-[#F5F0E6] hover:border-[#D9B77D] hover:bg-[#050E17]/88'
                    }`}
                  >
                    <span
                      className="relative flex h-2.5 w-2.5 shrink-0"
                      aria-hidden="true"
                    >
                      {!reducedMotion && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D9B77D] opacity-65" />
                      )}
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D9B77D]" />
                    </span>
                    <span className="hidden sm:inline whitespace-nowrap">
                      {hotspot.title}
                    </span>
                  </button>
                );
              })}

            {/* Crédito discreto de la fotografía principal */}
            {!hudHidden && (
              <p className="pointer-events-none absolute top-20 right-6 z-10 hidden md:block text-[10px] tracking-wide text-[#F5F0E6]/65 drop-shadow">
                Foto: {station.hero.credit} ({station.hero.license})
              </p>
            )}
          </div>
        )}

        {mode === '360' && station.panorama && (
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-[#030912] text-xs uppercase tracking-[0.2em] text-[#D9B77D]">
                Preparando visor 360°…
              </div>
            }
          >
            <PanoramaViewer
              panorama={station.panorama}
              hotspots={station.hotspots}
              onSelectHotspot={handleSelectHotspot}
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

      {/* TARJETA CONTEXTUAL DE HOTSPOT (discreta, sin tapar el escenario) */}
      {activeHotspot && !hudHidden && (
        <aside
          role="dialog"
          aria-label={activeHotspot.title}
          className="fixed right-5 top-24 z-30 w-[calc(100vw-2.5rem)] max-w-sm rounded-[4px] border border-[#D9B77D]/40 bg-[#050E17]/90 p-5 backdrop-blur-md shadow-2xl sm:right-8"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
                Punto de interés
              </p>
              <h2 className="mt-0.5 font-display text-lg text-[#F5F0E6]">
                {activeHotspot.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspot(null)}
              aria-label="Cerrar punto de interés"
              className="rounded p-1 text-[#C8C1B4] hover:bg-[#142C44] hover:text-[#F5F0E6] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#F5F0E6]/90">
            {activeHotspot.shortText}
          </p>

          {hotspotExpanded && (
            <p className="mt-2 border-t border-[#D9B77D]/20 pt-2.5 text-xs leading-relaxed text-[#C8C1B4]">
              {activeHotspot.detailText}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D9B77D]/20 pt-3">
            <div className="flex items-center gap-2">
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
            </div>
            <span className="text-[10px] text-[#C8C1B4]/80">
              Fuente: {activeHotspot.source}
            </span>
          </div>
        </aside>
      )}

      {/* TRANSCRIPCIÓN DE AUDIOGUÍA (bajo demanda) */}
      {transcriptOpen && !hudHidden && (
        <aside
          aria-label="Transcripción de la narración"
          className="fixed bottom-28 left-5 z-30 w-[calc(100vw-2.5rem)] max-w-md rounded-[4px] border border-[#D9B77D]/35 bg-[#050E17]/92 p-4 backdrop-blur-md sm:left-8"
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

      {/* BOTÓN FLOTANTE PARA RESTAURAR HUD EN MODO CONTEMPLACIÓN */}
      {hudHidden && (
        <button
          type="button"
          onClick={() => setHudHidden(false)}
          className="fixed right-6 top-6 z-40 inline-flex items-center gap-2 rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/75 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
        >
          <Eye className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <span>Mostrar controles</span>
        </button>
      )}

      {/* HUD SUPERIOR (Izquierda: logo + país + estación | Derecha: sonido, pantalla completa, accesibilidad, menú) */}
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
                {station.optionalExtension && (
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

      {/* HUD INFERIOR (Izquierda: atractivo + frase + audioguía | Centro: selector de modalidades | Derecha: prev/next + mapa + progreso) */}
      {!hudHidden && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col gap-3 px-4 pb-4 sm:px-8 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
          {/* Zona inferior izquierda */}
          <div className="pointer-events-auto max-w-md space-y-2">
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
                onClick={() => setTranscriptOpen((v) => !v)}
                aria-expanded={transcriptOpen}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/65 px-3 py-1.5 text-[11px] text-[#C8C1B4] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Texto</span>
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

          {/* Zona inferior central: Selector de modalidades disponibles */}
          <div
            role="tablist"
            aria-label="Modalidades visuales de la estación"
            className="pointer-events-auto flex items-center gap-1 self-start rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/75 p-1 backdrop-blur-md lg:self-end"
          >
            {availableModes.map((m) => {
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveHotspot(null);
                    setMode(m.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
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

          {/* Zona inferior derecha: Anterior / Siguiente / Mapa / Progreso */}
          <div className="pointer-events-auto flex items-center justify-between gap-2 lg:justify-end">
            <span className="hidden xl:inline text-[11px] tracking-wider text-[#C8C1B4]">
              {visitedInDest}/{allDestinationStations.length} exploradas
            </span>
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

      {/* MODAL DE TRIVIA Y SELLO DIGITAL */}
      {triviaOpen && (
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

      {/* PANTALLA DE FINALIZACIÓN CULMINANTE EN MACHU PICCHU */}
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
              Continúa hacia el Centro de Sistemas de Información Turísticos,
              consulta los detalles del paquete o regresa al planeta Tierra para
              explorar México Mágico.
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
