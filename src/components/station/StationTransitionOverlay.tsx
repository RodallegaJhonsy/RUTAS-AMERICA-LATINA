import type { ReactElement } from 'react';
import {
  Building2,
  Car,
  Footprints,
  Plane,
  TrainFront,
  Waves,
} from 'lucide-react';
import type { StationTransitionKind } from '@/content/schemas';

export interface StationTransitionOverlayProps {
  active: boolean;
  kind: StationTransitionKind;
  destinationTitle: string;
  targetStationName: string;
  onSkip: () => void;
}

const TRANSITION_META: Record<
  StationTransitionKind,
  { label: string; subtitle: string; icon: ReactElement }
> = {
  urban: {
    label: 'Recorrido urbano',
    subtitle: 'Desplazamiento cultural por la ciudad',
    icon: <Building2 className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />,
  },
  road: {
    label: 'Ruta panorámica por carretera',
    subtitle: 'Travesía entre valles y patrimonio histórico',
    icon: <Car className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />,
  },
  flight: {
    label: 'Vuelo regional simulado',
    subtitle: 'Ascenso sobre cordilleras y selvas de América Latina',
    icon: <Plane className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />,
  },
  coastal: {
    label: 'Travesía costera',
    subtitle: 'Brisa marina hacia el litoral',
    icon: <Waves className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />,
  },
  walk: {
    label: 'Caminata andina',
    subtitle: 'Sendero entre terrazas y muros de piedra',
    icon: <Footprints className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />,
  },
  train: {
    label: 'Viaje ferroviario por los Andes',
    subtitle: 'Ambientación inspirada en el tren panorámico hacia Machu Picchu',
    icon: <TrainFront className="h-5 w-5 text-[#D9B77D]" aria-hidden="true" />,
  },
};

export function StationTransitionOverlay({
  active,
  kind,
  destinationTitle,
  targetStationName,
  onSkip,
}: StationTransitionOverlayProps): ReactElement | null {
  if (!active) return null;

  const meta = TRANSITION_META[kind];

  return (
    <div
      data-testid="station-transition-overlay"
      data-transition-kind={kind}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,rgba(14,34,54,0.94)_0%,rgba(2,6,13,0.99)_75%)] px-6 text-center backdrop-blur-sm"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B77D]/55 bg-[#081522]/90 shadow-lg">
        {meta.icon}
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D9B77D]">
        {destinationTitle} · {meta.label}
      </p>

      <p className="font-display text-2xl tracking-[0.1em] uppercase text-[#F5F0E6] sm:text-4xl">
        {targetStationName}
      </p>

      <p className="max-w-md text-xs text-[#C8C1B4]">{meta.subtitle}</p>

      {/* Línea de recorrido animada */}
      <div className="relative mt-1 h-1 w-56 overflow-hidden rounded-full bg-[#F5F0E6]/15">
        <div className="transition-progress-bar h-full w-full bg-gradient-to-r from-[#D9B77D]/40 via-[#D9B77D] to-[#F7DFB0]" />
      </div>

      <p className="text-[10px] tracking-wider text-[#C8C1B4]/70">
        Ambientación de simulación académica
      </p>

      <button
        type="button"
        onClick={onSkip}
        className="mt-2 rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/80 px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
      >
        Omitir transición
      </button>
    </div>
  );
}
