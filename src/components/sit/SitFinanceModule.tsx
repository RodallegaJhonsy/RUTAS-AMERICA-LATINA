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
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#059669]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Estado de resultados de la simulación académica (COP)
            </h2>
          </div>
          <span className="rounded-full bg-[#F1F5F9] px-3 py-0.5 text-xs font-medium text-[#475569]">
            Solo reservas confirmadas ({financial.confirmedReservations})
          </span>
        </div>

        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-xs font-medium text-[#64748B]">Ingresos proyectados</p>
            <p className="mt-1 text-xl font-bold text-[#059669]">
              {formatCop(financial.revenueCop)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-xs font-medium text-[#64748B]">− Costos operativos</p>
            <p className="mt-1 text-xl font-bold text-[#0F172A]">
              {formatCop(financial.costCop)}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <p className="text-xs font-medium text-[#064E3B]">= Margen bruto</p>
            <p className="mt-1 text-xl font-bold text-[#064E3B]">
              {formatCop(financial.grossMarginCop)}
            </p>
          </div>
          <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
            <p className="text-xs font-medium text-[#0D9488]">Margen porcentual</p>
            <p className="mt-1 text-xl font-bold text-[#0D9488]">
              {formatPercent(financial.grossMarginPercent)}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h3 className="mb-4 text-base font-bold text-[#0F172A]">
          Comparación financiera: México Mágico vs. Perú Ancestral
        </h3>
        <FinancialGroupedBarChart destinations={financial.byDestination} />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {packages.map((pkg) => (
          <section
            key={pkg.id}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
                  Estructura unitaria · {pkg.id}
                </p>
                <h3 className="text-sm font-bold text-[#0F172A]">{pkg.name}</h3>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                Margen/pax: {formatCop(pkg.unitGrossMarginCop)}
              </span>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                <tr>
                  <th className="py-2.5">Rubro operativo</th>
                  <th className="py-2.5 text-right">Costo / pasajero</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {pkg.costBreakdown.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 text-[#334155]">{item.label}</td>
                    <td className="py-2.5 text-right font-mono text-[#475569]">
                      {formatCop(item.amountPerPassengerCop)}
                    </td>
                  </tr>
                ))}
                <tr className="font-semibold text-[#0F172A]">
                  <td className="pt-3 pb-1">Total costo operativo unitario</td>
                  <td className="pt-3 pb-1 text-right font-mono text-[#0F172A]">
                    {formatCop(pkg.unitCostCop)}
                  </td>
                </tr>
                <tr className="font-semibold text-[#059669]">
                  <td className="py-1">Precio de venta unitario</td>
                  <td className="py-1 text-right font-mono text-[#059669]">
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
