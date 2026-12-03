import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from 'react';
import { Canvas } from '@react-three/fiber';
import { Plane } from 'lucide-react';
import { AppErrorBoundary } from '@/components/ui/AppErrorBoundary';
import { useExperienceStore } from '@/stores/experienceStore';
import { FlightAudioController } from './FlightAudioController';
import type { PassengerLookState } from './FlightCameraController';
import { FlightControls } from './FlightControls';
import { FlightScene } from './FlightScene';
import {
  DESTINATION_FLIGHT_COPY,
  getPhaseStartTime,
  sampleFlightTimeline,
  type FlightPhase,
  type FlightSampleState,
} from './FlightTimeline';

export interface FlightExperience3DProps {
  destinationId: 'mexico' | 'peru';
  reducedMotion: boolean;
  onComplete: () => void;
}

const MAX_YAW = 1.15; // ~66° izquierda/derecha
const MAX_PITCH = 0.42; // ~24° arriba/abajo

/**
 * Experiencia interactiva de vuelo comercial 3D renderizada en tiempo real.
 * - Carga bajo demanda únicamente al iniciar el viaje hacia México o Perú.
 * - Adapta DPR según calidad gráfica (`bajo: 1`, `medio: 1.25`, `alto: 1.5`).
 * - Incluye manejo de pérdida de contexto WebGL y ErrorBoundary con paso directo al destino.
 */
