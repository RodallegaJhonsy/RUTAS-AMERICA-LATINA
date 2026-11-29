import { z } from 'zod';
import {
  DestinationSchema,
  StationSchema,
  type Destination,
  type Station,
} from './schemas';

import rawDestinations from './destinations.json';
import cdmx from './stations/ciudad-de-mexico.json';
import teotihuacan from './stations/teotihuacan.json';
import oaxaca from './stations/oaxaca.json';
import chichenItza from './stations/chichen-itza.json';
import cancun from './stations/cancun.json';
import lima from './stations/lima.json';
import cusco from './stations/cusco.json';
import valleSagrado from './stations/valle-sagrado.json';
import ollantaytambo from './stations/ollantaytambo.json';
import machuPicchu from './stations/machu-picchu.json';

export const DESTINATIONS: readonly Destination[] = z
  .array(DestinationSchema)
  .parse(rawDestinations);

export const STATIONS: readonly Station[] = z
  .array(StationSchema)
  .parse([
    cdmx,
    teotihuacan,
    oaxaca,
    chichenItza,
    cancun,
    lima,
    cusco,
    valleSagrado,
    ollantaytambo,
    machuPicchu,
  ]);

export function getDestinationById(id: 'mexico' | 'peru'): Destination {
  const found = DESTINATIONS.find((d) => d.id === id);
  if (!found) {
    throw new Error(`Destino no encontrado: ${id}`);
  }
  return found;
}

export function getStationsByDestination(id: 'mexico' | 'peru'): Station[] {
  return STATIONS.filter((s) => s.destinationId === id).sort(
    (a, b) => a.order - b.order,
  );
}

export function getStationBySlug(slug: string): Station | undefined {
  return STATIONS.find((s) => s.slug === slug);
}

export function formatCop(amount: number): string {
  return `COP $${new Intl.NumberFormat('es-CO').format(amount)}`;
}
