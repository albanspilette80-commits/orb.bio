import { Dialog } from '../../components/ui/Dialog';
import { useUi } from '../../lib/i18n/useUi';
import type { PageAccessState } from '../auth/usePageAccess';
import type { FollowsState } from '../follows/useFollows';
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
  follows: FollowsState;
}

export function MediaKitModal({ triggerToast, modes, panels, page, access, follows }: MediaKitModalProps) {
  const ui = useUi();
  const { isFanPreview } = modes;
  const { setShowEpkModal, setIsEditingEpk, isEditingEpk } = panels;
  const { creator, pageViews, energyCount } = page;
  const { canEdit } = access;
  const audience: Array<[string, number]> = [
    [ui.audienceViews, pageViews],
    [ui.audienceFollowers, follows.followerCount],
    [ui.audienceEnergy, energyCount],
  ];
  const closeEpk = () => {
    setShowEpkModal(false);
    setIsEditingEpk(false);
  };

  return (
    <Dialog
      label={`EPK ${creator.handle}`}
      onClose={closeEpk}
      className="max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-5 space-y-4 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
            {ui.pressKit}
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
            onClick={closeEpk}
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
              <span className="text-xs font-bold text-cyan-300">{ui.officialBio}</span>
              <button
                type="button"
                onClick={() => {
                  const bioText = creator.epk?.pressBio || creator.bio;
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText(bioText).catch(() => {});
                  }
                  triggerToast(ui.bioCopied);
                }}
                className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-xs font-semibold cursor-pointer"
              >
                {ui.copy}
              </button>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{creator.epk?.pressBio || creator.bio}</p>
          </div>

          {creator.epk?.keyStats && creator.epk.keyStats.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {creator.epk.keyStats.map((stat, sIdx) => (
                <span
                  key={`epk-stat-${sIdx}`}
                  className="px-2.5 py-1 rounded-full bg-slate-900 border border-cyan-400/30 text-xs font-semibold text-cyan-100"
                >
                  ✦ {stat}
                </span>
              ))}
            </div>
          )}

          {creator.epk?.showAudience && (
            <div className="rounded-2xl bg-slate-900/90 border border-emerald-400/30 p-3 space-y-1.5">
              <div className="grid grid-cols-3 gap-2 text-center">
                {audience.map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <div className="text-base font-black text-white">{value.toLocaleString('fr-FR')}</div>
                    <div className="text-xs text-slate-300">{label}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-center text-emerald-300">{ui.audienceMeasured}</p>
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
                {ui.pressPhotos}
              </a>
            )}
            {creator.epk?.bookingEmail && (
              <a
                href={`mailto:${creator.epk.bookingEmail}?subject=Booking%20${encodeURIComponent(creator.handle)}`}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 font-bold text-xs text-center transition"
              >
                {ui.proContact}
              </a>
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}
