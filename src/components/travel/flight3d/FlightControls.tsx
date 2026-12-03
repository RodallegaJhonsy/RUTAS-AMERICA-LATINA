import type { ReactElement } from 'react';
import {
  ChevronRight,
  Compass,
  Eye,
  MoveHorizontal,
  Pause,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DESTINATION_FLIGHT_COPY,
  FLIGHT_PHASES,
  type FlightPhase,
} from './FlightTimeline';

export interface FlightControlsProps {
  destinationId: 'mexico' | 'peru';
  phase: FlightPhase;
  phaseIndex: number;
  totalProgress: number;
  canLookAround: boolean;
  hasCustomLook: boolean;
  paused: boolean;
  muted: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onResetLook: () => void;
  onSkip: () => void;
  onJumpToPhase: (phase: Exclude<FlightPhase, 'LOADING' | 'COMPLETE'>) => void;
}

function getPhaseHeadlineAndCaption(
  phase: FlightPhase,
  destinationId: 'mexico' | 'peru',
): { headline: string; caption: string } {
  const copy = DESTINATION_FLIGHT_COPY[destinationId];
  switch (phase) {
    case 'LOADING':
      return {
        headline: `Preparando experiencia de vuelo 3D hacia ${copy.countryName}`,
        caption: 'Cargando aeronave tridimensional y escenario aeroportuario interactivo.',
      };
    case 'BOARDING':
      return {
        headline: copy.boardingHeadline,
        caption: copy.boardingAnnouncement,
      };
    case 'CABIN_ENTRY':
      return {
        headline: 'Ingresando a la cabina comercial',
        caption: 'Recorriendo el pasillo principal hacia tu asiento junto a la ventanilla.',
      };
    case 'SEATED':
      return {
        headline: 'Asiento asignado junto a la ventanilla',
        caption: 'Puedes arrastrar con el ratón o el dedo para mirar el interior de la cabina.',
      };
    case 'TAXI':
      return {
        headline: 'Rodaje hacia la pista principal',
        caption: 'La aeronave avanza por plataforma y se alinea para el despegue.',
      };
    case 'TAKEOFF':
      return {
        headline: 'Despegue en pista',
        caption: 'Aceleración continua y ascenso inicial rumbo a tu destino en América Latina.',
      };
    case 'CLIMB':
      return {
        headline: 'Ascendiendo entre las nubes',
        caption: 'Atravesando la capa de nubes tridimensionales hacia altitud de crucero.',
      };
    case 'CRUISE':
      return {
        headline: `Vuelo de crucero rumbo a ${copy.countryName}`,
        caption: copy.cruiseCaption,
      };
    case 'DESCENT':
      return {
        headline: `Iniciando descenso hacia ${copy.countryName}`,
        caption: copy.airportLabel,
      };
    case 'LANDING':
      return {
        headline: `Aterrizaje en ${copy.countryName}`,
        caption: 'Aproximación final a pista y frenado suave hacia la terminal.',
      };
    case 'ARRIVAL':
    case 'COMPLETE':
      return {
        headline: copy.arrivalHeadline,
        caption: copy.arrivalAnnouncement,
      };
  }
}

/**
 * Interfaz discreta y cinematográfica superpuesta al vuelo 3D.
 * Prioriza visibilidad total de la cabina/escenario, sin paneles técnicos de pilotaje.
 */
export function FlightControls({
  destinationId,
  phase,
  phaseIndex,
  totalProgress,
  canLookAround,
  hasCustomLook,
  paused,
  muted,
  onTogglePause,
  onToggleMute,
  onRestart,
  onResetLook,
  onSkip,
  onJumpToPhase,
}: FlightControlsProps): ReactElement {
  const copy = DESTINATION_FLIGHT_COPY[destinationId];
  const { headline, caption } = getPhaseHeadlineAndCaption(phase, destinationId);
  const activePhaseCfg = FLIGHT_PHASES[phaseIndex];
  const phaseLabel =
    phase === 'LOADING'
      ? 'Cargando vuelo 3D'
      : phase === 'COMPLETE'
        ? 'Llegada completada'
        : activePhaseCfg?.label ?? 'Vuelo 3D';

  const progressPct = Math.round(totalProgress * 100);

  return (
    <>
      {/* Barra superior minimalista */}
      <div className="pointer-events-none relative z-20 flex items-center justify-between gap-3 px-4 py-4 sm:px-7 sm:py-5">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#D9B77D]/45 bg-[#050E17]/78 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D] backdrop-blur-md">
          {phase === 'TAKEOFF' || phase === 'CLIMB' ? (
            <PlaneTakeoff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : phase === 'LANDING' || phase === 'ARRIVAL' ? (
            <PlaneLanding className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Plane className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{phaseLabel}</span>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          {canLookAround && (
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#050E17]/72 px-3 py-1 text-[10px] text-slate-200 backdrop-blur-md">
              <MoveHorizontal className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              <span>Arrastra para mirar la cabina</span>
            </span>
          )}

          {canLookAround && hasCustomLook && (
            <button
              type="button"
              onClick={onResetLook}
              aria-label="Restablecer mirada hacia la ventanilla"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/50 bg-[#050E17]/80 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
            >
              <Eye className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              <span>Restablecer mirada</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido del vuelo' : 'Silenciar sonido del vuelo'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/78 text-white backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? 'Continuar vuelo 3D' : 'Pausar vuelo 3D'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/78 text-white backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Repetir vuelo 3D"
            title="Repetir vuelo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/78 text-white backdrop-blur-md hover:border-emerald-400 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#050E17]/82 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.15em] text-white backdrop-blur-md hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Omitir vuelo</span>
          </button>
        </div>
      </div>

      {/* Pie discreto con narrativa de viaje y progreso */}
      <div className="pointer-events-none relative z-20 flex flex-col gap-3 px-4 pb-5 sm:px-7 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="pointer-events-auto max-w-lg space-y-1.5 rounded-xl border border-white/15 bg-[#050E17]/78 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-emerald-300">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3 w-3" aria-hidden="true" />
              Vuelo 3D en tiempo real · Destino {copy.airportCode}
            </span>
            <span className="text-slate-300">{progressPct} %</span>
          </div>

          <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${progressPct}%`, backgroundColor: copy.accentHex }}
            />
          </div>

          <h2 className="font-display text-base text-[#F5F0E6] sm:text-lg leading-snug">
            {headline}
          </h2>
          <p className="text-xs leading-relaxed text-slate-200/95">{caption}</p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Fases del vuelo 3D"
            className="flex items-center gap-1 rounded-full border border-white/15 bg-[#050E17]/75 px-2.5 py-1.5 backdrop-blur-md"
          >
            {FLIGHT_PHASES.map((cfg, idx) => (
              <button
                key={cfg.phase}
                type="button"
                onClick={() => onJumpToPhase(cfg.phase)}
                aria-label={cfg.label}
                title={cfg.label}
                data-phase-jump={cfg.phase}
                aria-pressed={idx === phaseIndex}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === phaseIndex
                    ? 'w-6 bg-[#D9B77D]'
                    : idx < phaseIndex
                      ? 'w-2 bg-[#D9B77D]/55'
                      : 'w-2 bg-white/28 hover:bg-white/60'
                }`}
              />
            ))}
          </div>

          {(phase === 'ARRIVAL' || phase === 'COMPLETE') && (
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B77D] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
            >
              <span>Entrar a {copy.countryName}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
