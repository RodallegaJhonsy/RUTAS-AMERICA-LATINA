import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Filter,
  MapPin,
  X,
} from 'lucide-react';
import type { VerifiedPhoto } from '@/content/schemas';

export interface GalleryViewerProps {
  photos: VerifiedPhoto[];
  stationName: string;
}

/**
 * Galería fotográfica editorial tipo mosaico con filtros por categoría,
 * carga diferida, metadatos completos por fotografía y carrusel a pantalla completa.
 */
export default function GalleryViewer({
  photos,
  stationName,
}: GalleryViewerProps): ReactElement {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of photos) {
      if (p.category) set.add(p.category);
    }
    return ['Todas', ...Array.from(set)];
  }, [photos]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todas') return photos;
    return photos.filter((p) => p.category === selectedCategory);
  }, [photos, selectedCategory]);

  useEffect(() => {
    setSelectedCategory('Todas');
    setLightboxIdx(null);
  }, [stationName]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) =>
          i === null ? null : (i + 1) % filtered.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filtered.length) % filtered.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const activePhoto =
    lightboxIdx !== null ? filtered[lightboxIdx] ?? null : null;

  return (
    <div
      data-testid="gallery-viewer"
      className="relative flex h-full w-full flex-col bg-[#040B14] pt-20 pb-24 text-[#F5F0E6]"
      role="region"
      aria-label={`Galería fotográfica de ${stationName}`}
    >
      {/* Barra superior de filtros por categoría y contador */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 sm:px-8">
        <div className="flex items-center gap-2 text-xs text-[#C8C1B4]">
          <Camera className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
          <span className="font-display text-sm text-[#F5F0E6]">
            {stationName}
          </span>
          <span>·</span>
          <span data-testid="gallery-photo-count">
            {filtered.length} {filtered.length === 1 ? 'fotografía' : 'fotografías'}
          </span>
        </div>

        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Filtrar galería por categoría"
            className="flex flex-wrap items-center gap-1.5"
          >
            <Filter className="h-3.5 w-3.5 text-[#D9B77D] mr-0.5" aria-hidden="true" />
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIdx(null);
                  }}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#D9B77D] bg-[#D9B77D] text-[#081522]'
                      : 'border-[#F5F0E6]/20 bg-[#081522]/80 text-[#C8C1B4] hover:border-[#D9B77D] hover:text-[#F5F0E6]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mosaico fotográfico desplazable */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((photo, idx) => (
            <button
              key={photo.resourceId + '-' + idx}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative flex flex-col overflow-hidden rounded-[6px] border border-[#F5F0E6]/12 bg-[#081522] text-left transition-all hover:border-[#D9B77D]/70 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#050E17]">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {photo.category && (
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-[#D9B77D]/45 bg-[#050E17]/80 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#D9B77D] backdrop-blur-sm">
                    {photo.category}
                  </span>
                )}
                <span className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#050E17]/75 text-[#F5F0E6] opacity-0 transition-opacity group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-1.5 p-3">
                <p className="text-xs font-medium leading-snug text-[#F5F0E6] line-clamp-2">
                  {photo.caption}
                </p>
                <div className="flex items-center justify-between gap-2 text-[10px] text-[#C8C1B4]/85">
                  <span className="truncate">{photo.credit}</span>
                  <span className="shrink-0 text-[#D9B77D]/90">{photo.license}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Carrusel a pantalla completa con metadatos individuales */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fotografía ampliada: ${activePhoto.caption}`}
          data-testid="gallery-lightbox"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#02060D]/95 p-4 backdrop-blur-md sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-[#D9B77D]">
              {lightboxIdx + 1} / {filtered.length} ·{' '}
              {activePhoto.category ?? stationName}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Cerrar galería ampliada"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/85 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative my-3 flex flex-1 items-center justify-center overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx(
                  (lightboxIdx - 1 + filtered.length) % filtered.length,
                )
              }
              aria-label="Fotografía anterior"
              className="absolute left-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/80 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="max-h-[70vh] max-w-[88vw] rounded-[4px] object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx + 1) % filtered.length)
              }
              aria-label="Fotografía siguiente"
              className="absolute right-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/80 text-[#F5F0E6] hover:border-[#D9B77D] cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-4xl flex-wrap items-end justify-between gap-3 rounded-[6px] border border-[#D9B77D]/25 bg-[#050E17]/90 px-5 py-3 text-xs">
            <div className="space-y-0.5">
              {activePhoto.attraction && (
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D]">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>{activePhoto.attraction}</span>
                </p>
              )}
              <p className="font-display text-sm text-[#F5F0E6]">
                {activePhoto.caption}
              </p>
            </div>
            <p className="text-[11px] text-[#C8C1B4]">
              Autoría: <strong className="text-[#F5F0E6]">{activePhoto.credit}</strong>{' '}
              · {activePhoto.license}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
