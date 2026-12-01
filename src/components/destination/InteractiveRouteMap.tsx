import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  ArrowRight,
  Compass,
  Globe,
  Maximize2,
  Play,
  Square,
  WifiOff,
  X,
} from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';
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

type MapLibreMapLike = {
  remove: () => void;
  flyTo: (opts: Record<string, unknown>) => void;
  fitBounds: (
    bounds: [[number, number], [number, number]],
    opts?: Record<string, unknown>,
  ) => void;
  on: (ev: string, cb: () => void) => void;
  addSource: (id: string, source: Record<string, unknown>) => void;
  addLayer: (layer: Record<string, unknown>) => void;
  addControl: (control: unknown, pos?: string) => void;
};

const TRANSITION_LABELS: Record<string, string> = {
  urban: 'Recorrido urbano',
  road: 'Ruta terrestre',
  flight: 'Conexión aérea',
  coastal: 'Ruta costera',
  walk: 'Sendero patrimonial',
  train: 'Ruta ferroviaria',
};

/**
 * Mapa geográfico interactivo basado en MapLibre GL JS + OpenFreeMap (gratuito, sin API key).
 * Incluye límites geográficos reales, marcadores fotográficos, ruta ilustrativa GeoJSON,
 * vuelo animado entre estaciones («Visualizar recorrido») y alternativa local offline.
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
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const visitedStations = useExperienceStore((s) => s.visitedStations);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMapLike | null>(null);
  const tourTimerRef = useRef<number | null>(null);

  const initialSelected = useMemo(
    () =>
      stations.find((s) => s.slug === activeStationSlug) ?? stations[0] ?? null,
    [stations, activeStationSlug],
  );
  const [selectedStation, setSelectedStation] = useState<Station | null>(
    initialSelected,
  );
  const [tourPlaying, setTourPlaying] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  const validStations = useMemo(
    () =>
      stations.filter(
        (s) =>
          typeof s.coordinates.lon === 'number' &&
          typeof s.coordinates.lat === 'number',
      ),
    [stations],
  );

  useEffect(() => {
    setSelectedStation(initialSelected);
  }, [initialSelected]);

  const stopTour = useCallback(() => {
    setTourPlaying(false);
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
  }, []);

  const flyToStation = useCallback(
    (st: Station) => {
      setSelectedStation(st);
      const map = mapRef.current;
      if (
        !map ||
        typeof st.coordinates.lon !== 'number' ||
        typeof st.coordinates.lat !== 'number'
      ) {
        return;
      }
      map.flyTo({
        center: [st.coordinates.lon, st.coordinates.lat],
        zoom: st.destinationId === 'peru' && st.slug !== 'lima' ? 10.2 : 8.8,
        pitch: 52,
        bearing: st.order % 2 === 0 ? 16 : -14,
        duration: reducedMotion ? 100 : 1350,
        essential: true,
      });
    },
    [reducedMotion],
  );

  const fitFullRoute = useCallback(() => {
    stopTour();
    const map = mapRef.current;
    if (!map || validStations.length === 0) return;
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const s of validStations) {
      const lon = s.coordinates.lon!;
      const lat = s.coordinates.lat!;
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    map.fitBounds(
      [
        [minLon - 1.2, minLat - 1.0],
        [maxLon + 1.2, maxLat + 1.0],
      ],
      { padding: 90, pitch: 38, duration: reducedMotion ? 100 : 1100 },
    );
  }, [validStations, reducedMotion, stopTour]);

  const handleToggleTour = useCallback(() => {
    if (tourPlaying) {
      stopTour();
      return;
    }
    if (validStations.length === 0) return;
    setTourPlaying(true);

    let idx = 0;
    const step = () => {
      const st = validStations[idx];
      if (!st) {
        setTourPlaying(false);
        return;
      }
      flyToStation(st);
      idx++;
      if (idx < validStations.length) {
        tourTimerRef.current = window.setTimeout(
          step,
          reducedMotion ? 900 : 2400,
        );
      } else {
        tourTimerRef.current = window.setTimeout(() => {
          setTourPlaying(false);
        }, 2000);
      }
    };
    step();
  }, [tourPlaying, stopTour, validStations, flyToStation, reducedMotion]);

  // Montar MapLibre GL JS únicamente cuando el mapa está abierto
  useEffect(() => {
    if (!open) {
      stopTour();
      return;
    }

    const isOffline =
      import.meta.env.PUBLIC_OFFLINE_MODE === 'true' ||
      (typeof navigator !== 'undefined' && !navigator.onLine);
    if (isOffline) {
      setMapFailed(true);
      return;
    }

    let destroyed = false;
    setMapReady(false);
    setMapFailed(false);

    async function initMap(): Promise<void> {
      if (!mapContainerRef.current) return;
      try {
        const maplibregl = await import('maplibre-gl');
        if (destroyed || !mapContainerRef.current) return;

        const centerLon =
          destination.id === 'peru' ? -74.5 : -96.2;
        const centerLat =
          destination.id === 'peru' ? -12.9 : 19.3;

        const map = new maplibregl.Map({
          container: mapContainerRef.current,
          style: 'https://tiles.openfreemap.org/styles/liberty',
          center: [centerLon, centerLat],
          zoom: destination.id === 'peru' ? 5.6 : 4.8,
          pitch: 42,
          bearing: -8,
          attributionControl: false,
        });

        map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
        map.addControl(
          new maplibregl.AttributionControl({ compact: true }),
          'bottom-right',
        );

        mapRef.current = map as unknown as MapLibreMapLike;

        map.on('error', () => {
          if (!destroyed && !mapReady) {
            // Permitir que el mapa siga operando si un tile puntual falla
          }
        });

        map.on('load', () => {
          if (destroyed) return;
          setMapReady(true);

          // Ruta ilustrativa GeoJSON conectando las 5 estaciones en orden
          const coords = validStations.map((s) => [
            s.coordinates.lon!,
            s.coordinates.lat!,
          ]);
          map.addSource('tourism-route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: coords,
              },
            },
          });

          map.addLayer({
            id: 'tourism-route-glow',
            type: 'line',
            source: 'tourism-route',
            paint: {
              'line-color': '#D9B77D',
              'line-width': 7,
              'line-opacity': 0.28,
            },
          });

          map.addLayer({
            id: 'tourism-route-line',
            type: 'line',
            source: 'tourism-route',
            paint: {
              'line-color': '#D9B77D',
              'line-width': 3,
              'line-dasharray': [2.5, 1.5],
            },
          });

          // Marcadores fotográficos personalizados
          for (const st of validStations) {
            const el = document.createElement('button');
            el.type = 'button';
            el.setAttribute('aria-label', `${st.order}. ${st.name}`);
            el.style.cssText =
              'display:flex;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:9999px;border:2px solid #D9B77D;background:rgba(5,14,23,0.92);color:#F5F0E6;font-size:11px;font-weight:600;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.55);white-space:nowrap;';
            el.innerHTML = `<img src="${st.hero.src}" alt="" style="width:26px;height:26px;border-radius:9999px;object-fit:cover;border:1px solid rgba(217,183,125,0.6);" /><span>${st.order}. ${st.shortLabel}</span>`;
            el.addEventListener('click', (ev) => {
              ev.stopPropagation();
              stopTour();
              flyToStation(st);
            });

            new maplibregl.Marker({ element: el, anchor: 'center' })
              .setLngLat([st.coordinates.lon!, st.coordinates.lat!])
              .addTo(map);
          }
        });
      } catch {
        if (!destroyed) setMapFailed(true);
      }
    }

    void initMap();

    return () => {
      destroyed = true;
      stopTour();
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // Ignorar errores al destruir mapa
        }
        mapRef.current = null;
      }
    };
  }, [open, destination.id, validStations, flyToStation, stopTour]);

  if (!open) return null;

  return (
    <div
      data-testid="interactive-route-map"
      role="dialog"
      aria-modal="true"
      aria-label={`Mapa geográfico interactivo de ${destination.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#030912] text-[#F5F0E6]"
    >
      {/* Barra superior del mapa */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#D9B77D]/25 bg-[#050E17]/92 px-4 py-3 backdrop-blur-md sm:px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9B77D]">
            Cartografía interactiva · {destination.title}
          </p>
          <p className="text-xs text-[#C8C1B4]">
            Línea de conexión ilustrativa entre estaciones · Simulación académica
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!mapFailed && (
            <>
              <button
                type="button"
                data-testid="map-play-tour-btn"
                onClick={handleToggleTour}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B77D] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
              >
                {tourPlaying ? (
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {tourPlaying ? 'Detener recorrido' : 'Visualizar recorrido'}
                </span>
              </button>
              <button
                type="button"
                onClick={fitFullRoute}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#081522]/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                <span className="hidden sm:inline">Ver ruta completa</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onReturnToEarth();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#081522]/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            <span className="hidden sm:inline">Planeta</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mapa"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#081522]/85 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Lienzo cartográfico MapLibre GL JS (o alternativa offline) */}
      <div className="relative flex-1 overflow-hidden">
        {mapFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2B15B]/45 bg-[#081522] px-4 py-1.5 text-xs text-[#F7DFB0]">
              <WifiOff className="h-4 w-4" aria-hidden="true" />
              <span>
                Mapa cartográfico externo sin conexión · Mostrando selector local
              </span>
            </div>
            <div className="grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stations.map((st) => (
                <button
                  key={st.slug}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectStation(st.slug);
                  }}
                  className="group overflow-hidden rounded-[8px] border border-[#D9B77D]/30 bg-[#081522] text-left hover:border-[#D9B77D] cursor-pointer"
                >
                  <img
                    src={st.hero.src}
                    alt={st.name}
                    className="h-32 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#D9B77D]">
                      Estación {st.order}
                    </p>
                    <p className="font-display text-base text-[#F5F0E6]">
                      {st.name}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            ref={mapContainerRef}
            data-testid="maplibre-canvas-container"
            className="h-full w-full"
          />
        )}

        {/* Selector rápido de estaciones (barra lateral izquierda en escritorio) */}
        {!mapFailed && (
          <div className="pointer-events-auto absolute left-4 top-4 z-20 hidden md:flex flex-col gap-1.5">
            {stations.map((st) => {
              const isSelected = selectedStation?.slug === st.slug;
              const isVisited = visitedStations.includes(st.slug);
              return (
                <button
                  key={st.slug}
                  type="button"
                  onClick={() => {
                    stopTour();
                    flyToStation(st);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-left text-xs backdrop-blur-md transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D9B77D] bg-[#050E17]/94 text-[#D9B77D]'
                      : 'border-[#F5F0E6]/25 bg-[#050E17]/75 text-[#F5F0E6] hover:border-[#D9B77D]'
                  }`}
                >
                  <span className="font-semibold">{st.order}.</span>
                  <span>{st.shortLabel}</span>
                  {isVisited && (
                    <span
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-[#48B882]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Tarjeta fotográfica de la estación seleccionada */}
        {!mapFailed && selectedStation && (
          <aside
            data-testid="map-station-card"
            className="pointer-events-auto absolute bottom-5 left-4 right-4 z-20 max-w-md overflow-hidden rounded-[8px] border border-[#D9B77D]/45 bg-[#050E17]/94 backdrop-blur-md shadow-2xl sm:left-6 sm:right-auto"
          >
            <div className="flex flex-col sm:flex-row">
              <img
                src={selectedStation.hero.src}
                alt={selectedStation.name}
                className="h-32 w-full object-cover sm:h-auto sm:w-36 shrink-0"
              />
              <div className="flex flex-col justify-between gap-2 p-4">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    <span>
                      Estación {selectedStation.order} ·{' '}
                      {TRANSITION_LABELS[
                        selectedStation.arrivalTransition ?? 'road'
                      ] ?? 'Ruta'}
                    </span>
                  </div>
                  <h3 className="mt-0.5 font-display text-lg text-[#F5F0E6]">
                    {selectedStation.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#C8C1B4] line-clamp-2">
                    {selectedStation.summary}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="map-go-to-station"
                  onClick={() => {
                    onClose();
                    onSelectStation(selectedStation.slug);
                  }}
                  className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#D9B77D] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
                >
                  <span>Explorar estación</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
