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
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  GLOBE_DESTINATIONS,
  latLonToVector3,
  type GeoDestinationPoint,
} from '@/lib/geo';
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
// Sol iluminando el oeste/frente para realzar América Latina con luces nocturnas hacia el este
const SUN_DIRECTION = new THREE.Vector3(-0.56, 0.28, 0.78).normalize();

export interface EarthSceneProps {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  autoRotate: boolean;
  flyingTo: 'mexico' | 'peru' | null;
  onSelectDestination: (id: 'mexico' | 'peru') => void;
  onFlightComplete: (id: 'mexico' | 'peru') => void;
  onContextLost: () => void;
}

interface GlobeSystemProps {
  quality: GraphicsQuality;
  reducedMotion: boolean;
  autoRotate: boolean;
  flyingTo: 'mexico' | 'peru' | null;
  onSelectDestination: (id: 'mexico' | 'peru') => void;
  onFlightComplete: (id: 'mexico' | 'peru') => void;
}

function DestinationBeacon({
  destination,
  globeGroupRef,
  disabled,
  onHoverChange,
  onSelect,
}: {
  destination: GeoDestinationPoint;
  globeGroupRef: React.RefObject<THREE.Group | null>;
  disabled: boolean;
  onHoverChange: (hovered: boolean) => void;
  onSelect: (id: 'mexico' | 'peru') => void;
}): ReactElement {
  const [visible, setVisible] = useState(true);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const localPos = useMemo(
    () => latLonToVector3(destination.lat, destination.lon, EARTH_RADIUS * 1.012),
    [destination.lat, destination.lon],
  );
  const { camera } = useThree();

  useFrame(() => {
    if (!globeGroupRef.current) return;
    worldPos.copy(localPos).applyMatrix4(globeGroupRef.current.matrixWorld);
    const toCamera = camera.position.clone().sub(worldPos).normalize();
    const surfaceNormal = worldPos.clone().normalize();
    const facing = surfaceNormal.dot(toCamera) > 0.08;
    setVisible((prev) => (prev === facing ? prev : facing));
  });

  return (
    <group position={localPos}>
      {/* Punto luminoso 3D sobre la superficie */}
      <mesh>
        <sphereGeometry args={[0.032, 16, 16]} />
        <meshBasicMaterial color={destination.accentColor} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.056, 16, 16]} />
        <meshBasicMaterial
          color={destination.accentColor}
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      </mesh>

      {/* Etiqueta interactiva flotante minimalista */}
      <Html
        position={[0, 0.11, 0]}
        center
        zIndexRange={[20, 0]}
        style={{
          transition: 'opacity 220ms ease',
          opacity: visible ? 1 : 0,
          pointerEvents: visible && !disabled ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          disabled={disabled || !visible}
          onMouseEnter={() => onHoverChange(true)}
          onMouseLeave={() => onHoverChange(false)}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(destination.id);
          }}
          aria-label={`Explorar ${destination.subtitle}`}
          className="group flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/75 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#F5F0E6] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#D9B77D] hover:bg-[#081522]/90 hover:text-[#D9B77D] cursor-pointer shadow-[0_4px_18px_rgba(0,0,0,0.55)]"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: destination.accentColor }}
            aria-hidden="true"
          />
          <span>{destination.name}</span>
        </button>
      </Html>
    </group>
  );
}

function GlobeSystem({
  quality,
  reducedMotion,
  autoRotate,
  flyingTo,
  onSelectDestination,
  onFlightComplete,
}: GlobeSystemProps): ReactElement {
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const cloudsRef = useRef<THREE.Mesh | null>(null);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [markerHovered, setMarkerHovered] = useState(false);
  const [userInteracting, setUserInteracting] = useState(false);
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
      earthMaterial.dispose();
      cloudsMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [earthMaterial, cloudsMaterial, atmosphereMaterial]);

  // Escala responsiva: ~76–82 % de altura en escritorio; planeta completo sin recorte en móvil vertical
  useEffect(() => {
    if (flyingTo) return;
    const aspect = size.width / Math.max(1, size.height);
    const targetDistance = aspect < 0.7 ? 10.6 : aspect < 1.15 ? 8.0 : 6.75;
    const currentDir = camera.position.clone().normalize();
    if (currentDir.lengthSq() < 0.01) {
      currentDir.set(0.08, 0.06, 0.995).normalize();
    }
    camera.position.copy(currentDir.multiplyScalar(targetDistance));
    camera.lookAt(0, 0, 0);
  }, [size.width, size.height, camera, flyingTo]);

  // Rotación automática suave de la Tierra y desplazamiento independiente de nubes
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (
      globeGroupRef.current &&
      autoRotate &&
      !reducedMotion &&
      !markerHovered &&
      !userInteracting &&
      !flyingTo
    ) {
      globeGroupRef.current.rotation.y += dt * 0.032;
    }
    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.rotation.y += dt * 0.012;
    }
  });

  // Secuencia cinematográfica de vuelo con GSAP al seleccionar México o Perú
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

    // Fase 1: orientar suavemente hacia el país; Fase 2: acercamiento orbital cinematográfico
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
      <Starfield count={quality === 'bajo' ? 900 : quality === 'medio' ? 1600 : 2400} />

      <group ref={globeGroupRef} rotation={[0.04, 0.08, 0]}>
        {/* Esfera terrestre fotorrealista (día + noche + especular oceánico + limbo azul) */}
        <mesh material={earthMaterial}>
          <sphereGeometry args={[EARTH_RADIUS, segments, segments]} />
        </mesh>

        {/* Capa de nubes atmosférica */}
        {quality !== 'bajo' && (
          <mesh ref={cloudsRef} material={cloudsMaterial}>
            <sphereGeometry args={[EARTH_RADIUS * 1.012, segments, segments]} />
          </mesh>
        )}

        {/* Marcadores interactivos de México y Perú */}
        {GLOBE_DESTINATIONS.map((dest) => (
          <DestinationBeacon
            key={dest.id}
            destination={dest}
            globeGroupRef={globeGroupRef}
            disabled={Boolean(flyingTo)}
            onHoverChange={setMarkerHovered}
            onSelect={onSelectDestination}
          />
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
        rotateSpeed={0.52}
        zoomSpeed={0.7}
        minDistance={3.4}
        maxDistance={11.5}
        onStart={() => setUserInteracting(true)}
        onEnd={() => setUserInteracting(false)}
      />
    </>
  );
}

export default function EarthScene({
  quality,
  reducedMotion,
  autoRotate,
  flyingTo,
  onSelectDestination,
  onFlightComplete,
  onContextLost,
}: EarthSceneProps): ReactElement {
  const maxDpr = quality === 'bajo' ? 1 : quality === 'medio' ? 1.5 : 2;

  return (
    <Canvas
      dpr={[1, maxDpr]}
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
          autoRotate={autoRotate}
          flyingTo={flyingTo}
          onSelectDestination={onSelectDestination}
          onFlightComplete={onFlightComplete}
        />
      </Suspense>
    </Canvas>
  );
}
