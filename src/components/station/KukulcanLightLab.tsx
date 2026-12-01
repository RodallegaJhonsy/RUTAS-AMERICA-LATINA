import { useMemo, useRef, useState, type ReactElement } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sun } from 'lucide-react';
import type { GraphicsQuality } from '@/stores/experienceStore';

function OrbitRig({ angleRef }: { angleRef: React.RefObject<number> }): null {
  useFrame(({ camera }) => {
    const a = angleRef.current;
    camera.position.set(Math.sin(a) * 20, 9.5, Math.cos(a) * 20);
    camera.lookAt(0, 3.2, 0);
  });
  return null;
}

/**
 * Recreación didáctica 3D del fenómeno de luces y sombras del equinoccio en Kukulcán (Chichén Itzá).
 * Rotulada explícitamente como simulación didáctica ilustrativa (no reconstrucción astronómica exacta).
 */

function PyramidGeometry({ quality }: { quality: GraphicsQuality }): ReactElement {
  const levels = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);
  const castShadow = quality !== 'bajo';

  return (
    <group>
      {/* Explanada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow={castShadow}>
        <planeGeometry args={[46, 46]} />
        <meshStandardMaterial color="#4e5a3b" roughness={0.95} />
      </mesh>

      {/* 9 cuerpos escalonados del Templo de Kukulcán */}
      {levels.map((lvl) => {
        const size = 14 - lvl * 1.15;
        const y = lvl * 0.78 + 0.39;
        return (
          <mesh
            key={lvl}
            position={[0, y, 0]}
            castShadow={castShadow}
            receiveShadow={castShadow}
          >
            <boxGeometry args={[size, 0.78, size]} />
            <meshStandardMaterial color="#c4b59d" roughness={0.88} />
          </mesh>
        );
      })}

      {/* Templo superior */}
      <mesh position={[0, 7.8, 0]} castShadow={castShadow} receiveShadow={castShadow}>
        <boxGeometry args={[3.8, 1.5, 3.8]} />
        <meshStandardMaterial color="#b9a98f" roughness={0.88} />
      </mesh>

      {/* Escalinata norte y alfarda donde se proyectan los triángulos de luz */}
      <mesh
        position={[0, 3.55, 5.25]}
        rotation={[-0.78, 0, 0]}
        castShadow={castShadow}
        receiveShadow={castShadow}
      >
        <boxGeometry args={[2.8, 9.9, 0.65]} />
        <meshStandardMaterial color="#d2c3aa" roughness={0.85} />
      </mesh>
      {/* Alfarda lateral oeste (recibe triángulos de sombra de los 9 cuerpos) */}
      <mesh
        position={[-1.58, 3.65, 5.25]}
        rotation={[-0.78, 0, 0]}
        receiveShadow={castShadow}
      >
        <boxGeometry args={[0.38, 10.1, 0.9]} />
        <meshStandardMaterial color="#ddd0ba" roughness={0.82} />
      </mesh>
      {/* Cabeza de serpiente emplumada al pie de la alfarda */}
      <mesh position={[-1.58, 0.45, 9.1]} castShadow={castShadow}>
        <boxGeometry args={[0.9, 0.9, 1.1]} />
        <meshStandardMaterial color="#9e8f77" roughness={0.85} />
      </mesh>
    </group>
  );
}

export interface KukulcanLightLabProps {
  quality: GraphicsQuality;
  onExit: () => void;
}

export default function KukulcanLightLab({
  quality,
  onExit,
}: KukulcanLightLabProps): ReactElement {
  // Progreso solar de 0 (15:30) a 100 (17:45 atardecer equinoccial)
  const [sunProgress, setSunProgress] = useState(58);
  const angleRef = useRef(-0.55);
  const dragRef = useRef({ active: false, lastX: 0 });

  const sunPosition = useMemo<[number, number, number]>(() => {
    const t = sunProgress / 100;
    const elevation = THREE.MathUtils.lerp(0.62, 0.14, t);
    const azimuth = THREE.MathUtils.lerp(-0.95, -1.32, t);
    const r = 24;
    return [
      Math.cos(elevation) * Math.sin(azimuth) * r,
      Math.sin(elevation) * r,
      Math.cos(elevation) * Math.cos(azimuth) * r,
    ];
  }, [sunProgress]);

  const hourLabel = useMemo(() => {
    const totalMinutes = Math.round(15 * 60 + 30 + (sunProgress / 100) * 135);
    const h = Math.floor(totalMinutes / 60);
    const m = String(totalMinutes % 60).padStart(2, '0');
    return `${h}:${m} h`;
  }, [sunProgress]);

  return (
    <div
      data-testid="kukulcan-light-lab"
      className="relative h-full w-full bg-[#091522] cursor-grab active:cursor-grabbing"
      role="region"
      aria-label="Simulación didáctica de luz y sombra del equinoccio en Kukulcán"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, input')) return;
        dragRef.current = { active: true, lastX: e.clientX };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        angleRef.current -= (e.clientX - dragRef.current.lastX) * 0.008;
        dragRef.current.lastX = e.clientX;
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
    >
      <Canvas
        shadows={quality !== 'bajo'}
        dpr={quality === 'bajo' ? [1, 1] : [1, 1.5]}
        camera={{ fov: 46, position: [-10, 9.5, 17.5] }}
      >
        <color attach="background" args={['#1a2b3f']} />
        <ambientLight intensity={0.35} color="#ffd9a8" />
        <directionalLight
          position={sunPosition}
          intensity={2.1}
          color={sunProgress > 65 ? '#ffab5e' : '#ffe3b3'}
          castShadow={quality !== 'bajo'}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
        />
        <PyramidGeometry quality={quality} />
        <OrbitRig angleRef={angleRef} />
      </Canvas>

      <div className="pointer-events-none absolute top-20 left-5 z-20 max-w-md sm:left-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B77D]/55 bg-[#050E17]/84 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D] backdrop-blur-md">
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Recreación didáctica · Luz y sombra equinoccial</span>
        </span>
      </div>

      <button
        type="button"
        onClick={onExit}
        className="absolute right-5 top-20 z-20 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/82 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer sm:right-8"
      >
        Volver al modelo 3D
      </button>

      {/* Control de hora solar */}
      <div className="absolute bottom-24 left-1/2 z-20 w-[calc(100vw-2.5rem)] max-w-md -translate-x-1/2 rounded-[6px] border border-[#D9B77D]/40 bg-[#050E17]/90 p-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#D9B77D]">
            Ángulo solar equinoccial · {hourLabel}
          </span>
          <span className="text-[10px] text-[#C8C1B4]">
            Simulación ilustrativa (INAH / UNESCO)
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={sunProgress}
          onChange={(e) => setSunProgress(Number(e.target.value))}
          aria-label="Ajustar hora solar del equinoccio"
          className="mt-2 w-full accent-[#D9B77D] cursor-pointer"
        />
        <p className="mt-1 text-[10px] leading-relaxed text-[#C8C1B4]">
          Desliza para observar cómo el sol bajo proyecta triángulos de luz y
          sombra sobre la alfarda norte. No constituye una reconstrucción
          astronómica exacta.
        </p>
      </div>
    </div>
  );
}