export function FlightExperience3D({
  destinationId,
  reducedMotion,
  onComplete,
}: FlightExperience3DProps): ReactElement {
  const quality = useExperienceStore((s) => s.quality);
  const muted = useExperienceStore((s) => s.muted);
  const volume = useExperienceStore((s) => s.volume);
  const toggleMuted = useExperienceStore((s) => s.toggleMuted);

  const copy = DESTINATION_FLIGHT_COPY[destinationId];
  const dpr: [number, number] =
    quality === 'bajo' ? [1, 1] : quality === 'medio' ? [1, 1.25] : [1, 1.5];

  const elapsedRef = useRef<number>(0);
  const lookOffsetRef = useRef<PassengerLookState>({ yaw: 0, pitch: 0 });
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originYaw: 0,
    originPitch: 0,
  });

  const [sceneReady, setSceneReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hasCustomLook, setHasCustomLook] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [hudState, setHudState] = useState<FlightSampleState>(() =>
    sampleFlightTimeline(0, reducedMotion),
  );

  // Reiniciar estado si cambia el destino
  useEffect(() => {
    elapsedRef.current = 0;
    lookOffsetRef.current = { yaw: 0, pitch: 0 };
    setHasCustomLook(false);
    setPaused(false);
    setHudState(sampleFlightTimeline(0, reducedMotion));
  }, [destinationId, reducedMotion]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleHudSync = useCallback((sample: FlightSampleState) => {
    setHudState(sample);
  }, []);

  const handleTimelineComplete = useCallback(() => {
    // Dar 1.2s para leer el mensaje de bienvenida antes de entrar al destino
    window.setTimeout(() => {
      onComplete();
    }, 1200);
  }, [onComplete]);

  const handleRestart = useCallback(() => {
    elapsedRef.current = 0;
    lookOffsetRef.current = { yaw: 0, pitch: 0 };
    setHasCustomLook(false);
    setPaused(false);
    setHudState(sampleFlightTimeline(0, reducedMotion));
  }, [reducedMotion]);

  const handleResetLook = useCallback(() => {
    lookOffsetRef.current = { yaw: 0, pitch: 0 };
    setHasCustomLook(false);
  }, []);

  const handleJumpToPhase = useCallback(
    (targetPhase: Exclude<FlightPhase, 'LOADING' | 'COMPLETE'>) => {
      const t = getPhaseStartTime(targetPhase, reducedMotion) + 0.35;
      elapsedRef.current = t;
      setHudState(sampleFlightTimeline(t, reducedMotion));
    },
    [reducedMotion],
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!hudState.canLookAround) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originYaw: lookOffsetRef.current.yaw,
      originPitch: lookOffsetRef.current.pitch,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = (e.clientX - dragRef.current.startX) / Math.max(window.innerWidth, 320);
    const dy = (e.clientY - dragRef.current.startY) / Math.max(window.innerHeight, 320);

    const nextYaw = Math.max(
      -MAX_YAW,
      Math.min(MAX_YAW, dragRef.current.originYaw - dx * 2.1),
    );
    const nextPitch = Math.max(
      -MAX_PITCH,
      Math.min(MAX_PITCH, dragRef.current.originPitch - dy * 1.15),
    );
    lookOffsetRef.current = { yaw: nextYaw, pitch: nextPitch };
    if (Math.abs(nextYaw) > 0.04 || Math.abs(nextPitch) > 0.04) {
      setHasCustomLook(true);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  if (contextLost) {
    return (
      <div
        data-testid="flight-transition-overlay"
        data-flight-stage="fallback"
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#050E17] px-6 text-center text-[#F5F0E6]"
      >
        <Plane className="h-9 w-9 text-[#D9B77D]" aria-hidden="true" />
        <h2 className="font-display text-2xl">{copy.arrivalHeadline}</h2>
        <p className="max-w-md text-sm text-slate-300">
          El contexto gráfico WebGL se interrumpió temporalmente. Puedes ingresar
          directamente a la experiencia de {copy.countryName}.
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="rounded-full bg-[#D9B77D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
        >
          Ingresar a {copy.countryName}
        </button>
      </div>
    );
  }

  return (
    <AppErrorBoundary
      fallbackTitle={`Experiencia de vuelo 3D hacia ${copy.countryName}`}
      onReset={onComplete}
    >
      <div
        data-testid="flight-transition-overlay"
        data-flight-stage={sceneReady ? hudState.phase : 'LOADING'}
        role="dialog"
        aria-modal="true"
        aria-label={`Experiencia de vuelo 3D en tiempo real hacia ${copy.countryName}`}
        className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#050E17] text-[#F5F0E6] select-none ${
          hudState.canLookAround ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Escenario 3D WebGL a pantalla completa */}
        <div
          data-testid="flight-3d-canvas"
          className="absolute inset-0 h-full w-full"
        >
          <Canvas
            dpr={dpr}
            camera={{ fov: 56, near: 0.1, far: 1400, position: [-34, 11.5, -44] }}
            gl={{
              antialias: quality !== 'bajo',
              powerPreference: 'high-performance',
              alpha: false,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (ev: Event) => {
                ev.preventDefault();
                setContextLost(true);
              };
              canvas.addEventListener('webglcontextlost', onLost, { once: true });
            }}
          >
            <FlightScene
              destinationId={destinationId}
              quality={quality}
              reducedMotion={reducedMotion}
              paused={paused}
              activeSample={hudState}
              elapsedRef={elapsedRef}
              lookOffsetRef={lookOffsetRef}
              onHudSync={handleHudSync}
              onSceneReady={handleSceneReady}
              onTimelineComplete={handleTimelineComplete}
            />
          </Canvas>
        </div>

        {/* Pantalla de carga breve mientras inicializan los modelos 3D */}
        {!sceneReady && (
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#050E17]/95 text-center">
            <Plane className="h-8 w-8 animate-pulse text-[#D9B77D]" aria-hidden="true" />
            <p className="font-display text-lg tracking-wide text-[#F5F0E6]">
              Preparando aeronave 3D hacia {copy.countryName}…
            </p>
            <p className="text-xs text-slate-400">
              Renderizado tridimensional en tiempo real
            </p>
          </div>
        )}

        {/* Audio procedimental + narración diferenciada */}
        <FlightAudioController
          destinationId={destinationId}
          phase={sceneReady ? hudState.phase : 'LOADING'}
          speed={hudState.speed}
          muted={muted}
          volume={volume}
          paused={paused}
        />

        {/* HUD discreto y cinematográfico */}
        <FlightControls
          destinationId={destinationId}
          phase={sceneReady ? hudState.phase : 'LOADING'}
          phaseIndex={hudState.phaseIndex}
          totalProgress={hudState.totalProgress}
          canLookAround={hudState.canLookAround}
          hasCustomLook={hasCustomLook}
          paused={paused}
          muted={muted}
          onTogglePause={() => setPaused((p) => !p)}
          onToggleMute={toggleMuted}
          onRestart={handleRestart}
          onResetLook={handleResetLook}
          onSkip={onComplete}
          onJumpToPhase={handleJumpToPhase}
        />
      </div>
    </AppErrorBoundary>
  );
}
