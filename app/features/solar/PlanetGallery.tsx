import { useState } from 'react';
import { useUi } from '../../lib/i18n/useUi';
import { ensureSafeUrl } from '../../lib/media';
import type { Planet } from '../../lib/types';

interface PlanetGalleryProps {
  planet: Planet;
}

export function PlanetGallery({ planet }: PlanetGalleryProps) {
  const ui = useUi();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const validImgs = (planet.galleryImages || []).filter(Boolean);
  if (validImgs.length === 0) return null;
  const scrollGallery = (dir: -1 | 1) => {
    const track = document.getElementById(`planet-gallery-track-${planet.id}`);
    if (track) track.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px] text-cyan-300/80 font-mono uppercase">
        <span>
          {ui.gallery} · {validImgs.length} {validImgs.length > 1 ? ui.images : ui.image}
        </span>
        {validImgs.length > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollGallery(-1)}
              aria-label="Image précédente"
              className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/25 text-white text-xs font-bold cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollGallery(1)}
              aria-label="Image suivante"
              className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/25 text-white text-xs font-bold cursor-pointer"
            >
              ›
            </button>
          </div>
        )}
      </div>
      <div
        id={`planet-gallery-track-${planet.id}`}
        className="flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 no-scrollbar scroll-smooth"
      >
        {validImgs.map((imgUrl, gIdx) => {
          const safeImg = ensureSafeUrl(imgUrl);
          return (
            <button
              key={`gal-img-${gIdx}`}
              type="button"
              onClick={() => setLightboxIdx(gIdx)}
              title="Agrandir l'image"
              className="snap-center shrink-0 w-36 h-28 sm:w-40 sm:h-32 rounded-2xl overflow-hidden border border-white/15 bg-slate-950 block cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeImg}
                alt={`${planet.label} ${gIdx + 1}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>
      {lightboxIdx !== null && validImgs[lightboxIdx] && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[90] bg-slate-950/92 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Fermer"
            className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-bold cursor-pointer z-10"
          >
            ✕
          </button>
          {validImgs.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i === null ? 0 : (i - 1 + validImgs.length) % validImgs.length));
                }}
                aria-label="Image précédente"
                className="absolute left-3 sm:left-6 px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-lg font-bold cursor-pointer z-10"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i === null ? 0 : (i + 1) % validImgs.length));
                }}
                aria-label="Image suivante"
                className="absolute right-3 sm:right-6 px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-lg font-bold cursor-pointer z-10"
              >
                ›
              </button>
            </>
          )}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl max-h-[84dvh] flex flex-col items-center gap-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ensureSafeUrl(validImgs[lightboxIdx])}
              alt={`${planet.label} ${lightboxIdx + 1}`}
              className="max-w-full max-h-[76dvh] rounded-2xl object-contain border border-white/20 shadow-2xl"
            />
            <span className="px-3 py-0.5 rounded-full bg-slate-900/90 border border-white/15 text-xs font-mono text-cyan-200">
              {lightboxIdx + 1} / {validImgs.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
