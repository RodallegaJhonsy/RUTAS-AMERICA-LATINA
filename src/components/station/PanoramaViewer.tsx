import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import {
  ArrowLeft,
  Compass,
  Loader2,
  MapPin,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { VerifiedPanorama } from '@/content/schemas';
import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/virtual-tour-plugin/index.css';

export interface PanoramaViewerProps {
  panoramas: VerifiedPanorama[];
}

interface TourPluginLike {
  setCurrentNode: (nodeId: string) => Promise<void> | void;
  addEventListener: (
    event: string,
    cb: (e: { node: { id: string } }) => void,
  ) => void;
}

export default function PanoramaViewer({
  panoramas,
}: PanoramaViewerProps): ReactElement {
  const isConnectedTour = panoramas.length > 1;
  const [activeNodeId, setActiveNodeId] = useState<string>(
    panoramas[0]?.resourceId ?? '',
  );
  const [history, setHistory] = useState<string[]>([]);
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
  const tourPluginRef = useRef<TourPluginLike | null>(null);

  const activePanorama =
    panoramas.find((p) => p.resourceId === activeNodeId) ?? panoramas[0]!;

  useEffect(() => {
    setActiveNodeId(panoramas[0]?.resourceId ?? '');
    setHistory([]);
  }, [panoramas]);

  useEffect(() => {
    let destroyed = false;

    async function mountViewer(): Promise<void> {
      if (!containerRef.current || panoramas.length === 0) return;
      setLoading(true);
      setError(null);

      try {
        const [{ Viewer }, virtualTourMod] = await Promise.all([
          import('@photo-sphere-viewer/core'),
          isConnectedTour
            ? import('@photo-sphere-viewer/virtual-tour-plugin')
            : Promise.resolve(null),
        ]);

        if (destroyed || !containerRef.current) return;

        if (isConnectedTour && virtualTourMod) {
          const { VirtualTourPlugin } = virtualTourMod;
          const nodes = panoramas.map((p, idx) => {
            const fallbackLinks = [
              ...(idx < panoramas.length - 1
                ? [
                    {
                      nodeId: panoramas[idx + 1]!.resourceId,
                      position: { yaw: 0.25, pitch: -0.08 },
                    },
                  ]
                : []),
              ...(idx > 0
                ? [
                    {
                      nodeId: panoramas[idx - 1]!.resourceId,
                      position: { yaw: Math.PI, pitch: -0.08 },
                    },
                  ]
                : []),
            ];

            const links =
              p.links && p.links.length > 0
                ? p.links.map((l) => ({
                    nodeId: l.nodeId,
                    position: { yaw: l.yaw, pitch: l.pitch },
                  }))
                : fallbackLinks;

            return {
              id: p.resourceId,
              panorama: p.src,
              name: p.title,
              links,
              sphereCorrection: { pan: p.defaultYaw },
            };
          });

          const viewer = new Viewer({
            container: containerRef.current,
            navbar: false,
            loadingTxt: '',
            plugins: [
              [
                VirtualTourPlugin,
                {
                  positionMode: 'manual',
                  renderMode: '3d',
                  preload: true,
                  transitionOptions: {
                    showLoader: false,
                    speed: '18rpm',
                    effect: 'fade',
                    rotation: true,
                  },
                  nodes,
                  startNodeId: panoramas[0]!.resourceId,
                },
              ],
            ],
          });

          viewerRef.current = viewer;

          const tour = viewer.getPlugin(VirtualTourPlugin) as unknown as TourPluginLike;
          tourPluginRef.current = tour;

          viewer.addEventListener('ready', () => {
            if (!destroyed) setLoading(false);
          });

          tour?.addEventListener('node-changed', (e) => {
            if (destroyed || !e?.node?.id) return;
            setActiveNodeId((prev) => {
              if (prev && prev !== e.node.id) {
                setHistory((h) => [...h.slice(-6), prev]);
              }
              return e.node.id;
            });
          });
        } else {
          const single = panoramas[0]!;
          const viewer = new Viewer({
            container: containerRef.current,
            panorama: single.src,
            defaultYaw: single.defaultYaw,
            defaultPitch: single.defaultPitch,
            navbar: false,
            loadingTxt: '',
          });

          viewerRef.current = viewer;
          tourPluginRef.current = null;

          viewer.addEventListener('ready', () => {
            if (!destroyed) setLoading(false);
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
      tourPluginRef.current = null;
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
  }, [panoramas, isConnectedTour]);

  const handleGoToNode = useCallback(
    (nodeId: string) => {
      if (nodeId === activeNodeId) return;
      if (tourPluginRef.current) {
        void tourPluginRef.current.setCurrentNode(nodeId);
      }
    },
    [activeNodeId],
  );

  const handleGoBack = useCallback(() => {
    if (history.length === 0) return;
    const prevId = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    if (tourPluginRef.current) {
      void tourPluginRef.current.setCurrentNode(prevId);
    }
  }, [history]);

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
      zoom: 50,
      speed: '4rpm',
    });
  };

  return (
    <div
      data-testid="panorama-360-viewer"
      data-tour-connected={isConnectedTour ? 'true' : 'false'}
      data-active-node={activePanorama.resourceId}
      className="relative h-full w-full bg-[#050E17]"
      role="region"
      aria-label={`Vista panorámica 360° libre — ${activePanorama.title}`}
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

      {/* Navegación de recorrido virtual 360° conectado (solo si existen múltiples nodos del mismo lugar) */}
      {isConnectedTour && !loading && !error && (
        <div
          data-testid="virtual-tour-controls"
          className="absolute left-5 top-20 z-20 flex flex-col gap-2 sm:left-8"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/84 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D9B77D] backdrop-blur-md">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span>{activePanorama.title}</span>
            </span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleGoBack}
                className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                <span>Punto anterior</span>
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Puntos conectados del recorrido 360°"
            className="flex flex-wrap gap-1.5"
          >
            {panoramas.map((p, idx) => {
              const active = p.resourceId === activePanorama.resourceId;
              return (
                <button
                  key={p.resourceId}
                  type="button"
                  data-testid={`tour-node-${idx}`}
                  onClick={() => handleGoToNode(p.resourceId)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md transition-colors cursor-pointer ${
                    active
                      ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
                      : 'border-[#F5F0E6]/25 bg-[#050E17]/72 text-[#F5F0E6] hover:border-[#D9B77D]'
                  }`}
                >
                  {idx + 1}. {p.title}
                </button>
              );
            })}
          </div>

          {/* Minimapa esquemático discreto del recorrido conectado */}
          <div
            aria-label="Minimapa de nodos panorámicos"
            className="hidden sm:block w-48 rounded-[6px] border border-[#F5F0E6]/20 bg-[#050E17]/78 p-2 backdrop-blur-md"
          >
            <svg viewBox="0 0 100 44" className="h-11 w-full">
              {panoramas.map((p, i) => {
                if (i === panoramas.length - 1) return null;
                const a = p.minimapPos ?? { x: 18 + i * 32, y: 22 };
                const b = panoramas[i + 1]?.minimapPos ?? {
                  x: 18 + (i + 1) * 32,
                  y: 22,
                };
                return (
                  <line
                    key={`${p.resourceId}-edge`}
                    x1={a.x}
                    y1={a.y * 0.44}
                    x2={b.x}
                    y2={b.y * 0.44}
                    stroke="#D9B77D"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                );
              })}
              {panoramas.map((p, i) => {
                const pos = p.minimapPos ?? { x: 18 + i * 32, y: 22 };
                const active = p.resourceId === activePanorama.resourceId;
                return (
                  <circle
                    key={p.resourceId}
                    cx={pos.x}
                    cy={pos.y * 0.44}
                    r={active ? 4.5 : 3}
                    fill={active ? '#D9B77D' : '#F5F0E6'}
                    fillOpacity={active ? 1 : 0.65}
                    className="cursor-pointer"
                    onClick={() => handleGoToNode(p.resourceId)}
                  />
                );
              })}
            </svg>
          </div>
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
        {isConnectedTour ? 'Recorrido 360° conectado' : '360° libre'} · Arrastra
        para rotar · {activePanorama.credit} ({activePanorama.license})
      </div>
    </div>
  );
}
