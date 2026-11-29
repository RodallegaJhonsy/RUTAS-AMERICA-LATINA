import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Compass, Loader2 } from 'lucide-react';
import type { StationHotspot, VerifiedPanorama } from '@/content/schemas';
import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';

export interface PanoramaViewerProps {
  panorama: VerifiedPanorama;
  hotspots: StationHotspot[];
  onSelectHotspot: (hotspot: StationHotspot) => void;
}

export default function PanoramaViewer({
  panorama,
  hotspots,
  onSelectHotspot,
}: PanoramaViewerProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let destroyed = false;
    let viewerInstance: { destroy: () => void } | null = null;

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

        const markers = hotspots
          .filter((h) => typeof h.yaw === 'number' && typeof h.pitch === 'number')
          .map((h) => ({
            id: h.id,
            position: { yaw: h.yaw ?? 0, pitch: h.pitch ?? 0 },
            html: `<button type="button" class="psv-custom-pin" aria-label="${h.title}"><span></span></button>`,
            tooltip: h.title,
            size: { width: 28, height: 28 },
          }));

        const viewer = new Viewer({
          container: containerRef.current,
          panorama: panorama.src,
          defaultYaw: panorama.defaultYaw,
          defaultPitch: panorama.defaultPitch,
          navbar: false,
          plugins: [[MarkersPlugin, { markers }]],
          loadingTxt: '',
        });

        viewerInstance = viewer;

        viewer.addEventListener('ready', () => {
          if (!destroyed) setLoading(false);
        });

        const markersPlugin = viewer.getPlugin(MarkersPlugin);
        if (markersPlugin) {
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
      if (viewerInstance) {
        try {
          viewerInstance.destroy();
        } catch {
          // Ignorar errores de limpieza si el contexto WebGL ya se perdió
        }
      }
    };
  }, [panorama, hotspots, onSelectHotspot]);

  return (
    <div
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`Visor panorámico 360° — ${panorama.title}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#050E17]/80">
          <Loader2 className="h-7 w-7 animate-spin text-[#D9B77D]" aria-hidden="true" />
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

      <div className="pointer-events-none absolute top-20 right-6 z-10 hidden sm:block rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/70 px-3 py-1 text-[10px] tracking-wide text-[#C8C1B4] backdrop-blur-md">
        360° equirectangular · {panorama.credit} ({panorama.license})
      </div>
    </div>
  );
}
