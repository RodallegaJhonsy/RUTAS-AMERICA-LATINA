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
    label: 'Tren panorámico andino (Vistadome)',
    subtitle:
      'Recorrido ferroviario bordeando el río Urubamba hacia la montaña sagrada de Machu Picchu',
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
  const isTrain = kind === 'train';

  return (
    <div
      data-testid="station-transition-overlay"
      data-transition-kind={kind}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-hidden bg-[#02060D] px-6 text-center"
    >
      {isTrain ? (
        <>
          {/* Interior real del tren panorámico Vistadome hacia Machu Picchu */}
          <img
            src="/media/viaje/tren-peru-andino.jpg"
            alt="Interior del tren panorámico Vistadome rumbo a Machu Picchu"
            className="ken-burns-slow absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02060D]/92 via-[#02060D]/45 to-[#02060D]/75"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,34,54,0.94)_0%,rgba(2,6,13,0.99)_75%)]"
        />
      )}

      <div className="relative z-10 flex flex-col items-center gap-3.5 rounded-[12px] border border-[#D9B77D]/35 bg-[#050E17]/75 px-8 py-7 backdrop-blur-md shadow-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B77D]/55 bg-[#081522]/90 shadow-lg">
          {meta.icon}
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D9B77D]">
          {destinationTitle} · {meta.label}
        </p>

        <p className="font-display text-2xl tracking-[0.1em] uppercase text-[#F5F0E6] sm:text-4xl">
          {targetStationName}
        </p>

        <p className="max-w-md text-xs leading-relaxed text-[#E5E0D5]">
          {meta.subtitle}
        </p>

        <div className="relative mt-1 h-1 w-56 overflow-hidden rounded-full bg-[#F5F0E6]/20">
          <div className="transition-progress-bar h-full w-full bg-gradient-to-r from-[#D9B77D]/40 via-[#D9B77D] to-[#F7DFB0]" />
        </div>

        <p className="text-[10px] tracking-wider text-[#C8C1B4]/80">
          {isTrain
            ? 'Foto interior: Jorge Láscar (CC BY 2.0) · Simulación académica'
            : 'Ambientación de simulación académica'}
        </p>

        <button
          type="button"
          onClick={onSkip}
          className="mt-1 rounded-full border border-[#F5F0E6]/35 bg-[#050E17]/85 px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
        >
          Omitir transición
        </button>
      </div>
    </div>
  );
}
