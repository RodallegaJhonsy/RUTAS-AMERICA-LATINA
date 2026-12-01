import { useMemo, type ReactElement } from 'react';
import { Calculator } from 'lucide-react';
import { useSitStore } from '@/stores/sitStore';
import { FinancialGroupedBarChart } from './SitCharts';
import { formatCop, formatPercent } from './formatters';

export function SitFinanceModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getFinancialSummary = useSitStore((s) => s.getFinancialSummary);
  const getPackages = useSitStore((s) => s.getPackages);

  const financial = useMemo(
    () => getFinancialSummary(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );
  const packages = useMemo(
    () => getPackages(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  return (
    <div className="space-y-6">
      {/* Fórmula explícita del margen */}
      <section className="rounded-[4px] border border-[#D9B77D]/25 bg-[#0B1C2C]/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-[#F5F0E6]">
              Estado de resultados de la simulación académica (COP)
            </h2>
          </div>
          <span className="text-[11px] text-[#C8C1B4]">
            Solo reservas confirmadas ({financial.confirmedReservations})
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-[3px] border border-[#D9B77D]/20 bg-[#050E17]/80 p-3.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              Ingresos proyectados
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-[#E7CCA0]">
              {formatCop(financial.revenueCop)}
            </p>
          </div>
          <div className="rounded-[3px] border border-[#7AB8E8]/25 bg-[#050E17]/80 p-3.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              − Costos operativos
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-[#9DD0F5]">
              {formatCop(financial.costCop)}
            </p>
          </div>
          <div className="rounded-[3px] border border-[#48B882]/30 bg-[#050E17]/80 p-3.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              = Margen bruto
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-[#7AE0AE]">
              {formatCop(financial.grossMarginCop)}
            </p>
          </div>
          <div className="rounded-[3px] border border-[#48B882]/30 bg-[#050E17]/80 p-3.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
              Margen porcentual
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-[#7AE0AE]">
              {formatPercent(financial.grossMarginPercent)}
            </p>
          </div>
        </div>
      </section>

      {/* Gráfica comparativa México vs Perú */}
      <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <h3 className="mb-4 font-display text-base font-semibold text-[#F5F0E6]">
          Comparación financiera: México Mágico vs. Perú Ancestral
        </h3>
        <FinancialGroupedBarChart destinations={financial.byDestination} />
      </section>

      {/* Desglose de costos por paquete desde operational-costs.json */}
      <div className="grid gap-5 lg:grid-cols-2">
        {packages.map((pkg) => (
          <section
            key={pkg.id}
            className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D9B77D]">
                  Estructura unitaria · {pkg.id}
                </p>
                <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
                  {pkg.name}
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#7AE0AE]">
                Margen/pax: {formatCop(pkg.unitGrossMarginCop)}
              </span>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D9B77D]/15 text-[10px] uppercase tracking-[0.12em] text-[#C8C1B4]">
                <tr>
                  <th className="py-2">Rubro operativo</th>
                  <th className="py-2 text-right">Costo / pasajero</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9B77D]/10">
                {pkg.costBreakdown.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 text-[#F5F0E6]">{item.label}</td>
                    <td className="py-2 text-right font-mono text-[#C8C1B4]">
                      {formatCop(item.amountPerPassengerCop)}
                    </td>
                  </tr>
                ))}
                <tr className="font-semibold text-[#F5F0E6]">
                  <td className="pt-2.5">Total costo operativo unitario</td>
                  <td className="pt-2.5 text-right font-mono text-[#9DD0F5]">
                    {formatCop(pkg.unitCostCop)}
                  </td>
                </tr>
                <tr className="font-semibold text-[#F5F0E6]">
                  <td className="py-1">Precio de venta unitario</td>
                  <td className="py-1 text-right font-mono text-[#E7CCA0]">
                    {formatCop(pkg.pricePerPassengerCop)}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </div>
  );
}
