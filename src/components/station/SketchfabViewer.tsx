import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  Box,
  ExternalLink,
  Info,
  Maximize2,
  RotateCcw,
  WifiOff,
} from 'lucide-react';
import type { VerifiedModel3D } from '@/content/schemas';

interface SketchfabApi {
  start: () => void;
  addEventListener: (event: string, cb: () => void) => void;
  recenterCamera: (cb?: () => void) => void;
}

declare global {
  interface Window {
    Sketchfab?: new (
      version: string,
      iframe: HTMLIFrameElement,
    ) => {
      init: (uid: string, options: Record<string, unknown>) => void;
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
}

/**
 * Visor orbital de modelos 3D patrimoniales autorizados en Sketchfab.
 * Exclusivamente observación orbital (ratón/táctil), restablecer cámara y pantalla completa.
 */
export default function SketchfabViewer({
  model,
}: SketchfabViewerProps): ReactElement {
  const isOfflineConfig = import.meta.env.PUBLIC_OFFLINE_MODE === 'true';
  const [activated, setActivated] = useState(false);
  const [online, setOnline] = useState(true);
  const [apiReady, setApiReady] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const apiRef = useRef<SketchfabApi | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActivated(false);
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
  }, [model.uid]);

  useEffect(() => {
    if (!activated || !iframeRef.current || apiRef.current) return;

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
  }, [activated, model.uid]);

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

  const unavailableOffline = isOfflineConfig || !online;

  if (!activated || unavailableOffline) {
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
            <span>Modelo 3D fotogramétrico · Observación orbital</span>
          </div>

          <h2 className="font-display text-2xl text-[#F5F0E6] sm:text-3xl">
            {model.title}
          </h2>

          <p className="text-xs leading-relaxed text-[#C8C1B4]">
            Autoría: <strong className="text-[#F5F0E6]">{model.author}</strong>{' '}
            · {model.license}. {model.note}
          </p>

          {unavailableOffline ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2B15B]/45 bg-[#050E17]/85 px-4 py-2 text-xs text-[#F7DFB0]">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Visor 3D externo no disponible sin conexión (mostrando vista local).
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActivated(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#D9B77D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] transition-colors hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>Observar modelo</span>
              </button>
              <a
                href={model.viewerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/70 px-4 py-2.5 text-xs text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6]"
              >
                <span>Ver en Sketchfab</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          <p className="inline-flex items-center gap-1.5 text-[11px] text-[#C8C1B4]/80">
            <Info className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            <span>
              Carga bajo demanda. Arrastra con el ratón o pantalla táctil para rotar y acercar.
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

      <div className="absolute left-5 top-20 z-20 flex flex-wrap items-center gap-1.5 sm:left-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/84 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#D9B77D] backdrop-blur-md">
          <Box className="h-3 w-3" aria-hidden="true" />
          <span>Observar modelo</span>
        </span>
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

      <div className="pointer-events-none absolute top-20 right-6 z-10 hidden lg:flex items-center gap-2 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/80 px-3.5 py-1 text-[10px] text-[#C8C1B4] backdrop-blur-md">
        <span>
          {model.title} · {model.author} ({model.license})
        </span>
      </div>
    </div>
  );
}
