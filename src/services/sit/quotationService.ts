import { CreateQuotationInputSchema } from '@/schemas/sit';
import type {
  CreateQuotationInput,
  Quotation,
  QuotationStatus,
  ServiceResult,
  SitStateSnapshot,
} from '@/types/sit';
import {
  calculateRoomsRequired,
  selectRoomsForBooking,
} from './accommodationService';
import { getPackageUnitCostCop } from './packageService';

export interface QuotationFilter {
  packageId?: string;
  destinationId?: string;
  status?: QuotationStatus;
}

function getNextQuotationCode(quotations: Quotation[]): string {
  let max = 0;
  for (const item of quotations) {
    if (!item.code.startsWith('COT-')) continue;
    const num = Number.parseInt(item.code.slice(4), 10);
    if (Number.isFinite(num) && num > max) max = num;
  }
  return `COT-${String(max + 1).padStart(3, '0')}`;
}

export function listQuotations(
  state: SitStateSnapshot,
  filter?: QuotationFilter,
): Quotation[] {
  return state.quotations.filter((q) => {
    if (filter?.packageId && q.packageId !== filter.packageId) return false;
    if (filter?.destinationId && q.destinationId !== filter.destinationId) return false;
    if (filter?.status && q.status !== filter.status) return false;
    return true;
  });
}

export function createQuotation(
  state: SitStateSnapshot,
  input: CreateQuotationInput,
): ServiceResult<{ state: SitStateSnapshot; quotation: Quotation }> {
  const parsed = CreateQuotationInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: firstIssue?.message ?? 'Datos de cotización inválidos.',
    };
  }

  const data = parsed.data;
  const pkg = state.packages.find((p) => p.id === data.packageId);
  if (!pkg || !pkg.active) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `El paquete turístico "${data.packageId}" no existe o no está activo.`,
    };
  }

  if (data.passengerCount > pkg.maxPassengersPerDeparture) {
    return {
      ok: false,
      code: 'OVERBOOKING',
      message: `La cantidad solicitada (${data.passengerCount}) supera el cupo máximo por salida (${pkg.maxPassengersPerDeparture} pasajeros).`,
    };
  }

  const period = {
    startDate: data.startDate ?? null,
    endDate: data.endDate ?? null,
    periodLabel: data.periodLabel ?? state.settings.defaultPeriodLabel,
  };

  const roomSelection = selectRoomsForBooking(
    state,
    pkg.id,
    data.passengerCount,
    period,
  );
  if (!roomSelection.ok) {
    return roomSelection;
  }

  const unitPriceCop = pkg.pricePerPassengerCop;
  const unitCostCop = getPackageUnitCostCop(state, pkg.id);
  const totalPriceCop = unitPriceCop * data.passengerCount;
  const estimatedTotalCostCop = unitCostCop * data.passengerCount;
  const estimatedGrossMarginCop = totalPriceCop - estimatedTotalCostCop;
  const roomsRequired = calculateRoomsRequired(data.passengerCount, 2);

  const code = getNextQuotationCode(state.quotations);
  const now = new Date().toISOString();

  const quotation: Quotation = {
    id: code,
    code,
    packageId: pkg.id,
    destinationId: pkg.destinationId,
    customerId: data.customerId ?? null,
    passengerCount: data.passengerCount,
    roomsRequired,
    unitPriceCop,
    unitCostCop,
    totalPriceCop,
    estimatedTotalCostCop,
    estimatedGrossMarginCop,
    startDate: period.startDate,
    endDate: period.endDate,
    periodLabel: period.periodLabel,
    status: 'VIGENTE',
    convertedReservationId: null,
    origin: data.origin ?? 'VISITOR',
    notes: data.notes ?? null,
    isAcademicSimulation: true,
    createdAt: now,
  };

  return {
    ok: true,
    data: {
      quotation,
      state: {
        ...state,
        updatedAt: now,
        quotations: [...state.quotations, quotation],
      },
    },
  };
}

export function cancelQuotation(
  state: SitStateSnapshot,
  quotationId: string,
): ServiceResult<{ state: SitStateSnapshot; quotation: Quotation }> {
  const existing = state.quotations.find((q) => q.id === quotationId);
  if (!existing) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `No se encontró la cotización "${quotationId}".`,
    };
  }

  if (existing.status === 'CONVERTIDA') {
    return {
      ok: false,
      code: 'INVALID_STATE',
      message: 'Una cotización ya convertida en reserva no puede anularse.',
    };
  }

  const updated: Quotation = {
    ...existing,
    status: 'ANULADA',
  };

  return {
    ok: true,
    data: {
      quotation: updated,
      state: {
        ...state,
        updatedAt: new Date().toISOString(),
        quotations: state.quotations.map((q) => (q.id === quotationId ? updated : q)),
      },
    },
  };
}
