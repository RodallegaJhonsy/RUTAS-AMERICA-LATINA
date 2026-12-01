import type {
  DestinationOccupancySummary,
  OccupancySummary,
  Reservation,
  Room,
  ServiceResult,
  SitStateSnapshot,
} from '@/types/sit';

export interface BookingPeriod {
  startDate: string | null;
  endDate: string | null;
  periodLabel: string;
}

const DEFAULT_ROOM_CAPACITY = 2;

export function isRoomBlockingStatus(status: Reservation['status']): boolean {
  return status === 'CONFIRMADA' || status === 'PENDIENTE';
}

/**
 * Determina si dos periodos de reserva se solapan.
 * - Si ambos tienen fechas concretas (YYYY-MM-DD), verifica intersección de intervalos.
 * - Si alguno carece de fechas concretas (como la salida base del estudio académico),
 *   se considera solapado si comparten la misma etiqueta de periodo o si ambos usan
 *   la salida sin fechas definidas.
 */
export function periodsOverlap(a: BookingPeriod, b: BookingPeriod): boolean {
  if (a.startDate && a.endDate && b.startDate && b.endDate) {
    return a.startDate <= b.endDate && b.startDate <= a.endDate;
  }

  if (!a.startDate && !b.startDate) {
    return a.periodLabel === b.periodLabel;
  }

  // Si una reserva pertenece a la salida base sin fechas concretas y otra sí tiene fechas,
  // protegemos el inventario cuando comparten la misma etiqueta de periodo.
  return a.periodLabel === b.periodLabel;
}

export function calculateRoomsRequired(
  passengerCount: number,
  roomCapacity = DEFAULT_ROOM_CAPACITY,
): number {
  if (passengerCount <= 0 || roomCapacity <= 0) return 0;
  return Math.ceil(passengerCount / roomCapacity);
}

export function getActiveRoomsForPackage(
  state: SitStateSnapshot,
  packageId: string,
): Room[] {
  return state.rooms.filter(
    (room) => room.packageId === packageId && room.status === 'ACTIVA',
  );
}

export function getBlockingReservations(
  state: SitStateSnapshot,
  packageId: string,
  period?: BookingPeriod,
  excludeReservationId?: string,
): Reservation[] {
  return state.reservations.filter((reservation) => {
    if (reservation.packageId !== packageId) return false;
    if (excludeReservationId && reservation.id === excludeReservationId) return false;
    if (!isRoomBlockingStatus(reservation.status)) return false;
    if (!period) return true;
    return periodsOverlap(
      {
        startDate: reservation.startDate,
        endDate: reservation.endDate,
        periodLabel: reservation.periodLabel,
      },
      period,
    );
  });
}

export function getAvailableRooms(
  state: SitStateSnapshot,
  packageId: string,
  period?: BookingPeriod,
  excludeReservationId?: string,
): Room[] {
  const activeRooms = getActiveRoomsForPackage(state, packageId);
  const blocking = getBlockingReservations(state, packageId, period, excludeReservationId);
  const occupiedIds = new Set<string>();
  for (const res of blocking) {
    for (const roomId of res.assignedRoomIds) {
      occupiedIds.add(roomId);
    }
  }
  return activeRooms.filter((room) => !occupiedIds.has(room.id));
}

export function selectRoomsForBooking(
  state: SitStateSnapshot,
  packageId: string,
  passengerCount: number,
  period: BookingPeriod,
): ServiceResult<Room[]> {
  if (!Number.isInteger(passengerCount) || passengerCount < 1) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'La cantidad de pasajeros debe ser un entero mayor o igual a 1.',
    };
  }

  const availableRooms = getAvailableRooms(state, packageId, period);
  const selected: Room[] = [];
  let coveredCapacity = 0;

  for (const room of availableRooms) {
    selected.push(room);
    coveredCapacity += room.capacity;
    if (coveredCapacity >= passengerCount) {
      return { ok: true, data: selected };
    }
  }

  return {
    ok: false,
    code: 'OVERBOOKING',
    message: `No hay habitaciones disponibles suficientes para ${passengerCount} pasajero(s) en este periodo (capacidad disponible: ${coveredCapacity} cupos en ${availableRooms.length} habitación(es)).`,
  };
}

export function getOccupancySummary(state: SitStateSnapshot): OccupancySummary {
  const byDestination: DestinationOccupancySummary[] = state.destinations.map((dest) => {
    const pkg = state.packages.find((p) => p.destinationId === dest.id);
    const activeRooms = state.rooms.filter(
      (r) => r.destinationId === dest.id && r.status === 'ACTIVA',
    );
    const activeRoomIds = new Set(activeRooms.map((r) => r.id));

    const blockingReservations = state.reservations.filter(
      (r) => r.destinationId === dest.id && isRoomBlockingStatus(r.status),
    );

    const occupiedRoomIds = new Set<string>();
    let confirmedPassengers = 0;
    let pendingPassengers = 0;

    for (const res of blockingReservations) {
      for (const roomId of res.assignedRoomIds) {
        if (activeRoomIds.has(roomId)) {
          occupiedRoomIds.add(roomId);
        }
      }
      if (res.status === 'CONFIRMADA') {
        confirmedPassengers += res.passengerCount;
      } else if (res.status === 'PENDIENTE') {
        pendingPassengers += res.passengerCount;
      }
    }

    const totalRooms = activeRooms.length;
    const occupiedRooms = occupiedRoomIds.size;
    const availableRooms = Math.max(0, totalRooms - occupiedRooms);
    const occupancyRatePercent =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 10000) / 100 : 0;
    const totalPhysicalPassengerCapacity = activeRooms.reduce(
      (sum, room) => sum + room.capacity,
      0,
    );

    return {
      destinationId: dest.id,
      countryCode: dest.code,
      destinationName: dest.name,
      packageId: pkg?.id ?? '',
      totalRooms,
      occupiedRooms,
      availableRooms,
      occupancyRatePercent,
      totalPhysicalPassengerCapacity,
      confirmedPassengers,
      pendingPassengers,
    };
  });

  const totalRooms = byDestination.reduce((sum, item) => sum + item.totalRooms, 0);
  const occupiedRooms = byDestination.reduce((sum, item) => sum + item.occupiedRooms, 0);
  const availableRooms = Math.max(0, totalRooms - occupiedRooms);
  const occupancyRatePercent =
    totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 10000) / 100 : 0;

  return {
    totalRooms,
    occupiedRooms,
    availableRooms,
    occupancyRatePercent,
    byDestination,
  };
}
