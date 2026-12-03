import { useMemo, useRef, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { FlightPhase } from './FlightTimeline';

export interface AircraftCabinProps {
  visible?: boolean;
  phase: FlightPhase;
  destinationId: 'mexico' | 'peru';
  speed: number;
  turbulence: number;
}

const CABIN_LENGTH = 11.4;
const CABIN_HALF_W = 1.88;
const WINDOW_Z_POSITIONS = [-4.2, -3.0, -1.8, -0.6, 0.6, 1.8, 3.0, 4.2];
const SEAT_ROW_Z = [-3.9, -2.7, -1.5, -0.3, 0.9, 2.1, 3.3];

/**
 * Crea una pared lateral de fuselaje con recortes ovalados reales para las ventanillas,
 * permitiendo observar el ala 3D exterior, la pista, el cielo y las nubes en tiempo real.
 */
function createPerforatedCabinWallGeometry(): THREE.ExtrudeGeometry {
  const wallShape = new THREE.Shape();
  const halfLen = CABIN_LENGTH / 2;
  wallShape.moveTo(-halfLen, 0.0);
  wallShape.lineTo(halfLen, 0.0);
  wallShape.lineTo(halfLen, 2.35);
  wallShape.lineTo(-halfLen, 2.35);
  wallShape.closePath();

  // Recortes ovalados de ventanillas estilo Boeing 787 Dreamliner
  for (const wz of WINDOW_Z_POSITIONS) {
    const hole = new THREE.Path();
    const rx = 0.24;
    const ry = 0.34;
    const cy = 1.38;
    const segments = 20;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const px = wz + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      if (i === 0) hole.moveTo(px, py);
      else hole.lineTo(px, py);
    }
    wallShape.holes.push(hole);
  }

  return new THREE.ExtrudeGeometry(wallShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 16,
  });
}

function getMoodLightHex(phase: FlightPhase, destinationId: 'mexico' | 'peru'): string {
  switch (phase) {
    case 'BOARDING':
    case 'CABIN_ENTRY':
    case 'SEATED':
      return '#F5C485';
    case 'TAXI':
    case 'TAKEOFF':
      return '#7CC4FA';
    case 'CLIMB':
    case 'CRUISE':
      return '#5AA9E6';
    case 'DESCENT':
    case 'LANDING':
    case 'ARRIVAL':
      return destinationId === 'peru' ? '#6EE7B7' : '#F3C07D';
    default:
      return '#8ECAE6';
  }
}

interface SeatPairProps {
  z: number;
  side: -1 | 1;
  accentHex: string;
}

/**
 * Par de asientos ergonómicos comerciales con respaldo inclinado, reposacabezas,
 * reposabrazos, pantalla IFE trasera iluminada y estructura metálica.
 */
function SeatPair({ z, side, accentHex }: SeatPairProps): ReactElement {
  const xPositions = side === 1 ? [0.68, 1.24] : [-1.24, -0.68];

  return (
    <group position={[0, 0, z]}>
      {xPositions.map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          {/* Estructura metálica inferior */}
          <mesh position={[0, 0.24, 0.02]}>
            <boxGeometry args={[0.42, 0.42, 0.06]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.65} />
          </mesh>
          {/* Cojín inferior del asiento */}
          <mesh position={[0, 0.46, 0.02]}>
            <boxGeometry args={[0.46, 0.11, 0.48]} />
            <meshStandardMaterial color="#25446e" roughness={0.82} metalness={0.05} />
          </mesh>
          {/* Respaldo ergonómico levemente reclinado */}
          <mesh position={[0, 0.86, 0.22]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.45, 0.72, 0.1]} />
            <meshStandardMaterial color="#223e66" roughness={0.8} metalness={0.06} />
          </mesh>
          {/* Reposacabezas acolchado con franja de diseño */}
          <mesh position={[0, 1.18, 0.26]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.36, 0.18, 0.12]} />
            <meshStandardMaterial color="#31527d" roughness={0.75} metalness={0.05} />
          </mesh>
          <mesh position={[0, 1.24, 0.21]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.32, 0.04, 0.03]} />
            <meshStandardMaterial color={accentHex} roughness={0.55} metalness={0.2} />
          </mesh>
          {/* Carcasa trasera y pantalla IFE para el pasajero de atrás */}
          <mesh position={[0, 0.92, 0.28]} rotation={[0.14, 0, 0]}>
            <boxGeometry args={[0.38, 0.52, 0.025]} />
            <meshStandardMaterial color="#cfd7e1" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.02, 0.296]} rotation={[0.14, 0, 0]}>
            <planeGeometry args={[0.24, 0.15]} />
            <meshStandardMaterial
              color="#0b1d33"
              emissive="#1e4976"
              emissiveIntensity={0.65}
              roughness={0.18}
              metalness={0.4}
            />
          </mesh>
          {/* Reposabrazos laterales */}
          <mesh position={[-0.24, 0.64, 0.04]}>
            <boxGeometry args={[0.045, 0.06, 0.36]} />
            <meshStandardMaterial color="#3b4859" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0.24, 0.64, 0.04]}>
            <boxGeometry args={[0.045, 0.06, 0.36]} />
            <meshStandardMaterial color="#3b4859" roughness={0.5} metalness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Interior tridimensional detallado de cabina comercial estilo Boeing 787 Dreamliner:
 * - Paredes laterales con recortes ovalados reales para ventanillas.
 * - Techo abovedado y compartimentos superiores con iluminación LED ambiental dinámica.
 * - Filas de asientos 2+2 con pantallas IFE y pasillo central iluminado.
 * - Ala derecha exterior y turbina visibles directamente por la ventanilla.
 */
