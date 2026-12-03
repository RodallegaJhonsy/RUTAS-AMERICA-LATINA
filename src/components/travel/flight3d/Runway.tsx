import { useEffect, useMemo, type ReactElement } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export interface RunwayProps {
  /** Posición vertical relativa del suelo respecto al avión */
  position?: [number, number, number];
}

const RUNWAY_LENGTH = 960;
const RUNWAY_WIDTH = 46;
const CENTERLINE_COUNT = 26;
const EDGE_LIGHT_PAIRS = 28;

/**
 * Pista de aterrizaje y plataforma 3D con textura PBR CC0 de Poly Haven
 * (`aerial_asphalt_01`), señalización aeronáutica y luces de borde instanciadas.
 */
export function Runway({ position = [0, 0, 0] }: RunwayProps): ReactElement {
  const [asphaltMap, asphaltRough] = useTexture([
    '/media/flight3d/textures/asphalt-diff-1k.jpg',
    '/media/flight3d/textures/asphalt-rough-1k.jpg',
  ]);

  useEffect(() => {
    for (const tex of [asphaltMap, asphaltRough]) {
      if (!tex) continue;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 42);
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    }
    if (asphaltMap) {
      asphaltMap.colorSpace = THREE.SRGBColorSpace;
    }
  }, [asphaltMap, asphaltRough]);

  const centerlineOffsets = useMemo(() => {
    const arr: number[] = [];
    const spacing = RUNWAY_LENGTH / CENTERLINE_COUNT;
    for (let i = 0; i < CENTERLINE_COUNT; i++) {
      arr.push(-RUNWAY_LENGTH / 2 + spacing * (i + 0.5));
    }
    return arr;
  }, []);

  const edgeLightZ = useMemo(() => {
    const arr: number[] = [];
    const spacing = RUNWAY_LENGTH / EDGE_LIGHT_PAIRS;
    for (let i = 0; i < EDGE_LIGHT_PAIRS; i++) {
      arr.push(-RUNWAY_LENGTH / 2 + spacing * (i + 0.5));
    }
    return arr;
  }, []);

  return (
    <group position={position}>
      {/* Terreno perimetral del aeropuerto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[1400, 1400]} />
        <meshStandardMaterial color="#24312a" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Plataforma de estacionamiento junto a la terminal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-38, -0.03, 0]} receiveShadow>
        <planeGeometry args={[110, 220]} />
        <meshStandardMaterial color="#3c434d" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* Pista principal asfaltada con textura CC0 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[RUNWAY_WIDTH, RUNWAY_LENGTH]} />
        <meshStandardMaterial
          map={asphaltMap}
          roughnessMap={asphaltRough}
          color="#6d7278"
          roughness={0.88}
          metalness={0.06}
        />
      </mesh>

      {/* Líneas laterales blancas de pista */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-RUNWAY_WIDTH / 2 + 1.4, 0.02, 0]}>
        <planeGeometry args={[0.7, RUNWAY_LENGTH - 12]} />
        <meshBasicMaterial color="#E6ECF2" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[RUNWAY_WIDTH / 2 - 1.4, 0.02, 0]}>
        <planeGeometry args={[0.7, RUNWAY_LENGTH - 12]} />
        <meshBasicMaterial color="#E6ECF2" />
      </mesh>

      {/* Línea central discontinua */}
      {centerlineOffsets.map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, z]}>
          <planeGeometry args={[0.85, 16]} />
          <meshBasicMaterial color="#F1F5F9" />
        </mesh>
      ))}

      {/* Franjas de umbral (piano keys) en cabecera norte y sur */}
      {[-RUNWAY_LENGTH / 2 + 24, RUNWAY_LENGTH / 2 - 24].map((zEnd) =>
        [-14, -10, -6, 6, 10, 14].map((xBar) => (
          <mesh
            key={`${zEnd}-${xBar}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[xBar, 0.03, zEnd]}
          >
            <planeGeometry args={[1.8, 18]} />
            <meshBasicMaterial color="#F8FAFC" />
          </mesh>
        )),
      )}

      {/* Línea amarilla de rodaje hacia plataforma */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0.03, 0]}>
        <planeGeometry args={[0.55, 140]} />
        <meshBasicMaterial color="#EAB308" />
      </mesh>

      {/* Balizas luminosas de borde de pista */}
      {edgeLightZ.map((z) => (
        <group key={`lights-${z}`} position={[0, 0.35, z]}>
          <mesh position={[-RUNWAY_WIDTH / 2 - 1.2, 0, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshBasicMaterial color="#FFF3C4" />
          </mesh>
          <mesh position={[RUNWAY_WIDTH / 2 + 1.2, 0, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshBasicMaterial color="#FFF3C4" />
          </mesh>
        </group>
      ))}

      {/* Luces verdes de umbral */}
      {[-16, -8, 0, 8, 16].map((x) => (
        <mesh key={`thresh-${x}`} position={[x, 0.38, -RUNWAY_LENGTH / 2 + 6]}>
          <sphereGeometry args={[0.42, 8, 8]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>
      ))}
    </group>
  );
}
