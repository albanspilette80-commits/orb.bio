import { uploadOrbMedia } from '../../lib/data/uploads';
import { useUi } from '../../lib/i18n/useUi';
import { ensureSafeUrl } from '../../lib/media';
import { moveItem } from '../../lib/planetEditing';
import type { Planet } from '../../lib/types';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';

interface PlanetGalleryEditorProps {
  planet: Planet;
  idx: number;
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
}

export function PlanetGalleryEditor({ planet, idx, triggerToast, page, auth }: PlanetGalleryEditorProps) {
  const ui = useUi();
  const { patchPlanet } = page;
  const { authUser } = auth;

  return (
    <div className="rounded-xl bg-slate-950/75 border border-cyan-500/25 p-2 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-white">
          {ui.swipeableGallery} ({(planet.galleryImages || []).length}/10)
        </span>
        {(planet.galleryImages || []).length < 10 && (
          <div className="flex items-center gap-2 shrink-0">
            {authUser && (
              <label className="text-[10px] font-bold text-emerald-300 hover:underline cursor-pointer">
                + Importer
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    if (files.length === 0 || !authUser) return;
                    const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
                    const validFiles = files.filter(
                      (f) => f.type.startsWith('image/') && f.size <= MAX_IMAGE_BYTES
                    );
                    if (validFiles.length === 0) {
                      triggerToast('Format image requis (max 8 Mo par photo).');
                      return;
                    }
                    const remaining = Math.max(0, 10 - (planet.galleryImages || []).length);
                    const batch = validFiles.slice(0, remaining);
                    triggerToast(
                      batch.length > 1
                        ? `Upload de ${batch.length} photos vers la galerie...`
                        : 'Upload photo vers la galerie...'
                    );
                    const results = await Promise.all(
                      batch.map((f) => uploadOrbMedia(authUser.id, f, 'avatars'))
                    );
                    const uploaded = results
                      .map((r) => r.url)
                      .filter((u): u is string => Boolean(u));
                    if (uploaded.length > 0) {
                      patchPlanet(idx, (item) => ({
                        galleryImages: [...(item.galleryImages || []), ...uploaded].slice(0, 10),
                      }));
                      const failedCount = batch.length - uploaded.length;
                      triggerToast(
                        failedCount > 0
                          ? `${uploaded.length} photo(s) ajoutée(s), ${failedCount} échec(s).`
                          : uploaded.length > 1
                            ? `${uploaded.length} photos ajoutées à la galerie !`
                            : 'Photo ajoutée à la galerie !'
                      );
                    } else {
                      triggerToast(
                        results.find((r) => r.error)?.error || 'Échec de l’envoi vers la galerie.'
                      );
                    }
                  }}
                />
              </label>
            )}
            <button
              type="button"
              onClick={() =>
                patchPlanet(idx, (item) => ({
                  galleryImages: [...(item.galleryImages || []), ''].slice(0, 10),
                }))
              }
              className="text-[10px] font-bold text-cyan-300 hover:underline cursor-pointer"
            >
              + URL
            </button>
          </div>
        )}
      </div>
      <p className="text-[10px] text-slate-400 leading-snug">
        Jusqu’à 10 photos HD glissables (multi-sélection + réorganisation rapide).
      </p>
      {(planet.galleryImages || []).map((gUrl, gIdx, arr) => (
        <div key={`g-edit-${planet.id}-${gIdx}`} className="flex items-center gap-1.5">
          {gUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={ensureSafeUrl(gUrl)}
              alt=""
              className="w-8 h-8 rounded-lg object-cover border border-white/15 shrink-0 bg-slate-900"
            />
          ) : (
            <span className="w-8 h-8 rounded-lg border border-dashed border-white/15 bg-slate-900/70 flex items-center justify-center text-[10px] text-slate-500 shrink-0">
              #{gIdx + 1}
            </span>
          )}
          <input
            type="url"
            value={gUrl}
            onChange={(e) => {
              const nextUrl = e.target.value;
              patchPlanet(idx, (item) => ({
                galleryImages: (item.galleryImages || []).map((url, i) => (i === gIdx ? nextUrl : url)),
              }));
            }}
            placeholder="https://... (URL image)"
            className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            disabled={gIdx === 0}
            onClick={() =>
              patchPlanet(idx, (item) => ({ galleryImages: moveItem(item.galleryImages || [], gIdx, -1) }))
            }
            aria-label="Monter la photo"
            className="px-1.5 py-1 rounded bg-white/10 hover:bg-cyan-500/25 disabled:opacity-25 text-white text-[10px] font-bold cursor-pointer"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={gIdx === arr.length - 1}
            onClick={() =>
              patchPlanet(idx, (item) => ({ galleryImages: moveItem(item.galleryImages || [], gIdx, 1) }))
            }
            aria-label="Descendre la photo"
            className="px-1.5 py-1 rounded bg-white/10 hover:bg-cyan-500/25 disabled:opacity-25 text-white text-[10px] font-bold cursor-pointer"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() =>
              patchPlanet(idx, (item) => ({
                galleryImages: (item.galleryImages || []).filter((_, j) => j !== gIdx),
              }))
            }
            className="px-1.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
