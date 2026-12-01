import { useState, type ReactElement } from 'react';
import type { DestinationFinancialSummary, OccupancySummary } from '@/types/sit';
import { formatCop, formatCopCompact, formatPercent } from './formatters';

export interface FinancialGroupedBarChartProps {
  destinations: DestinationFinancialSummary[];
}

export function FinancialGroupedBarChart({
  destinations,
}: FinancialGroupedBarChartProps): ReactElement {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const maxValue = Math.max(
    1,
    ...destinations.flatMap((d) => [d.revenueCop, d.costCop, d.grossMarginCop]),
  );

  if (destinations.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#64748B]">
        Sin datos financieros para los filtros aplicados.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#475569]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#059669]" />
          Ingresos confirmados
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#64748B]" />
          Costos operativos
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#0D9488]" />
          Margen bruto
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {destinations.map((dest) => {
          const bars = [
            {
              key: `${dest.countryCode}-rev`,
              label: 'Ingresos',
              value: dest.revenueCop,
              color: '#059669',
            },
            {
              key: `${dest.countryCode}-cost`,
              label: 'Costos',
              value: dest.costCop,
              color: '#64748B',
            },
            {
              key: `${dest.countryCode}-margin`,
              label: 'Margen',
              value: dest.grossMarginCop,
              color: '#0D9488',
            },
          ];

          return (
            <div
              key={dest.destinationId}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {dest.countryCode === 'MX' ? 'México' : 'Perú'}
                  </p>
                  <p className="text-xs text-[#64748B]">{dest.packageId}</p>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Margen {formatPercent(dest.grossMarginPercent)}
                </span>
              </div>

              <div className="flex h-44 items-end justify-around gap-3 border-b border-[#E2E8F0] pb-2 pt-7">
                {bars.map((bar) => {
                  const heightPct = Math.max(
                    6,
                    Math.round((bar.value / maxValue) * 100),
                  );
                  const isHovered = hoveredKey === bar.key;
                  return (
                    <div
                      key={bar.key}
                      className="relative flex h-full flex-1 flex-col items-center justify-end"
                      onMouseEnter={() => setHoveredKey(bar.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                    >
                      {isHovered && (
                        <div className="pointer-events-none absolute -top-7 z-10 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white shadow-md">
                          {bar.label}: {formatCop(bar.value)}
                        </div>
                      )}
                      <span className="mb-1 text-[11px] font-medium text-[#475569]">
                        {formatCopCompact(bar.value)}
                      </span>
                      <div
                        className="w-full max-w-[46px] rounded-t-md transition-all duration-300"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: bar.color,
                          opacity: hoveredKey && !isHovered ? 0.45 : 1,
                        }}
                        role="img"
                        aria-label={`${dest.countryCode} ${bar.label}: ${formatCop(bar.value)}`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 grid grid-cols-3 text-center text-xs font-medium text-[#64748B]">
                <span>Ingresos</span>
                <span>Costos</span>
                <span>Margen</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface OccupancyDonutChartProps {
  occupancy: OccupancySummary;
}

export function OccupancyDonutChart({
  occupancy,
}: OccupancyDonutChartProps): ReactElement {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const ratio =
    occupancy.totalRooms > 0
      ? Math.min(1, Math.max(0, occupancy.occupiedRooms / occupancy.totalRooms))
      : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative h-36 w-36 shrink-0">
        <svg
          viewBox="0 0 132 132"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Ocupación hotelera ${formatPercent(occupancy.occupancyRatePercent)}`}
        >
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="13"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#059669"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-[#0F172A]">
            {formatPercent(occupancy.occupancyRatePercent)}
          </span>
          <span className="text-[11px] font-medium text-[#64748B]">
            {occupancy.occupiedRooms}/{occupancy.totalRooms} hab.
          </span>
        </div>
      </div>

      <div className="w-full space-y-3.5">
        {occupancy.byDestination.map((dest) => (
          <div key={dest.destinationId} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0F172A]">
                {dest.countryCode === 'MX' ? 'México' : 'Perú'}
              </span>
              <span className="text-[#64748B]">
                {dest.occupiedRooms}/{dest.totalRooms} ocupadas ·{' '}
                <strong className="text-[#059669]">
                  {formatPercent(dest.occupancyRatePercent)}
                </strong>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${dest.occupancyRatePercent}%`,
                  backgroundColor: dest.countryCode === 'MX' ? '#059669' : '#0D9488',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface HorizontalMetricBarItem {
  id: string;
  label: string;
  value: number;
  max: number;
  displayValue: string;
  color: string;
}

export function HorizontalMetricBars({
  items,
  emptyLabel = 'Sin registros para mostrar.',
}: {
  items: HorizontalMetricBarItem[];
  emptyLabel?: string;
}): ReactElement {
  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-[#64748B]">{emptyLabel}</p>
    );
  }

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct =
          item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
        return (
          <div key={item.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#0F172A]">{item.label}</span>
              <span className="font-semibold text-[#475569]">{item.displayValue}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
