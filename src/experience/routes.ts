import type { RoomId } from '@/content/schemas';
import { getStationBySlug } from '@/content';

export interface RoomDefinition {
  id: RoomId;
  number: number;
  path: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  phaseTarget: string;
  theme?: 'mexico' | 'peru';
}

export const ROOMS: readonly RoomDefinition[] = [
  {
    id: 'terminal',
    number: 1,
    path: '/',
    shortTitle: 'Terminal',
    title: 'Terminal Turística Virtual',
    subtitle: 'Planeta interactivo y selección de destino',
    phaseTarget: 'Fase 3 (Globo 3D WebGL)',
  },
  {
    id: 'mexico',
    number: 2,
    path: '/sala/mexico',
    shortTitle: 'México Mágico',
    title: 'México Mágico',
    subtitle: 'Entre culturas y tradiciones',
    phaseTarget: 'Fases 4–5 (Motor y 5 estaciones)',
    theme: 'mexico',
  },
  {
    id: 'peru',
    number: 3,
    path: '/sala/peru',
    shortTitle: 'Perú Ancestral',
    title: 'Perú Ancestral',
    subtitle: 'Un viaje hacia la historia de los Incas',
    phaseTarget: 'Fases 4–5 (Motor y 5 estaciones)',
    theme: 'peru',
  },
  {
    id: 'centro-sit',
    number: 4,
    path: '/sala/centro-sit',
    shortTitle: 'Centro SIT',
    title: 'Centro de Sistemas de Información Turísticos',
    subtitle: 'Arquitectura operativa, flujo de reservas y protección de datos',
    phaseTarget: 'Fase 6',
  },
  {
    id: 'dashboard',
    number: 5,
    path: '/sala/dashboard',
    shortTitle: 'Dashboard',
    title: 'Dashboard Inteligente',
    subtitle: 'Indicadores dinámicos de ventas, ocupación y satisfacción',
    phaseTarget: 'Fases 2 y 6',
  },
  {
    id: 'simulador',
    number: 6,
    path: '/sala/simulador',
    shortTitle: 'Simulador',
    title: 'Simulador de Cotizaciones y Reservas',
    subtitle: 'Cálculo tarifario académico y control de cupos',
    phaseTarget: 'Fases 2 y 7',
  },
  {
    id: 'pasaporte',
    number: 7,
    path: '/sala/pasaporte',
    shortTitle: 'Pasaporte y Cierre',
    title: 'Pasaporte Turístico, Encuesta y Cierre',
    subtitle: 'Sellos digitales, satisfacción y votación de destino favorito',
    phaseTarget: 'Fase 8',
  },
] as const;

export interface ParsedExperienceRoute {
  roomId: RoomId;
  stationSlug: string | null;
  isValid: boolean;
  canonicalPath: string;
}

/**
 * Resuelve cualquier URL de la isla ExperienceApp hacia su sala y estación.
 * Permite acceso directo por URL, recarga y navegación atrás/adelante del navegador.
 */
export function parseExperiencePath(pathname: string): ParsedExperienceRoute {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/';

  if (normalized === '/' || normalized === '/sala/terminal') {
    return {
      roomId: 'terminal',
      stationSlug: null,
      isValid: true,
      canonicalPath: '/',
    };
  }

  const parts = normalized.split('/').filter(Boolean);
  if (parts[0] === 'sala' && parts[1]) {
    const segment = parts[1];
    const stationSlug = parts[2] ?? null;

    if (segment === 'mexico' || segment === 'peru') {
      if (!stationSlug) {
        return {
          roomId: segment,
          stationSlug: null,
          isValid: true,
          canonicalPath: `/sala/${segment}`,
        };
      }
      const station = getStationBySlug(stationSlug);
      if (station && station.destinationId === segment) {
        return {
          roomId: segment,
          stationSlug: station.slug,
          isValid: true,
          canonicalPath: `/sala/${segment}/${station.slug}`,
        };
      }
      return {
        roomId: segment,
        stationSlug: null,
        isValid: false,
        canonicalPath: `/sala/${segment}`,
      };
    }

    const matched = ROOMS.find((r) => r.id === segment);
    if (matched && !stationSlug) {
      return {
        roomId: matched.id,
        stationSlug: null,
        isValid: true,
        canonicalPath: matched.path,
      };
    }
  }

  return {
    roomId: 'terminal',
    stationSlug: null,
    isValid: false,
    canonicalPath: '/',
  };
}

export function getRoomById(roomId: RoomId): RoomDefinition {
  const found = ROOMS.find((r) => r.id === roomId);
  if (!found) {
    return ROOMS[0]!;
  }
  return found;
}
