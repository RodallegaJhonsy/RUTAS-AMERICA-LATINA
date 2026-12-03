import { describe, expect, it } from 'vitest';
import {
  FLIGHT_PHASES,
  getPhaseStartTime,
  getTotalFlightDuration,
  sampleFlightTimeline,
} from '@/components/travel/flight3d/FlightTimeline';

describe('FlightTimeline (Vuelo 3D en tiempo real)', () => {
  it('cubre las 10 fases activas en orden secuencial hasta COMPLETE', () => {
    const total = getTotalFlightDuration(false);
    expect(total).toBeGreaterThanOrEqual(35);
    expect(total).toBeLessThanOrEqual(45);

    for (const cfg of FLIGHT_PHASES) {
      const start = getPhaseStartTime(cfg.phase, false);
      const sample = sampleFlightTimeline(start + 0.25, false);
      expect(sample.phase).toBe(cfg.phase);
    }

    const done = sampleFlightTimeline(total + 1, false);
    expect(done.phase).toBe('COMPLETE');
    expect(done.totalProgress).toBe(1);
  });

  it('transiciona correctamente de exterior (BOARDING) a cabina (CABIN_ENTRY..ARRIVAL)', () => {
    const boarding = sampleFlightTimeline(getPhaseStartTime('BOARDING', false) + 0.5, false);
    expect(boarding.showExteriorAircraft).toBe(true);
    expect(boarding.isInsideCabin).toBe(false);
    expect(boarding.canLookAround).toBe(false);

    const cruise = sampleFlightTimeline(getPhaseStartTime('CRUISE', false) + 1.0, false);
    expect(cruise.showExteriorAircraft).toBe(false);
    expect(cruise.isInsideCabin).toBe(true);
    expect(cruise.canLookAround).toBe(true);
    expect(cruise.altitude).toBeGreaterThan(100);
    expect(cruise.cloudPresence).toBe(1);

    const landing = sampleFlightTimeline(getPhaseStartTime('LANDING', false) + 1.5, false);
    expect(landing.isArrivalAirport).toBe(true);
    expect(landing.showAirport).toBe(true);
  });

  it('respeta reducedMotion acortando la duración total sin saltar fases', () => {
    const normal = getTotalFlightDuration(false);
    const reduced = getTotalFlightDuration(true);
    expect(reduced).toBeLessThan(normal);
    expect(reduced).toBeGreaterThan(10);
  });
});
