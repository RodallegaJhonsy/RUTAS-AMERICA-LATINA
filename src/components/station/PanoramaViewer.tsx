import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Compass, Loader2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { VerifiedPanorama } from '@/content/schemas';
import '@photo-sphere-viewer/core/index.css';

export interface PanoramaViewerProps {
  panoramas: VerifiedPanorama[];
}

export default function PanoramaViewer({
  panoramas,
}: PanoramaViewerProps): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0);
  const panorama = panoramas[activeIndex] ?? panoramas[0]!;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<{
    destroy: () => void;
    zoom: (level: number) => void;
    getZoomLevel: () => number;
    animate: (options: {
      yaw: number;
      pitch: number;
      zoom?: number;
      speed: string | number;
    }) => void;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [panoramas]);

  useEffect(() => {
    let destroyed = false;

    async function mountViewer(): Promise<void> {
      if (!containerRef.current) return;
      setLoading(true);
      setError(null);

      try {
        const { Viewer } = await import('@photo-sphere-viewer/core');

        if (destroyed || !containerRef.current) return;

        const viewer = new Viewer({
          container: containerRef.current,
          panorama: panorama.src,
          defaultYaw: panorama.defaultYaw,
          defaultPitch: panorama.defaultPitch,
          navbar: false,
          loadingTxt: '',
        });

        viewerRef.current = viewer;

        viewer.addEventListener('ready', () => {
          if (!destroyed) setLoading(false);
        });
      } catch (err) {
        if (!destroyed) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo iniciar el visor panorámico 360°.',
          );
          setLoading(false);
        }
      }
    }

    void mountViewer();

    return () => {
      destroyed = true;
      const v = viewerRef.current;
      viewerRef.current = null;
      if (v) {
        try {
          v.destroy();
        } catch {
          // Ignorar errores de limpieza si el contexto WebGL ya se perdió
        }
      }
    };
  }, [panorama]);

  const handleZoom = (delta: number) => {
    const v = viewerRef.current;
    if (!v) return;
    const next = Math.max(0, Math.min(100, v.getZoomLevel() + delta));
    v.zoom(next);
  };

  const handleResetView = () => {
    const v = viewerRef.current;
    if (!v) return;
    v.animate({
      yaw: panorama.defaultYaw,
      pitch: panorama.defaultPitch,
      zoom: 50,
      speed: '4rpm',
    });
  };

  return (
    <div
      data-testid="panorama-360-viewer"
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`Vista panorámica 360° libre — ${panorama.title}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#050E17]/80">
          <Loader2
            className="h-7 w-7 animate-spin text-[#D9B77D]"
            aria-hidden="true"
          />
          <p className="text-xs uppercase tracking-[0.2em] text-[#F5F0E6]">
            Cargando panorámica 360° auténtica…
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#050E17]/90 px-6 text-center">
          <Compass className="h-7 w-7 text-[#D9B77D]" aria-hidden="true" />
          <p className="font-display text-base text-[#F5F0E6]">
            No fue posible cargar la panorámica 360°
          </p>
          <p className="max-w-md text-xs text-[#C8C1B4]">{error}</p>
        </div>
      )}

      {/* Selector de panorámicas si la estación cuenta con varias vistas 360° verificadas */}
      {panoramas.length > 1 && !loading && !error && (
        <div
          role="group"
          aria-label="Cambiar panorámica 360°"
          className="absolute left-5 top-20 z-20 flex flex-wrap gap-1.5 sm:left-8"
        >
          {panoramas.map((p, idx) => (
            <button
              key={p.resourceId}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-pressed={idx === activeIndex}
              className={`rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md transition-colors cursor-pointer ${
                idx === activeIndex
                  ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
                  : 'border-[#F5F0E6]/25 bg-[#050E17]/70 text-[#F5F0E6] hover:border-[#D9B77D]'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Controles minimalistas de exploración 360° libre */}
      {!loading && !error && (
        <div className="absolute right-5 top-1/2 z-20 -translate-y-1/2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(18)}
            aria-label="Acercar vista panorámica"
            title="Acercar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-18)}
            aria-label="Alejar vista panorámica"
            title="Alejar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Restablecer vista 360°"
            title="Restablecer vista"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute top-20 right-6 z-10 hidden sm:block rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/70 px-3 py-1 text-[10px] tracking-wide text-[#C8C1B4] backdrop-blur-md">
        360° libre · Arrastra para rotar · {panorama.credit} ({panorama.license})
      </div>
    </div>
  );
}
