import { describe, expect, it } from 'vitest';
import { GLOBE_DESTINATIONS, latLonToVector3 } from '@/lib/geo';

describe('Conversión geodésica del planeta 3D', () => {
  it('ubica (0°, -90°) exactamente en el eje +Z frente a la cámara inicial', () => {
    const v = latLonToVector3(0, -90, 2);
    expect(v.x).toBeCloseTo(0, 4);
    expect(v.y).toBeCloseTo(0, 4);
    expect(v.z).toBeCloseTo(2, 4);
  });

  it('ubica México al norte/oeste y Perú al sur/este sobre el radio exacto', () => {
    const mx = GLOBE_DESTINATIONS.find((d) => d.id === 'mexico')!;
    const pe = GLOBE_DESTINATIONS.find((d) => d.id === 'peru')!;
    const vMx = latLonToVector3(mx.lat, mx.lon, 2);
    const vPe = latLonToVector3(pe.lat, pe.lon, 2);

    expect(vMx.length()).toBeCloseTo(2, 4);
    expect(vPe.length()).toBeCloseTo(2, 4);
    expect(vMx.y).toBeGreaterThan(0); // Hemisferio norte
    expect(vPe.y).toBeLessThan(0); // Hemisferio sur
    expect(vMx.z).toBeGreaterThan(1.5); // Cara frontal
    expect(vPe.z).toBeGreaterThan(1.5); // Cara frontal
  });
});
