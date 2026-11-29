import type { ReactElement } from 'react';
import { Award, Compass, Stamp } from 'lucide-react';
import { STATIONS } from '@/content';
import {
  AcademicSimulationBanner,
  AvailabilityBadge,
  Button,
  InfoPanel,
  PhasePlaceholderNotice,
} from '@/components/ui';

export interface PassportRoomProps {
  onNavigate: (path: string) => void;
}

export default function PassportRoom({
  onNavigate,
}: PassportRoomProps): ReactElement {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="space-y-3 border-b border-[#D9B77D]/20 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
            <Award className="h-4 w-4" aria-hidden="true" />
            Sala 7 · Pasaporte Turístico, Encuesta, Votación y Cierre
          </span>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Compass className="h-3.5 w-3.5" />}
            onClick={() => onNavigate('/')}
          >
            Volver al inicio
          </Button>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#F5F0E6]">
          Pasaporte del Explorador y Cierre
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#C8C1B4]">
          Espacio de cierre donde se registrarán los sellos obtenidos en las 10
          estaciones, la encuesta de satisfacción del estudio (con calificación
          general de 1 a 5) y la votación de destino favorito.
        </p>
      </header>

      {/* Rejilla de los 10 sellos planificados */}
      <section aria-labelledby="sellos-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="sellos-heading"
            className="font-display text-sm uppercase tracking-[0.18em] text-[#F5F0E6]"
          >
            Espacios de sellos digitales (10 estaciones)
          </h2>
          <AvailabilityBadge
            tone="en-desarrollo"
            label="Persistencia en Fase 8"
          />
        </div>

        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {STATIONS.map((station) => (
            <div
              key={station.slug}
              className="flex flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-[#D9B77D]/30 bg-[#081522]/75 p-4 text-center"
            >
              <Stamp
                className="h-6 w-6 text-[#D9B77D]/55"
                aria-hidden="true"
              />
              <p className="font-display text-xs text-[#F5F0E6]">
                {station.name}
              </p>
              <span className="text-[10px] uppercase tracking-wider text-[#C8C1B4]">
                {station.countryCode}
                {station.optionalExtension ? ' · Opcional' : ''}
              </span>
            </div>
          ))}
        </div>
      </section>

      <PhasePlaceholderNotice
        phase="Fase 8"
        summary="La emisión interactiva de sellos, el formulario de satisfacción (incluyendo la pregunta explícita de calificación general de 1 a 5) y la votación México vs. Perú se implementarán en la Fase 8."
        plannedFeatures={[
          '10 sellos vectoriales propios persistidos por visitante anónimo',
          'Encuesta de satisfacción del estudio + calificación general (1–5)',
          'Votación en vivo México vs. Perú (1 voto por visitante)',
          'Pantalla de cierre cinematográfica y resumen imprimible',
        ]}
      />

      {/* Mensaje institucional de cierre */}
      <InfoPanel
        eyebrow="Universidad del Pacífico · Buenaventura, 2026"
        title="Créditos académicos"
      >
        <p className="font-display text-base text-[#F5F0E6]">
          «Los sistemas de información no solo almacenan datos. Transforman
          información en experiencias.»
        </p>
        <p className="text-xs text-[#C8C1B4]">
          Estudio base presentado por Lauri Yiceth Garcés Angulo, Rita Michel
          Sabanero Mina, Anyi Lusero Díaz y Nicol Fernanda Montaño Huertado ·
          Programa de Gestión Hotelera y Turística · Docente: Engelberto Solís
          Caicedo.
        </p>
      </InfoPanel>

      <AcademicSimulationBanner compact />
    </div>
  );
}
