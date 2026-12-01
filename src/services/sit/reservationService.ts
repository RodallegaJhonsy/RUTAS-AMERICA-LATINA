import {
  CreateReservationInputSchema,
  UpdateReservationInputSchema,
} from '@/schemas/sit';
import type {
  CountryCode,
  CreateReservationInput,
  Origin,
  PreTripChecklist,
  Reservation,
  ReservationStatus,
  ServiceResult,
  SitStateSnapshot,
  UpdateReservationInput,
} from '@/types/sit';

export const DEFAULT_PRE_TRIP_CHECKLIST: Readonly<PreTripChecklist> = Object.freeze({
  itineraryAccepted: false,
  providersConfirmed: false,
  accommodationVerified: false,
  logisticsConfirmed: false,
  entryRequirementsReviewed: false,
  emergencyContactsShared: false,
  cancellationPolicyInformed: false,
  personalDataProtected: false,
});

export function getPreTripChecklist(reservation: Reservation): PreTripChecklist {
  return {
    ...DEFAULT_PRE_TRIP_CHECKLIST,
    ...(reservation.preTripChecklist ?? {}),
  };
}
import { selectRoomsForBooking } from './accommodationService';
import {
  buildFictitiousPassengers,
  createFictitiousCustomer,
  getCustomerById,
} from './customerService';
import { getPackageUnitCostCop } from './packageService';

export interface ReservationFilter {
  countryCode?: CountryCode;
  destinationId?: string;
  packageId?: string;
  status?: ReservationStatus;
  origin?: Origin;
}

function getNextReservationCode(reservations: Reservation[]): string {
  let max = 0;
  for (const res of reservations) {
    if (!res.code.startsWith('R-')) continue;
    const num = Number.parseInt(res.code.slice(2), 10);
    if (Number.isFinite(num) && num > max) max = num;
  }
  return `R-${String(max + 1).padStart(3, '0')}`;
}

export function listReservations(
  state: SitStateSnapshot,
  filter?: ReservationFilter,
): Reservation[] {
  const countryToDestId = new Map(
    state.destinations.map((dest) => [dest.code, dest.id]),
  );

  return state.reservations.filter((res) => {
    if (filter?.countryCode) {
      const targetDestId = countryToDestId.get(filter.countryCode);
      if (res.destinationId !== targetDestId) return false;
    }
    if (filter?.destinationId && res.destinationId !== filter.destinationId) return false;
    if (filter?.packageId && res.packageId !== filter.packageId) return false;
    if (filter?.status && res.status !== filter.status) return false;
    if (filter?.origin && res.origin !== filter.origin) return false;
    return true;
  });
}

export function getReservationById(
  state: SitStateSnapshot,
  reservationId: string,
): Reservation | null {
  return state.reservations.find((r) => r.id === reservationId) ?? null;
}

export function createReservation(
  state: SitStateSnapshot,
  input: CreateReservationInput,
): ServiceResult<{ state: SitStateSnapshot; reservation: Reservation }> {
  const parsed = CreateReservationInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: firstIssue?.message ?? 'Datos de reserva inválidos.',
    };
  }

  const data = parsed.data;
  const generatedCode = getNextReservationCode(state.reservations);
  const reservationId = data.id ?? data.code ?? generatedCode;
  const reservationCode = data.code ?? reservationId;

  if (
    state.reservations.some(
      (r) => r.id === reservationId || r.code === reservationCode,
    )
  ) {
    return {
      ok: false,
      code: 'DUPLICATE_ID',
      message: `Ya existe una reserva con el identificador o código "${reservationId}".`,
    };
  }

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
      message: `La cantidad de pasajeros (${data.passengerCount}) excede el cupo máximo por salida (${pkg.maxPassengersPerDeparture}).`,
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

  let workingState = state;
  let customerId = data.customerId;
  const origin: Origin = data.origin ?? 'VISITOR';

  if (customerId) {
    const existingCustomer = getCustomerById(workingState, customerId);
    if (!existingCustomer) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: `El cliente "${customerId}" no existe en el registro.`,
      };
    }
  } else {
    const created = createFictitiousCustomer(workingState, {
      displayLabel: data.customerLabel,
      origin,
    });
    workingState = created.state;
    customerId = created.customer.id;
  }

  const newPassengers = buildFictitiousPassengers(
    workingState,
    reservationId,
    customerId,
    data.passengerCount,
    origin,
  );

  const unitPriceCop = pkg.pricePerPassengerCop;
  const unitCostCop = getPackageUnitCostCop(workingState, pkg.id);
  const totalPriceCop = unitPriceCop * data.passengerCount;
  const totalCostCop = unitCostCop * data.passengerCount;
  const grossMarginCop = totalPriceCop - totalCostCop;
  const now = new Date().toISOString();

  const reservation: Reservation = {
    id: reservationId,
    code: reservationCode,
    packageId: pkg.id,
    destinationId: pkg.destinationId,
    customerId,
    quotationId: data.quotationId ?? null,
    passengerCount: data.passengerCount,
    passengerIds: newPassengers.map((p) => p.id),
    assignedRoomIds: roomSelection.data.map((r) => r.id),
    unitPriceCop,
    unitCostCop,
    totalPriceCop,
    totalCostCop,
    grossMarginCop,
    startDate: period.startDate,
    endDate: period.endDate,
    periodLabel: period.periodLabel,
    status: data.status ?? 'PENDIENTE',
    origin,
    notes: data.notes ?? null,
    isAcademicSimulation: true,
    createdAt: now,
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      reservation,
      state: {
        ...workingState,
        updatedAt: now,
        passengers: [...workingState.passengers, ...newPassengers],
        reservations: [...workingState.reservations, reservation],
      },
    },
  };
}

