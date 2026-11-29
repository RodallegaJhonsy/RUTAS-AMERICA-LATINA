import type { ReactElement } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  FileCheck2,
  MapPin,
  Minus,
} from 'lucide-react';
import {
  formatCop,
  getDestinationById,
  getStationBySlug,
  getStationsByDestination,
} from '@/content';
import {
  AcademicSimulationBanner,
  AvailabilityBadge,
  Button,
  InfoPanel,
  PhasePlaceholderNotice,
} from '@/components/ui';

export interface DestinationRoomProps {
  destinationId: 'mexico' | 'peru';
  stationSlug: string | null;
  onNavigate: (path: string) => void;
}

export default function DestinationRoom({
  destinationId,
  stationSlug,
  onNavigate,
}: DestinationRoomProps): ReactElement {
  const destination = getDestinationById(destinationId);
  const stations = getStationsByDestination(destinationId);
  const activeStation = stationSlug ? getStationBySlug(stationSlug) : undefined;
  const roomNumber = destinationId === 'mexico' ? 2 : 3;

  return (
    <div
      data-destination-theme={destinationId}
      className="min-h-[calc(100dvh-4.25rem)] bg-[var(--surface-primary)]"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado de sala */}
        <header className="space-y-4 border-b border-[var(--border-subtle)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[var(--accent-primary)]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                Sala {roomNumber} · {destination.packageCode}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                onClick={() => onNavigate('/')}
              >
                Volver a la terminal
              </Button>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() =>
                  onNavigate(
                    destinationId === 'mexico'
                      ? '/sala/peru'
                      : '/sala/centro-sit',
                  )
                }
              >
                {destinationId === 'mexico'
                  ? 'Ir a Perú Ancestral'
                  : 'Ir al Centro SIT'}
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="space-y-2 lg:col-span-8">
              <h1 className="font-display text-3xl font-semibold text-[#F5F0E6] sm:text-4xl">
                {destination.title}
              </h1>
              <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                {destination.subtitle}
              </p>
              <p className="max-w-3xl text-sm leading-relaxed text-[#C8C1B4]">
                {destination.commercialDescription}
              </p>
            </div>

            <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[#081522]/85 p-4 lg:col-span-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C8C1B4]">
                Paquete académico simulado · {destination.durationDays} días /{' '}
                {destination.durationNights} noches
              </p>
              <p className="mt-1 font-display text-xl text-[#F5F0E6]">
                {formatCop(destination.simulatedPriceCop)}{' '}
                <span className="font-sans text-xs font-normal text-[#C8C1B4]">
                  por persona
                </span>
              </p>
              <p className="mt-1 text-xs text-[#C8C1B4]">
                Costo base estimado: {formatCop(destination.simulatedCostCop)}
              </p>
            </div>
          </div>
        </header>

        {/* Índice navegable de las 5 estaciones */}
        <section aria-labelledby="estaciones-nav-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="estaciones-nav-heading"
              className="font-display text-sm uppercase tracking-[0.18em] text-[#F5F0E6]"
            >
              Estaciones de la ruta ({stations.length})
            </h2>
            <span className="text-xs text-[#C8C1B4]">
              Selecciona una estación para inspeccionar su estructura y plan de
              medios
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {stations.map((station) => {
              const isSelected = activeStation?.slug === station.slug;
              return (
                <a
                  key={station.slug}
                  href={`/sala/${destinationId}/${station.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/sala/${destinationId}/${station.slug}`);
                  }}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`flex flex-col justify-between gap-3 rounded-[4px] border p-4 transition-colors ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[#142C44] text-[#F5F0E6]'
                      : 'border-[var(--border-subtle)] bg-[#081522]/80 text-[#C8C1B4] hover:border-[var(--border-strong)] hover:text-[#F5F0E6]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                        Estación {station.order}
                      </span>
                      {station.optionalExtension && (
                        <span className="rounded-[2px] border border-[var(--accent-primary)]/50 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#F5F0E6]">
                          Opcional
                        </span>
                      )}
                    </div>
                    <p className="font-display text-base text-[#F5F0E6]">
                      {station.name}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#C8C1B4]">
                    <MapPin className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
                    {station.mediaPlan.length} recursos planificados
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* Detalle de estación seleccionada o ficha general del paquete */}
        {activeStation ? (
          <section
            aria-labelledby="station-detail-heading"
            className="space-y-6 rounded-[4px] border border-[var(--border-strong)] bg-[#081522]/90 p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                    Estación {activeStation.order} de 5 · {destination.name}
                  </span>
                  {activeStation.optionalExtension && (
                    <AvailabilityBadge
                      tone="limitado"
                      label="Extensión opcional del paquete"
                    />
                  )}
                  <AvailabilityBadge
                    tone="en-desarrollo"
                    label="Estructura inicial · Fase 1"
                  />
                </div>
                <h2
                  id="station-detail-heading"
                  className="font-display text-2xl text-[#F5F0E6]"
                >
                  {activeStation.name}
                </h2>
                <p className="max-w-3xl text-sm leading-relaxed text-[#C8C1B4]">
                  {activeStation.summary}
                </p>
                {activeStation.optionalNote && (
                  <p className="text-xs text-[#E7CCA0]">
                    {activeStation.optionalNote}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {activeStation.navigation.prevSlug && (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                    onClick={() =>
                      onNavigate(
                        `/sala/${destinationId}/${activeStation.navigation.prevSlug}`,
                      )
                    }
                  >
                    Anterior
                  </Button>
                )}
                {activeStation.navigation.nextSlug && (
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={() =>
                      onNavigate(
                        `/sala/${destinationId}/${activeStation.navigation.nextSlug}`,
                      )
                    }
                  >
                    Siguiente
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InfoPanel
                eyebrow="Plan multimedia verificado (Fases 4–5)"
                title="Recursos pendientes de curaduría"
              >
                <ul className="space-y-2.5">
                  {activeStation.mediaPlan.map((slot) => (
                    <li
                      key={slot.resourceId}
                      className="flex flex-col gap-1 border-l-2 border-[var(--accent-primary)]/45 pl-3"
                    >
                      <span className="text-sm font-medium text-[#F5F0E6]">
                        {slot.label}
                      </span>
                      <span className="text-xs text-[#C8C1B4]">
                        ID: <code className="text-[#E7CCA0]">{slot.resourceId}</code>{' '}
                        · Prioridad: {slot.priority} · Estado:{' '}
                        <strong>{slot.verificationStatus}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              </InfoPanel>

              <InfoPanel
                eyebrow="Esquema validado con Zod"
                title="Estado de módulos de la estación"
              >
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-[3px] border border-[var(--border-subtle)] p-3">
                    <dt className="uppercase tracking-wider text-[#C8C1B4]">
                      Coordenadas
                    </dt>
                    <dd className="mt-1 font-medium text-[#F5F0E6]">
                      {activeStation.coordinates.status}
                    </dd>
                  </div>
                  <div className="rounded-[3px] border border-[var(--border-subtle)] p-3">
                    <dt className="uppercase tracking-wider text-[#C8C1B4]">
                      Narración
                    </dt>
                    <dd className="mt-1 font-medium text-[#F5F0E6]">
                      {activeStation.narration.status}
                    </dd>
                  </div>
                  <div className="rounded-[3px] border border-[var(--border-subtle)] p-3">
                    <dt className="uppercase tracking-wider text-[#C8C1B4]">
                      Hotspots / Trivia
                    </dt>
                    <dd className="mt-1 font-medium text-[#F5F0E6]">
                      {activeStation.hotspotsStatus} / {activeStation.triviaStatus}
                    </dd>
                  </div>
                  <div className="rounded-[3px] border border-[var(--border-subtle)] p-3">
                    <dt className="uppercase tracking-wider text-[#C8C1B4]">
                      Sello digital
                    </dt>
                    <dd className="mt-1 font-medium text-[#F5F0E6]">
                      {activeStation.stamp.label}
                    </dd>
                  </div>
                </dl>
                <p className="pt-2 text-xs text-[#C8C1B4]">
                  No se muestran imágenes ni panorámicas hasta completar su
                  verificación de procedencia y licencia en{' '}
                  <code>docs/recursos/registro-recursos.csv</code>.
                </p>
              </InfoPanel>
            </div>
          </section>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <InfoPanel eyebrow="Diseño del servicio" title="Incluye en el modelo">
              <ul className="space-y-2">
                {destination.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[#F5F0E6]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#48B882]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </InfoPanel>

            <InfoPanel eyebrow="Condiciones claras" title="No incluye">
              <ul className="space-y-2">
                {destination.excludes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[#C8C1B4]">
                    <Minus
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {destination.operationalNote && (
                <p className="mt-4 flex items-start gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[#E7CCA0]">
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{destination.operationalNote}</span>
                </p>
              )}
            </InfoPanel>
          </div>
        )}

        <PhasePlaceholderNotice
          phase="Fases 4 y 5"
          summary="El motor multimedia interactivo (galería fotográfica verificada, visor equirectangular Photo Sphere Viewer, modelos 3D patrimoniales, audio ambiental, narración con transcripción y trivias) se integrará una vez curados y verificados los recursos legales."
          plannedFeatures={[
            'Galería fotográfica con créditos y texto alternativo',
            'Panorámicas 360° auténticas verificadas (verifiedAs360)',
            'Modelos 3D patrimoniales priorizados con alternativa offline',
            'Audio ambiental, narración turística y sello digital',
          ]}
        />

        <AcademicSimulationBanner compact />
      </div>
    </div>
  );
}
