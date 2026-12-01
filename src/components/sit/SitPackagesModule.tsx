import { useMemo, useState, type ReactElement } from 'react';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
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

  // Estado independiente por paquete: ambos desplegados por defecto para comparación simultánea
  const [expandedItineraries, setExpandedItineraries] = useState<
    Record<string, boolean>
  >({
    'MX-MAGICO': true,
    'PE-ANCESTRAL': true,
  });

  const packages = useMemo(
    () => getPackages({ activeOnly: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const toggleItinerary = (packageId: string) => {
    setExpandedItineraries((prev) => ({
      ...prev,
      [packageId]: !(prev[packageId] ?? true),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Nota de origen de datos */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs text-[#475569] shadow-xs">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          Catálogo oficial cargado dinámicamente desde{' '}
          <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[#0F172A]">
            packages.json
          </code>
          ,{' '}
          <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[#0F172A]">
            itineraries.json
          </code>{' '}
          y{' '}
          <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[#0F172A]">
            operational-costs.json
          </code>
          . Los vuelos internacionales no están incluidos en la tarifa base; Cancún se
          ofrece como extensión opcional en México Mágico.
        </p>
      </div>

      {/* Cuadrícula de dos columnas equilibradas en escritorio, vertical en móvil, sin alturas fijas */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {packages.map((pkg) => {
          const media = DESTINATION_MEDIA[pkg.countryCode];
          const isExpanded = expandedItineraries[pkg.id] ?? true;

          return (
            <article
              key={pkg.id}
              data-package-card={pkg.id}
              className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              {/* Fotografía y encabezado */}
              <div className="relative h-56 overflow-hidden bg-slate-200">
                <img
                  src={media.hero}
                  alt={media.alt}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                <div className="absolute left-4 top-4">
                  <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#064E3B] shadow-xs">
                    {pkg.durationDays} días / {pkg.durationNights} noches
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      {pkg.id}
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
                      {pkg.name}
                    </h2>
                  </div>
                  <div className="shrink-0 rounded-xl bg-white/95 px-3 py-2 text-right shadow-sm">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-[#64748B]">
                      Por pasajero
                    </p>
                    <p className="text-base font-bold text-[#059669]">
                      {formatCop(pkg.pricePerPassengerCop)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <p className="text-sm leading-relaxed text-[#475569]">
                  {pkg.tagline}
                </p>

                {/* Métricas de disponibilidad en vivo */}
                <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center">
                  <div>
                    <p className="text-[11px] font-medium text-[#64748B]">
                      Habitaciones
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                      {pkg.availableRooms}/{pkg.totalRooms} libres
                    </p>
                  </div>
                  <div className="border-x border-[#E2E8F0]">
                    <p className="text-[11px] font-medium text-[#64748B]">
                      Cupo físico
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#059669]">
                      {pkg.availablePassengers} pax disp.
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#64748B]">
                      Ocupados
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                      {pkg.occupiedPassengers} pax
                    </p>
                  </div>
                </div>

                {/* Secuencia esquemática ligera de atractivos (sin MapLibre, requisito académico) */}
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#064E3B]">
                      Esquema ilustrativo de atractivos
                    </p>
                    <span className="text-[10px] text-[#64748B]">
                      No a escala · Sujeto a logística
                    </span>
                  </div>
                  <ol className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    {(pkg.countryCode === 'MX'
                      ? ['Ciudad de México', 'Teotihuacán', 'Oaxaca', 'Chichén Itzá', 'Cancún (opc.)']
                      : ['Lima', 'Cusco', 'Valle Sagrado', 'Ollantaytambo', 'Machu Picchu']
                    ).map((stop, idx, arr) => (
                      <li key={stop} className="inline-flex items-center gap-1.5">
                        <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 font-medium text-[#0F172A]">
                          {idx + 1}. {stop}
                        </span>
                        {idx < arr.length - 1 && (
                          <span className="text-[#94A3B8]" aria-hidden="true">
                            →
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Incluye / No incluye alineados */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#064E3B]">
                      Servicios incluidos
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#334155]">
                      {pkg.includes.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                      No incluye
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#475569]">
                      {pkg.excludes.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <X
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Extensión opcional o nota */}
                {pkg.optionalExtensions.length > 0 && (
                  <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-3.5 py-2.5 text-xs text-[#0F172A]">
                    <strong className="text-[#064E3B]">Extensión opcional: </strong>
                    {pkg.optionalExtensions.join(' · ')}
                  </div>
                )}

                <p className="flex items-start gap-2 text-xs text-[#64748B]">
                  <BedDouble
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                    aria-hidden="true"
                  />
                  <span>{pkg.singleSupplementNote}</span>
                </p>

                {/* Itinerario oficial con expansión independiente por tarjeta */}
                <div className="border-t border-[#E2E8F0] pt-4">
                  <button
                    type="button"
                    onClick={() => toggleItinerary(pkg.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center justify-between rounded-lg bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                      Itinerario oficial ({pkg.itinerary.length} días)
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#059669]">
                      {isExpanded ? 'Ocultar' : 'Ver detalle'}
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <ol className="mt-3 space-y-2.5">
                      {pkg.itinerary.map((day) => (
                        <li
                          key={day.id}
                          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#0F172A]">
                              Día {day.dayNumber}: {day.title}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#059669] ring-1 ring-inset ring-[#E2E8F0]">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              {day.location}
                            </span>
                          </div>
                          <ul className="mt-2 space-y-1 text-xs text-[#475569]">
                            {day.activities.map((act) => (
                              <li key={act}>• {act}</li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* Acción principal */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectForQuotation(pkg.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#047857] cursor-pointer"
                  >
                    Cotizar este paquete
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