export function AircraftCabin({
  visible = true,
  phase,
  destinationId,
  speed,
  turbulence,
}: AircraftCabinProps): ReactElement {
  const wingGroupRef = useRef<THREE.Group | null>(null);
  const fanRef = useRef<THREE.Group | null>(null);

  const wallGeometry = useMemo(() => createPerforatedCabinWallGeometry(), []);
  const accentHex = destinationId === 'peru' ? '#48B882' : '#D9B77D';
  const moodHex = getMoodLightHex(phase, destinationId);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (wingGroupRef.current) {
      // Flexión aerodinámica realista del ala en vuelo
      const liftFlex = speed * 0.045;
      const microOsc = Math.sin(t * 4.2) * (0.006 + turbulence * 0.015);
      wingGroupRef.current.rotation.z = liftFlex + microOsc;
    }
    if (fanRef.current) {
      fanRef.current.rotation.z += delta * (4 + speed * 28);
    }
  });

  if (!visible) return <></>;

  return (
    <group>
      {/* Suelo de cabina y alfombra de pasillo central */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[CABIN_HALF_W * 2, CABIN_LENGTH]} />
        <meshStandardMaterial color="#1f2937" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.72, CABIN_LENGTH - 0.4]} />
        <meshStandardMaterial color="#162336" roughness={0.95} metalness={0.03} />
      </mesh>

      {/* Tiras LED de guía de pasillo en el suelo */}
      <mesh position={[-0.35, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.025, CABIN_LENGTH - 0.8]} />
        <meshBasicMaterial color="#FDE68A" />
      </mesh>
      <mesh position={[0.35, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.025, CABIN_LENGTH - 0.8]} />
        <meshBasicMaterial color="#FDE68A" />
      </mesh>

      {/* Pared lateral derecha (estribor) con recortes reales de ventanillas */}
      <mesh
        geometry={wallGeometry}
        position={[CABIN_HALF_W - 0.08, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <meshStandardMaterial color="#e5e9f0" roughness={0.55} metalness={0.08} />
      </mesh>

      {/* Pared lateral izquierda (babor) con recortes reales de ventanillas */}
      <mesh
        geometry={wallGeometry}
        position={[-CABIN_HALF_W + 0.08, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <meshStandardMaterial color="#e5e9f0" roughness={0.55} metalness={0.08} />
      </mesh>

      {/* Marcos interiores sutiles y vidrio semitransparente de ventanillas de estribor */}
      {WINDOW_Z_POSITIONS.map((wz) => (
        <group key={`win-r-${wz}`} position={[CABIN_HALF_W - 0.12, 1.38, wz]}>
          <mesh rotation={[0, -Math.PI / 2, 0]}>
            <ringGeometry args={[0.27, 0.34, 24]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.15} />
          </mesh>
          <mesh position={[0.08, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <circleGeometry args={[0.32, 20]} />
            <meshPhysicalMaterial
              color="#cce4f7"
              transparent
              opacity={0.13}
              roughness={0.08}
              metalness={0.1}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Techo abovedado principal cerrado (sin aperturas hacia el cielo) */}
      <mesh position={[0, 2.32, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <cylinderGeometry
          args={[CABIN_HALF_W, CABIN_HALF_W, CABIN_LENGTH, 28, 1, true, 0, Math.PI]}
        />
        <meshStandardMaterial
          color="#edf1f7"
          roughness={0.62}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Placa superior de respaldo para asegurar cierre hermético del techo */}
      <mesh position={[0, 2.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[CABIN_HALF_W * 2.1, CABIN_LENGTH + 0.2]} />
        <meshStandardMaterial color="#e5ebf3" roughness={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* Compartimentos superiores de equipaje (izquierda y derecha) */}
      {[-1.18, 1.18].map((bx, i) => (
        <group key={`bin-${i}`} position={[bx, 2.08, 0]}>
          <mesh rotation={[0, 0, bx > 0 ? 0.24 : -0.24]}>
            <boxGeometry args={[0.82, 0.44, CABIN_LENGTH - 0.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.48} metalness={0.12} />
          </mesh>
          {/* Tira de iluminación ambiental Sky Interior bajo los compartimentos */}
          <mesh position={[bx > 0 ? -0.36 : 0.36, -0.22, 0]}>
            <boxGeometry args={[0.04, 0.035, CABIN_LENGTH - 0.8]} />
            <meshBasicMaterial color={moodHex} />
          </mesh>
        </group>
      ))}

      {/* Panel central de iluminación LED en el techo */}
      <mesh position={[0, 2.66, 0]}>
        <boxGeometry args={[0.52, 0.04, CABIN_LENGTH - 1.0]} />
        <meshBasicMaterial color={moodHex} />
      </mesh>

      {/* Mamparo delantero con letrero iluminado SALIDA / EXIT y puerta de embarque */}
      <group position={[0, 0, -CABIN_LENGTH / 2]}>
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[CABIN_HALF_W * 2, 2.7, 0.14]} />
          <meshStandardMaterial color="#d9e0ea" roughness={0.58} metalness={0.1} />
        </mesh>
        {/* Franja decorativa de aerolínea académica */}
        <mesh position={[0, 1.45, 0.08]}>
          <planeGeometry args={[1.6, 0.08]} />
          <meshBasicMaterial color={accentHex} />
        </mesh>
        {/* Señal luminosa de salida */}
        <mesh position={[0, 2.22, 0.09]}>
          <boxGeometry args={[0.42, 0.12, 0.04]} />
          <meshBasicMaterial color="#10B981" />
        </mesh>
      </group>

      {/* Mamparo trasero */}
      <mesh position={[0, 1.35, CABIN_LENGTH / 2]}>
        <boxGeometry args={[CABIN_HALF_W * 2, 2.7, 0.14]} />
        <meshStandardMaterial color="#d5dde7" roughness={0.6} metalness={0.08} />
      </mesh>

      {/* Filas de asientos 2+2 */}
      {SEAT_ROW_Z.map((z) => (
        <group key={`row-${z}`}>
          <SeatPair z={z} side={-1} accentHex={accentHex} />
          <SeatPair z={z} side={1} accentHex={accentHex} />
        </group>
      ))}

      {/* Iluminación interior suave y cálida de cabina */}
      <pointLight position={[0, 2.25, -3.2]} color={moodHex} intensity={4.2} distance={12} />
      <pointLight position={[0, 2.25, 0.2]} color="#F8FAFC" intensity={4.0} distance={12} />
      <pointLight position={[0, 2.25, 3.2]} color="#F8FAFC" intensity={3.5} distance={12} />

      {/* Ala derecha exterior + turbina visible por la ventanilla del pasajero */}
      <group ref={wingGroupRef} position={[CABIN_HALF_W + 0.1, 0.85, -0.4]}>
        {/* Raíz y plano principal del ala en flecha */}
        <mesh position={[7.2, -0.05, 1.35]} rotation={[0.02, -0.28, 0.05]}>
          <boxGeometry args={[15.5, 0.22, 3.3]} />
          <meshStandardMaterial color="#e6ebf2" roughness={0.34} metalness={0.38} />
        </mesh>
        {/* Borde de ataque metálico */}
        <mesh position={[7.0, -0.02, -0.3]} rotation={[0.02, -0.28, 0.05]}>
          <boxGeometry args={[15.2, 0.14, 0.24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.78} />
        </mesh>
        {/* Punta de ala curvada hacia arriba (raked winglet) */}
        <mesh position={[14.7, 0.85, 3.5]} rotation={[0.05, -0.26, 0.58]}>
          <boxGeometry args={[2.1, 0.16, 1.05]} />
          <meshStandardMaterial color={accentHex} roughness={0.35} metalness={0.3} />
        </mesh>
        {/* Luz verde de navegación en punta de ala */}
        <mesh position={[15.5, 1.45, 3.7]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshBasicMaterial color="#22C55E" />
        </mesh>
        {/* Góndola del motor turbofán bajo el ala */}
        <group position={[4.6, -0.78, -0.45]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.88, 0.78, 3.1, 20]} />
            <meshStandardMaterial color="#dce3ec" roughness={0.32} metalness={0.42} />
          </mesh>
          {/* Aro frontal cromado de admisión */}
          <mesh position={[0, 0, -1.55]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.84, 0.08, 12, 24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.85} />
          </mesh>
          {/* Rotor interior del ventilador */}
          <group ref={fanRef} position={[0, 0, -1.2]}>
            {[0, 1, 2, 3, 4, 5].map((b) => (
              <mesh key={b} rotation={[0, 0, (b * Math.PI) / 3]}>
                <boxGeometry args={[0.12, 1.42, 0.06]} />
                <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.7} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
