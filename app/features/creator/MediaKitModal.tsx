import type { PageAccessState } from '../auth/usePageAccess';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import { MediaKitEditor } from './MediaKitEditor';

interface MediaKitModalProps {
  triggerToast: ShowToast;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  access: PageAccessState;
}

export function MediaKitModal({ triggerToast, modes, panels, page, access }: MediaKitModalProps) {
  const { isFanPreview } = modes;
  const { setShowEpkModal, setIsEditingEpk, isEditingEpk } = panels;
  const { creator } = page;
  const { canEdit } = access;

  return (
    <div
      onClick={() => {
        setShowEpkModal(false);
        setIsEditingEpk(false);
      }}
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-5 space-y-4 shadow-2xl max-h-[88dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
              Dossier Presse / EPK
            </span>
            <h2 className="font-bold text-lg text-white mt-1">{creator.handle}</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {canEdit && !isFanPreview && (
              <button
                type="button"
                onClick={() => setIsEditingEpk((v) => !v)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                  isEditingEpk
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                    : 'bg-cyan-500/15 text-cyan-200 border-cyan-400/40 hover:bg-cyan-500/25'
                }`}
              >
                {isEditingEpk ? '✓ Terminer' : '✏️ Éditer'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setShowEpkModal(false);
                setIsEditingEpk(false);
              }}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {isEditingEpk && canEdit ? (
          <MediaKitEditor page={page} />
        ) : (
          <>
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-300">Bio officielle (Prête à copier)</span>
                <button
                  type="button"
                  onClick={() => {
                    const bioText = creator.epk?.pressBio || creator.bio;
                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      navigator.clipboard.writeText(bioText).catch(() => {});
                    }
                    triggerToast('Bio officielle copiée !');
                  }}
                  className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-[11px] font-semibold cursor-pointer"
                >
                  📋 Copier
                </button>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{creator.epk?.pressBio || creator.bio}</p>
            </div>

            {creator.epk?.keyStats && creator.epk.keyStats.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {creator.epk.keyStats.map((stat, sIdx) => (
                  <span
                    key={`epk-stat-${sIdx}`}
                    className="px-2.5 py-1 rounded-full bg-slate-900 border border-cyan-400/30 text-[11px] font-semibold text-cyan-100"
                  >
                    ✦ {stat}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              {creator.epk?.pressPhotosUrl && (
                <a
                  href={creator.epk.pressPhotosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs text-center hover:brightness-110 transition"
                >
                  Photos HD &amp; Logo →
                </a>
              )}
              <a
                href={`mailto:${creator.epk?.bookingEmail || 'contact@orb.bio'}?subject=Booking%20${encodeURIComponent(creator.handle)}`}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 font-bold text-xs text-center transition"
              >
                Contact Pro / Booking
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
