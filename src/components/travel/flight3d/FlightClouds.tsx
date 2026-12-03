import { useMemo, useRef, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface FlightCloudsProps {
  cloudSpeed: number;
  cloudPresence: number;
  altitude: number;
  quality: 'bajo' | 'medio' | 'alto';
}

interface CloudSeed {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  speedMul: number;
}

const Z_SPAN = 420;

/**
 * Capas de nubes 3D instanciadas en tiempo real (1 draw call con `InstancedMesh`)
 * a múltiples profundidades y altitudes, desplazándose continuamente respecto a la aeronave.
 * No utiliza video ni sprites 2D estáticos.
 */
export function FlightClouds({
  cloudSpeed,
  cloudPresence,
  altitude,
  quality,
}: FlightCloudsProps): ReactElement {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  const count = quality === 'bajo' ? 54 : quality === 'medio' ? 92 : 130;

  const seeds = useMemo<CloudSeed[]>(() => {
    const arr: CloudSeed[] = [];
    // Generador determinista reproducible para distribución natural de bancos de nubes
    let s = 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      // Distribuir nubes principalmente frente a la ventanilla derecha para máxima visibilidad en crucero
      const sideBias = i % 6 === 0 ? -1 : 1;
      const x = sideBias * (18 + rand() * 115);
      // Tres estratos: manto inferior, capa media a la altura del ala, cirros altos
      const layer = i % 3;
      const y =
        layer === 0
          ? -14 + rand() * 12
          : layer === 1
            ? -2 + rand() * 16
            : 12 + rand() * 20;
      const z = (rand() - 0.5) * Z_SPAN;
      const baseScale = layer === 0 ? 13 + rand() * 16 : 6 + rand() * 10;

      arr.push({
        x,
        y,
        z,
        sx: baseScale * (1.1 + rand() * 0.7),
        sy: baseScale * (0.34 + rand() * 0.2),
        sz: baseScale * (1.0 + rand() * 0.8),
        speedMul: 0.75 + rand() * 0.55,
      });
    }
    return arr;
  }, [count]);

  const zOffsets = useMemo(() => new Float32Array(seeds.map((s) => s.z)), [seeds]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    // En tierra las nubes se mantienen altas en el horizonte; en crucero rodean el ala y horizonte
    const verticalShift = altitude < 30 ? 96 - altitude * 2.8 : 2;

    for (let i = 0; i < seeds.length; i++) {
      const seed = seeds[i]!;
      let z = (zOffsets[i] ?? seed.z) + cloudSpeed * seed.speedMul * dt * 2.2;
      if (z > Z_SPAN / 2) {
        z -= Z_SPAN;
      }
      zOffsets[i] = z;

      dummy.position.set(seed.x, seed.y + verticalShift, z);
      dummy.scale.set(seed.sx, seed.sy, seed.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <dodecahedronGeometry args={[1, 1]} />
      <meshStandardMaterial
        color="#ffffff"
        emissive="#dce9f7"
        emissiveIntensity={0.42}
        roughness={0.95}
        metalness={0.0}
        transparent
        opacity={Math.max(0.28, Math.min(0.92, cloudPresence * 0.88))}
      />
    </instancedMesh>
  );
}
