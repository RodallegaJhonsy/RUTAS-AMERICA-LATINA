import type { ReactElement } from 'react';
import { Runway } from './Runway';

export interface AirportEnvironmentProps {
  destinationId: 'mexico' | 'peru';
  isArrivalAirport: boolean;
  /** Posición dinámica del aeropuerto en el espacio del mundo (relativa al avión en movimiento) */
  position?: [number, number, number];
}

/**
 * Escenario aeroportuario 3D ligero e ilustrativo:
 * pista asfaltada, plataforma, terminal con fachada acristalada, pasarela de embarque
 * (jetbridge), torre de control y torres de iluminación.
 */
export function AirportEnvironment({
  destinationId,
  isArrivalAirport,
  position = [0, 0, 0],
}: AirportEnvironmentProps): ReactElement {
  const accentColor =
    isArrivalAirport && destinationId === 'peru'
      ? '#48B882'
      : isArrivalAirport && destinationId === 'mexico'
        ? '#D9B77D'
        : '#60A5FA';

  const facadeGlassColor = isArrivalAirport ? '#1e3a52' : '#182b40';

  return (
    <group position={position}>
      <Runway />

      {/* Edificio principal de la terminal (lado izquierdo de la aeronave estacionada) */}
      <group position={[-64, 0, -6]}>
        {/* Cuerpo principal */}
        <mesh position={[0, 8.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[28, 17, 130]} />
          <meshStandardMaterial color="#cfd6df" roughness={0.65} metalness={0.18} />
        </mesh>

        {/* Fachada acristalada hacia plataforma */}
        <mesh position={[14.2, 8.2, 0]}>
          <boxGeometry args={[0.5, 11.5, 118]} />
          <meshStandardMaterial
            color={facadeGlassColor}
            emissive="#1e3c5a"
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.72}
          />
        </mesh>

        {/* Voladizo arquitectónico del techo */}
        <mesh position={[6, 17.6, 0]}>
          <boxGeometry args={[36, 1.3, 136]} />
          <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.35} />
        </mesh>

        {/* Banda luminosa distintiva del aeropuerto */}
        <mesh position={[14.5, 15.2, 0]}>
          <boxGeometry args={[0.35, 0.9, 120]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        {/* Puerta de embarque / módulo de conexión */}
        <mesh position={[18, 5.2, -14]}>
          <boxGeometry args={[9, 5.4, 8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} metalness={0.25} />
        </mesh>
      </group>

      {/* Pasarela telescópica de embarque (Jetbridge) conectada hacia la puerta delantera del avión */}
      <group position={[-28, 0, -16]}>
        {/* Túnel principal */}
        <mesh position={[0, 4.7, 0]} rotation={[0, -0.14, 0]}>
          <boxGeometry args={[34, 3.1, 2.8]} />
          <meshStandardMaterial color="#dce3ec" roughness={0.5} metalness={0.22} />
        </mesh>
        {/* Ventanales laterales del jetbridge */}
        <mesh position={[0, 4.9, 1.44]} rotation={[0, -0.14, 0]}>
          <planeGeometry args={[28, 1.25]} />
          <meshStandardMaterial
            color="#1e3a5f"
            emissive="#2c5282"
            emissiveIntensity={0.35}
            roughness={0.2}
            metalness={0.7}
          />
        </mesh>
        {/* Pilares hidráulicos de soporte */}
        <mesh position={[9, 2.1, -1.3]}>
          <cylinderGeometry args={[0.45, 0.55, 4.2, 10]} />
          <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[-8, 2.1, 1.1]}>
          <cylinderGeometry args={[0.45, 0.55, 4.2, 10]} />
          <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.4} />
        </mesh>
      </group>

      {/* Torre de control aérea en segundo plano */}
      <group position={[-82, 0, -96]}>
        <mesh position={[0, 18, 0]}>
          <cylinderGeometry args={[3.2, 4.6, 36, 12]} />
          <meshStandardMaterial color="#d4dbe3" roughness={0.6} metalness={0.15} />
        </mesh>
        {/* Cabina acristalada de observación */}
        <mesh position={[0, 38.5, 0]}>
          <cylinderGeometry args={[6.4, 4.5, 5.2, 12]} />
          <meshStandardMaterial
            color="#0f2942"
            emissive="#1e4976"
            emissiveIntensity={0.55}
            roughness={0.15}
            metalness={0.8}
          />
        </mesh>
        <mesh position={[0, 41.6, 0]}>
          <cylinderGeometry args={[7.0, 6.8, 1.1, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Baliza roja aeronáutica superior */}
        <mesh position={[0, 43.2, 0]}>
          <sphereGeometry args={[0.55, 10, 10]} />
          <meshBasicMaterial color="#EF4444" />
        </mesh>
      </group>

      {/* Torres de iluminación de plataforma */}
      {[-42, 18, 66].map((zPos) => (
        <group key={`mast-${zPos}`} position={[-48, 0, zPos]}>
          <mesh position={[0, 11, 0]}>
            <cylinderGeometry args={[0.22, 0.36, 22, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0.9, 22.1, 0]}>
            <boxGeometry args={[2.2, 0.65, 3.2]} />
            <meshBasicMaterial color="#FFF7D6" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
