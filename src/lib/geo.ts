import * as THREE from 'three';

export interface GeoDestinationPoint {
  id: 'mexico' | 'peru';
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  accentColor: string;
}

/**
 * Coordenadas geográficas de referencia para los marcadores sobre el globo 3D
 * (Ciudad de México y región Lima/Cusco en Perú).
 */
export const GLOBE_DESTINATIONS: readonly GeoDestinationPoint[] = [
  {
    id: 'mexico',
    name: 'México',
    subtitle: 'México Mágico',
    lat: 19.4326,
    lon: -99.1332,
    accentColor: '#E59A5C',
  },
  {
    id: 'peru',
    name: 'Perú',
    subtitle: 'Perú Ancestral',
    lat: -12.0464,
    lon: -77.0428,
    accentColor: '#E7CCA0',
  },
] as const;

/**
 * Convierte latitud/longitud (grados) a coordenadas cartesianas 3D
 * alineadas exactamente con el mapeo UV equirectangular de Three.js SphereGeometry.
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number,
): THREE.Vector3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;

  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

/**
 * Comprueba si el navegador dispone de un contexto WebGL utilizable.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}
