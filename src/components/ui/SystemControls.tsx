import { useEffect, useState, type ReactElement } from 'react';
import {
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  useExperienceStore,
  type GraphicsQuality,
} from '@/stores/experienceStore';

export interface AudioControlsProps {
  compact?: boolean;
}

export function AudioControls({
  compact = false,
}: AudioControlsProps): ReactElement {
  const muted = useExperienceStore((s) => s.muted);
  const volume = useExperienceStore((s) => s.volume);
  const toggleMuted = useExperienceStore((s) => s.toggleMuted);
  const setVolume = useExperienceStore((s) => s.setVolume);

  return (
    <div
      className="inline-flex items-center gap-2 rounded-[3px] border border-[#D9B77D]/25 bg-[#081522]/85 px-2.5 py-1.5"
      role="group"
      aria-label="Controles de audio"
    >
      <button
        type="button"
        onClick={toggleMuted}
        aria-pressed={!muted}
        aria-label={muted ? 'Activar audio (silenciado)' : 'Silenciar audio'}
        title={
          muted
            ? 'Audio silenciado (sin reproducción automática)'
            : 'Silenciar audio'
        }
        className="inline-flex items-center gap-1.5 text-xs text-[#F5F0E6] hover:text-[#D9B77D] cursor-pointer"
      >
        {muted ? (
          <VolumeX className="h-4 w-4 text-[#C8C1B4]" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
        )}
        {!compact && (
          <span className="hidden md:inline">
            {muted ? 'Silencio' : `${Math.round(volume * 100)}%`}
          </span>
        )}
      </button>

      {!compact && (
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={muted ? 0 : volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Nivel de volumen"
          className="hidden sm:block h-1 w-16 accent-[#D9B77D] cursor-pointer"
        />
      )}
    </div>
  );
}

export function FullscreenControl(): ReactElement {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(Boolean(document.fullscreenEnabled));
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  if (!supported) {
    return <span className="sr-only">Pantalla completa no soportada</span>;
  }

  const toggle = async (): Promise<void> => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // El navegador puede rechazar fullscreen fuera de un gesto directo
    }
  };

  return (
    <button
      type="button"
      onClick={() => {
        void toggle();
      }}
      aria-pressed={isFullscreen}
      aria-label={
        isFullscreen ? 'Salir de pantalla completa' : 'Activar pantalla completa'
      }
      title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
      className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#D9B77D]/25 bg-[#081522]/85 text-[#F5F0E6] hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
    >
      {isFullscreen ? (
        <Minimize2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

const QUALITY_OPTIONS: { value: GraphicsQuality; label: string }[] = [
  { value: 'bajo', label: 'Bajo' },
  { value: 'medio', label: 'Medio' },
  { value: 'alto', label: 'Alto' },
];

export interface AccessibilityControlsProps {
  showQuality?: boolean;
}

export function AccessibilityControls({
  showQuality = true,
}: AccessibilityControlsProps): ReactElement {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const toggleReducedMotion = useExperienceStore((s) => s.toggleReducedMotion);
  const quality = useExperienceStore((s) => s.quality);
  const setQuality = useExperienceStore((s) => s.setQuality);

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Controles de accesibilidad y rendimiento"
    >
      <button
        type="button"
        onClick={toggleReducedMotion}
        aria-pressed={reducedMotion}
        className={`inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
          reducedMotion
            ? 'border-[#D9B77D] bg-[#D9B77D]/20 text-[#F5F0E6]'
            : 'border-[#D9B77D]/25 bg-[#081522]/85 text-[#C8C1B4] hover:border-[#D9B77D]/60 hover:text-[#F5F0E6]'
        }`}
      >
        <Sparkles className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
        <span>
          {reducedMotion ? 'Movimiento reducido: Sí' : 'Reducir movimiento'}
        </span>
      </button>

      {showQuality && (
        <label className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D9B77D]/25 bg-[#081522]/85 px-2.5 py-1.5 text-xs text-[#C8C1B4]">
          <SlidersHorizontal
            className="h-3.5 w-3.5 text-[#D9B77D]"
            aria-hidden="true"
          />
          <span>Calidad:</span>
          <select
            aria-label="Perfil de calidad gráfica"
            value={quality}
            onChange={(e) => setQuality(e.target.value as GraphicsQuality)}
            className="bg-[#081522] text-[#F5F0E6] text-xs focus:outline-none cursor-pointer"
          >
            {QUALITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
