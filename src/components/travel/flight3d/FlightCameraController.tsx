import { useMemo, type ReactElement, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { FlightSampleState } from './FlightTimeline';

export interface PassengerLookState {
  yaw: number;
  pitch: number;
}

export interface FlightCameraControllerProps {
  flightStateRef: RefObject<FlightSampleState>;
  lookOffsetRef: RefObject<PassengerLookState>;
  reducedMotion: boolean;
}

const SEAT_POS = new THREE.Vector3(0.86, 1.38, -0.52);
const WINDOW_TARGET = new THREE.Vector3(7.5, 1.28, -2.4);

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Controlador cinematográfico de cámara para la experiencia de vuelo 3D:
 * - BOARDING: aproximación suave al avión estacionado y puerta delantera de embarque.
 * - CABIN_ENTRY: ingreso por el pasillo central de la cabina comercial.
 * - SEATED..ARRIVAL: posición fija en asiento junto a la ventanilla derecha, con rotación
 *   libre limitada (mouse/táctil) para mirar la cabina, el ala y el cielo sin salir del fuselaje.
 */
export function FlightCameraController({
  flightStateRef,
  lookOffsetRef,
  reducedMotion,
}: FlightCameraControllerProps): ReactElement {
  const { camera } = useThree();

  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLookAt = useMemo(() => new THREE.Vector3(), []);
  const lookDir = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);

  useFrame(({ clock }) => {
    const state = flightStateRef.current;
    const t = clock.getElapsedTime();
    const p = smoothstep(state.phaseProgress);

    if (state.phase === 'BOARDING') {
      // Aproximación cinematográfica exterior hacia el avión estacionado y su puerta delantera
      desiredPos.set(
        lerp(-34, -13.5, p),
        lerp(11.5, 5.2, p),
        lerp(-44, -21, p),
      );
      desiredLookAt.set(
        lerp(0, -1.8, p),
        lerp(5.2, 4.3, p),
        lerp(-6, -15, p),
      );
      camera.position.copy(desiredPos);
      camera.lookAt(desiredLookAt);
      return;
    }

    if (state.phase === 'CABIN_ENTRY') {
      // Recorrido suave entrando por el pasillo central hacia la fila de ventanilla
      if (p < 0.72) {
        const aisleT = smoothstep(p / 0.72);
        desiredPos.set(
          lerp(-0.42, 0.0, aisleT),
          lerp(1.56, 1.54, aisleT),
          lerp(-5.1, -0.9, aisleT),
        );
        desiredLookAt.set(
          lerp(0.05, 0.35, aisleT),
          1.34,
          lerp(-1.2, 2.6, aisleT),
        );
      } else {
        const seatT = smoothstep((p - 0.72) / 0.28);
        desiredPos.set(
          lerp(0.0, SEAT_POS.x, seatT),
          lerp(1.54, SEAT_POS.y, seatT),
          lerp(-0.9, SEAT_POS.z, seatT),
        );
        desiredLookAt.set(
          lerp(0.35, WINDOW_TARGET.x, seatT),
          lerp(1.34, WINDOW_TARGET.y, seatT),
          lerp(2.6, WINDOW_TARGET.z, seatT),
        );
      }
      camera.position.copy(desiredPos);
      camera.lookAt(desiredLookAt);
      return;
    }

    // SEATED hasta ARRIVAL / COMPLETE: pasajero sentado junto a la ventanilla
    const vibAmp = reducedMotion ? 0 : state.turbulence * 0.014;
    const vibX = Math.sin(t * 24) * vibAmp * 0.4;
    const vibY = Math.cos(t * 31) * vibAmp;

    camera.position.set(
      SEAT_POS.x + vibX,
      SEAT_POS.y + vibY,
      SEAT_POS.z,
    );

    // Orientación base mirando en 3/4 hacia la ventanilla derecha, mostrando parte de la cabina, el ala y el cielo
    // + desplazamiento interactivo del pasajero (yaw / pitch limitados para no salirse de la cabina)
    const baseYaw = -Math.PI * 0.35;
    const basePitch = -0.02 + state.pitchRad * 0.22;
    const userYaw = lookOffsetRef.current.yaw;
    const userPitch = lookOffsetRef.current.pitch;

    euler.set(
      Math.max(-0.42, Math.min(0.45, basePitch + userPitch)),
      baseYaw + userYaw,
      state.rollRad * 0.35,
      'YXZ',
    );
    lookDir.set(0, 0, -1).applyEuler(euler);
    desiredLookAt.copy(camera.position).add(lookDir);
    camera.lookAt(desiredLookAt);
  });

  return <></>;
}
