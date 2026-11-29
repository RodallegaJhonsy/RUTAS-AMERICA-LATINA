import { useEffect, useMemo, type ReactElement } from 'react';
import * as THREE from 'three';

export interface StarfieldProps {
  count?: number;
}

/**
 * Campo estelar procedimental con variaciones sutiles de color y profundidad.
 * No requiere texturas externas.
 */
export function Starfield({ count = 1600 }: StarfieldProps): ReactElement {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    // Generador determinista simple para consistencia visual
    let seed = 42197;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const r = 28 + rand() * 52;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = rand();
      const brightness = 0.5 + rand() * 0.5;
      if (tint < 0.25) {
        // Azul estelar tenue
        colors[i * 3] = 0.78 * brightness;
        colors[i * 3 + 1] = 0.88 * brightness;
        colors[i * 3 + 2] = 1.0 * brightness;
      } else if (tint > 0.82) {
        // Dorado estelar suave
        colors[i * 3] = 1.0 * brightness;
        colors[i * 3 + 1] = 0.92 * brightness;
        colors[i * 3 + 2] = 0.78 * brightness;
      } else {
        colors[i * 3] = brightness;
        colors[i * 3 + 1] = brightness;
        colors[i * 3 + 2] = brightness;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.12,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
