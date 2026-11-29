import type { ReactElement } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import {
  AcademicSimulationBanner,
  Button,
  InfoPanel,
  PhasePlaceholderNotice,
} from '@/components/ui';

export interface SimulatorRoomProps {
  onNavigate: (path: string) => void;
}

export default function SimulatorRoom({
  onNavigate,
}: SimulatorRoomProps): ReactElement {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="space-y-3 border-b border-[#D9B77D]/20 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Sala 6 · Simulador de Cotizaciones y Reservas
          </span>
          <Button
            variant="secondary"
            size="sm"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={() => onNavigate('/sala/pasaporte')}
          >
            Ir a Pasaporte y Cierre
          </Button>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#F5F0E6]">
          Planea tu viaje (Simulación Académica)
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#C8C1B4]">
          Módulo transaccional para generar cotizaciones simuladas, validar
          disponibilidad de habitaciones dobles y registrar reservas académicas
          sin procesar pagos reales.
        </p>
      </header>

      <InfoPanel
        eyebrow="Supuestos aprobados para la simulación"
        title="Reglas de cálculo y cupos"
      >
        <ul className="space-y-2 text-sm text-[#F5F0E6]/90">
          <li>
            • <strong>Sin suplemento individual inicialmente:</strong> decisión
            registrada como supuesto de la simulación académica.
          </li>
          <li>
            • <strong>Capacidad real de inventario:</strong> la asignación de
            habitaciones dobles valida siempre los cupos disponibles antes de
            confirmar una reserva.
          </li>
          <li>
            • <strong>Sin datos personales ni pagos:</strong> las reservas
            generadas son estrictamente académicas e imprimibles con marca de
            agua.
          </li>
        </ul>
      </InfoPanel>

      <PhasePlaceholderNotice
        phase="Fases 2 y 7"
        summary="No se habilitan botones de reserva en la Fase 1 para evitar operaciones simuladas sin persistencia real. El simulador completo conectado a Prisma/SQLite se implementará en la Fase 7."
        plannedFeatures={[
          'Selector de paquete (México Mágico / Perú Ancestral) y pasajeros',
          'Cálculo automático de habitaciones y desglose de costos',
          'Validación transaccional de cupos disponibles',
          'Cotización imprimible con marca «SIMULACIÓN ACADÉMICA»',
        ]}
      />

      <AcademicSimulationBanner />
    </div>
  );
}
