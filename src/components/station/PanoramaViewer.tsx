import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  Compass,
  Loader2,
  MapPin,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PanoramaProjection, VerifiedPanorama } from '@/content/schemas';
import '@photo-sphere-viewer/core/index.css';

export interface PanoramaViewerProps {
  panoramas: VerifiedPanorama[];
  initialPanoramaId?: string | null;
}

const PROJECTION_LABELS: Record<PanoramaProjection, string> = {
  'spherical-360': 'Panorama esférico 360° × 180°',
  'horizontal-360': 'Panorama horizontal 360°',
  partial: 'Panorama parcial',
};

/**
 * Visor panorámico local 100 % basado en Photo Sphere Viewer (ratón y pantalla táctil).
 * Soporta panorámicas esféricas 360° × 180°, panorámicas horizontales 360° y panorámicas
 * parciales mediante `panoData` oficial, sin deformar imágenes ni depender de iframes de 360Cities.
 */
export default function PanoramaViewer({
  panoramas,
  initialPanoramaId,
}: PanoramaViewerProps): ReactElement {
  const [activeId, setActiveId] = useState<string>(
    initialPanoramaId && panoramas.some((p) => p.resourceId === initialPanoramaId)
      ? initialPanoramaId
      : (panoramas[0]?.resourceId ?? ''),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    if (
      initialPanoramaId &&
      panoramas.some((p) => p.resourceId === initialPanoramaId)
    ) {
      setActiveId(initialPanoramaId);
    } else if (!panoramas.some((p) => p.resourceId === activeId)) {
      setActiveId(panoramas[0]?.resourceId ?? '');
    }
  }, [panoramas, initialPanoramaId, activeId]);

  const activePanorama =
    panoramas.find((p) => p.resourceId === activeId) ?? panoramas[0]!;
  const projection: PanoramaProjection =
    activePanorama.projection ?? 'spherical-360';

  useEffect(() => {
    let destroyed = false;

    async function mountLocalPsv(): Promise<void> {
      if (!containerRef.current) return;
      setLoading(true);
      setError(null);

      try {
        const { Viewer } = await import('@photo-sphere-viewer/core');
        if (destroyed || !containerRef.current) return;

        const viewer = new Viewer({
          container: containerRef.current,
          panorama: activePanorama.src,
          ...(activePanorama.panoData ? { panoData: activePanorama.panoData } : {}),
          defaultYaw: activePanorama.defaultYaw,
          defaultPitch: activePanorama.defaultPitch,
          defaultZoomLvl: projection === 'spherical-360' ? 50 : 65,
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
              : 'No se pudo cargar la panorámica.',
          );
          setLoading(false);
        }
      }
    }

    void mountLocalPsv();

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
  }, [activePanorama, projection]);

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
      yaw: activePanorama.defaultYaw,
      pitch: activePanorama.defaultPitch,
      zoom: projection === 'spherical-360' ? 50 : 65,
      speed: '4rpm',
    });
  };

  return (
    <div
      data-testid="panorama-360-viewer"
      data-active-panorama={activePanorama.resourceId}
      data-panorama-projection={projection}
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`${PROJECTION_LABELS[projection]} — ${activePanorama.title}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#050E17]/80">
          <Loader2
            className="h-7 w-7 animate-spin text-[#D9B77D]"
            aria-hidden="true"
          />
          <p className="text-xs uppercase tracking-[0.2em] text-[#F5F0E6]">
            Cargando {PROJECTION_LABELS[projection].toLowerCase()}…
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#050E17]/90 px-6 text-center">
          <Compass className="h-7 w-7 text-[#D9B77D]" aria-hidden="true" />
          <p className="font-display text-base text-[#F5F0E6]">
            No fue posible cargar la panorámica
          </p>
          <p className="max-w-md text-xs text-[#C8C1B4]">{error}</p>
        </div>
      )}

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

      {/* Selector visual de perspectivas panorámicas locales */}
      {panoramas.length > 1 && (
        <div
          data-testid="panorama-perspective-selector"
          role="group"
          aria-label="Perspectivas panorámicas disponibles"
          className="absolute left-5 top-20 z-20 flex max-w-[calc(100vw-2.5rem)] flex-wrap items-center gap-1.5 sm:left-8"
        >
          {panoramas.map((p, idx) => {
            const active = p.resourceId === activePanorama.resourceId;
            return (
              <button
                key={p.resourceId}
                type="button"
                data-testid={`pano-option-${idx}`}
                onClick={() => setActiveId(p.resourceId)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md transition-colors cursor-pointer ${
                  active
                    ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
                    : 'border-[#F5F0E6]/25 bg-[#050E17]/78 text-[#F5F0E6] hover:border-[#D9B77D]'
                }`}
              >
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{p.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Identificación clara del tipo de proyección y atribución */}
      <div className="pointer-events-none absolute bottom-20 right-6 z-10 hidden lg:block rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/78 px-3 py-1 text-[10px] tracking-wide text-[#C8C1B4] backdrop-blur-md">
        {PROJECTION_LABELS[projection]} · {activePanorama.credit} (
        {activePanorama.license})
      </div>
    </div>
  );
}
