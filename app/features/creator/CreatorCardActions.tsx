import type { PageAccessState } from '../auth/usePageAccess';
import type { ShareState } from '../share/useShare';
import type { PanelsState } from '../shell/usePanels';
import type { UiLangState } from '../shell/useUiLang';

interface CreatorCardActionsProps {
  panels: PanelsState;
  lang: UiLangState;
  access: PageAccessState;
  share: ShareState;
}

export function CreatorCardActions({ panels, lang, access, share }: CreatorCardActionsProps) {
  const { setShowCreatorModal, setShowVCardModal, setShowVipQrPass, setShowEpkModal } = panels;
  const { ui } = lang;
  const { canEdit } = access;
  const { handleShareProfile, handleDownloadVCard } = share;

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={() => {
          handleShareProfile();
          setShowCreatorModal(false);
        }}
        className="py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
      >
        {ui.share}
      </button>
      <button
        type="button"
        onClick={() => {
          if (canEdit) {
            setShowCreatorModal(false);
            setShowVCardModal(true);
          } else {
            handleDownloadVCard();
          }
        }}
        className="py-2.5 px-3 rounded-xl bg-slate-900 border border-emerald-400/45 hover:border-emerald-300 text-emerald-200 text-xs font-bold cursor-pointer transition"
      >
        {ui.contactVcf}
      </button>
      <button
        type="button"
        onClick={() => {
          setShowCreatorModal(false);
          setShowVipQrPass(true);
        }}
        className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-400/50 hover:border-cyan-300 text-cyan-200 text-xs font-bold cursor-pointer transition"
      >
        {ui.vipPass}
      </button>
      <button
        type="button"
        onClick={() => {
          setShowCreatorModal(false);
          setShowEpkModal(true);
        }}
        className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-200 text-xs font-semibold cursor-pointer transition"
      >
        {ui.epkPro}
      </button>
    </div>
  );
}
