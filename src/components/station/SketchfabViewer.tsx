import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  Box,
  Compass,
  ExternalLink,
  Footprints,
  Info,
  Maximize2,
  RotateCcw,
  Sun,
  WifiOff,
} from 'lucide-react';
import type { VerifiedModel3D } from '@/content/schemas';
import type { GraphicsQuality } from '@/stores/experienceStore';

const WalkableMonumentScene = lazy(() => import('./WalkableMonumentScene'));
const KukulcanLightLab = lazy(() => import('./KukulcanLightLab'));

interface SketchfabApi {
  start: () => void;
  addEventListener: (event: string, cb: () => void) => void;
  recenterCamera: (cb?: () => void) => void;
  getCameraLookAt: (
    cb: (err: unknown, camera: { position: number[]; target: number[] }) => void,
  ) => void;
  setCameraLookAt: (
    position: number[],
    target: number[],
    duration?: number,
  ) => void;
}

declare global {
  interface Window {
    Sketchfab?: new (
      version: string,
      iframe: HTMLIFrameElement,
    ) => {
      init: (
        uid: string,
        options: Record<string, unknown>,
      ) => void;
    };
  }
}

function loadSketchfabApiScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.Sketchfab) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-sketchfab-api="true"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('API error')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
    script.async = true;
    script.dataset.sketchfabApi = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('No se pudo cargar Sketchfab API'));
    document.head.appendChild(script);
  });
}

export interface SketchfabViewerProps {
  model: VerifiedModel3D;
  stationSlug?: string;
  quality?: GraphicsQuality;
}

type ModelSubMode = 'landing' | 'orbital' | 'free-camera' | 'first-person' | 'kukulcan-light';

