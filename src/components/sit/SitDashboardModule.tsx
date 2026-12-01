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
  accent?: 'gold' | 'green' | 'blue' | 'amber';
}

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'gold',
}: KpiCardProps): ReactElement {
  const accentColor =
    accent === 'green'
      ? 'text-[#48B882] border-[#48B882]/25 bg-[#48B882]/10'
      : accent === 'blue'
        ? 'text-[#7AB8E8] border-[#7AB8E8]/25 bg-[#7AB8E8]/10'
        : accent === 'amber'
          ? 'text-[#E2B15B] border-[#E2B15B]/25 bg-[#E2B15B]/10'
          : 'text-[#D9B77D] border-[#D9B77D]/25 bg-[#D9B77D]/10';

  return (
    <article className="flex flex-col justify-between gap-3 rounded-[4px] border border-[#D9B77D]/18 bg-[#0B1C2C]/85 p-4 transition-colors hover:border-[#D9B77D]/40">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C8C1B4]">
          {title}
        </p>
        <span
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border ${accentColor}`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
      <div>
        <p className="font-display text-xl font-semibold text-[#F5F0E6] sm:text-2xl">
          {value}
        </p>
        <p className="mt-1 text-[11px] text-[#C8C1B4]">{subtitle}</p>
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

  // Indicadores financieros filtrados por destino (manteniendo consolidado visible)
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
      color: d.countryCode === 'MX' ? '#D48C54' : '#D9B77D',
    }));
  }, [filteredFinancialDestinations]);

  const reservationStatusItems = useMemo(() => {
    const items = [
      {
        id: 'CONFIRMADA',
        label: 'Confirmadas',
        value: scopedFinancial.confirmedReservations,
        color: '#48B882',
      },
      {
        id: 'PENDIENTE',
        label: 'Pendientes',
        value: scopedFinancial.pendingReservations,
        color: '#E2B15B',
      },
      {
        id: 'CANCELADA',
        label: 'Canceladas',
        value: scopedFinancial.cancelledReservations,
        color: '#E57373',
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
      {/* Barra de filtros del Dashboard */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-[#C8C1B4]">
          <Filter className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <span className="font-semibold text-[#F5F0E6]">{scopeLabel}</span>
          {countryFilter !== 'ALL' && (
            <span className="text-[11px] text-[#D9B77D]">
              · Consolidado global: {formatCop(indicators.financial.revenueCop)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div
            role="group"
            aria-label="Filtrar por destino"
            className="inline-flex rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] p-0.5"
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
                className={`rounded-[2px] px-2.5 py-1 transition-colors cursor-pointer ${
                  countryFilter === code
                    ? 'bg-[#D9B77D] font-semibold text-[#081522]'
                    : 'text-[#C8C1B4] hover:text-[#F5F0E6]'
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
            className="rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] px-2.5 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="CONFIRMADA">Solo confirmadas</option>
            <option value="PENDIENTE">Solo pendientes</option>
            <option value="CANCELADA">Solo canceladas</option>
          </select>
        </div>
      </div>

      {/* Fila 1: KPIs financieros */}
      <section aria-label="Indicadores financieros" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Ingresos proyectados"
          value={formatCop(scopedFinancial.revenueCop)}
          subtitle={`${scopedFinancial.confirmedReservations} reserva(s) confirmada(s)`}
          icon={CircleDollarSign}
          accent="gold"
        />
        <KpiCard
          title="Costos operativos"
          value={formatCop(scopedFinancial.costCop)}
          subtitle="Calculados desde operational-costs.json"
          icon={TrendingUp}
          accent="blue"
        />
        <KpiCard
          title="Margen bruto"
          value={formatCop(scopedFinancial.grossMarginCop)}
          subtitle="Ingresos confirmados − costos operativos"
          icon={Percent}
          accent="green"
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
          accent="green"
        />
      </section>

      {/* Fila 2: KPIs operativos y de calidad */}
      <section aria-label="Indicadores operativos y de satisfacción" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Reservas y pasajeros"
          value={`${scopedFinancial.confirmedReservations} / ${scopedFinancial.confirmedPassengers} pax`}
          subtitle={`Total: ${scopedFinancial.totalReservations} (${scopedFinancial.pendingReservations} pend. · ${scopedFinancial.cancelledReservations} canc.)`}
          icon={CalendarCheck2}
          accent="blue"
        />
        <KpiCard
          title="Ocupación hotelera"
          value={formatPercent(filteredOccupancy.occupancyRatePercent)}
          subtitle={`${filteredOccupancy.occupiedRooms} ocupadas · ${filteredOccupancy.availableRooms} disponibles de ${filteredOccupancy.totalRooms}`}
          icon={BedDouble}
          accent="gold"
        />
        <KpiCard
          title="Satisfacción general"
          value={formatScore(indicators.surveys.averageSatisfaction)}
          subtitle={`Índice ${formatPercent(indicators.surveys.satisfactionIndexPercent)} · ${indicators.surveys.totalResponses} encuestas`}
          icon={Star}
          accent="amber"
        />
        <KpiCard
          title="Recomendación"
          value={formatPercent(indicators.surveys.recommendationRatePercent)}
          subtitle={`${indicators.surveys.recommendationCount} de ${indicators.surveys.totalResponses} recomendarían la agencia`}
          icon={ThumbsUp}
          accent="green"
        />
      </section>

      {/* Fila 3: Gráficas principales */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
                Comparación financiera
              </p>
              <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
                Ingresos, costos y margen bruto por destino
              </h3>
            </div>
            <span className="text-[11px] text-[#C8C1B4]">Moneda: COP</span>
          </div>
          <FinancialGroupedBarChart destinations={filteredFinancialDestinations} />
        </section>

        <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5 lg:col-span-5">
          <div className="mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
              Inventario hotelero
            </p>
            <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
              Ocupación de habitaciones dobles
            </h3>
          </div>
          <OccupancyDonutChart occupancy={filteredOccupancy} />
          <p className="mt-4 text-[11px] text-[#C8C1B4]">
            Las reservas confirmadas y pendientes bloquean sus habitaciones asignadas; las cancelaciones las liberan de inmediato.
          </p>
        </section>
      </div>

      {/* Fila 4: Distribución de pasajeros y estado de reservas */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
                Demanda por circuito
              </p>
              <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
                Distribución de pasajeros
              </h3>
            </div>
            <Users className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          </div>
          <HorizontalMetricBars items={passengerDistributionItems} />
        </section>

        <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
                Operación de reservas
              </p>
              <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
                Reservas por estado
              </h3>
            </div>
            <span className="text-[11px] text-[#C8C1B4]">
              {scopedFinancial.totalReservations} total
            </span>
          </div>
          <HorizontalMetricBars items={reservationStatusItems} />
        </section>
      </div>
    </div>
  );
}
