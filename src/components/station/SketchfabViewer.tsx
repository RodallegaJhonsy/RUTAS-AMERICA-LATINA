import { useEffect, useState, type ReactElement } from 'react';
import { Box, ExternalLink, Info, WifiOff } from 'lucide-react';
import type { VerifiedModel3D } from '@/content/schemas';

export interface SketchfabViewerProps {
  model: VerifiedModel3D;
}

export default function SketchfabViewer({
  model,
}: SketchfabViewerProps): ReactElement {
  const isOfflineConfig = import.meta.env.PUBLIC_OFFLINE_MODE === 'true';
  const [activated, setActivated] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setActivated(false);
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

  const unavailableOffline = isOfflineConfig || !online;
  const embedSrc = `https://sketchfab.com/models/${model.uid}/embed?autostart=1&ui_theme=dark&ui_hint=2&dnt=1`;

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

        <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center gap-4 px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 px-3.5 py-1 text-[11px] uppercase tracking-[0.2em] text-[#D9B77D]">
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {model.isScaleModel
                ? 'Maqueta patrimonial 3D'
                : 'Modelo 3D fotogramétrico'}
            </span>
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
                Visor 3D externo no disponible en modo sin conexión (mostrando
                alternativa local).
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActivated(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#D9B77D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#081522] transition-colors hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>Cargar modelo 3D interactivo</span>
              </button>
              <a
                href={model.viewerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 px-4 py-2.5 text-xs text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D]"
              >
                <span>Ver en Sketchfab</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          <p className="inline-flex items-center gap-1.5 text-[11px] text-[#C8C1B4]/80">
            <Info className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            <span>
              Carga bajo demanda para preservar memoria gráfica y rendimiento.
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`Visor 3D interactivo — ${model.title}`}
    >
      <iframe
        title={model.title}
        src={embedSrc}
        className="h-full w-full border-0"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
      />
      <div className="pointer-events-none absolute top-20 right-6 z-10 hidden sm:flex items-center gap-2 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/80 px-3.5 py-1 text-[10px] text-[#C8C1B4] backdrop-blur-md">
        <span>
          {model.title} · {model.author} ({model.license})
        </span>
      </div>
    </div>
  );
}