export default function SketchfabViewer({
  model,
  stationSlug,
  quality = 'medio',
}: SketchfabViewerProps): ReactElement {
  const isOfflineConfig = import.meta.env.PUBLIC_OFFLINE_MODE === 'true';
  const [subMode, setSubMode] = useState<ModelSubMode>('landing');
  const [online, setOnline] = useState(true);
  const [apiReady, setApiReady] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const apiRef = useRef<SketchfabApi | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const supportsFirstPerson = stationSlug === 'ollantaytambo';
  const supportsKukulcanLight = stationSlug === 'chichen-itza';

  useEffect(() => {
    setSubMode('landing');
    setApiReady(false);
    apiRef.current = null;
    if (typeof navigator !== 'undefined') {
      setOnline(navigator.onLine);
    }
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [model.uid, stationSlug]);

  // Inicializar Sketchfab Viewer API cuando se activa el visor orbital o cámara libre
  useEffect(() => {
    if (subMode !== 'orbital' && subMode !== 'free-camera') return;
    if (!iframeRef.current) return;
    if (apiRef.current) return;

    let cancelled = false;
    setApiReady(false);

    void loadSketchfabApiScript()
      .then(() => {
        if (cancelled || !iframeRef.current || !window.Sketchfab) return;
        const client = new window.Sketchfab('1.12.1', iframeRef.current);
        client.init(model.uid, {
          autostart: 1,
          ui_theme: 'dark',
          ui_hint: 2,
          dnt: 1,
          camera: 1,
          success: (api: SketchfabApi) => {
            if (cancelled) return;
            apiRef.current = api;
            api.start();
            api.addEventListener('viewerready', () => {
              if (!cancelled) setApiReady(true);
            });
          },
          error: () => {
            if (!cancelled) setApiReady(false);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setApiReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [subMode, model.uid]);

  // Desplazamiento de cámara libre vía Sketchfab API (WASD / flechas)
  const moveFreeCamera = useCallback((forward: number, right: number) => {
    const api = apiRef.current;
    if (!api) return;
    api.getCameraLookAt((err, cam) => {
      if (err || !cam?.position || !cam?.target) return;
      const [px = 0, py = 0, pz = 0] = cam.position;
      const [tx = 0, ty = 0, tz = 0] = cam.target;
      const fx = tx - px;
      const fy = ty - py;
      const fz = tz - pz;
      const dist = Math.hypot(fx, fy, fz) || 1;
      const step = Math.max(0.35, dist * 0.14);
      const nfx = fx / dist;
      const nfz = fz / dist;
      // Vector derecho en plano XZ
      const rx = -nfz;
      const rz = nfx;

      const dx = (nfx * forward + rx * right) * step;
      const dz = (nfz * forward + rz * right) * step;

      api.setCameraLookAt(
        [px + dx, py, pz + dz],
        [tx + dx, ty, tz + dz],
        0.35,
      );
    });
  }, []);

  useEffect(() => {
    if (subMode !== 'free-camera' || !apiReady) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') moveFreeCamera(1, 0);
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') moveFreeCamera(-1, 0);
      else if (e.code === 'KeyA' || e.code === 'ArrowLeft') moveFreeCamera(0, -1);
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') moveFreeCamera(0, 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subMode, apiReady, moveFreeCamera]);

  const handleRecenter = () => {
    apiRef.current?.recenterCamera();
  };

  const handleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (wrapperRef.current.requestFullscreen) {
      void wrapperRef.current.requestFullscreen();
    }
  };

  if (subMode === 'first-person' && supportsFirstPerson) {
    return (
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#050E17] text-xs uppercase tracking-[0.2em] text-[#D9B77D]">
            Iniciando exploración 3D en primera persona…
          </div>
        }
      >
        <WalkableMonumentScene
          quality={quality}
          onExit={() => setSubMode('landing')}
        />
      </Suspense>
    );
  }

  if (subMode === 'kukulcan-light' && supportsKukulcanLight) {
    return (
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#050E17] text-xs uppercase tracking-[0.2em] text-[#D9B77D]">
            Iniciando simulación solar didáctica…
          </div>
        }
      >
        <KukulcanLightLab
          quality={quality}
          onExit={() => setSubMode('landing')}
        />
      </Suspense>
    );
  }

  const unavailableOffline = isOfflineConfig || !online;

  if (subMode === 'landing' || unavailableOffline) {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#050E17]"
        role="region"
        aria-label={`Modelo 3D patrimonial — ${model.title}`}
      >
        <img
          src={model.posterSrc}
          alt={model.title}
          className="absolute inset-0 h-full w-full object-cover opacity-40 scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#050E17] via-[#050E17]/65 to-[#050E17]/50"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-4 px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 px-3.5 py-1 text-[11px] uppercase tracking-[0.2em] text-[#D9B77D]">
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {model.isScaleModel
                ? 'Maqueta patrimonial 3D · Observación orbital'
                : 'Modelo 3D fotogramétrico · Orbital y cámara libre'}
            </span>
          </div>

          <h2 className="font-display text-2xl text-[#F5F0E6] sm:text-3xl">
            {model.title}
          </h2>

          <p className="text-xs leading-relaxed text-[#C8C1B4]">
            Autoría: <strong className="text-[#F5F0E6]">{model.author}</strong>{' '}
            · {model.license}. {model.note}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {supportsFirstPerson && (
              <button
                type="button"
                data-testid="launch-first-person-3d"
                onClick={() => setSubMode('first-person')}
                className="inline-flex items-center gap-2 rounded-full bg-[#D9B77D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] transition-colors hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Footprints className="h-4 w-4" aria-hidden="true" />
                <span>Explorar en primera persona (piloto)</span>
              </button>
            )}

            {supportsKukulcanLight && (
              <button
                type="button"
                data-testid="launch-kukulcan-light"
                onClick={() => setSubMode('kukulcan-light')}
                className="inline-flex items-center gap-2 rounded-full bg-[#D9B77D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] transition-colors hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Simulación de luz (equinoccio)</span>
              </button>
            )}

            {unavailableOffline ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2B15B]/45 bg-[#050E17]/85 px-4 py-2 text-xs text-[#F7DFB0]">
                <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Visor Sketchfab externo no disponible sin conexión.
                </span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setSubMode('orbital')}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                    supportsFirstPerson || supportsKukulcanLight
                      ? 'border border-[#D9B77D]/60 bg-[#050E17]/80 text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D]'
                      : 'bg-[#D9B77D] text-[#081522] hover:bg-[#E7CCA0]'
                  }`}
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>Observar modelo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSubMode('free-camera')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
                  <span>Explorar libremente</span>
                </button>
                <a
                  href={model.viewerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/70 px-3.5 py-2 text-xs text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6]"
                >
                  <span>Sketchfab</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </>
            )}
          </div>

          <p className="inline-flex items-center gap-1.5 text-[11px] text-[#C8C1B4]/80">
            <Info className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            <span>
              Carga bajo demanda para preservar memoria gráfica. Los visores
              orbitales externos no simulan caminata con colisiones.
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`Visor 3D interactivo — ${model.title}`}
    >
      <iframe
        ref={iframeRef}
        title={model.title}
        src=""
        className="h-full w-full border-0"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
      />

      {/* Controles integrados del visor 3D */}
      <div className="absolute left-5 top-20 z-20 flex flex-wrap items-center gap-1.5 sm:left-8">
        <button
          type="button"
          onClick={() => setSubMode('orbital')}
          aria-pressed={subMode === 'orbital'}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-md cursor-pointer ${
            subMode === 'orbital'
              ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
              : 'border-[#F5F0E6]/25 bg-[#050E17]/80 text-[#F5F0E6] hover:border-[#D9B77D]'
          }`}
        >
          <Box className="h-3 w-3" aria-hidden="true" />
          <span>Observar modelo</span>
        </button>
        <button
          type="button"
          onClick={() => setSubMode('free-camera')}
          aria-pressed={subMode === 'free-camera'}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-md cursor-pointer ${
            subMode === 'free-camera'
              ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
              : 'border-[#F5F0E6]/25 bg-[#050E17]/80 text-[#F5F0E6] hover:border-[#D9B77D]'
          }`}
        >
          <Compass className="h-3 w-3" aria-hidden="true" />
          <span>Explorar libremente</span>
        </button>
        {supportsFirstPerson && (
          <button
            type="button"
            onClick={() => setSubMode('first-person')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#D9B77D] backdrop-blur-md hover:bg-[#D9B77D] hover:text-[#081522] cursor-pointer"
          >
            <Footprints className="h-3 w-3" aria-hidden="true" />
            <span>Primera persona</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleRecenter}
          disabled={!apiReady}
          aria-label="Restablecer cámara"
          className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
          <span>Restablecer cámara</span>
        </button>
        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Pantalla completa del modelo 3D"
          className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
        >
          <Maximize2 className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
          <span className="hidden sm:inline">Pantalla completa</span>
        </button>
      </div>

      {subMode === 'free-camera' && apiReady && (
        <div className="pointer-events-none absolute bottom-24 left-5 z-20 hidden sm:block rounded-full border border-[#D9B77D]/40 bg-[#050E17]/82 px-3.5 py-1 text-[10px] text-[#E7CCA0] backdrop-blur-md sm:left-8">
          Cámara libre activa · Usa W A S D o flechas para desplazar la vista y
          arrastra para rotar
        </div>
      )}

      <div className="pointer-events-none absolute top-20 right-6 z-10 hidden lg:flex items-center gap-2 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/80 px-3.5 py-1 text-[10px] text-[#C8C1B4] backdrop-blur-md">
        <span>
          {model.title} · {model.author} ({model.license})
        </span>
      </div>
    </div>
  );
}
