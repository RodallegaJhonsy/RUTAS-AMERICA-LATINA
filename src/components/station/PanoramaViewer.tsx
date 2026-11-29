import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Compass, Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import type { StationHotspot, VerifiedPanorama } from '@/content/schemas';
import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';

export interface PanoramaViewerProps {
  panorama: VerifiedPanorama;
  hotspots: StationHotspot[];
  showHotspots?: boolean;
  onSelectHotspot: (hotspot: StationHotspot) => void;
}

export default function PanoramaViewer({
  panorama,
  hotspots,
  showHotspots = true,
  onSelectHotspot,
}: PanoramaViewerProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<{
    destroy: () => void;
    zoom: (level: number) => void;
    getZoomLevel: () => number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let destroyed = false;

    async function mountViewer(): Promise<void> {
      if (!containerRef.current) return;
      setLoading(true);
      setError(null);

      try {
        const [{ Viewer }, { MarkersPlugin }] = await Promise.all([
          import('@photo-sphere-viewer/core'),
          import('@photo-sphere-viewer/markers-plugin'),
        ]);

        if (destroyed || !containerRef.current) return;

        const markers = showHotspots
          ? hotspots.map((h, idx) => ({
              id: h.id,
              position: {
                yaw: typeof h.yaw === 'number' ? h.yaw : idx * 1.1 - 0.5,
                pitch: typeof h.pitch === 'number' ? h.pitch : 0.04,
              },
              html: `<button type="button" class="psv-custom-pin" aria-label="Punto de interés ${idx + 1}: ${h.title}"><span></span></button>`,
              tooltip: h.title,
              size: { width: 30, height: 30 },
            }))
          : [];

        const viewer = new Viewer({
          container: containerRef.current,
          panorama: panorama.src,
          defaultYaw: panorama.defaultYaw,
          defaultPitch: panorama.defaultPitch,
          navbar: false,
          plugins: [[MarkersPlugin, { markers }]],
          loadingTxt: '',
        });

        viewerRef.current = viewer;

        viewer.addEventListener('ready', () => {
          if (!destroyed) setLoading(false);
        });

        const markersPlugin = viewer.getPlugin(MarkersPlugin);
        if (markersPlugin && showHotspots) {
          markersPlugin.addEventListener('select-marker', (e) => {
            const match = hotspots.find((h) => h.id === e.marker.id);
            if (match) onSelectHotspot(match);
          });
        }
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
  }, [panorama, hotspots, showHotspots, onSelectHotspot]);

  const handleZoom = (delta: number) => {
    const v = viewerRef.current;
    if (!v) return;
    const next = Math.max(0, Math.min(100, v.getZoomLevel() + delta));
    v.zoom(next);
  };

  return (
    <div
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`Visor panorámico 360° — ${panorama.title}`}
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

      {/* Controles discretos de zoom 360° */}
      {!loading && !error && (
        <div className="absolute right-5 top-1/2 z-20 -translate-y-1/2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(18)}
            aria-label="Acercar vista panorámica"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-18)}
            aria-label="Alejar vista panorámica"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute top-20 right-6 z-10 hidden sm:block rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/70 px-3 py-1 text-[10px] tracking-wide text-[#C8C1B4] backdrop-blur-md">
        360° equirectangular · {panorama.credit} ({panorama.license})
      </div>
    </div>
  );
}
