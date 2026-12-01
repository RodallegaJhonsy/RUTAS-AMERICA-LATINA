import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { Plane, Sparkles } from 'lucide-react';
import { GLOBE_DESTINATIONS, detectWebGLSupport } from '@/lib/geo';
import { audioService } from '@/experience/audioService';
import { useExperienceStore } from '@/stores/experienceStore';
import {
  AudioControls,
  BrandLogo,
  FullscreenControl,
} from '@/components/ui';

const EarthScene = lazy(() => import('@/components/globe/EarthScene'));

export interface TerminalRoomProps {
  onNavigate: (path: string) => void;
}

export default function TerminalRoom({
  onNavigate,
}: TerminalRoomProps): ReactElement {
  const quality = useExperienceStore((s) => s.quality);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const toggleReducedMotion = useExperienceStore((s) => s.toggleReducedMotion);

  const [mounted, setMounted] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [flyingTo, setFlyingTo] = useState<'mexico' | 'peru' | null>(null);
  const [fadingOut, setFadingOut] = useState(false);

  const fadeTimerRef = useRef<number | null>(null);
  const rotationAngleRef = useRef<number>(0);
  const markerHoveredRef = useRef<boolean>(false);
  const markerRefs = useRef<Record<'mexico' | 'peru', HTMLButtonElement | null>>({
    mexico: null,
    peru: null,
  });

  useEffect(() => {
    setMounted(true);
    setWebglAvailable(detectWebGLSupport());
    setFlyingTo(null);
    setFadingOut(false);

    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      document.body.style.cursor = 'auto';
    };
  }, []);

  const handleSelectDestination = useCallback(
    (id: 'mexico' | 'peru') => {
      if (flyingTo) return;
      setFlyingTo(id);
      audioService.playTransitionCue('flight');
      const alreadyFlew =
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem(`ral-flight-${id}`) === '1';
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(`ral-flight-${id}`, '1');
      }
      const fadeDelay = reducedMotion ? 80 : alreadyFlew ? 420 : 920;
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
      fadeTimerRef.current = window.setTimeout(() => {
        setFadingOut(true);
        fadeTimerRef.current = null;
      }, fadeDelay);
    },
    [flyingTo, reducedMotion],
  );

  const handleFlightComplete = useCallback(
    (id: 'mexico' | 'peru') => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      onNavigate(`/sala/${id}`);
    },
    [onNavigate],
  );

  const handleSkipTransition = useCallback(() => {
    if (!flyingTo) return;
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    onNavigate(`/sala/${flyingTo}`);
  }, [flyingTo, onNavigate]);

  const handleContextLost = useCallback(() => {
    setWebglAvailable(false);
  }, []);

  const handleRotationTick = useCallback((angleRad: number) => {
    rotationAngleRef.current = angleRad;
    const container = document.getElementById('earth-stage-root');
    if (container) {
      container.dataset.earthRotation = angleRad.toFixed(4);
    }
  }, []);

  return (
    <div
      id="earth-stage-root"
      data-earth-rotation="0"
      className="relative h-dvh w-screen overflow-hidden bg-[#02060D] select-none"
    >
      {/* Escenario WebGL a pantalla completa */}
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
              flyingTo={flyingTo}
              markerRefs={markerRefs}
              markerHoveredRef={markerHoveredRef}
              onRotationTick={handleRotationTick}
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

      {/* Marcadores geográficos proyectados directamente sobre el planeta (mecanismo principal de navegación) */}
      {mounted && webglAvailable && (
        <div
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
          aria-label="Marcadores geográficos sobre el planeta Tierra"
        >
          {GLOBE_DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              ref={(el) => {
                markerRefs.current[dest.id] = el;
              }}
              type="button"
              data-testid={`globe-marker-${dest.id}`}
              disabled={Boolean(flyingTo)}
              onMouseEnter={() => {
                markerHoveredRef.current = true;
              }}
              onMouseLeave={() => {
                markerHoveredRef.current = false;
              }}
              onFocus={() => {
                markerHoveredRef.current = true;
              }}
              onBlur={() => {
                markerHoveredRef.current = false;
              }}
              onClick={() => {
                markerHoveredRef.current = false;
                handleSelectDestination(dest.id);
              }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                opacity: 0,
                pointerEvents: 'none',
                transition: 'opacity 180ms ease',
              }}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F5F0E6]/40 bg-[#050E17]/78 px-3 py-1 text-[11px] font-medium tracking-[0.16em] uppercase text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:bg-[#081522]/92 hover:text-[#D9B77D] cursor-pointer shadow-[0_4px_18px_rgba(0,0,0,0.6)]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: dest.accentColor }}
                aria-hidden="true"
              />
              <span>{dest.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* HUD superior flotante minimalista: solo logotipo compacto + sonido, pantalla completa y accesibilidad */}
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
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={
              reducedMotion
                ? 'Desactivar movimiento reducido'
                : 'Activar movimiento reducido'
            }
            title="Reducir movimiento"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[3px] border bg-[#081522]/85 transition-colors cursor-pointer ${reducedMotion
              ? 'border-[#D9B77D] text-[#D9B77D]'
              : 'border-[#D9B77D]/25 text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6]'
              }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Texto introductorio breve (sin botones redundantes) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-5 pb-5 sm:px-8 sm:pb-7">
        <div className="max-w-sm space-y-1">
          <h1 className="font-display text-sm tracking-[0.22em] uppercase text-[#F5F0E6]/95 sm:text-base">
            Experiencias que inspiran
          </h1>
          <p className="text-xs tracking-wide text-[#C8C1B4]/85">
            {flyingTo
              ? `Iniciando travesía hacia ${flyingTo === 'mexico' ? 'México' : 'Perú'}…`
              : 'Explora el planeta y selecciona México o Perú directamente sobre el mapa.'}
          </p>
        </div>
      </div>

      {/* Velo cinematográfico aéreo de transición con vista de vuelo, nubes, ruta y opción de omitir */}
      <div
        data-testid="flight-transition-overlay"
        aria-live="polite"
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(18,44,72,0.92)_0%,rgba(2,6,13,0.99)_74%)] transition-opacity duration-500 ${
          fadingOut
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        {flyingTo && (
          <>
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="flight-clouds pointer-events-none absolute inset-0"
              />
            )}
            {/* Marco sutil de ventana aérea y ruta animada */}
            <div className="relative z-10 flex flex-col items-center gap-3 rounded-[28px] border border-[#D9B77D]/35 bg-[#050E17]/65 px-8 py-7 text-center backdrop-blur-md shadow-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B77D]/45 bg-[#081522]/85 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9B77D]">
                <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Vuelo panorámico ·{' '}
                  {flyingTo === 'mexico' ? 'Rumbo Norte (MX)' : 'Rumbo Andino (PE)'}
                </span>
              </div>

              <svg
                viewBox="0 0 260 36"
                className="h-9 w-60 opacity-90"
                aria-hidden="true"
              >
                <path
                  d="M16 28 Q130 2 244 24"
                  fill="none"
                  stroke="#D9B77D"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <circle cx="16" cy="28" r="3" fill="#F5F0E6" />
                <circle cx="244" cy="24" r="4" fill="#D9B77D" />
              </svg>

              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#D9B77D]">
                {flyingTo === 'mexico'
                  ? 'Entre culturas y tradiciones'
                  : 'Un viaje hacia la historia de los Incas'}
              </p>
              <p className="font-display text-3xl tracking-[0.12em] uppercase text-[#F5F0E6] sm:text-5xl">
                {flyingTo === 'mexico' ? 'México Mágico' : 'Perú Ancestral'}
              </p>
              <p className="text-[10px] tracking-wider text-[#C8C1B4]/80">
                Ambientación aérea · Simulación académica
              </p>
            </div>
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
