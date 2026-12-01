import { useEffect, useState, type ReactElement } from 'react';
import {
  ArrowLeft,
  Box,
  Expand,
  Headphones,
  Moon,
  Sparkles,
  Sun,
  Waves,
} from 'lucide-react';
import type { Station, StationScene } from '@/content/schemas';
import type { GraphicsQuality } from '@/stores/experienceStore';
import { audioService } from '@/experience/audioService';
import { AmbientEffectsLayer } from './AmbientEffectsLayer';

export interface CinematicExperienceProps {
  station: Station;
  scenes: StationScene[];
  activeSceneId: string;
  onSelectScene: (sceneId: string) => void;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  hudHidden: boolean;
  heroImgRef: React.RefObject<HTMLImageElement | null>;
  onOpenPanorama: (panoramaId?: string) => void;
  onOpen3D: () => void;
  onOpenLightbox: (img: {
    src: string;
    title: string;
    caption: string;
    credit: string;
  }) => void;
}

/**
 * Motor reutilizable de experiencias audiovisuales multi-escena.
 * Al seleccionar un atractivo o miniatura, se produce un cambio completo de escenario
 * (fotografía real propia, perspectiva, ambiente sonoro, comparación día/noche o
 * vista submarina/aérea), sin limitarse a un cuadro de texto sobre la misma foto.
 */
