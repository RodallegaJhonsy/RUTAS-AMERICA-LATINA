import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  Maximize2,
  Minimize2,
  MoveHorizontal,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { VerifiedPanorama } from '@/content/schemas';

export interface HorizontalPanoramaViewerProps {
  panorama: VerifiedPanorama;
  projectionLabel: string;
}

/**
 * Visor panorámico horizontal sin deformación y sin zonas negras (COR-FINAL-001).
 * Diseñado específicamente para panorámicas horizontales amplias o parciales
 * (relación de aspecto > 2.3:1) que no cubren 180° verticales.
 * Permite arrastre suave con ratón o tacto, zoom controlado, pantalla completa
 * e indicador de posición horizontal.
 */
export function HorizontalPanoramaViewer({
  panorama,
  projectionLabel,
}: HorizontalPanoramaViewerProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0); // [-1, 1] normalized offset
  const [panY, setPanY] = useState<number>(0); // [-1, 1] when zoomed > 1
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [maxPanPx, setMaxPanPx] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
  });

  // Reset al cambiar de panorama
  useEffect(() => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setLoaded(false);
  }, [panorama.src]);

  // Calcular límites exactos de desplazamiento para que NUNCA aparezcan zonas negras
  const recomputeBounds = useCallback(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img || !img.naturalWidth || !img.naturalHeight) return;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw <= 0 || ch <= 0) return;

    const imgAspect = img.naturalWidth / img.naturalHeight;
    // La imagen ocupa siempre al menos 100 % de la altura del visor (object-cover vertical)
    const baseHeight = ch;
    const baseWidth = Math.max(cw, baseHeight * imgAspect);

    const scaledWidth = baseWidth * zoom;
    const scaledHeight = baseHeight * zoom;

    const overflowX = Math.max(0, (scaledWidth - cw) / 2);
    const overflowY = Math.max(0, (scaledHeight - ch) / 2);

    setMaxPanPx({ x: overflowX, y: overflowY });
  }, [zoom]);

  useEffect(() => {
    recomputeBounds();
    window.addEventListener('resize', recomputeBounds);
    return () => window.removeEventListener('resize', recomputeBounds);
  }, [recomputeBounds, loaded]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(recomputeBounds, 100);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [recomputeBounds]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: panX,
      originPanY: panY,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    if (maxPanPx.x > 0) {
      const nextX = Math.max(
        -1,
        Math.min(1, dragRef.current.originPanX + dx / maxPanPx.x),
      );
      setPanX(nextX);
    }
    if (maxPanPx.y > 0) {
      const nextY = Math.max(
        -1,
        Math.min(1, dragRef.current.originPanY + dy / maxPanPx.y),
      );
      setPanY(nextY);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const delta = e.deltaY < 0 ? 0.18 : -0.18;
      setZoom((z) => {
        const next = Math.max(1, Math.min(2.4, Number((z + delta).toFixed(2))));
        if (next === 1) setPanY(0);
        return next;
      });
    } else if (maxPanPx.x > 0) {
      setPanX((x) => Math.max(-1, Math.min(1, x - e.deltaX / maxPanPx.x)));
    }
  };

  const handleZoomStep = (delta: number) => {
    setZoom((z) => {
      const next = Math.max(1, Math.min(2.4, Number((z + delta).toFixed(2))));
      if (next === 1) setPanY(0);
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void el.requestFullscreen?.().catch(() => {});
    }
  };

  const translateX = Math.round(panX * maxPanPx.x);
  const translateY = Math.round(panY * maxPanPx.y);
  // Posición normalizada de la barra indicadora [0..100]
  const indicatorPct = Math.round(((1 - panX) / 2) * 100);

  return (
    <div
      ref={containerRef}
      data-testid="horizontal-panorama-viewer"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={`relative h-full w-full overflow-hidden bg-[#050E17] select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Imagen panorámica a altura completa, relación de aspecto intacta, cero áreas negras */}
      <div className="flex h-full w-full items-center justify-center overflow-hidden">
        <img
          ref={imgRef}
          src={panorama.src}
          alt={panorama.title}
          draggable={false}
          onLoad={() => {
            setLoaded(true);
            recomputeBounds();
          }}
          className={`h-full w-auto max-w-none transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${zoom})`,
            transition: isDragging ? 'none' : 'transform 160ms ease-out',
          }}
        />
      </div>

      {/* Controles derechos: zoom, restablecer y pantalla completa */}
      <div className="absolute right-5 top-1/2 z-20 -translate-y-1/2 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => handleZoomStep(0.3)}
          aria-label="Acercar panorámica horizontal"
          title="Acercar"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/75 text-white backdrop-blur-md hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomStep(-0.3)}
          aria-label="Alejar panorámica horizontal"
          title="Alejar"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/75 text-white backdrop-blur-md hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
        >
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Restablecer encuadre panorámico"
          title="Restablecer vista"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/75 text-white backdrop-blur-md hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/75 text-white backdrop-blur-md hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Indicador discreto de recorrido horizontal */}
      <div className="pointer-events-none absolute bottom-20 left-1/2 z-20 -translate-x-1/2 flex items-center gap-3 rounded-full border border-white/20 bg-[#050E17]/78 px-4 py-1.5 text-[11px] text-slate-200 backdrop-blur-md">
        <MoveHorizontal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
        <span>Arrastra horizontalmente</span>
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-150"
            style={{ width: `${Math.max(12, Math.min(100, indicatorPct))}%` }}
          />
        </div>
        <span className="hidden sm:inline text-[10px] text-slate-300">
          {projectionLabel}
        </span>
      </div>
    </div>
  );
}
