import { describe, expect, it } from 'vitest';
import {
  DESTINATIONS,
  STATIONS,
  formatCop,
  getStationsByDestination,
} from '@/content';
import { ResourceSlotSchema } from '@/content/schemas';
import { loadResourceRegistry } from '@/lib/resource-registry';

describe('Estructura de destinos y estaciones (Fase 1)', () => {
  it('contiene los dos destinos académicos con las tarifas y costos originales', () => {
    expect(DESTINATIONS).toHaveLength(2);
    const mx = DESTINATIONS.find((d) => d.id === 'mexico');
    const pe = DESTINATIONS.find((d) => d.id === 'peru');

    expect(mx?.simulatedPriceCop).toBe(4_800_000);
    expect(mx?.simulatedCostCop).toBe(3_650_000);
    expect(mx?.durationDays).toBe(5);
    expect(mx?.durationNights).toBe(4);

    expect(pe?.simulatedPriceCop).toBe(5_600_000);
    expect(pe?.simulatedCostCop).toBe(4_000_000);
    expect(pe?.durationDays).toBe(5);
    expect(pe?.durationNights).toBe(4);
  });

  it('conserva exactamente las 10 estaciones en orden y marca Cancún como opcional', () => {
    expect(STATIONS).toHaveLength(10);

    const mxStations = getStationsByDestination('mexico');
    expect(mxStations.map((s) => s.name)).toEqual([
      'Ciudad de México',
      'Teotihuacán',
      'Oaxaca',
      'Chichén Itzá',
      'Cancún',
    ]);
    expect(mxStations.find((s) => s.slug === 'cancun')?.optionalExtension).toBe(
      true,
    );
    expect(
      mxStations
        .filter((s) => s.slug !== 'cancun')
        .every((s) => !s.optionalExtension),
    ).toBe(true);

    const peStations = getStationsByDestination('peru');
    expect(peStations.map((s) => s.name)).toEqual([
      'Lima',
      'Cusco',
      'Valle Sagrado',
      'Ollantaytambo',
      'Machu Picchu',
    ]);
    expect(peStations.every((s) => !s.optionalExtension)).toBe(true);
  });

  it('no inventa coordenadas ni publica recursos sin verificación', () => {
    for (const station of STATIONS) {
      expect(station.coordinates.status).toBe('PENDIENTE');
      expect(station.coordinates.lat).toBeNull();
      expect(station.coordinates.lon).toBeNull();
      expect(station.mediaPlan.every((m) => m.published === false)).toBe(true);
    }
  });

  it('rechaza publicar recursos no verificados o panorámicas sin verifiedAs360', () => {
    const unverifiedPublished = ResourceSlotSchema.safeParse({
      resourceId: 'test-foto',
      kind: 'foto',
      label: 'Foto prueba',
      priority: 'OBLIGATORIO',
      verificationStatus: 'POR BUSCAR',
      published: true,
    });
    expect(unverifiedPublished.success).toBe(false);

    const fakePanorama = ResourceSlotSchema.safeParse({
      resourceId: 'test-pano',
      kind: 'panorama-360',
      label: 'Panorámica sin verificar',
      priority: 'OBLIGATORIO',
      verificationStatus: 'VERIFICADO',
      published: true,
      verifiedAs360: false,
    });
    expect(fakePanorama.success).toBe(false);

    const candidatePending = ResourceSlotSchema.safeParse({
      resourceId: 'test-candidato',
      kind: 'panorama-360',
      label: 'Candidato en investigación',
      priority: 'DESEABLE',
      verificationStatus: 'CANDIDATO',
      published: false,
    });
    expect(candidatePending.success).toBe(true);
  });

  it('carga el registro CSV de recursos incluyendo los activos verificados de Fase 1', () => {
    const entries = loadResourceRegistry();
    expect(entries.length).toBeGreaterThan(20);
    const ids = new Set(entries.map((e) => e.id));
    expect(ids.has('global-identidad-svg')).toBe(true);
    expect(ids.has('global-font-cinzel')).toBe(true);
    expect(ids.has('global-font-inter')).toBe(true);
    expect(ids.has('global-iconos-lucide')).toBe(true);
  });

  it('formatea montos en pesos colombianos (COP)', () => {
    expect(formatCop(4_800_000)).toBe('COP $4.800.000');
  });
});
