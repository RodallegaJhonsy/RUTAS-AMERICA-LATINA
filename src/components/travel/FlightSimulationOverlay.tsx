import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from 'react';
import {
  ChevronRight,
  Compass,
  MoveHorizontal,
  Pause,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Play,
  SkipForward,
} from 'lucide-react';
import { audioService } from '@/experience/audioService';

export interface FlightSimulationOverlayProps {
  destinationId: 'mexico' | 'peru';
  reducedMotion: boolean;
  onComplete: () => void;
}

interface FlightStage {
  id: 'boarding' | 'takeoff' | 'cruise' | 'descent' | 'arrival';
  step: number;
  label: string;
  headline: string;
  caption: string;
  durationMs: number;
  imageSrc: string;
  isWindowView: boolean;
  interactivePan: boolean;
}

export function FlightSimulationOverlay({
  destinationId,
  reducedMotion,
  onComplete,
}: FlightSimulationOverlayProps): ReactElement {
  const isPeru = destinationId === 'peru';
  const destinationTitle = isPeru ? 'Perú Ancestral' : 'México Mágico';
  const destinationTagline = isPeru
    ? 'Rumbo a Lima, Cusco y la cordillera de los Andes'
    : 'Rumbo a Ciudad de México, Teotihuacán y el mundo maya';
  const arrivalPhoto = isPeru
    ? '/media/peru/machu-picchu/hero.jpg'
    : '/media/mexico/ciudad-de-mexico/hero.jpg';

  const stages: FlightStage[] = [
    {
      id: 'boarding',
      step: 1,
      label: 'Escena 1 · Embarque',
      headline: `Bienvenidos a bordo — Vuelo hacia ${destinationTitle}`,
      caption:
        'Arrastra horizontalmente para observar la cabina comercial Boeing 787 antes del despegue.',
      durationMs: 3600,
      imageSrc: '/media/viaje/cabina-b787.jpg',
      isWindowView: false,
      interactivePan: true,
    },
    {
      id: 'takeoff',
      step: 2,
      label: 'Escena 2 · Despegue',
      headline: 'Aceleración en pista y ascenso inicial',
      caption:
        'Vista desde la ventanilla mientras la aeronave gana altitud rumbo a América Latina.',
      durationMs: 2800,
      imageSrc: '/media/viaje/despegue-pista.jpg',
      isWindowView: true,
      interactivePan: false,
    },
    {
      id: 'cruise',
      step: 3,
      label: 'Escena 3 · Vuelo de crucero',
      headline: 'Sobre el mar de nubes',
      caption: destinationTagline,
      durationMs: 3200,
      imageSrc: '/media/viaje/vuelo-nubes-ala.jpg',
      isWindowView: true,
      interactivePan: false,
    },
    {
      id: 'descent',
      step: 4,
      label: 'Escena 4 · Descenso',
      headline: `Aproximación visual hacia ${destinationTitle}`,
      caption:
        'Tripulación preparando cabina para el aterrizaje. Próxima parada: tu expedición virtual.',
      durationMs: 2600,
      imageSrc: arrivalPhoto,
      isWindowView: true,
      interactivePan: false,
    },
  ];

  const [stageIdx, setStageIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cabinPanX, setCabinPanX] = useState(0);
  const dragRef = useRef({ active: false, startX: 0, originX: 0 });
  const timerRef = useRef<number | null>(null);

  const stage = stages[stageIdx] ?? stages[0]!;

  useEffect(() => {
    audioService.playTransitionCue('flight');
  }, [stageIdx]);

  useEffect(() => {
    if (paused) return;
    const ms = reducedMotion ? 1100 : stage.durationMs;
    timerRef.current = window.setTimeout(() => {
      if (stageIdx < stages.length - 1) {
        setStageIdx((i) => i + 1);
      } else {
        onComplete();
      }
    }, ms);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [stageIdx, paused, reducedMotion, stage.durationMs, stages.length, onComplete]);

  const handleNext = useCallback(() => {
    if (stageIdx < stages.length - 1) {
      setStageIdx((i) => i + 1);
    } else {
      onComplete();
    }
  }, [stageIdx, stages.length, onComplete]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!stage.interactivePan) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { active: true, startX: e.clientX, originX: cabinPanX };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = ((e.clientX - dragRef.current.startX) / window.innerWidth) * 38;
    setCabinPanX(Math.max(-18, Math.min(18, dragRef.current.originX + dx)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      data-testid="flight-transition-overlay"
      data-flight-stage={stage.id}
      role="dialog"
      aria-modal="true"
      aria-label={`Simulación de vuelo comercial hacia ${destinationTitle}`}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#02060D] text-[#F5F0E6] select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Fondo audiovisual según etapa del vuelo */}
      <div className="absolute inset-0 overflow-hidden">
        {stage.isWindowView ? (
          /* Vista interior de cabina con ventanilla panorámica real de avión comercial */
          <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#101d2d_0%,#050b13_78%)]">
            <div className="relative h-[68vh] w-[84vw] max-w-2xl overflow-hidden rounded-[44%_44%_40%_40%/34%_34%_30%_30%] border-[14px] border-[#1f2c3d] bg-[#081522] shadow-[inset_0_0_55px_rgba(0,0,0,0.75),0_20px_70px_rgba(0,0,0,0.85)]">
              <img
                key={stage.id}
                src={stage.imageSrc}
                alt={stage.headline}
                className={`h-full w-full object-cover transition-transform duration-[2600ms] ease-out ${
                  reducedMotion
                    ? ''
                    : stage.id === 'takeoff'
                      ? 'scale-115 -rotate-2'
                      : stage.id === 'cruise'
                        ? 'scale-110'
                        : 'scale-105'
                }`}
              />
              {!reducedMotion && stage.id === 'cruise' && (
                <div
                  aria-hidden="true"
                  className="flight-clouds pointer-events-none absolute inset-0"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02060D]/50 via-transparent to-[#02060D]/25"
              />
            </div>
          </div>
        ) : (
          /* Escena 1: Interior panorámico interactivo de la cabina Boeing 787 */
          <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
            <img
              src={stage.imageSrc}
              alt="Interior panorámico de cabina comercial Boeing 787"
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-150 ease-out"
              style={{
                transform: `translate3d(${cabinPanX}%, 0, 0) scale(1.22)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#02060D]/70 via-transparent to-[#02060D]/90"
            />
          </div>
        )}
      </div>

      {/* Barra superior del vuelo */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-5 py-4 sm:px-8 sm:py-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B77D]/50 bg-[#050E17]/82 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D] backdrop-blur-md">
          {stage.id === 'takeoff' ? (
            <PlaneTakeoff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : stage.id === 'descent' ? (
            <PlaneLanding className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Plane className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{stage.label}</span>
        </div>

        <div className="flex items-center gap-2">
          {stage.interactivePan && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/78 px-3 py-1 text-[10px] text-[#C8C1B4] backdrop-blur-md">
              <MoveHorizontal className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              <span>Arrastra para mirar la cabina</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Reanudar secuencia de vuelo' : 'Pausar secuencia de vuelo'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/80 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/82 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Omitir vuelo</span>
          </button>
        </div>
      </div>

      {/* Información y navegación inferior de etapas */}
      <div className="relative z-20 flex flex-col gap-4 px-5 pb-6 sm:px-8 sm:pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl space-y-2 rounded-[8px] border border-[#D9B77D]/30 bg-[#050E17]/82 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#D9B77D]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Vuelo panorámico · {isPeru ? 'Rumbo Andino (PE)' : 'Rumbo Norte (MX)'} ·
              Simulación académica
            </span>
          </div>
          <h2 className="font-display text-xl text-[#F5F0E6] sm:text-2xl">
            {stage.headline}
          </h2>
          <p className="text-xs leading-relaxed text-[#C8C1B4]">{stage.caption}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Etapas del vuelo"
            className="flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/80 px-3 py-1.5 backdrop-blur-md"
          >
            {stages.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStageIdx(idx)}
                aria-label={s.label}
                aria-pressed={idx === stageIdx}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stageIdx
                    ? 'w-7 bg-[#D9B77D]'
                    : idx < stageIdx
                      ? 'w-2.5 bg-[#D9B77D]/55'
                      : 'w-2.5 bg-[#F5F0E6]/30 hover:bg-[#F5F0E6]/60'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B77D] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
          >
            <span>
              {stageIdx < stages.length - 1
                ? 'Siguiente escena'
                : `Llegar a ${destinationTitle}`}
            </span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
