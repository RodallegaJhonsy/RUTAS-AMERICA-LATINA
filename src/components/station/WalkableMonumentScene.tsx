import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Footprints,
  Info,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import type { GraphicsQuality } from '@/stores/experienceStore';
import { audioService } from '@/experience/audioService';

/**
 * Prueba piloto caminable en primera persona (Three.js + React Three Fiber).
 * Recreación arquitectónica didáctica de las terrazas y recinto megalítico de Ollantaytambo
 * con detección de suelo por terrazas, colisiones AABB, límites de escenario, controles
 * WASD + mouse + táctil, tecla E para puntos de interés y audio espacial Web Audio.
 *
 * Nota de integridad: se rotula explícitamente como recreación arquitectónica didáctica,
 * nunca como escaneo fotogramétrico real del monumento.
 */

interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

interface WalkablePoi {
  id: string;
  title: string;
  text: string;
  source: string;
  position: [number, number, number];
}

const EYE_HEIGHT = 1.68;
const PLAYER_RADIUS = 0.55;
const MOVE_SPEED = 4.6;
const SPAWN_POS: [number, number, number] = [0, EYE_HEIGHT, 16.5];

const WALKABLE_POIS: WalkablePoi[] = [
  {
    id: 'oll-canal',
    title: 'Canal hidráulico inca',
    text: 'Los canales tallados en piedra conducen agua limpia desde los manantiales andinos a lo largo de las terrazas. Al acercarte, el audio espacial intensifica el murmullo del agua.',
    source: 'Perú Travel — Ollantaytambo',
    position: [4.8, 0.9, 12.2],
  },
  {
    id: 'oll-andenes',
    title: 'Andenes agrícolas monumentales',
    text: 'Diecisiete terrazas escalonadas estabilizan la ladera y crean microclimas térmicos que permitían cultivar maíz y tubérculos andinos.',
    source: 'Ministerio de Cultura Perú / Perú Travel',
    position: [0, 2.8, 4.5],
  },
  {
    id: 'oll-monolitos',
    title: 'Muro de los Seis Monolitos (Templo del Sol)',
    text: 'Bloques de pórfido rosa ensamblados con precisión milimétrica sin argamasa, trasladados desde canteras al otro lado del río Urubamba.',
    source: 'UNESCO / Ministerio de Cultura Perú',
    position: [0, 5.2, -6.4],
  },
];

// Cajas de colisión AABB (muros megalíticos, columnas y bordes de terraza)
const COLLIDERS: ColliderBox[] = [
  // Muro de los Seis Monolitos (cumbre)
  { minX: -6.8, maxX: 6.8, minZ: -9.6, maxZ: -7.6, maxY: 12 },
  // Muros laterales del recinto superior
  { minX: -9.5, maxX: -7.5, minZ: -9.5, maxZ: -2.0, maxY: 10 },
  { minX: 7.5, maxX: 9.5, minZ: -9.5, maxZ: -2.0, maxY: 10 },
  // Hornacinas / muro izquierdo terraza media
  { minX: -11.0, maxX: -8.5, minZ: 1.0, maxZ: 7.5, maxY: 8 },
  // Fuente / canal ceremonial derecho
  { minX: 6.2, maxX: 9.2, minZ: 10.6, maxZ: 13.6, maxY: 4 },
];

// Altura de suelo escalonada (plaza inferior -> rampa/escalinata central -> terrazas -> plataforma solar)
function sampleGroundHeight(x: number, z: number): number {
  if (z >= 10.5) return 0;
  if (z >= 6.5) {
    // Primera escalinata (z: 10.5 -> 6.5 sube de 0 a 1.35 m)
    const t = (10.5 - z) / 4.0;
    return Math.abs(x) <= 3.6 ? t * 1.35 : z > 8.5 ? 0 : 1.35;
  }
  if (z >= 1.5) {
    // Segunda terraza (z: 6.5 -> 1.5 sube a 2.7 m)
    if (z >= 4.0) return 1.35;
    const t = (4.0 - z) / 2.5;
    return Math.abs(x) <= 3.6 ? 1.35 + t * 1.35 : 2.7;
  }
  if (z >= -2.5) {
    // Tercera escalinata hacia el Templo del Sol (2.7 -> 4.05 m)
    const t = (1.5 - z) / 4.0;
    return Math.abs(x) <= 3.6 ? 2.7 + t * 1.35 : z > -0.5 ? 2.7 : 4.05;
  }
  return 4.05;
}

