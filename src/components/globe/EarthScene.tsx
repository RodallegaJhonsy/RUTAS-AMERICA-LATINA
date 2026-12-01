import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
} from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { GLOBE_DESTINATIONS, latLonToVector3 } from '@/lib/geo';
import type { GraphicsQuality } from '@/stores/experienceStore';
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
  CLOUDS_FRAGMENT_SHADER,
  CLOUDS_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
} from './EarthShaders';
import { Starfield } from './Starfield';

const EARTH_RADIUS = 2.0;
const SUN_DIRECTION = new THREE.Vector3(-0.56, 0.28, 0.78).normalize();
/** Velocidad angular natural e independiente de FPS (~74 s por vuelta de 360°) */
const EARTH_ROTATION_RAD_PER_SEC = 0.085;
const CLOUDS_DRIFT_RAD_PER_SEC = 0.018;

export interface ProjectedMarkerState {
  id: 'mexico' | 'peru';
  x: number;
  y: number;
  visible: boolean;
}

export interface EarthSceneProps {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  flyingTo: 'mexico' | 'peru' | null;
  markerRefs: React.RefObject<
    Record<'mexico' | 'peru', HTMLButtonElement | null>
  >;
  markerHoveredRef: React.RefObject<boolean>;
  onRotationTick?: (angleRad: number) => void;
  onSelectDestination: (id: 'mexico' | 'peru') => void;
  onFlightComplete: (id: 'mexico' | 'peru') => void;
  onContextLost: () => void;
}

interface GlobeSystemProps {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  flyingTo: 'mexico' | 'peru' | null;
  markerRefs: React.RefObject<
    Record<'mexico' | 'peru', HTMLButtonElement | null>
  >;
  markerHoveredRef: React.RefObject<boolean>;
  onRotationTick?: (angleRad: number) => void;
  onSelectDestination: (id: 'mexico' | 'peru') => void;
  onFlightComplete: (id: 'mexico' | 'peru') => void;
}

