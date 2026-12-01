import type {
  CountryCode,
  PackageSummary,
  SitStateSnapshot,
} from '@/types/sit';
import {
  getActiveRoomsForPackage,
  getAvailableRooms,
  getBlockingReservations,
} from './accommodationService';

export interface PackageFilter {
  countryCode?: CountryCode;
  destinationId?: string;
  activeOnly?: boolean;
}

export function getPackageUnitCostCop(
  state: SitStateSnapshot,
  packageId: string,
): number {
  return state.operationalCosts
    .filter((item) => item.packageId === packageId)
    .reduce((sum, item) => sum + item.amountPerPassengerCop, 0);
}

export function getPackageSummary(
  state: SitStateSnapshot,
  packageId: string,
): PackageSummary | null {
  const pkg = state.packages.find((item) => item.id === packageId);
  if (!pkg) return null;

  const costBreakdown = state.operationalCosts.filter(
    (item) => item.packageId === pkg.id,
  );
  const unitCostCop = costBreakdown.reduce(
    (sum, item) => sum + item.amountPerPassengerCop,
    0,
  );
  const unitGrossMarginCop = pkg.pricePerPassengerCop - unitCostCop;
  const unitMarginPercent =
    pkg.pricePerPassengerCop > 0
      ? Math.round((unitGrossMarginCop / pkg.pricePerPassengerCop) * 10000) / 100
      : 0;

  const itinerary = state.itineraries
    .filter((day) => day.packageId === pkg.id)
    .sort((a, b) => a.dayNumber - b.dayNumber);

  const activeRooms = getActiveRoomsForPackage(state, pkg.id);
  const availableRoomsList = getAvailableRooms(state, pkg.id);
  const blockingReservations = getBlockingReservations(state, pkg.id);

  const totalRooms = activeRooms.length;
  const availableRooms = availableRoomsList.length;
  const occupiedRooms = Math.max(0, totalRooms - availableRooms);
  const physicalCapacityPassengers = activeRooms.reduce(
    (sum, room) => sum + room.capacity,
    0,
  );
  const occupiedPassengers = blockingReservations.reduce(
    (sum, res) => sum + res.passengerCount,
    0,
  );
  const availablePassengers = availableRoomsList.reduce(
    (sum, room) => sum + room.capacity,
    0,
  );

  return {
    ...pkg,
    unitCostCop,
    unitGrossMarginCop,
    unitMarginPercent,
    costBreakdown,
    itinerary,
    totalRooms,
    occupiedRooms,
    availableRooms,
    physicalCapacityPassengers,
    occupiedPassengers,
    availablePassengers,
  };
}

export function listPackages(
  state: SitStateSnapshot,
  filter?: PackageFilter,
): PackageSummary[] {
  return state.packages
    .filter((pkg) => {
      if (filter?.countryCode && pkg.countryCode !== filter.countryCode) return false;
      if (filter?.destinationId && pkg.destinationId !== filter.destinationId) return false;
      if (filter?.activeOnly && !pkg.active) return false;
      return true;
    })
    .map((pkg) => getPackageSummary(state, pkg.id))
    .filter((summary): summary is PackageSummary => summary !== null);
}
