import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactElement,
  type RefObject,
} from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AircraftCabin } from './AircraftCabin';
import { AircraftExterior } from './AircraftExterior';
import { AirportEnvironment } from './AirportEnvironment';
import {
  FlightCameraController,
  type PassengerLookState,
} from './FlightCameraController';
import { FlightClouds } from './FlightClouds';
import {
  DESTINATION_FLIGHT_COPY,
  sampleFlightTimeline,
  type FlightSampleState,
} from './FlightTimeline';

export interface FlightSceneProps {
  destinationId: 'mexico' | 'peru';
  quality: 'bajo' | 'medio' | 'alto';
  reducedMotion: boolean;
  paused: boolean;
  activeSample: FlightSampleState;
  elapsedRef: RefObject<number>;
  lookOffsetRef: RefObject<PassengerLookState>;
  onHudSync: (sample: FlightSampleState) => void;
  onSceneReady: () => void;
  onTimelineComplete: () => void;
}

/**
 * Escena 3D principal en tiempo real dentro de React Three Fiber:
 * orquesta el cielo atmosférico, iluminación, aeropuerto, aeronave exterior (GLB),
 * cabina interior 3D detallada, nubes 3D instanciadas y cámara cinematográfica.
 */
export function FlightScene({
  destinationId,
  quality,
  reducedMotion,
  paused,
  activeSample,
  elapsedRef,
  lookOffsetRef,
  onHudSync,
  onSceneReady,
  onTimelineComplete,
}: FlightSceneProps): ReactElement {
  const { scene } = useThree();
  const copy = DESTINATION_FLIGHT_COPY[destinationId];

  const flightStateRef = useRef<FlightSampleState>(activeSample);
  // Mantener flightStateRef sincronizado ante saltos manuales de fase incluso en pausa
  flightStateRef.current = activeSample;
  const worldGroupRef = useRef<THREE.Group | null>(null);
  const hudAccumRef = useRef(0);
  const completedFiredRef = useRef(false);
  const readyFiredRef = useRef(false);

  const skyColor = useMemo(() => new THREE.Color('#6ea8d9'), []);
  const cruiseSkyColor = useMemo(() => new THREE.Color('#27598e'), []);
  const arrivalSkyColor = useMemo(() => new THREE.Color(copy.arrivalSkyTop), [copy.arrivalSkyTop]);
  const departureSkyColor = useMemo(() => new THREE.Color('#6ba6d6'), []);

  useEffect(() => {
    completedFiredRef.current = false;
  }, [destinationId]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onSceneReady();
    }

    if (!paused) {
      elapsedRef.current += dt;
    }

    const sample = sampleFlightTimeline(elapsedRef.current, reducedMotion);
    flightStateRef.current = sample;

    // Actualizar transformación del mundo exterior en marco de referencia de cabina
    if (worldGroupRef.current) {
      if (sample.isInsideCabin) {
        worldGroupRef.current.position.set(0, -3.1 - sample.altitude, sample.runwayZ);
        worldGroupRef.current.rotation.set(-sample.pitchRad, 0, -sample.rollRad);
      } else {
        worldGroupRef.current.position.set(0, 0, 0);
        worldGroupRef.current.rotation.set(0, 0, 0);
      }
    }

    // Color atmosférico dinámico del cielo y neblina según altitud y aeropuerto
    const altT = Math.min(1, sample.altitude / 110);
    const baseSky = sample.isArrivalAirport ? arrivalSkyColor : departureSkyColor;
    skyColor.copy(baseSky).lerp(cruiseSkyColor, altT * 0.72);
    scene.background = skyColor;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(skyColor);
    }

    // Sincronizar HUD React a ~15 Hz para evitar re-renders innecesarios a 60 FPS
    hudAccumRef.current += dt;
    if (hudAccumRef.current >= 0.065 || sample.phase === 'COMPLETE') {
      hudAccumRef.current = 0;
      onHudSync(sample);
    }

    if (sample.phase === 'COMPLETE' && !completedFiredRef.current) {
      completedFiredRef.current = true;
      onTimelineComplete();
    }
  });

  const sample = activeSample;

  return (
    <>
      <fog attach="fog" args={['#72a8d8', 90, 560]} />

      {/* Iluminación atmosférica diurna / atardecer */}
      <hemisphereLight args={['#d8ecff', '#4b5563', 1.15]} />
      <directionalLight
        position={[85, 110, 45]}
        intensity={2.1}
        color={sample.isArrivalAirport ? copy.arrivalSunColor : '#fff4e0'}
      />
      <directionalLight position={[-60, 40, -70]} intensity={0.65} color="#b7d8f7" />

      {/* Controlador de cámara cinematográfica + mirada libre del pasajero */}
      <FlightCameraController
        flightStateRef={flightStateRef}
        lookOffsetRef={lookOffsetRef}
        reducedMotion={reducedMotion}
      />

      {/* Mundo exterior: aeropuerto, pista, aeronave exterior (GLB) y nubes 3D */}
      <group ref={worldGroupRef}>
        {sample.showAirport && (
          <Suspense fallback={null}>
            <AirportEnvironment
              destinationId={destinationId}
              isArrivalAirport={sample.isArrivalAirport}
            />
          </Suspense>
        )}

        {sample.showExteriorAircraft && (
          <Suspense fallback={null}>
            <AircraftExterior visible={sample.showExteriorAircraft} />
          </Suspense>
        )}

        <FlightClouds
          cloudSpeed={sample.cloudSpeed}
          cloudPresence={sample.cloudPresence}
          altitude={sample.altitude}
          quality={quality}
        />
      </group>

      {/* Cabina comercial 3D detallada + ala derecha visible por ventanilla */}
      <AircraftCabin
        visible={sample.isInsideCabin}
        phase={sample.phase}
        destinationId={destinationId}
        speed={sample.speed}
        turbulence={sample.turbulence}
      />
    </>
  );
}
