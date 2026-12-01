import type { SitIndicators, SitStateSnapshot } from '@/types/sit';
import { getOccupancySummary } from './accommodationService';
import { getFinancialSummary } from './financialService';
import { getSurveySummary } from './surveyService';

/**
 * Calcula dinámicamente todos los indicadores del SIT a partir del estado actual.
 * Ningún KPI está hardcodeado.
 */
export function getSitIndicators(state: SitStateSnapshot): SitIndicators {
  return {
    generatedAt: new Date().toISOString(),
    isAcademicSimulation: true,
    financial: getFinancialSummary(state),
    occupancy: getOccupancySummary(state),
    surveys: getSurveySummary(state),
    counts: {
      destinations: state.destinations.length,
      packages: state.packages.length,
      providers: state.providers.length,
      hotels: state.hotels.length,
      rooms: state.rooms.length,
      customers: state.customers.length,
      passengers: state.passengers.length,
      quotations: state.quotations.length,
      reservations: state.reservations.length,
      surveys: state.surveys.length,
    },
  };
}