function collidesWithMonument(x: number, z: number, footY: number): boolean {
  // Límites perimetrales seguros del escenario
  if (x < -12.5 || x > 12.5 || z < -10.5 || z > 19.0) return true;

  for (const box of COLLIDERS) {
    if (footY > box.maxY) continue;
    if (
      x + PLAYER_RADIUS > box.minX &&
      x - PLAYER_RADIUS < box.maxX &&
      z + PLAYER_RADIUS > box.minZ &&
      z - PLAYER_RADIUS < box.maxZ
    ) {
      return true;
    }
  }
  return false;
}

interface FirstPersonRigProps {
  keysRef: React.RefObject<Record<string, boolean>>;
  touchMoveRef: React.RefObject<{ forward: number; right: number }>;
  yawRef: React.RefObject<number>;
  pitchRef: React.RefObject<number>;
  resetSignal: number;
  onNearPoiChange: (poi: WalkablePoi | null) => void;
  onPositionSample?: (pos: { x: number; y: number; z: number }) => void;
}

function FirstPersonRig({
  keysRef,
  touchMoveRef,
  yawRef,
  pitchRef,
  resetSignal,
  onNearPoiChange,
  onPositionSample,
}: FirstPersonRigProps): null {
  const { camera } = useThree();
  const posRef = useRef(new THREE.Vector3(...SPAWN_POS));
  const lastPoiIdRef = useRef<string | null>(null);
  const sampleTimerRef = useRef(0);

  useEffect(() => {
    posRef.current.set(...SPAWN_POS);
    yawRef.current = 0;
    pitchRef.current = -0.05;
    camera.position.copy(posRef.current);
  }, [resetSignal, camera, yawRef, pitchRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const keys = keysRef.current;
    const touch = touchMoveRef.current;

    const forwardInput =
      (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
      (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) +
      touch.forward;
    const rightInput =
      (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
      (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
      touch.right;

    const yaw = yawRef.current;
    const pitch = pitchRef.current;

    if (forwardInput !== 0 || rightInput !== 0) {
      const len = Math.hypot(forwardInput, rightInput) || 1;
      const f = forwardInput / len;
      const r = rightInput / len;

      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);

      const dx = (-sinY * f + cosY * r) * MOVE_SPEED * dt;
      const dz = (-cosY * f - sinY * r) * MOVE_SPEED * dt;

      const cur = posRef.current;
      const footY = cur.y - EYE_HEIGHT;

      // Resolver colisión por eje para deslizamiento suave sobre muros
      const nextX = cur.x + dx;
      const nextZ = cur.z + dz;
      const targetGroundX = sampleGroundHeight(nextX, cur.z);
      if (
        !collidesWithMonument(nextX, cur.z, footY) &&
        targetGroundX - footY <= 0.9
      ) {
        cur.x = nextX;
      }
      const targetGroundZ = sampleGroundHeight(cur.x, nextZ);
      if (
        !collidesWithMonument(cur.x, nextZ, footY) &&
        targetGroundZ - footY <= 0.9
      ) {
        cur.z = nextZ;
      }
    }

    // Ajuste suave de altura al terreno (escalinatas y terrazas)
    const groundY = sampleGroundHeight(posRef.current.x, posRef.current.z);
    const targetY = groundY + EYE_HEIGHT;
    posRef.current.y = THREE.MathUtils.lerp(
      posRef.current.y,
      targetY,
      Math.min(1, dt * 10),
    );

    camera.position.copy(posRef.current);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    // Actualizar audio espacial respecto al canal hidráulico (x=7.5, z=12)
    const waterDist = Math.hypot(posRef.current.x - 7.5, posRef.current.z - 12);
    const waterPan = Math.max(
      -1,
      Math.min(
        1,
        ((7.5 - posRef.current.x) * Math.cos(yaw) -
          (12 - posRef.current.z) * Math.sin(yaw)) /
          10,
      ),
    );
    audioService.updateSpatialWater(waterDist, waterPan);

    // Detectar punto de interés cercano (radio 4.2 m)
    let closest: WalkablePoi | null = null;
    let bestDist = 4.2;
    for (const poi of WALKABLE_POIS) {
      const d = Math.hypot(
        posRef.current.x - poi.position[0],
        posRef.current.z - poi.position[2],
      );
      if (d < bestDist) {
        bestDist = d;
        closest = poi;
      }
    }
    const nextId = closest?.id ?? null;
    if (nextId !== lastPoiIdRef.current) {
      lastPoiIdRef.current = nextId;
      onNearPoiChange(closest);
    }

    sampleTimerRef.current += dt;
    if (
      sampleTimerRef.current > 0.15 &&
      onPositionSample &&
      (forwardInput !== 0 || rightInput !== 0)
    ) {
      sampleTimerRef.current = 0;
      onPositionSample({
        x: +posRef.current.x.toFixed(2),
        y: +posRef.current.y.toFixed(2),
        z: +posRef.current.z.toFixed(2),
      });
    }
  });

  return null;
}

function OllantaytamboArchitecture({
  quality,
  onSelectPoi,
}: {
  quality: GraphicsQuality;
  onSelectPoi: (poi: WalkablePoi) => void;
}): ReactElement {
  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8a7e72',
        roughness: 0.92,
        metalness: 0.04,
      }),
    [],
  );
  const graniteMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#a3897a',
        roughness: 0.85,
        metalness: 0.05,
      }),
    [],
  );
  const grassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4c5f3b',
        roughness: 0.95,
      }),
    [],
  );
  const waterMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2e6f8e',
        roughness: 0.2,
        metalness: 0.35,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      stoneMat.dispose();
      graniteMat.dispose();
      grassMat.dispose();
      waterMat.dispose();
    };
  }, [stoneMat, graniteMat, grassMat, waterMat]);

  const castShadow = quality !== 'bajo';

  return (
    <group>
      {/* Suelo plaza inferior */}
      <mesh
        position={[0, -0.25, 14]}
        receiveShadow={castShadow}
        material={grassMat}
      >
        <boxGeometry args={[32, 0.5, 16]} />
      </mesh>

      {/* Sendero empedrado central */}
      <mesh
        position={[0, 0.02, 14.5]}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[5.5, 0.06, 10]} />
      </mesh>

      {/* Terraza 1 */}
      <mesh
        position={[0, 0.675, 6.0]}
        castShadow={castShadow}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[28, 1.35, 5.0]} />
      </mesh>
      <mesh position={[0, 1.37, 6.0]} receiveShadow={castShadow} material={grassMat}>
        <boxGeometry args={[27.2, 0.06, 4.4]} />
      </mesh>

      {/* Rampa/escalinata 1 */}
      <mesh
        position={[0, 0.67, 8.5]}
        rotation={[0.32, 0, 0]}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[5.2, 0.25, 4.3]} />
      </mesh>

      {/* Terraza 2 */}
      <mesh
        position={[0, 1.35, 1.8]}
        castShadow={castShadow}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[26, 2.7, 4.6]} />
      </mesh>
      <mesh position={[0, 2.72, 1.8]} receiveShadow={castShadow} material={grassMat}>
        <boxGeometry args={[25.2, 0.06, 4.0]} />
      </mesh>

      {/* Rampa/escalinata 2 */}
      <mesh
        position={[0, 2.02, 2.9]}
        rotation={[0.48, 0, 0]}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[5.0, 0.25, 2.9]} />
      </mesh>

      {/* Plataforma superior (Templo del Sol) */}
      <mesh
        position={[0, 2.025, -6.2]}
        castShadow={castShadow}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[24, 4.05, 10.5]} />
      </mesh>

      {/* Rampa/escalinata 3 */}
      <mesh
        position={[0, 3.37, -0.5]}
        rotation={[0.33, 0, 0]}
        receiveShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[5.0, 0.25, 4.3]} />
      </mesh>

      {/* Muro de los Seis Monolitos de pórfido rosa */}
      {[-5.2, -3.1, -1.0, 1.1, 3.2, 5.3].map((x, idx) => (
        <mesh
          key={x}
          position={[x, 6.2, -8.6]}
          castShadow={castShadow}
          receiveShadow={castShadow}
          material={graniteMat}
        >
          <boxGeometry args={[1.95, 4.3 + (idx % 2) * 0.25, 1.4]} />
        </mesh>
      ))}

      {/* Muros laterales del recinto ceremonial */}
      <mesh
        position={[-8.5, 5.3, -5.8]}
        castShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[1.4, 2.6, 7.2]} />
      </mesh>
      <mesh
        position={[8.5, 5.3, -5.8]}
        castShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[1.4, 2.6, 7.2]} />
      </mesh>

      {/* Muro con hornacinas en terraza media */}
      <mesh
        position={[-9.6, 3.8, 4.2]}
        castShadow={castShadow}
        material={stoneMat}
      >
        <boxGeometry args={[1.6, 2.4, 6.0]} />
      </mesh>

      {/* Fuente y canal hidráulico inca (fuente de audio espacial) */}
      <group position={[7.5, 0.35, 12.1]}>
        <mesh castShadow={castShadow} material={stoneMat}>
          <boxGeometry args={[2.6, 0.7, 2.6]} />
        </mesh>
        <mesh position={[0, 0.38, 0]} material={waterMat}>
          <boxGeometry args={[2.1, 0.08, 2.1]} />
        </mesh>
      </group>

      {/* Silueta montañosa andina al fondo */}
      <mesh position={[-18, 8, -28]} rotation={[0, 0.3, 0]}>
        <coneGeometry args={[22, 26, 6]} />
        <meshStandardMaterial color="#2f3f4a" roughness={1} />
      </mesh>
      <mesh position={[16, 10, -32]} rotation={[0, -0.4, 0]}>
        <coneGeometry args={[26, 30, 6]} />
        <meshStandardMaterial color="#263541" roughness={1} />
      </mesh>

      {/* Marcadores interactivos 3D (tecla E o clic) */}
      {WALKABLE_POIS.map((poi) => (
        <mesh
          key={poi.id}
          position={poi.position}
          onClick={() => onSelectPoi(poi)}
        >
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            color="#D9B77D"
            emissive="#D9B77D"
            emissiveIntensity={0.65}
          />
        </mesh>
      ))}
    </group>
  );
}

