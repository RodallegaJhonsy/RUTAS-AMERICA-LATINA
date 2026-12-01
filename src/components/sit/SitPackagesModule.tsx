import { useMemo, useState, type ReactElement } from 'react';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  Info,
  MapPin,
  X,
} from 'lucide-react';
import { useSitStore } from '@/stores/sitStore';
import { DESTINATION_MEDIA, formatCop } from './formatters';

export interface SitPackagesModuleProps {
  onSelectForQuotation: (packageId: string) => void;
}

export function SitPackagesModule({
  onSelectForQuotation,
}: SitPackagesModuleProps): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getPackages = useSitStore((s) => s.getPackages);
  const [expandedPackageId, setExpandedPackageId] = useState<string>('MX-MAGICO');

  const packages = useMemo(
    () => getPackages({ activeOnly: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4 text-xs text-[#C8C1B4]">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B77D]" aria-hidden="true" />
          <span>
            Catálogo oficial cargado dinámicamente desde{' '}
            <code className="text-[#F5F0E6]">src/data/sit/packages.json</code>,{' '}
            <code className="text-[#F5F0E6]">itineraries.json</code> y{' '}
            <code className="text-[#F5F0E6]">operational-costs.json</code>. Los vuelos
            internacionales no están incluidos en la tarifa base; Cancún se ofrece como
            extensión opcional en México Mágico.
          </span>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {packages.map((pkg) => {
          const media = DESTINATION_MEDIA[pkg.countryCode];
          const isExpanded = expandedPackageId === pkg.id;

          return (
            <article
              key={pkg.id}
              className="flex flex-col overflow-hidden rounded-[4px] border border-[#D9B77D]/25 bg-[#0B1C2C]/90"
            >
              <div className="relative h-52 overflow-hidden bg-[#050E17]">
                <img
                  src={media.hero}
                  alt={media.alt}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081522] via-[#081522]/45 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-[2px] border border-[#D9B77D]/45 bg-[#081522]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
                      {pkg.id} · {pkg.durationDays} días / {pkg.durationNights} noches
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F0E6]">
                      {pkg.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
                      Por pasajero
                    </p>
                    <p className="font-display text-lg font-semibold text-[#E7CCA0]">
                      {formatCop(pkg.pricePerPassengerCop)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-4 p-5">
                <p className="text-xs leading-relaxed text-[#C8C1B4]">
                  {pkg.tagline}
                </p>

                {/* Disponibilidad en tiempo real */}
                <div className="grid grid-cols-3 gap-2 rounded-[3px] border border-[#D9B77D]/18 bg-[#050E17]/75 p-3 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#C8C1B4]">
                      Habitaciones
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#F5F0E6]">
                      {pkg.availableRooms}/{pkg.totalRooms} libres
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#C8C1B4]">
                      Cupo físico
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#F5F0E6]">
                      {pkg.availablePassengers} pax disp.
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#C8C1B4]">
                      Ocupados
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#D9B77D]">
                      {pkg.occupiedPassengers} pax
                    </p>
                  </div>
                </div>

                {/* Incluye / Excluye */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#48B882]">
                      Incluye
                    </p>
                    <ul className="space-y-1 text-xs text-[#C8C1B4]">
                      {pkg.includes.map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#48B882]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E57373]">
                      No incluye
                    </p>
                    <ul className="space-y-1 text-xs text-[#C8C1B4]">
                      {pkg.excludes.map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <X
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E57373]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {pkg.optionalExtensions.length > 0 && (
                  <div className="rounded-[3px] border border-[#D48C54]/35 bg-[#D48C54]/10 px-3 py-2 text-xs text-[#F5F0E6]">
                    <strong className="text-[#E7CCA0]">Extensión opcional: </strong>
                    {pkg.optionalExtensions.join(' · ')}
                  </div>
                )}

                <p className="text-[11px] text-[#C8C1B4]">
                  <BedDouble className="mr-1 inline h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
                  {pkg.singleSupplementNote}
                </p>

                {/* Itinerario desplegable */}
                <div className="border-t border-[#D9B77D]/15 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPackageId(isExpanded ? '' : pkg.id)
                    }
                    className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#D9B77D] hover:text-[#E7CCA0] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Itinerario oficial ({pkg.itinerary.length} días)
                    </span>
                    <span>{isExpanded ? 'Ocultar' : 'Ver detalle'}</span>
                  </button>

                  {isExpanded && (
                    <ol className="mt-3 space-y-2">
                      {pkg.itinerary.map((day) => (
                        <li
                          key={day.id}
                          className="rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#F5F0E6]">
                              Día {day.dayNumber}: {day.title}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#D9B77D]">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              {day.location}
                            </span>
                          </div>
                          <ul className="mt-1.5 space-y-0.5 text-[11px] text-[#C8C1B4]">
                            {day.activities.map((act) => (
                              <li key={act}>• {act}</li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectForQuotation(pkg.id)}
                    className="inline-flex items-center gap-2 rounded-[3px] bg-[#D9B77D] px-4 py-2 text-xs font-semibold text-[#081522] transition-colors hover:bg-[#E7CCA0] cursor-pointer"
                  >
                    Cotizar este paquete
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
