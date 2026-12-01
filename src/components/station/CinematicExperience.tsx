import { useEffect, useRef, useState, type ReactElement } from 'react';
import {
  ArrowLeft,
  Box,
  Compass,
  Expand,
  Headphones,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
  Waves,
} from 'lucide-react';
import type { Station, StationScene } from '@/content/schemas';
import { useExperienceStore, type GraphicsQuality } from '@/stores/experienceStore';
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
 * Soporta video local optimizado (`videoSrc`) con póster y fallback fotográfico automático,
 * comparación día/noche, ambientaciones diferenciadas (aérea/globo, submarina, andina)
 * y controles cinematográficos modernos (80 % visual / 20 % HUD contextual).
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
  const muted = useExperienceStore((s) => s.muted);
  const activeScene =
    scenes.find((s) => s.id === activeSceneId) ?? scenes[0]!;
  const isMainScene = activeScene.id === scenes[0]?.id;

  const [useSecondaryView, setUseSecondaryView] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setUseSecondaryView(false);
    setVideoFailed(false);
    setVideoPaused(false);
    if (activeScene.ambientProfile) {
      audioService.setAmbientProfile(activeScene.ambientProfile);
    } else {
      audioService.setAmbientProfile(station.ambientProfile);
    }

    return () => {
      const v = videoRef.current;
      if (v) {
        v.pause();
      }
    };
  }, [activeScene, station.ambientProfile]);

  const hasPlayableVideo = Boolean(activeScene.videoSrc) && !videoFailed;

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !hasPlayableVideo) return;
    if (videoPaused || reducedMotion) {
      v.pause();
    } else {
      void v.play().catch(() => {
        v.muted = true;
        void v.play().catch(() => setVideoFailed(true));
      });
    }
  }, [videoPaused, reducedMotion, hasPlayableVideo, activeScene.videoSrc]);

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
      {/* Escenario audiovisual principal: video real optimizado o fotografía cinematográfica */}
      {hasPlayableVideo && activeScene.videoSrc ? (
        <video
          ref={videoRef}
          key={activeScene.videoSrc}
          src={activeScene.videoSrc}
          poster={activeScene.videoPosterSrc ?? activeScene.imageSrc}
          autoPlay={!reducedMotion}
          loop
          playsInline
          muted={muted}
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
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
      )}

      {/* Ambientación visual contextual (submarina, aérea o propia de la estación) */}
      {activeScene.kind === 'submarina' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(13,148,136,0.22),rgba(2,24,42,0.46)_75%)]"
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

      {/* Tarjeta contextual discreta de la escena activa */}
      {!isMainScene && !hudHidden && (
        <aside
          data-testid="scene-detail-card"
          aria-label={activeScene.title}
          className="fixed right-4 top-20 z-30 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-white/15 bg-[#050E17]/88 p-4 backdrop-blur-md shadow-2xl sm:right-8 sm:top-22"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                {activeScene.kind === 'submarina' && (
                  <Waves className="h-3 w-3" aria-hidden="true" />
                )}
                {activeScene.kind === 'aerea' && (
                  <Compass className="h-3 w-3" aria-hidden="true" />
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
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[10px] uppercase tracking-wider text-slate-300 hover:border-emerald-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>Principal</span>
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-200/95">
            {activeScene.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/15 pt-2.5">
            {hasPlayableVideo && (
              <button
                type="button"
                onClick={() => setVideoPaused((p) => !p)}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-950/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-emerald-300 hover:bg-[#059669] hover:text-white cursor-pointer"
              >
                {videoPaused ? (
                  <Play className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{videoPaused ? 'Reproducir' : 'Pausar video'}</span>
              </button>
            )}

            {activeScene.secondaryImageSrc && (
              <button
                type="button"
                onClick={() => setUseSecondaryView((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-950/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-emerald-300 hover:bg-[#059669] hover:text-white cursor-pointer"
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
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[10px] uppercase tracking-wider text-slate-100 hover:border-emerald-400 cursor-pointer"
            >
              <Headphones className="h-3 w-3 text-emerald-400" aria-hidden="true" />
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
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[10px] uppercase tracking-wider text-slate-100 hover:border-emerald-400 cursor-pointer"
            >
              <Expand className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              <span>Ampliar</span>
            </button>

            {activeScene.linkedPanoramaId && (
              <button
                type="button"
                onClick={() => onOpenPanorama(activeScene.linkedPanoramaId)}
                className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#047857] cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Ver 360°</span>
              </button>
            )}

            {activeScene.linkedMode === '3d' && station.model3d && (
              <button
                type="button"
                onClick={onOpen3D}
                className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#047857] cursor-pointer"
              >
                <Box className="h-3 w-3" aria-hidden="true" />
                <span>Ver 3D</span>
              </button>
            )}
          </div>

          <p className="mt-2 text-[10px] text-slate-400">
            Recurso: {activeScene.credit} ({activeScene.license}) · {activeScene.source}
          </p>
        </aside>
      )}

      {/* Navegador visual de escenas audiovisuales */}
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
                    ? 'border-emerald-400 bg-[#059669]/90 text-white shadow-lg'
                    : 'border-white/20 bg-[#050E17]/70 text-slate-100 hover:border-emerald-400'
                }`}
              >
                <img
                  src={sc.imageSrc}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover border border-white/35 shrink-0"
                />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {sc.title}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
