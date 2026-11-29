import { describe, expect, it } from 'vitest';
import { ROOMS, parseExperiencePath } from '@/experience/routes';

describe('Enrutamiento de salas y estaciones (ExperienceApp)', () => {
  it('define las siete salas en orden', () => {
    expect(ROOMS).toHaveLength(7);
    expect(ROOMS.map((r) => r.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('resuelve rutas válidas de salas y estaciones', () => {
    expect(parseExperiencePath('/')).toMatchObject({
      roomId: 'terminal',
      stationSlug: null,
      isValid: true,
    });
    expect(parseExperiencePath('/sala/mexico/')).toMatchObject({
      roomId: 'mexico',
      stationSlug: null,
      isValid: true,
    });
    expect(parseExperiencePath('/sala/mexico/cancun')).toMatchObject({
      roomId: 'mexico',
      stationSlug: 'cancun',
      isValid: true,
    });
    expect(parseExperiencePath('/sala/peru/machu-picchu')).toMatchObject({
      roomId: 'peru',
      stationSlug: 'machu-picchu',
      isValid: true,
    });
    expect(parseExperiencePath('/sala/centro-sit').isValid).toBe(true);
    expect(parseExperiencePath('/sala/dashboard').isValid).toBe(true);
    expect(parseExperiencePath('/sala/simulador').isValid).toBe(true);
    expect(parseExperiencePath('/sala/pasaporte').isValid).toBe(true);
  });

  it('marca como inválidas rutas o estaciones cruzadas', () => {
    expect(parseExperiencePath('/sala/mexico/machu-picchu').isValid).toBe(false);
    expect(parseExperiencePath('/ruta-inexistente').isValid).toBe(false);
  });
});