export function convertQuotationToReservation(
  state: SitStateSnapshot,
  quotationId: string,
  options?: { status?: 'PENDIENTE' | 'CONFIRMADA'; customerLabel?: string; notes?: string | null },
): ServiceResult<{ state: SitStateSnapshot; reservation: Reservation }> {
  const quotation = state.quotations.find((q) => q.id === quotationId);
  if (!quotation) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `No se encontró la cotización "${quotationId}".`,
    };
  }

  if (quotation.status !== 'VIGENTE') {
    return {
      ok: false,
      code: 'INVALID_STATE',
      message: `La cotización "${quotationId}" tiene estado "${quotation.status}" y no puede convertirse en reserva.`,
    };
  }

  const created = createReservation(state, {
    packageId: quotation.packageId,
    passengerCount: quotation.passengerCount,
    customerId: quotation.customerId ?? undefined,
    customerLabel: options?.customerLabel,
    quotationId: quotation.id,
    startDate: quotation.startDate,
    endDate: quotation.endDate,
    periodLabel: quotation.periodLabel,
    status: options?.status ?? 'PENDIENTE',
    origin: quotation.origin,
    notes: options?.notes ?? quotation.notes,
  });

  if (!created.ok) {
    return created;
  }

  const updatedQuotations = created.data.state.quotations.map((q) =>
    q.id === quotation.id
      ? {
          ...q,
          status: 'CONVERTIDA' as const,
          convertedReservationId: created.data.reservation.id,
        }
      : q,
  );

  return {
    ok: true,
    data: {
      reservation: created.data.reservation,
      state: {
        ...created.data.state,
        quotations: updatedQuotations,
      },
    },
  };
}

/**
 * Confirma una reserva de forma idempotente (no duplica habitaciones ni ingresos).
 */
export function confirmReservation(
  state: SitStateSnapshot,
  reservationId: string,
): ServiceResult<{ state: SitStateSnapshot; reservation: Reservation }> {
  const existing = getReservationById(state, reservationId);
  if (!existing) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `No se encontró la reserva "${reservationId}".`,
    };
  }

  if (existing.status === 'CONFIRMADA') {
    return { ok: true, data: { state, reservation: existing } };
  }

  if (existing.status === 'CANCELADA') {
    return {
      ok: false,
      code: 'INVALID_STATE',
      message: 'Una reserva cancelada no puede confirmarse directamente; cree una nueva reserva.',
    };
  }

  const now = new Date().toISOString();
  const updated: Reservation = {
    ...existing,
    status: 'CONFIRMADA',
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      reservation: updated,
      state: {
        ...state,
        updatedAt: now,
        reservations: state.reservations.map((r) =>
          r.id === reservationId ? updated : r,
        ),
      },
    },
  };
}

/**
 * Cancela una reserva y libera inmediatamente las habitaciones asignadas.
 */
export function cancelReservation(
  state: SitStateSnapshot,
  reservationId: string,
): ServiceResult<{ state: SitStateSnapshot; reservation: Reservation }> {
  const existing = getReservationById(state, reservationId);
  if (!existing) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `No se encontró la reserva "${reservationId}".`,
    };
  }

  if (existing.status === 'CANCELADA') {
    return { ok: true, data: { state, reservation: existing } };
  }

  const now = new Date().toISOString();
  const updated: Reservation = {
    ...existing,
    status: 'CANCELADA',
    assignedRoomIds: [],
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      reservation: updated,
      state: {
        ...state,
        updatedAt: now,
        reservations: state.reservations.map((r) =>
          r.id === reservationId ? updated : r,
        ),
      },
    },
  };
}

export function updateReservation(
  state: SitStateSnapshot,
  reservationId: string,
  input: UpdateReservationInput,
): ServiceResult<{ state: SitStateSnapshot; reservation: Reservation }> {
  const existing = getReservationById(state, reservationId);
  if (!existing) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `No se encontró la reserva "${reservationId}".`,
    };
  }

  const parsed = UpdateReservationInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: firstIssue?.message ?? 'Datos de actualización inválidos.',
    };
  }

  const now = new Date().toISOString();
  const updated: Reservation = {
    ...existing,
    notes:
      parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
    periodLabel: parsed.data.periodLabel ?? existing.periodLabel,
    providerConfirmationStatus:
      parsed.data.providerConfirmationStatus !== undefined
        ? parsed.data.providerConfirmationStatus
        : existing.providerConfirmationStatus,
    simulatedPayment:
      parsed.data.simulatedPayment !== undefined
        ? parsed.data.simulatedPayment
        : existing.simulatedPayment,
    preTripChecklist:
      parsed.data.preTripChecklist !== undefined
        ? parsed.data.preTripChecklist
        : existing.preTripChecklist,
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      reservation: updated,
      state: {
        ...state,
        updatedAt: now,
        reservations: state.reservations.map((r) =>
          r.id === reservationId ? updated : r,
        ),
      },
    },
  };
}
