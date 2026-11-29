import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useState,
  type ReactElement,
} from 'react';
import { Pause, Play } from 'lucide-react';
import { detectWebGLSupport } from '@/lib/geo';
import { useExperienceStore } from '@/stores/experienceStore';
import {
  AudioControls,
  BrandLogo,
  ExplorationMenu,
  FullscreenControl,
} from '@/components/ui';
import type { RoomId } from '@/content/schemas';

const EarthScene = lazy(() => import('@/components/globe/EarthScene'));

export interface TerminalRoomProps {
  onNavigate: (path: string) => void;
  activeRoomId: RoomId;
  visitedRooms: string[];
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}

export default function TerminalRoom({
  onNavigate,
  activeRoomId,
  visitedRooms,
  menuOpen,
  onMenuOpenChange,
}: TerminalRoomProps): ReactElement {
  const quality = useExperienceStore((s) => s.quality);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const [mounted, setMounted] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [flyingTo, setFlyingTo] = useState<'mexico' | 'peru' | null>(null);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    setMounted(true);
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const handleSelectDestination = useCallback(
    (id: 'mexico' | 'peru') => {
      if (flyingTo) return;
      setAutoRotate(false);
      setFlyingTo(id);
      const fadeDelay = reducedMotion ? 80 : 1050;
      window.setTimeout(() => {
        setFadingOut(true);
      }, fadeDelay);
    },
    [flyingTo, reducedMotion],
  );

  const handleSkipTransition = useCallback(() => {
    if (!flyingTo) return;
    onNavigate(`/sala/${flyingTo}`);
  }, [flyingTo, onNavigate]);

  const handleFlightComplete = useCallback(
    (id: 'mexico' | 'peru') => {
      onNavigate(`/sala/${id}`);
    },
    [onNavigate],
  );

  const handleContextLost = useCallback(() => {
    setWebglAvailable(false);
  }, []);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#02060D] select-none">
      {/* Escenario WebGL a pantalla completa: el planeta Tierra ES la página principal */}
      <div
        role="region"
        className="absolute inset-0 h-full w-full"
        aria-label="Planeta Tierra tridimensional interactivo"
      >
        {mounted && webglAvailable ? (
          <Suspense fallback={<div className="h-full w-full bg-[#02060D]" />}>
            <EarthScene
              quality={quality}
              reducedMotion={reducedMotion}
              autoRotate={autoRotate}
              flyingTo={flyingTo}
              onSelectDestination={handleSelectDestination}
              onFlightComplete={handleFlightComplete}
              onContextLost={handleContextLost}
            />
          </Suspense>
        ) : mounted && !webglAvailable ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-display text-xl text-[#F5F0E6]">
              WebGL no está disponible en este dispositivo
            </p>
            <p className="max-w-md text-sm text-[#C8C1B4]">
              Puedes recorrer los destinos y el sistema de información desde la
              vista alternativa accesible.
            </p>
            <a
              href="/sin-webgl"
              className="rounded-full border border-[#D9B77D] bg-[#D9B77D] px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522]"
            >
              Abrir vista alternativa
            </a>
          </div>
        ) : (
          <div className="h-full w-full bg-[#02060D]" />
        )}
      </div>

      {/* HUD superior flotante minimalista */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            if (!flyingTo) onNavigate('/');
          }}
          className="pointer-events-auto opacity-95 transition-opacity hover:opacity-100"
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

      {/* Overlay inferior minimalista: texto introductorio breve + controles discretos */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-start justify-between gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:px-8 sm:pb-7">
        <div className="max-w-sm space-y-1">
          <h1 className="font-display text-sm tracking-[0.22em] uppercase text-[#F5F0E6]/95 sm:text-base">
            Experiencias que inspiran
          </h1>
          <p className="text-xs tracking-wide text-[#C8C1B4]/85">
            {flyingTo
              ? `Iniciando travesía hacia ${flyingTo === 'mexico' ? 'México' : 'Perú'}…`
              : 'Explora el planeta y selecciona México o Perú para iniciar el viaje.'}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={Boolean(flyingTo)}
            onClick={() => handleSelectDestination('mexico')}
            className="rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/65 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5F0E6] backdrop-blur-md transition-colors hover:border-[#E59A5C] hover:text-[#E59A5C] disabled:opacity-40 cursor-pointer"
          >
            México
          </button>
          <button
            type="button"
            disabled={Boolean(flyingTo)}
            onClick={() => handleSelectDestination('peru')}
            className="rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/65 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F5F0E6] backdrop-blur-md transition-colors hover:border-[#D9B77D] hover:text-[#D9B77D] disabled:opacity-40 cursor-pointer"
          >
            Perú
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            aria-pressed={!autoRotate}
            aria-label={
              autoRotate
                ? 'Pausar rotación del planeta'
                : 'Reanudar rotación del planeta'
            }
            title={autoRotate ? 'Pausar rotación' : 'Reanudar rotación'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/65 text-[#C8C1B4] backdrop-blur-md transition-colors hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
          >
            {autoRotate ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Velo cinematográfico aéreo de transición con nombre del destino y opción de omitir */}
      <div
        aria-live="polite"
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,rgba(20,44,68,0.88)_0%,rgba(2,6,13,0.98)_70%)] transition-opacity duration-500 ${
          fadingOut
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        {flyingTo && (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#D9B77D]">
              {flyingTo === 'mexico'
                ? 'Entre culturas y tradiciones'
                : 'Un viaje hacia la historia de los Incas'}
            </p>
            <p className="font-display text-3xl tracking-[0.12em] uppercase text-[#F5F0E6] sm:text-5xl">
              {flyingTo === 'mexico' ? 'México Mágico' : 'Perú Ancestral'}
            </p>
          </>
        )}
      </div>

      {flyingTo && (
        <button
          type="button"
          onClick={handleSkipTransition}
          className="fixed bottom-6 right-6 z-50 rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/80 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
        >
          Omitir transición
        </button>
      )}
    </div>
  );
}
