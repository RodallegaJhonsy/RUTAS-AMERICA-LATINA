import type { ReactElement } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Map as MapIcon,
  Plane,
  Play,
  Presentation,
} from 'lucide-react';
import type { Destination, RoomId, Station } from '@/content/schemas';
import { useExperienceStore } from '@/stores/experienceStore';
import {
  AudioControls,
  BrandLogo,
  ExplorationMenu,
  FullscreenControl,
} from '@/components/ui';

export interface DestinationWelcomeProps {
  destination: Destination;
  stations: Station[];
  activeRoomId: RoomId;
  visitedRooms: string[];
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onNavigate: (path: string) => void;
  onOpenMap: () => void;
  onReplayFlight?: () => void;
  onStartGuidedTour?: (projectionMode?: boolean) => void;
}

/**
 * Pantalla de bienvenida cinematográfica a pantalla completa para México Mágico
 * y Perú Ancestral (80 % experiencia visual / 20 % interfaz contextual).
 */
export function DestinationWelcome({
  destination,
  stations,
  activeRoomId,
  visitedRooms,
  menuOpen,
  onMenuOpenChange,
  onNavigate,
  onOpenMap,
  onReplayFlight,
  onStartGuidedTour,
}: DestinationWelcomeProps): ReactElement {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const visitedStations = useExperienceStore((s) => s.visitedStations);
  const completedStations = useExperienceStore((s) => s.completedStations);

  const isPeru = destination.id === 'peru';
  // México abre con Palacio de Bellas Artes; Perú abre con Machu Picchu al amanecer
  const heroStation = isPeru ? stations[4] ?? stations[0]! : stations[0]!;
  const firstStation = stations[0]!;

  return (
    <div
      data-destination-theme={destination.id}
      className="relative h-dvh w-screen overflow-hidden bg-[#030912] text-[#F5F0E6] select-none"
    >
      {/* Escenario fotográfico a pantalla completa */}
      <img
        src={heroStation.hero.src}
        alt={heroStation.hero.alt}
        className={`absolute inset-0 h-full w-full object-cover ${
          reducedMotion ? '' : 'ken-burns-slow'
        }`}
      />

      {isPeru && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mist-layer opacity-45"
        />
      )}

      {/* Degradado cinematográfico sutil para legibilidad sin encerrar contenido en cajas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030912]/85 via-[#030912]/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030912]/90 via-transparent to-[#030912]/55"
      />

      {/* HUD superior flotante minimalista */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="pointer-events-auto opacity-95 hover:opacity-100"
        >
          <BrandLogo variant="compact" tone="dark" />
        </a>

        <div className="pointer-events-auto flex items-center gap-2">
          <AudioControls compact />
          <FullscreenControl />
          <ExplorationMenu
            open={menuOpen}
            onOpenChange={onMenuOpenChange}
            activeRoomId={activeRoomId}
            visitedRooms={visitedRooms}
            onNavigate={onNavigate}
          />
        </div>
      </header>

      {/* Bloque narrativo flotante sobre el escenario (sin tarjeta central) */}
      <div className="relative z-20 flex h-full w-full flex-col justify-end px-5 pb-6 sm:px-10 sm:pb-8 lg:px-14">
        <div className="mb-8 max-w-2xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[var(--accent-primary)]">
            {destination.subtitle}
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-[0.06em] text-[#F5F0E6] sm:text-6xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            {destination.title}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#F5F0E6]/90 sm:text-base line-clamp-2 drop-shadow">
            {destination.commercialDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                onNavigate(`/sala/${destination.id}/${firstStation.slug}`)
              }
              className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#047857] cursor-pointer shadow-lg"
            >
              <span>
                {isPeru ? 'Iniciar expedición' : 'Comenzar recorrido'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {onStartGuidedTour && (
              <>
                <button
                  type="button"
                  onClick={() => onStartGuidedTour(false)}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/55 bg-[#050E17]/75 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300 backdrop-blur-md transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Visita guiada</span>
                </button>
                <button
                  type="button"
                  onClick={() => onStartGuidedTour(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#050E17]/65 px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-100 backdrop-blur-md transition-colors hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
                >
                  <Presentation className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Proyección</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenMap}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#050E17]/60 px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              <MapIcon className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Explorar mapa</span>
            </button>

            {onReplayFlight && (
              <button
                type="button"
                onClick={onReplayFlight}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs tracking-[0.14em] uppercase text-slate-200/85 hover:text-emerald-300 cursor-pointer"
              >
                <Plane className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Repetir vuelo</span>
              </button>
            )}
          </div>
        </div>

        {/* Indicador visual interactivo de las cinco estaciones */}
        <nav
          aria-label={`Estaciones de ${destination.title}`}
          className="flex flex-wrap items-center gap-2 border-t border-[#F5F0E6]/15 pt-4 sm:gap-3"
        >
          {stations.map((station) => {
            const isVisited = visitedStations.includes(station.slug);
            const isDone = completedStations.includes(station.slug);
            return (
              <a
                key={station.slug}
                href={`/sala/${destination.id}/${station.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/sala/${destination.id}/${station.slug}`);
                }}
                className="group inline-flex items-center gap-2 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/60 px-3 py-1.5 text-xs text-[#F5F0E6]/90 backdrop-blur-md transition-all hover:border-[#D9B77D] hover:bg-[#050E17]/85"
              >
                <span className="h-6 w-6 overflow-hidden rounded-full border border-[#D9B77D]/45 shrink-0">
                  <img
                    src={station.hero.src}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="font-medium">
                  {station.order}. {station.shortLabel}
                </span>
                {station.optionalExtension && (
                  <span className="text-[10px] text-[#E7CCA0]">(Opcional)</span>
                )}
                {isDone ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[#48B882]"
                    aria-hidden="true"
                  />
                ) : isVisited ? (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#D9B77D]"
                    aria-hidden="true"
                  />
                ) : null}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
