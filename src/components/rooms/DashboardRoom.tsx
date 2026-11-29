import type { ReactElement } from 'react';
import { ArrowRight, BarChart3 } from 'lucide-react';
import {
  AcademicSimulationBanner,
  Button,
  EmptyState,
  PhasePlaceholderNotice,
} from '@/components/ui';

export interface DashboardRoomProps {
  onNavigate: (path: string) => void;
}

export default function DashboardRoom({
  onNavigate,
}: DashboardRoomProps): ReactElement {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="space-y-3 border-b border-[#D9B77D]/20 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Sala 5 · Dashboard Inteligente
          </span>
          <Button
            variant="secondary"
            size="sm"
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={() => onNavigate('/sala/simulador')}
          >
            Ir al Simulador
          </Button>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#F5F0E6]">
          Tablero Dinámico de Indicadores
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#C8C1B4]">
          Los indicadores de ventas, ocupación, margen bruto, satisfacción y
          recomendación se calcularán exclusivamente desde la base de datos
          SQLite mediante servicios de dominio, sin valores estáticos.
        </p>
      </header>

      <EmptyState
        title="Base de datos e indicadores dinámicos pendientes de Fase 2 y Fase 6"
        description="Siguiendo la regla de no mostrar indicadores hardcodeados ni simular conexiones inexistentes, los KPIs y gráficos interactivos se habilitarán una vez implementados Prisma 7, SQLite y el endpoint /api/indicators en la Fase 2, y las visualizaciones en la Fase 6."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate('/sala/centro-sit')}
          >
            Revisar arquitectura en Centro SIT
          </Button>
        }
      />

      <PhasePlaceholderNotice
        phase="Fases 2 y 6"
        summary="En la Fase 2 se creará la semilla académica y el servicio de cálculo dinámico; en la Fase 6 se integrará Recharts con selector entre «Datos académicos originales» y «Con simulaciones de visitantes»."
        plannedFeatures={[
          'Cálculo dinámico desde SQLite (ingresos, costos, margen bruto)',
          'Ocupación por habitaciones y cupos disponibles',
          'Satisfacción promedio, porcentual y recomendación',
          'Gráficos responsivos con respeto a movimiento reducido',
        ]}
      />

      <AcademicSimulationBanner />
    </div>
  );
}
