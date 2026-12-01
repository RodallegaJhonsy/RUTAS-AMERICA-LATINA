import { useMemo, useState, type ReactElement } from 'react';
import {
  BedDouble,
  CalendarCheck2,
  CircleDollarSign,
  Filter,
  Percent,
  Star,
  ThumbsUp,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { CountryCode, ReservationStatus } from '@/types/sit';
import { useSitStore } from '@/stores/sitStore';
import {
  FinancialGroupedBarChart,
  HorizontalMetricBars,
  OccupancyDonutChart,
} from './SitCharts';
import { formatCop, formatPercent, formatScore } from './formatters';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof CircleDollarSign;
  tone?: 'primary' | 'secondary' | 'neutral' | 'success';
}

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'primary',
}: KpiCardProps): ReactElement {
  const iconTone =
    tone === 'secondary'
      ? 'bg-teal-50 text-[#0D9488] border-teal-100'
      : tone === 'success'
        ? 'bg-emerald-50 text-[#16A34A] border-emerald-100'
        : tone === 'neutral'
          ? 'bg-slate-100 text-[#475569] border-slate-200'
          : 'bg-emerald-50 text-[#059669] border-emerald-100';

  return (
    <article className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-[#64748B]">{title}</p>
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconTone}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight text-[#0F172A]">
          {value}
        </p>
        <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>
      </div>
    </article>
  );
}

export function SitDashboardModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getIndicators = useSitStore((s) => s.getIndicators);

  const [countryFilter, setCountryFilter] = useState<'ALL' | CountryCode>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReservationStatus>('ALL');

  const indicators = useMemo(
    () => getIndicators(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const filteredFinancialDestinations = useMemo(() => {
    if (countryFilter === 'ALL') return indicators.financial.byDestination;
    return indicators.financial.byDestination.filter(
      (d) => d.countryCode === countryFilter,
    );
  }, [indicators.financial.byDestination, countryFilter]);

  const filteredOccupancy = useMemo(() => {
    if (countryFilter === 'ALL') return indicators.occupancy;
    const subset = indicators.occupancy.byDestination.filter(
      (d) => d.countryCode === countryFilter,
    );
    const totalRooms = subset.reduce((s, d) => s + d.totalRooms, 0);
    const occupiedRooms = subset.reduce((s, d) => s + d.occupiedRooms, 0);
    const availableRooms = Math.max(0, totalRooms - occupiedRooms);
    const occupancyRatePercent =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 10000) / 100 : 0;
    return {
      totalRooms,
      occupiedRooms,
      availableRooms,
      occupancyRatePercent,
      byDestination: subset,
    };
  }, [indicators.occupancy, countryFilter]);

  const scopedFinancial = useMemo(() => {
    const revenueCop = filteredFinancialDestinations.reduce(
      (s, d) => s + d.revenueCop,
      0,
    );
    const costCop = filteredFinancialDestinations.reduce(
      (s, d) => s + d.costCop,
      0,
    );
    const grossMarginCop = revenueCop - costCop;
    const grossMarginPercent =
      revenueCop > 0 ? Math.round((grossMarginCop / revenueCop) * 10000) / 100 : 0;
    const confirmedReservations = filteredFinancialDestinations.reduce(
      (s, d) => s + d.confirmedReservations,
      0,
    );
    const pendingReservations = filteredFinancialDestinations.reduce(
      (s, d) => s + d.pendingReservations,
      0,
    );
    const cancelledReservations = filteredFinancialDestinations.reduce(
      (s, d) => s + d.cancelledReservations,
      0,
    );
    const confirmedPassengers = filteredFinancialDestinations.reduce(
      (s, d) => s + d.confirmedPassengers,
      0,
    );
    const pendingPassengers = filteredFinancialDestinations.reduce(
      (s, d) => s + d.pendingPassengers,
      0,
    );
    return {
      revenueCop,
      costCop,
      grossMarginCop,
      grossMarginPercent,
      confirmedReservations,
      pendingReservations,
      cancelledReservations,
      totalReservations:
        confirmedReservations + pendingReservations + cancelledReservations,
      confirmedPassengers,
      pendingPassengers,
    };
  }, [filteredFinancialDestinations]);

  const passengerDistributionItems = useMemo(() => {
    const maxPax = Math.max(
      1,
      ...filteredFinancialDestinations.map((d) => d.confirmedPassengers),
    );
    return filteredFinancialDestinations.map((d) => ({
      id: d.destinationId,
      label: d.countryCode === 'MX' ? 'México Mágico' : 'Perú Ancestral',
      value: d.confirmedPassengers,
      max: maxPax,
      displayValue: `${d.confirmedPassengers} confirmados${
        d.pendingPassengers > 0 ? ` (+${d.pendingPassengers} pend.)` : ''
      }`,
      color: d.countryCode === 'MX' ? '#059669' : '#0D9488',
    }));
  }, [filteredFinancialDestinations]);

  const reservationStatusItems = useMemo(() => {
    const items = [
      {
        id: 'CONFIRMADA',
        label: 'Confirmadas',
        value: scopedFinancial.confirmedReservations,
        color: '#16A34A',
      },
      {
        id: 'PENDIENTE',
        label: 'Pendientes',
        value: scopedFinancial.pendingReservations,
        color: '#D97706',
      },
      {
        id: 'CANCELADA',
        label: 'Canceladas',
        value: scopedFinancial.cancelledReservations,
        color: '#DC2626',
      },
    ];
    const filtered =
      statusFilter === 'ALL'
        ? items
        : items.filter((item) => item.id === statusFilter);
    const maxVal = Math.max(1, ...filtered.map((i) => i.value));
    return filtered.map((i) => ({
      ...i,
      max: maxVal,
      displayValue: `${i.value} reserva(s)`,
    }));
  }, [scopedFinancial, statusFilter]);

  const scopeLabel =
    countryFilter === 'ALL'
      ? 'Consolidado (México y Perú)'
      : countryFilter === 'MX'
        ? 'Filtro activo: México Mágico'
        : 'Filtro activo: Perú Ancestral';

  return (
    <div className="space-y-6">
      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
          <Filter className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          <span className="font-semibold text-[#0F172A]">{scopeLabel}</span>
          {countryFilter !== 'ALL' && (
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
              Consolidado global: {formatCop(indicators.financial.revenueCop)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div
            role="group"
            aria-label="Filtrar por destino"
            className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
          >
            {(
              [
                ['ALL', 'Todos'],
                ['MX', 'México'],
                ['PE', 'Perú'],
              ] as const
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setCountryFilter(code)}
                className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                  countryFilter === code
                    ? 'bg-[#059669] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filtrar estado de reservas en gráfica"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | ReservationStatus)
            }
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="CONFIRMADA">Solo confirmadas</option>
            <option value="PENDIENTE">Solo pendientes</option>
            <option value="CANCELADA">Solo canceladas</option>
          </select>
        </div>
      </div>

      {/* KPIs Financieros */}
      <section aria-label="Indicadores financieros" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Ingresos proyectados"
          value={formatCop(scopedFinancial.revenueCop)}
          subtitle={`${scopedFinancial.confirmedReservations} reserva(s) confirmada(s)`}
          icon={CircleDollarSign}
          tone="primary"
        />
        <KpiCard
          title="Costos operativos"
          value={formatCop(scopedFinancial.costCop)}
          subtitle="Calculados desde operational-costs.json"
          icon={TrendingUp}
          tone="neutral"
        />
        <KpiCard
          title="Margen bruto"
          value={formatCop(scopedFinancial.grossMarginCop)}
          subtitle="Ingresos confirmados − costos operativos"
          icon={Percent}
          tone="secondary"
        />
        <KpiCard
          title="Margen porcentual"
          value={formatPercent(scopedFinancial.grossMarginPercent)}
          subtitle={
            indicators.financial.pendingProjectedRevenueCop > 0
              ? `Pendiente proyectado: ${formatCop(indicators.financial.pendingProjectedRevenueCop)}`
              : 'Sin ingresos pendientes por confirmar'
          }
          icon={Percent}
          tone="success"
        />
      </section>

      {/* KPIs Operativos y de Satisfacción */}
      <section aria-label="Indicadores operativos y de satisfacción" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Reservas y pasajeros"
          value={`${scopedFinancial.confirmedReservations} / ${scopedFinancial.confirmedPassengers} pax`}
          subtitle={`Total: ${scopedFinancial.totalReservations} (${scopedFinancial.pendingReservations} pend. · ${scopedFinancial.cancelledReservations} canc.)`}
          icon={CalendarCheck2}
          tone="secondary"
        />
        <KpiCard
          title="Ocupación hotelera"
          value={formatPercent(filteredOccupancy.occupancyRatePercent)}
          subtitle={`${filteredOccupancy.occupiedRooms} ocupadas · ${filteredOccupancy.availableRooms} disponibles de ${filteredOccupancy.totalRooms}`}
          icon={BedDouble}
          tone="primary"
        />
        <KpiCard
          title="Satisfacción general"
          value={formatScore(indicators.surveys.averageSatisfaction)}
          subtitle={`Índice ${formatPercent(indicators.surveys.satisfactionIndexPercent)} · ${indicators.surveys.totalResponses} encuestas`}
          icon={Star}
          tone="primary"
        />
        <KpiCard
          title="Recomendación"
          value={formatPercent(indicators.surveys.recommendationRatePercent)}
          subtitle={`${indicators.surveys.recommendationCount} de ${indicators.surveys.totalResponses} recomendarían la agencia`}
          icon={ThumbsUp}
          tone="success"
        />
      </section>

      {/* Gráficas principales */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Comparación financiera por destino
              </h2>
              <p className="text-xs text-[#64748B]">
                Ingresos, costos operativos y margen bruto (COP)
              </p>
            </div>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
              Moneda: COP
            </span>
          </div>
          <FinancialGroupedBarChart destinations={filteredFinancialDestinations} />
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Ocupación de habitaciones dobles
            </h2>
            <p className="text-xs text-[#64748B]">
              Inventario hotelero simulado en tiempo real
            </p>
          </div>
          <OccupancyDonutChart occupancy={filteredOccupancy} />
          <p className="mt-5 rounded-lg bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
            Las reservas confirmadas y pendientes bloquean sus habitaciones asignadas; las cancelaciones las liberan de inmediato.
          </p>
        </section>
      </div>

      {/* Distribución de pasajeros y estado de reservas */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Distribución de pasajeros
              </h2>
              <p className="text-xs text-[#64748B]">Demanda confirmada por circuito</p>
            </div>
            <Users className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          </div>
          <HorizontalMetricBars items={passengerDistributionItems} />
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Reservas por estado
              </h2>
              <p className="text-xs text-[#64748B]">Seguimiento operativo</p>
            </div>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
              {scopedFinancial.totalReservations} total
            </span>
          </div>
          <HorizontalMetricBars items={reservationStatusItems} />
        </section>
      </div>

      {/* Interpretación operativa y toma de decisiones basada en reglas deterministas */}
      <section
        aria-label="Análisis operativo y decisiones sugeridas"
        className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Análisis operativo e interpretación de indicadores
            </h2>
            <p className="text-xs text-[#64748B]">
              Conclusiones generadas dinámicamente a partir de los datos actuales del SIT (margen bruto ≠ utilidad neta)
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#064E3B]">Disponibilidad y promoción</p>
            <p className="mt-1 leading-relaxed text-[#475569]">
              {filteredOccupancy.availableRooms > 0
                ? `Quedan ${filteredOccupancy.availableRooms} habitación(es) doble(s) disponible(s) (${formatPercent(filteredOccupancy.occupancyRatePercent)} ocupación). Se recomienda enfocar la campaña en completar estos cupos.`
                : 'El inventario de la salida base está al 100 %. Gestionar nuevas solicitudes en salidas demostrativas adicionales.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#064E3B]">Rentabilidad por destino</p>
            <p className="mt-1 leading-relaxed text-[#475569]">
              Perú Ancestral presenta mayor margen bruto unitario (COP 1.600.000/pax) frente a México Mágico (COP 1.150.000/pax). El margen bruto no descuenta gastos fijos ni publicidad.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#064E3B]">Calidad percibida</p>
            <p className="mt-1 leading-relaxed text-[#475569]">
              Satisfacción de {formatScore(indicators.surveys.averageSatisfaction)} ({formatPercent(indicators.surveys.satisfactionIndexPercent)}) con {formatPercent(indicators.surveys.recommendationRatePercent)} de recomendación afirmativa.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-semibold text-[#064E3B]">Aspectos por mejorar</p>
            <p className="mt-1 leading-relaxed text-[#475569]">
              {snapshot.surveys.some((s) => Boolean(s.improvementComment))
                ? `Se registran ${snapshot.surveys.filter((s) => Boolean(s.improvementComment)).length} comentario(s) de mejora de visitantes en el módulo de Encuestas.`
                : 'No existen comentarios abiertos registrados todavía; las 10 encuestas base no incluyen causas cualitativas específicas.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
