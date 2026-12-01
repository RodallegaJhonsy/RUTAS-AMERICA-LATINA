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
      <div className="flex h-56 items-center justify-center rounded-[4px] border border-[#D9B77D]/15 bg-[#050E17]/60 text-xs text-[#C8C1B4]">
        Sin datos financieros para los filtros aplicados.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#C8C1B4]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#D9B77D]" />
          Ingresos confirmados
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#7AB8E8]" />
          Costos operativos
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#48B882]" />
          Margen bruto
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {destinations.map((dest) => {
          const bars = [
            {
              key: `${dest.countryCode}-rev`,
              label: 'Ingresos',
              value: dest.revenueCop,
              color: '#D9B77D',
            },
            {
              key: `${dest.countryCode}-cost`,
              label: 'Costos',
              value: dest.costCop,
              color: '#7AB8E8',
            },
            {
              key: `${dest.countryCode}-margin`,
              label: 'Margen',
              value: dest.grossMarginCop,
              color: '#48B882',
            },
          ];

          return (
            <div
              key={dest.destinationId}
              className="rounded-[4px] border border-[#D9B77D]/18 bg-[#050E17]/75 p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D9B77D]">
                    {dest.countryCode === 'MX' ? 'México' : 'Perú'}
                  </p>
                  <p className="text-xs text-[#C8C1B4]">{dest.packageId}</p>
                </div>
                <span className="rounded-[3px] border border-[#48B882]/30 bg-[#48B882]/10 px-2 py-0.5 text-[11px] font-medium text-[#7AE0AE]">
                  Margen {formatPercent(dest.grossMarginPercent)}
                </span>
              </div>

              <div className="flex h-44 items-end justify-around gap-3 border-b border-[#D9B77D]/15 pb-2 pt-6">
                {bars.map((bar) => {
                  const heightPct = Math.max(4, Math.round((bar.value / maxValue) * 100));
                  const isHovered = hoveredKey === bar.key;
                  return (
                    <div
                      key={bar.key}
                      className="relative flex h-full flex-1 flex-col items-center justify-end"
                      onMouseEnter={() => setHoveredKey(bar.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                    >
                      {isHovered && (
                        <div className="pointer-events-none absolute -top-7 z-10 whitespace-nowrap rounded-[3px] border border-[#D9B77D]/45 bg-[#081522] px-2 py-1 text-[11px] font-medium text-[#F5F0E6] shadow-lg">
                          {bar.label}: {formatCop(bar.value)}
                        </div>
                      )}
                      <span className="mb-1 text-[10px] font-medium text-[#C8C1B4]">
                        {formatCopCompact(bar.value)}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-[3px] transition-all duration-300"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: bar.color,
                          opacity: hoveredKey && !isHovered ? 0.55 : 1,
                        }}
                        role="img"
                        aria-label={`${dest.countryCode} ${bar.label}: ${formatCop(bar.value)}`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 grid grid-cols-3 text-center text-[11px] text-[#C8C1B4]">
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
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90" role="img" aria-label={`Ocupación hotelera ${formatPercent(occupancy.occupancyRatePercent)}`}>
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="rgba(217, 183, 125, 0.14)"
            strokeWidth="14"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="#D9B77D"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-xl font-semibold text-[#F5F0E6]">
            {formatPercent(occupancy.occupancyRatePercent)}
          </span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
            {occupancy.occupiedRooms}/{occupancy.totalRooms} hab.
          </span>
        </div>
      </div>

      <div className="w-full space-y-3">
        {occupancy.byDestination.map((dest) => (
          <div key={dest.destinationId} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#F5F0E6]">
                {dest.countryCode === 'MX' ? 'México' : 'Perú'}
              </span>
              <span className="text-[#C8C1B4]">
                {dest.occupiedRooms}/{dest.totalRooms} ocupadas ·{' '}
                <strong className="text-[#D9B77D]">
                  {formatPercent(dest.occupancyRatePercent)}
                </strong>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#142C44]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${dest.occupancyRatePercent}%`,
                  backgroundColor: dest.countryCode === 'MX' ? '#D48C54' : '#D9B77D',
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
      <p className="py-6 text-center text-xs text-[#C8C1B4]">{emptyLabel}</p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
        return (
          <div key={item.id} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#F5F0E6]">{item.label}</span>
              <span className="font-medium text-[#C8C1B4]">{item.displayValue}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#142C44]">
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