function GlobeSystem({
  quality,
  reducedMotion,
  flyingTo,
  markerRefs,
  markerHoveredRef,
  onRotationTick,
  onSelectDestination,
  onFlightComplete,
}: GlobeSystemProps): ReactElement {
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const cloudsRef = useRef<THREE.Mesh | null>(null);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const interactingRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const { camera, size } = useThree();

  const [dayTex, nightTex, cloudsTex] = useLoader(THREE.TextureLoader, [
    '/media/tierra/earth-day.jpg',
    '/media/tierra/earth-night.jpg',
    '/media/tierra/earth-clouds.jpg',
  ]);

  useEffect(() => {
    for (const tex of [dayTex, nightTex, cloudsTex]) {
      if (!tex) continue;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = quality === 'bajo' ? 2 : quality === 'medio' ? 4 : 8;
      tex.needsUpdate = true;
    }
  }, [dayTex, nightTex, cloudsTex, quality]);

  const segments = quality === 'bajo' ? 36 : quality === 'medio' ? 56 : 72;

  const earthMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
        uniforms: {
          uDayTexture: { value: dayTex },
          uNightTexture: { value: nightTex },
          uSunDirection: { value: SUN_DIRECTION },
        },
      }),
    [dayTex, nightTex],
  );

  const cloudsMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CLOUDS_VERTEX_SHADER,
        fragmentShader: CLOUDS_FRAGMENT_SHADER,
        uniforms: {
          uCloudsTexture: { value: cloudsTex },
          uSunDirection: { value: SUN_DIRECTION },
        },
        transparent: true,
        depthWrite: false,
      }),
    [cloudsTex],
  );

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX_SHADER,
        fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
        uniforms: {
          uSunDirection: { value: SUN_DIRECTION },
        },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
      earthMaterial.dispose();
      cloudsMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [earthMaterial, cloudsMaterial, atmosphereMaterial]);

  // Vectores pre-alojados para proyección 3D->2D sin crear basura en cada frame
  const localPositions = useMemo(
    () =>
      GLOBE_DESTINATIONS.map((dest) => ({
        dest,
        local: latLonToVector3(dest.lat, dest.lon, EARTH_RADIUS * 1.015),
      })),
    [],
  );
  const scratchWorld = useMemo(() => new THREE.Vector3(), []);
  const scratchProjected = useMemo(() => new THREE.Vector3(), []);
  const scratchToCam = useMemo(() => new THREE.Vector3(), []);
  const scratchNormal = useMemo(() => new THREE.Vector3(), []);

  // Restaurar cámara y OrbitControls al montar o regresar de un destino
  useEffect(() => {
    if (flyingTo) return;
    const controls = controlsRef.current;
    if (controls) {
      controls.enabled = true;
      controls.target.set(0, 0, 0);
    }
    const aspect = size.width / Math.max(1, size.height);
    const targetDistance = aspect < 0.7 ? 10.6 : aspect < 1.15 ? 8.0 : 6.75;
    camera.position.set(0.35, 0.28, targetDistance);
    camera.lookAt(0, 0, 0);
    if (controls) {
      controls.update();
    }
  }, [size.width, size.height, camera, flyingTo]);

  // Rotación automática continua de 360° + proyección exacta de marcadores DOM
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = globeGroupRef.current;
    if (!group) return;

    if (
      !reducedMotion &&
      !interactingRef.current &&
      !markerHoveredRef.current &&
      !flyingTo
    ) {
      group.rotation.y = (group.rotation.y + dt * EARTH_ROTATION_RAD_PER_SEC) % (Math.PI * 2);
      onRotationTick?.(group.rotation.y);
    }
    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.rotation.y =
        (cloudsRef.current.rotation.y + dt * CLOUDS_DRIFT_RAD_PER_SEC) % (Math.PI * 2);
    }

    // Actualizar matriz mundial antes de proyectar los marcadores
    group.updateMatrixWorld(true);
    const refs = markerRefs.current;
    if (!refs) return;

    for (const { dest, local } of localPositions) {
      const btn = refs[dest.id];
      if (!btn) continue;

      scratchWorld.copy(local).applyMatrix4(group.matrixWorld);
      scratchToCam.copy(camera.position).sub(scratchWorld).normalize();
      scratchNormal.copy(scratchWorld).normalize();
      const facing = scratchNormal.dot(scratchToCam) > 0.06;

      scratchProjected.copy(scratchWorld).project(camera);
      const x = (scratchProjected.x * 0.5 + 0.5) * size.width;
      const y = (-scratchProjected.y * 0.5 + 0.5) * size.height;

      btn.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 22).toFixed(1)}px, 0) translate(-50%, -50%)`;
      const show = facing && !flyingTo;
      btn.style.opacity = show ? '1' : '0';
      btn.style.pointerEvents = show ? 'auto' : 'none';
      btn.setAttribute('aria-hidden', show ? 'false' : 'true');
      btn.tabIndex = show ? 0 : -1;
    }
  });

  // Secuencia cinematográfica de cámara con GSAP al seleccionar México o Perú
  useEffect(() => {
    if (!flyingTo || !globeGroupRef.current) return;
    const dest = GLOBE_DESTINATIONS.find((d) => d.id === flyingTo);
    if (!dest) return;

    if (reducedMotion) {
      const timer = window.setTimeout(() => onFlightComplete(flyingTo), 260);
      return () => window.clearTimeout(timer);
    }

    const controls = controlsRef.current;
    if (controls) {
      controls.enabled = false;
    }

    globeGroupRef.current.updateMatrixWorld(true);
    const localPoint = latLonToVector3(dest.lat, dest.lon, EARTH_RADIUS);
    const worldPoint = localPoint
      .clone()
      .applyMatrix4(globeGroupRef.current.matrixWorld);
    const normalDir = worldPoint.clone().normalize();

    const midCamPos = normalDir.clone().multiplyScalar(5.4);
    const closeCamPos = normalDir.clone().multiplyScalar(3.05);
    const targetVec = controls ? controls.target : new THREE.Vector3(0, 0, 0);

    const tl = gsap.timeline({
      onUpdate: () => {
        if (controls) {
          controls.update();
        } else {
          camera.lookAt(targetVec);
        }
      },
      onComplete: () => {
        onFlightComplete(flyingTo);
      },
    });

    tl.to(camera.position, {
      x: midCamPos.x,
      y: midCamPos.y,
      z: midCamPos.z,
      duration: 0.75,
      ease: 'power2.inOut',
    })
      .to(
        camera.position,
        {
          x: closeCamPos.x,
          y: closeCamPos.y,
          z: closeCamPos.z,
          duration: 0.9,
          ease: 'power3.in',
        },
        '>-0.1',
      )
      .to(
        targetVec,
        {
          x: worldPoint.x * 0.55,
          y: worldPoint.y * 0.55,
          z: worldPoint.z * 0.55,
          duration: 1.55,
          ease: 'power2.inOut',
        },
        0,
      );

    return () => {
      tl.kill();
    };
  }, [flyingTo, reducedMotion, camera, onFlightComplete]);

  return (
    <>
      <Starfield
        count={quality === 'bajo' ? 900 : quality === 'medio' ? 1600 : 2400}
      />

      <group ref={globeGroupRef} rotation={[0.04, 0.08, 0]}>
        {/* Esfera terrestre fotorrealista */}
        <mesh material={earthMaterial}>
          <sphereGeometry args={[EARTH_RADIUS, segments, segments]} />
        </mesh>

        {/* Capa de nubes atmosférica */}
        {quality !== 'bajo' && (
          <mesh ref={cloudsRef} material={cloudsMaterial}>
            <sphereGeometry args={[EARTH_RADIUS * 1.012, segments, segments]} />
          </mesh>
        )}

        {/* Balizas 3D interactivas mediante raycasting directo */}
        {localPositions.map(({ dest, local }) => (
          <group key={dest.id} position={local}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                if (!flyingTo) onSelectDestination(dest.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <sphereGeometry args={[0.055, 16, 16]} />
              <meshBasicMaterial color={dest.accentColor} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshBasicMaterial
                color={dest.accentColor}
                transparent
                opacity={0.3}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Halo atmosférico azul Rayleigh */}
      <mesh material={atmosphereMaterial}>
        <sphereGeometry args={[EARTH_RADIUS * 1.062, segments, segments]} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.055}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
        minDistance={3.4}
        maxDistance={11.5}
        onStart={() => {
          if (resumeTimerRef.current !== null) {
            window.clearTimeout(resumeTimerRef.current);
            resumeTimerRef.current = null;
          }
          interactingRef.current = true;
        }}
        onEnd={() => {
          resumeTimerRef.current = window.setTimeout(() => {
            interactingRef.current = false;
            resumeTimerRef.current = null;
          }, 900);
        }}
      />
    </>
  );
}

export default function EarthScene({
  quality,
  reducedMotion,
  flyingTo,
  markerRefs,
  markerHoveredRef,
  onRotationTick,
  onSelectDestination,
  onFlightComplete,
  onContextLost,
}: EarthSceneProps): ReactElement {
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const maxDpr = quality === 'bajo' ? 1 : quality === 'medio' ? 1.25 : 1.5;

  return (
    <Canvas
      dpr={[1, maxDpr]}
      frameloop={tabVisible ? 'always' : 'demand'}
      camera={{ position: [0.35, 0.28, 6.75], fov: 38, near: 0.1, far: 160 }}
      gl={{
        antialias: quality !== 'bajo',
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor('#02060D', 1);
        const canvas = gl.domElement;
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            onContextLost();
          },
          false,
        );
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <GlobeSystem
          quality={quality}
          reducedMotion={reducedMotion}
          flyingTo={flyingTo}
          markerRefs={markerRefs}
          markerHoveredRef={markerHoveredRef}
          onRotationTick={onRotationTick}
          onSelectDestination={onSelectDestination}
          onFlightComplete={onFlightComplete}
        />
      </Suspense>
    </Canvas>
  );
}
