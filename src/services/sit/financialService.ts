import type {
  DestinationFinancialSummary,
  FinancialSummary,
  SitStateSnapshot,
} from '@/types/sit';

function safePercent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 10000) / 100;
}

/**
 * Calcula dinámicamente los resultados financieros en COP enteros.
 * Política contable de la simulación:
 * - Ingresos, costos y margen bruto efectivos se calculan únicamente sobre reservas CONFIRMADAS.
 * - Las reservas PENDIENTES se informan por separado como proyección pendiente.
 * - Las cotizaciones VIGENTES se informan por separado y no suman como ingresos.
 */
export function getFinancialSummary(state: SitStateSnapshot): FinancialSummary {
  const byDestination: DestinationFinancialSummary[] = state.destinations.map((dest) => {
    const pkg = state.packages.find((p) => p.destinationId === dest.id);
    const destReservations = state.reservations.filter(
      (r) => r.destinationId === dest.id,
    );

    const confirmed = destReservations.filter((r) => r.status === 'CONFIRMADA');
    const pending = destReservations.filter((r) => r.status === 'PENDIENTE');
    const cancelled = destReservations.filter((r) => r.status === 'CANCELADA');

    const revenueCop = confirmed.reduce((sum, r) => sum + r.totalPriceCop, 0);
    const costCop = confirmed.reduce((sum, r) => sum + r.totalCostCop, 0);
    const grossMarginCop = revenueCop - costCop;

    const pendingProjectedRevenueCop = pending.reduce(
      (sum, r) => sum + r.totalPriceCop,
      0,
    );
    const pendingProjectedCostCop = pending.reduce(
      (sum, r) => sum + r.totalCostCop,
      0,
    );
    const pendingProjectedGrossMarginCop =
      pendingProjectedRevenueCop - pendingProjectedCostCop;

    return {
      destinationId: dest.id,
      countryCode: dest.code,
      destinationName: dest.name,
      packageId: pkg?.id ?? '',
      packageName: pkg?.name ?? dest.name,
      confirmedReservations: confirmed.length,
      pendingReservations: pending.length,
      cancelledReservations: cancelled.length,
      confirmedPassengers: confirmed.reduce((sum, r) => sum + r.passengerCount, 0),
      pendingPassengers: pending.reduce((sum, r) => sum + r.passengerCount, 0),
      revenueCop,
      costCop,
      grossMarginCop,
      grossMarginPercent: safePercent(grossMarginCop, revenueCop),
      pendingProjectedRevenueCop,
      pendingProjectedCostCop,
      pendingProjectedGrossMarginCop,
    };
  });

  const confirmedReservations = byDestination.reduce(
    (sum, item) => sum + item.confirmedReservations,
    0,
  );
  const pendingReservations = byDestination.reduce(
    (sum, item) => sum + item.pendingReservations,
    0,
  );
  const cancelledReservations = byDestination.reduce(
    (sum, item) => sum + item.cancelledReservations,
    0,
  );
  const confirmedPassengers = byDestination.reduce(
    (sum, item) => sum + item.confirmedPassengers,
    0,
  );
  const pendingPassengers = byDestination.reduce(
    (sum, item) => sum + item.pendingPassengers,
    0,
  );
  const revenueCop = byDestination.reduce((sum, item) => sum + item.revenueCop, 0);
  const costCop = byDestination.reduce((sum, item) => sum + item.costCop, 0);
  const grossMarginCop = revenueCop - costCop;

  const pendingProjectedRevenueCop = byDestination.reduce(
    (sum, item) => sum + item.pendingProjectedRevenueCop,
    0,
  );
  const pendingProjectedCostCop = byDestination.reduce(
    (sum, item) => sum + item.pendingProjectedCostCop,
    0,
  );
  const pendingProjectedGrossMarginCop =
    pendingProjectedRevenueCop - pendingProjectedCostCop;

  const activeQuotations = state.quotations.filter((q) => q.status === 'VIGENTE');
  const quotationsActiveTotalCop = activeQuotations.reduce(
    (sum, q) => sum + q.totalPriceCop,
    0,
  );

  return {
    currency: 'COP',
    confirmedReservations,
    pendingReservations,
    cancelledReservations,
    totalReservations: state.reservations.length,
    confirmedPassengers,
    pendingPassengers,
    revenueCop,
    costCop,
    grossMarginCop,
    grossMarginPercent: safePercent(grossMarginCop, revenueCop),
    pendingProjectedRevenueCop,
    pendingProjectedCostCop,
    pendingProjectedGrossMarginCop,
    quotationsActiveCount: activeQuotations.length,
    quotationsActiveTotalCop,
    byDestination,
  };
}
