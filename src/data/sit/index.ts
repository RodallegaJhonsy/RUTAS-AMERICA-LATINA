import agencyRaw from './agency.json';
import customersRaw from './customers.json';
import destinationsRaw from './destinations.json';
import hotelsRaw from './hotels.json';
import itinerariesRaw from './itineraries.json';
import operationalCostsRaw from './operational-costs.json';
import packagesRaw from './packages.json';
import passengersRaw from './passengers.json';
import providersRaw from './providers.json';
import reservationsRaw from './reservations.json';
import roomsRaw from './rooms.json';
import settingsRaw from './settings.json';
import surveysRaw from './surveys.json';

import {
  SIT_SCHEMA_VERSION,
  SIT_SEED_VERSION,
  SitStateSnapshotSchema,
} from '@/schemas/sit';
import type { SitStateSnapshot } from '@/types/sit';

const SEED_SNAPSHOT_TIMESTAMP = '2026-03-05T12:45:00.000Z';

const VALIDATED_SEED_SNAPSHOT: Readonly<SitStateSnapshot> = Object.freeze(
  SitStateSnapshotSchema.parse({
    schemaVersion: SIT_SCHEMA_VERSION,
    seedVersion: SIT_SEED_VERSION,
    updatedAt: SEED_SNAPSHOT_TIMESTAMP,
    agency: agencyRaw,
    settings: settingsRaw,
    destinations: destinationsRaw,
    packages: packagesRaw,
    operationalCosts: operationalCostsRaw,
    itineraries: itinerariesRaw,
    providers: providersRaw,
    hotels: hotelsRaw,
    rooms: roomsRaw,
    customers: customersRaw,
    passengers: passengersRaw,
    quotations: [],
    reservations: reservationsRaw,
    surveys: surveysRaw,
  }),
);

/**
 * Devuelve una copia profunda e independiente del estado semilla oficial del estudio académico.
 * Garantiza que la semilla en memoria nunca sea mutada.
 */
export function createInitialSitSnapshot(): SitStateSnapshot {
  return structuredClone(VALIDATED_SEED_SNAPSHOT);
}

export function getSeedVersion(): string {
  return SIT_SEED_VERSION;
}