export interface WalkableMonumentSceneProps {
  quality: GraphicsQuality;
  onExit?: () => void;
}

export default function WalkableMonumentScene({
  quality,
  onExit,
}: WalkableMonumentSceneProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchMoveRef = useRef({ forward: 0, right: 0 });
  const yawRef = useRef(0);
  const pitchRef = useRef(-0.05);
  const dragLookRef = useRef({ active: false, lastX: 0, lastY: 0 });

  const [pointerLocked, setPointerLocked] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [nearPoi, setNearPoi] = useState<WalkablePoi | null>(null);
  const [activePoi, setActivePoi] = useState<WalkablePoi | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: EYE_HEIGHT, z: 16.5 });

  useEffect(() => {
    audioService.startSpatialWater();
    return () => {
      audioService.stopSpatialWater();
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'KeyE' && nearPoi) {
        setActivePoi(nearPoi);
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
      }
      if (e.code === 'Escape') {
        setActivePoi(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onLockChange = () => {
      setPointerLocked(document.pointerLockElement === containerRef.current);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === containerRef.current) {
        yawRef.current -= e.movementX * 0.0024;
        pitchRef.current = Math.max(
          -1.1,
          Math.min(1.1, pitchRef.current - e.movementY * 0.0022),
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [nearPoi]);

  const handleRequestLock = useCallback(() => {
    if (containerRef.current && 'requestPointerLock' in containerRef.current) {
      containerRef.current.requestPointerLock();
    }
  }, []);

  const dpr: [number, number] =
    quality === 'bajo' ? [1, 1] : quality === 'medio' ? [1, 1.5] : [1, 2];

  return (
    <div
      ref={containerRef}
      data-testid="walkable-3d-pilot"
      data-player-pos={`${coords.x},${coords.y},${coords.z}`}
      className="relative h-full w-full bg-[#091522] select-none touch-none"
      role="region"
      aria-label="Exploración 3D en primera persona — Piloto caminable Ollantaytambo"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        dragLookRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragLookRef.current.active || pointerLocked) return;
        const dx = e.clientX - dragLookRef.current.lastX;
        const dy = e.clientY - dragLookRef.current.lastY;
        dragLookRef.current.lastX = e.clientX;
        dragLookRef.current.lastY = e.clientY;
        yawRef.current -= dx * 0.0045;
        pitchRef.current = Math.max(
          -1.05,
          Math.min(1.05, pitchRef.current - dy * 0.0038),
        );
      }}
      onPointerUp={() => {
        dragLookRef.current.active = false;
      }}
    >
      <Canvas
        shadows={quality !== 'bajo'}
        dpr={dpr}
        camera={{ fov: 62, near: 0.1, far: 140, position: SPAWN_POS }}
        gl={{
          antialias: quality === 'alto',
          powerPreference: 'high-performance',
        }}
      >
        <color attach="background" args={['#1d3145']} />
        <fog attach="fog" args={['#1d3145', 22, 78]} />
        <ambientLight intensity={0.62} color="#dce8f5" />
        <directionalLight
          position={[18, 26, 14]}
          intensity={1.55}
          color="#ffe6bd"
          castShadow={quality !== 'bajo'}
          shadow-mapSize-width={quality === 'alto' ? 1024 : 512}
          shadow-mapSize-height={quality === 'alto' ? 1024 : 512}
        />

        <OllantaytamboArchitecture
          quality={quality}
          onSelectPoi={(poi) => setActivePoi(poi)}
        />

        <FirstPersonRig
          keysRef={keysRef}
          touchMoveRef={touchMoveRef}
          yawRef={yawRef}
          pitchRef={pitchRef}
          resetSignal={resetSignal}
          onNearPoiChange={setNearPoi}
          onPositionSample={setCoords}
        />
      </Canvas>

      {/* Aviso explícito de recreación arquitectónica didáctica */}
      <div className="pointer-events-none absolute top-20 left-5 z-20 flex flex-wrap items-center gap-2 sm:left-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/82 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D] backdrop-blur-md">
          <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Primera persona · Recreación didáctica caminable</span>
        </span>
        <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/75 px-3 py-1 text-[10px] text-[#C8C1B4] backdrop-blur-md">
          <Volume2 className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
          <span>Audio espacial activo con sonido</span>
        </span>
      </div>

      {/* Controles rápidos de cámara / cursor / reinicio */}
      <div className="absolute right-5 top-20 z-20 flex flex-wrap items-center gap-2 sm:right-8">
        <button
          type="button"
          onClick={handleRequestLock}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/50 bg-[#050E17]/82 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
        >
          <Compass className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
          <span>{pointerLocked ? 'Esc para liberar ratón' : 'Control con ratón'}</span>
        </button>
        <button
          type="button"
          onClick={() => setResetSignal((n) => n + 1)}
          aria-label="Restablecer posición inicial"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/82 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
          <span>Restablecer</span>
        </button>
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/82 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
          >
            <span>Volver a modelo</span>
          </button>
        )}
      </div>

      {/* Guía breve de teclado (escritorio) */}
      <div className="pointer-events-none absolute bottom-24 left-5 z-20 hidden md:flex items-center gap-2 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/78 px-3.5 py-1.5 text-[10px] text-[#C8C1B4] backdrop-blur-md sm:left-8">
        <span>WASD / Flechas: caminar</span>
        <span>·</span>
        <span>Arrastrar o ratón: mirar</span>
        <span>·</span>
        <span>E: inspeccionar</span>
        <span>·</span>
        <span>Esc: liberar</span>
      </div>

      {/* Controles táctiles D-Pad (móvil / tablet) */}
      <div
        aria-label="Controles táctiles de desplazamiento"
        className="absolute bottom-24 left-5 z-20 grid grid-cols-3 gap-1 md:hidden"
      >
        <div />
        <button
          type="button"
          aria-label="Avanzar"
          onPointerDown={() => {
            touchMoveRef.current.forward = 1;
          }}
          onPointerUp={() => {
            touchMoveRef.current.forward = 0;
          }}
          onPointerLeave={() => {
            touchMoveRef.current.forward = 0;
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 text-[#F5F0E6]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <div />
        <button
          type="button"
          aria-label="Izquierda"
          onPointerDown={() => {
            touchMoveRef.current.right = -1;
          }}
          onPointerUp={() => {
            touchMoveRef.current.right = 0;
          }}
          onPointerLeave={() => {
            touchMoveRef.current.right = 0;
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 text-[#F5F0E6]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Retroceder"
          onPointerDown={() => {
            touchMoveRef.current.forward = -1;
          }}
          onPointerUp={() => {
            touchMoveRef.current.forward = 0;
          }}
          onPointerLeave={() => {
            touchMoveRef.current.forward = 0;
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 text-[#F5F0E6]"
        >
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Derecha"
          onPointerDown={() => {
            touchMoveRef.current.right = 1;
          }}
          onPointerUp={() => {
            touchMoveRef.current.right = 0;
          }}
          onPointerLeave={() => {
            touchMoveRef.current.right = 0;
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 text-[#F5F0E6]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Aviso de punto de interés cercano (tecla E o botón) */}
      {nearPoi && !activePoi && (
        <button
          type="button"
          onClick={() => setActivePoi(nearPoi)}
          className="absolute bottom-28 left-1/2 z-30 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-[#D9B77D] bg-[#050E17]/90 px-4 py-2 text-xs font-medium text-[#F5F0E6] backdrop-blur-md shadow-xl cursor-pointer"
        >
          <Info className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <span>Pulsa E o haz clic: {nearPoi.title}</span>
        </button>
      )}

      {/* Panel de punto arqueológico inspeccionado */}
      {activePoi && (
        <aside
          role="dialog"
          aria-label={activePoi.title}
          className="absolute right-5 top-32 z-30 w-[calc(100vw-2.5rem)] max-w-sm rounded-[6px] border border-[#D9B77D]/45 bg-[#050E17]/94 p-4 backdrop-blur-md shadow-2xl sm:right-8"
        >
          <div className="flex items-start justify-between gap-2 border-b border-[#D9B77D]/20 pb-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
                Elemento arquitectónico
              </p>
              <h3 className="font-display text-base text-[#F5F0E6]">
                {activePoi.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActivePoi(null)}
              aria-label="Cerrar detalle"
              className="text-[#C8C1B4] hover:text-[#F5F0E6] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#F5F0E6]/90">
            {activePoi.text}
          </p>
          <p className="mt-2 text-[10px] text-[#C8C1B4]">
            Fuente: {activePoi.source}
          </p>
        </aside>
      )}
    </div>
  );
}