export function CinematicExperience({
  station,
  scenes,
  activeSceneId,
  onSelectScene,
  quality,
  reducedMotion,
  hudHidden,
  heroImgRef,
  onOpenPanorama,
  onOpen3D,
  onOpenLightbox,
}: CinematicExperienceProps): ReactElement {
  const activeScene =
    scenes.find((s) => s.id === activeSceneId) ?? scenes[0]!;
  const isMainScene = activeScene.id === scenes[0]?.id;
  const [useSecondaryView, setUseSecondaryView] = useState(false);

  useEffect(() => {
    setUseSecondaryView(false);
    if (activeScene.ambientProfile) {
      audioService.setAmbientProfile(activeScene.ambientProfile);
    } else {
      audioService.setAmbientProfile(station.ambientProfile);
    }
  }, [activeScene, station.ambientProfile]);

  const displayedSrc =
    useSecondaryView && activeScene.secondaryImageSrc
      ? activeScene.secondaryImageSrc
      : activeScene.imageSrc;

  return (
    <div
      data-testid="experience-stage"
      data-active-scene={activeScene.id}
      className="relative h-full w-full overflow-hidden bg-[#030912]"
    >
      {/* Escenario audiovisual principal a pantalla completa con transición suave */}
      <img
        ref={heroImgRef}
        key={displayedSrc}
        src={displayedSrc}
        alt={`${station.name} — ${activeScene.title}`}
        draggable={false}
        className={`h-full w-full object-cover transition-opacity duration-700 ${
          reducedMotion ? '' : 'ken-burns-slow'
        }`}
      />

      {/* Ambientación visual contextual (submarina, aérea o propia de la estación) */}
      {activeScene.kind === 'submarina' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.18),rgba(2,24,42,0.42)_75%)]"
        />
      ) : (
        <AmbientEffectsLayer
          preset={station.ambientEffect}
          quality={quality}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Degradados discretos para legibilidad (principio 80 % visual / 20 % HUD) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030912]/65 via-transparent via-42% to-[#030912]/92"
      />

      {/* Tarjeta contextual discreta de la escena activa (solo cuando se selecciona un atractivo) */}
      {!isMainScene && !hudHidden && (
        <aside
          data-testid="scene-detail-card"
          aria-label={activeScene.title}
          className="fixed right-4 top-20 z-30 w-[calc(100vw-2rem)] max-w-sm rounded-[8px] border border-[#D9B77D]/45 bg-[#050E17]/90 p-4 backdrop-blur-md shadow-2xl sm:right-8 sm:top-22"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B77D]">
                {activeScene.kind === 'submarina' && (
                  <Waves className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{activeScene.subtitle}</span>
              </p>
              <h2 className="mt-0.5 font-display text-lg text-[#F5F0E6]">
                {activeScene.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectScene(scenes[0]!.id)}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6] cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>Principal</span>
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#F5F0E6]/92">
            {activeScene.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#D9B77D]/20 pt-2.5">
            {activeScene.secondaryImageSrc && (
              <button
                type="button"
                onClick={() => setUseSecondaryView((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D9B77D]/55 bg-[#081522]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#D9B77D] hover:bg-[#D9B77D] hover:text-[#081522] cursor-pointer"
              >
                {useSecondaryView ? (
                  <Sun className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Moon className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {useSecondaryView
                    ? 'Vista principal'
                    : (activeScene.secondaryLabel ?? 'Vista nocturna')}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                audioService.speak(`${activeScene.title}. ${activeScene.description}`)
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <Headphones className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              <span>Escuchar</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  src: displayedSrc,
                  title: activeScene.title,
                  caption: activeScene.description,
                  credit: `${activeScene.credit} (${activeScene.license})`,
                })
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#F5F0E6]/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <Expand className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              <span>Ampliar</span>
            </button>

            {activeScene.linkedPanoramaId && (
              <button
                type="button"
                onClick={() => onOpenPanorama(activeScene.linkedPanoramaId)}
                className="inline-flex items-center gap-1 rounded-full bg-[#D9B77D] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Ver 360°</span>
              </button>
            )}

            {activeScene.linkedMode === '3d' && station.model3d && (
              <button
                type="button"
                onClick={onOpen3D}
                className="inline-flex items-center gap-1 rounded-full bg-[#D9B77D] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
              >
                <Box className="h-3 w-3" aria-hidden="true" />
                <span>Ver 3D</span>
              </button>
            )}
          </div>

          <p className="mt-2 text-[9px] text-[#C8C1B4]/80">
            Foto: {activeScene.credit} ({activeScene.license}) · {activeScene.source}
          </p>
        </aside>
      )}

      {/* Navegador visual de escenas audiovisuales (miniaturas discretas) */}
      {scenes.length > 1 && !hudHidden && (
        <div
          data-testid="scene-selector-strip"
          role="group"
          aria-label={`Escenas audiovisuales de ${station.name}`}
          className="pointer-events-auto fixed left-4 top-20 z-20 flex max-w-[calc(100vw-2rem)] items-center gap-2 overflow-x-auto pb-1 sm:left-8"
        >
          {scenes.map((sc, idx) => {
            const active = sc.id === activeScene.id;
            return (
              <button
                key={sc.id}
                type="button"
                data-testid={`scene-btn-${idx}`}
                onClick={() => {
                  audioService.playInteractionCue();
                  onSelectScene(sc.id);
                }}
                aria-pressed={active}
                className={`group flex shrink-0 items-center gap-2 rounded-full border p-1 pr-3 text-left backdrop-blur-md transition-all cursor-pointer ${
                  active
                    ? 'border-[#D9B77D] bg-[#050E17]/92 text-[#D9B77D] shadow-lg'
                    : 'border-[#F5F0E6]/25 bg-[#050E17]/68 text-[#F5F0E6] hover:border-[#D9B77D]'
                }`}
              >
                <img
                  src={sc.imageSrc}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover border border-[#D9B77D]/45 shrink-0"
                />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {sc.title}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Crédito discreto en la esquina superior derecha cuando se muestra la escena principal */}
      {isMainScene && !hudHidden && (
        <p className="pointer-events-none fixed right-6 top-20 z-10 hidden lg:block text-[10px] tracking-wide text-[#F5F0E6]/75 drop-shadow">
          Foto: {activeScene.credit} ({activeScene.license})
        </p>
      )}
    </div>
  );
}
