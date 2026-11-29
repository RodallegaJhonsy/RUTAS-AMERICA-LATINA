import { useEffect, useState, type ReactElement } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { VerifiedPhoto } from '@/content/schemas';

export interface GalleryViewerProps {
  photos: VerifiedPhoto[];
  stationName: string;
}

export default function GalleryViewer({
  photos,
  stationName,
}: GalleryViewerProps): ReactElement {
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0]!;

  useEffect(() => {
    setIndex(0);
  }, [stationName]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photos.length]);

  return (
    <div
      className="relative flex h-full w-full items-center justify-center bg-[#030912]"
      role="region"
      aria-label={`Galería fotográfica de ${stationName}`}
    >
      <img
        src={current.src}
        alt={current.alt}
        className="h-full w-full object-contain sm:object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030912]/90 via-transparent to-[#030912]/50"
        aria-hidden="true"
      />

      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((i) => (i - 1 + photos.length) % photos.length)
            }
            aria-label="Fotografía anterior"
            className="absolute left-4 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % photos.length)}
            aria-label="Fotografía siguiente"
            className="absolute right-4 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F0E6]/30 bg-[#050E17]/75 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] hover:text-[#D9B77D] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Miniaturas y atribución discreta */}
      <div className="absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 px-4 text-center">
        <p className="max-w-xl rounded-full bg-[#050E17]/70 px-4 py-1 text-[11px] text-[#F5F0E6]/90 backdrop-blur-md">
          {current.caption} ·{' '}
          <span className="text-[#C8C1B4]">
            {current.credit} ({current.license})
          </span>
        </p>
        <div className="flex items-center gap-2">
          {photos.map((photo, idx) => (
            <button
              key={photo.resourceId}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Ver fotografía ${idx + 1} de ${photos.length}`}
              aria-current={idx === index ? 'true' : undefined}
              className={`h-11 w-16 overflow-hidden rounded-[3px] border transition-all cursor-pointer ${
                idx === index
                  ? 'border-[#D9B77D] scale-105'
                  : 'border-[#F5F0E6]/25 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={photo.src}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
