import type { ReactElement } from 'react';
import type { AmbientEffectPreset } from '@/content/schemas';
import type { GraphicsQuality } from '@/stores/experienceStore';

export interface AmbientEffectsLayerProps {
  preset?: AmbientEffectPreset;
  quality: GraphicsQuality;
  reducedMotion: boolean;
}

/**
 * Motor reutilizable de ambientación visual configurable por estación.
 * Respeta `reducedMotion` y los 3 perfiles de calidad gráfica (bajo, medio, alto).
 * No altera las fotografías reales ni obstruye la visibilidad del escenario.
 */
export function AmbientEffectsLayer({
  preset,
  quality,
  reducedMotion,
}: AmbientEffectsLayerProps): ReactElement | null {
  if (!preset) return null;

  const animate = !reducedMotion && quality !== 'bajo';
  const showParticles = animate;
  const particleCount = quality === 'alto' ? 12 : 6;

  return (
    <div
      data-testid="ambient-effects-layer"
      data-ambient-preset={preset}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 1. Ciudad de México: resplandor cálido de atardecer urbano */}
      {preset === 'urban-dusk' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(231,182,115,0.14),transparent_55%)]" />
      )}

      {/* 2. Teotihuacán: amanecer cálido + globos aerostáticos animados (recreación ambiental) */}
      {preset === 'teotihuacan-balloons' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,180,97,0.22),transparent_58%)]" />
          {animate && (
            <>
              <svg
                viewBox="0 0 64 80"
                className="ambient-balloon-slow absolute left-[16%] top-[18%] h-12 w-10 opacity-75 drop-shadow"
              >
                <path
                  d="M32 4 C16 4 8 18 10 34 C12 46 22 54 26 58 L38 58 C42 54 52 46 54 34 C56 18 48 4 32 4 Z"
                  fill="#D48C54"
                />
                <path
                  d="M32 4 C24 4 20 18 22 34 C23 46 27 54 29 58 L35 58 C37 54 41 46 42 34 C44 18 40 4 32 4 Z"
                  fill="#F2D091"
                  opacity="0.85"
                />
                <rect x="27" y="64" width="10" height="7" rx="1.5" fill="#4A321F" />
                <line x1="28" y1="58" x2="28" y2="64" stroke="#E7CCA0" strokeWidth="1" />
                <line x1="36" y1="58" x2="36" y2="64" stroke="#E7CCA0" strokeWidth="1" />
              </svg>
              <svg
                viewBox="0 0 64 80"
                className="ambient-balloon-mid absolute right-[24%] top-[14%] h-9 w-7 opacity-65 drop-shadow"
              >
                <path
                  d="M32 4 C16 4 8 18 10 34 C12 46 22 54 26 58 L38 58 C42 54 52 46 54 34 C56 18 48 4 32 4 Z"
                  fill="#C45E4A"
                />
                <path
                  d="M32 4 C24 4 20 18 22 34 C23 46 27 54 29 58 L35 58 C37 54 41 46 42 34 C44 18 40 4 32 4 Z"
                  fill="#E7CCA0"
                  opacity="0.75"
                />
                <rect x="27" y="64" width="10" height="7" rx="1.5" fill="#3D2719" />
              </svg>
              {quality === 'alto' && (
                <svg
                  viewBox="0 0 64 80"
                  className="ambient-balloon-slow absolute left-[64%] top-[24%] h-7 w-6 opacity-55"
                >
                  <path
                    d="M32 4 C16 4 8 18 10 34 C12 46 22 54 26 58 L38 58 C42 54 52 46 54 34 C56 18 48 4 32 4 Z"
                    fill="#3B82A6"
                  />
                  <rect x="27" y="64" width="10" height="6" rx="1.5" fill="#2A1E15" />
                </svg>
              )}
            </>
          )}
        </>
      )}

      {/* 3. Oaxaca: calidez cultural + banderines sutiles de papel picado */}
      {preset === 'oaxaca-festive' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(217,150,82,0.15),transparent_55%)]" />
          <svg
            viewBox="0 0 1200 72"
            preserveAspectRatio="none"
            className={`absolute inset-x-0 top-14 h-10 w-full opacity-45 ${
              animate ? 'ambient-sway' : ''
            }`}
          >
            <path
              d="M0 12 Q300 44 600 18 T1200 16"
              fill="none"
              stroke="#D9B77D"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />
            {[90, 210, 330, 450, 570, 690, 810, 930, 1050].map((x, idx) => {
              const colors = ['#D46A4C', '#D9B77D', '#3D8C7A', '#C8556B'];
              const y = 22 + Math.sin((x / 1200) * Math.PI * 2) * 8;
              return (
                <polygon
                  key={x}
                  points={`${x},${y} ${x + 48},${y + 3} ${x + 44},${y + 34} ${x + 24},${y + 26} ${x + 4},${y + 34}`}
                  fill={colors[idx % colors.length]}
                  fillOpacity="0.72"
                />
              );
            })}
          </svg>
        </>
      )}

      {/* 4. Chichén Itzá: rayos solares cálidos y deriva suave de nubes */}
      {preset === 'chichen-sunbeams' && (
        <>
          <div className="absolute inset-0 bg-[conic-gradient(from_215deg_at_82%_8%,rgba(247,212,140,0.16),transparent_32%,rgba(247,212,140,0.08)_46%,transparent_65%)]" />
          {animate && (
            <div className="mist-layer absolute inset-x-0 top-0 h-1/2 opacity-22" />
          )}
        </>
      )}

      {/* 5. Cancún: brisa tropical y destellos costeros */}
      {preset === 'cancun-coastal' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(56,189,248,0.18),transparent_58%)]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#06364A]/25 to-transparent" />
        </>
      )}

      {/* 6. Lima: bruma costera del Pacífico */}
      {preset === 'lima-ocean-mist' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(148,197,226,0.14),transparent_58%)]" />
          {animate && (
            <div className="mist-layer absolute inset-x-0 bottom-0 h-2/5 opacity-25" />
          )}
        </>
      )}

      {/* 7. Cusco: luz dorada andina */}
      {preset === 'cusco-andean-gold' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(217,183,125,0.2),transparent_60%)]" />
      )}

      {/* 8. Valle Sagrado: nubes suaves y neblina de profundidad */}
      {preset === 'sacred-valley-clouds' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(202,223,238,0.14),transparent_55%)]" />
          {animate && (
            <div className="mist-layer absolute inset-0 opacity-32" />
          )}
        </>
      )}

      {/* 9. Ollantaytambo: luz andina y brisa de montaña */}
      {preset === 'ollantaytambo-breeze' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(217,183,125,0.16),transparent_60%)]" />
      )}

      {/* 10. Machu Picchu: amanecer dorado + neblina animada de bosque nuboso */}
      {preset === 'machu-picchu-sunrise' && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(247,198,118,0.24),transparent_55%)]" />
          {animate && (
            <div className="mist-layer absolute inset-0 opacity-38" />
          )}
        </>
      )}

      {/* Partículas ambientales sutiles (brisa / motas de luz) para calidad media y alta */}
      {showParticles &&
        (preset === 'cusco-andean-gold' ||
          preset === 'ollantaytambo-breeze' ||
          preset === 'cancun-coastal' ||
          preset === 'machu-picchu-sunrise') && (
          <div className="absolute inset-0">
            {Array.from({ length: particleCount }).map((_, idx) => (
              <span
                key={idx}
                className="ambient-mote absolute rounded-full bg-[#F7DFB0]/55"
                style={{
                  width: `${2 + (idx % 3)}px`,
                  height: `${2 + (idx % 3)}px`,
                  left: `${8 + ((idx * 17) % 84)}%`,
                  top: `${16 + ((idx * 23) % 64)}%`,
                  animationDelay: `${(idx * 0.7).toFixed(1)}s`,
                  animationDuration: `${7 + (idx % 5) * 1.8}s`,
                }}
              />
            ))}
          </div>
        )}
    </div>
  );
}
