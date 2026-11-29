import { useEffect, useState, type ReactElement } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  MapPin,
  X,
} from 'lucide-react';
import type { Destination, Station } from '@/content/schemas';
import { useExperienceStore } from '@/stores/experienceStore';

export interface InteractiveRouteMapProps {
  open: boolean;
  destination: Destination;
  stations: Station[];
  activeStationSlug: string | null;
  onClose: () => void;
  onSelectStation: (slug: string) => void;
  onReturnToEarth: () => void;
}

/**
 * Ruta visual y geográfica interactiva (esquemática/ilustrativa) con miniaturas
 * fotográficas reales de cada estación, progreso y navegación libre o guiada.
 */
export function InteractiveRouteMap({
  open,
  destination,
  stations,
  activeStationSlug,
  onClose,
  onSelectStation,
  onReturnToEarth,
}: InteractiveRouteMapProps): ReactElement | null {
  const visitedStations = useExperienceStore((s) => s.visitedStations);
  const completedStations = useExperienceStore((s) => s.completedStations);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(
    activeStationSlug ?? stations[0]?.slug ?? null,
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const previewStation =
    stations.find((s) => s.slug === hoveredSlug) ?? stations[0]!;
  const visitedCount = stations.filter((s) =>
    visitedStations.includes(s.slug),
  ).length;
  const polylinePoints = stations
    .map((s) => `${s.mapPos.x},${s.mapPos.y}`)
    .join(' ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="route-map-title"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#030912]/95 text-[#F5F0E6] backdrop-blur-md"
    >
      {/* Fondo ambiental difuminado de la estación previsualizada */}
      <img
        src={previewStation.hero.src}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22 transition-opacity duration-500"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030912]/85 via-[#030912]/70 to-[#030912]/95"
      />

      {/* Encabezado */}
      <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-8">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9B77D]">
            Ruta ilustrativa · {visitedCount}/{stations.length} exploradas
          </p>
          <h2 id="route-map-title" className="font-display text-xl sm:text-2xl">
            {destination.title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReturnToEarth();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <Globe2 className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            <span className="hidden sm:inline">Planeta Tierra</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mapa de ruta"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Lienzo visual de la ruta conectada */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-4">
        <div className="relative aspect-[16/9] max-h-[56vh] w-full">
          {/* Conexiones geográficas ilustrativas */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="#D9B77D"
              strokeWidth="0.45"
              strokeDasharray="1.4 1.2"
              strokeOpacity="0.65"
            />
          </svg>

          {stations.map((station) => {
            const isVisited = visitedStations.includes(station.slug);
            const isDone = completedStations.includes(station.slug);
            const isFocused = previewStation.slug === station.slug;
            return (
              <button
                key={station.slug}
                type="button"
                onMouseEnter={() => setHoveredSlug(station.slug)}
                onFocus={() => setHoveredSlug(station.slug)}
                onClick={() => {
                  onClose();
                  onSelectStation(station.slug);
                }}
                style={{
                  left: `${station.mapPos.x}%`,
                  top: `${station.mapPos.y}%`,
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <div
                  className={`relative h-12 w-12 sm:h-16 sm:w-16 overflow-hidden rounded-full border-2 transition-transform duration-200 ${
                    isFocused
                      ? 'scale-115 border-[#D9B77D] shadow-[0_0_24px_rgba(217,183,125,0.45)]'
                      : isVisited
                        ? 'border-[#48B882]'
                        : 'border-[#F5F0E6]/45 group-hover:scale-105 group-hover:border-[#D9B77D]'
                  }`}
                >
                  <img
                    src={station.hero.src}
                    alt={station.name}
                    className="h-full w-full object-cover"
                  />
                  {isDone && (
                    <span className="absolute right-0.5 top-0.5 rounded-full bg-[#081522] p-0.5 text-[#48B882]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <span className="whitespace-nowrap rounded-full bg-[#050E17]/85 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F5F0E6] border border-[#D9B77D]/30">
                  {station.order}. {station.shortLabel}
                  {station.optionalExtension ? ' *' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Barra inferior de previsualización y acceso directo */}
      <footer className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-4 border-t border-[#D9B77D]/20 px-5 py-5 sm:flex-row sm:items-center sm:px-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#D9B77D]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Estación {previewStation.order} de {stations.length}
              {previewStation.optionalExtension
                ? ' · Extensión opcional del paquete'
                : ''}
            </span>
          </div>
          <p className="font-display text-lg text-[#F5F0E6]">
            {previewStation.name}
          </p>
          <p className="max-w-xl text-xs text-[#C8C1B4]">
            {previewStation.tagline}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectStation(previewStation.slug);
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D9B77D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
        >
          <span>Explorar {previewStation.shortLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
