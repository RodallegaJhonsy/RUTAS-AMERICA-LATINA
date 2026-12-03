import { useEffect, useState, type ReactElement } from 'react';
import { Plane } from 'lucide-react';
import { detectWebGLSupport } from '@/lib/geo';
import { FlightExperience3D } from './flight3d/FlightExperience3D';
import { DESTINATION_FLIGHT_COPY } from './flight3d/FlightTimeline';

export interface FlightSimulationOverlayProps {
  destinationId: 'mexico' | 'peru';
  reducedMotion: boolean;
  onComplete: () => void;
}

/**
 * Puerta de integración de la experiencia de vuelo comercial 3D en tiempo real.
 * Reemplaza por completo la simulación anterior basada en fotografía y videos MP4.
 * Si WebGL no está disponible en el dispositivo, ofrece paso directo a la bienvenida
 * del destino sin bloquear la navegación ni volver al esquema de videos.
 */
export function FlightSimulationOverlay({
  destinationId,
  reducedMotion,
  onComplete,
}: FlightSimulationOverlayProps): ReactElement {
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    setWebglSupported(detectWebGLSupport());
  }, []);

  if (!webglSupported) {
    const copy = DESTINATION_FLIGHT_COPY[destinationId];
    return (
      <div
        data-testid="flight-transition-overlay"
        data-flight-stage="no-webgl"
        role="dialog"
        aria-modal="true"
        aria-label={`Llegada directa hacia ${copy.countryName}`}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#050E17] px-6 text-center text-[#F5F0E6]"
      >
        <Plane className="h-9 w-9 text-[#D9B77D]" aria-hidden="true" />
        <h2 className="font-display text-2xl">{copy.arrivalHeadline}</h2>
        <p className="max-w-md text-sm text-slate-300">
          Este dispositivo no cuenta con aceleración WebGL para renderizar el vuelo 3D
          en tiempo real. Puedes ingresar directamente al destino.
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="rounded-full bg-[#D9B77D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
        >
          Entrar a {copy.countryName}
        </button>
      </div>
    );
  }

  return (
    <FlightExperience3D
      destinationId={destinationId}
      reducedMotion={reducedMotion}
      onComplete={onComplete}
    />
  );
}
