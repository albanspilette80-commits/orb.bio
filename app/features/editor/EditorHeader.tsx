import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import type { UiLangState } from '../shell/useUiLang';

interface EditorHeaderProps {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  panels: PanelsState;
  lang: UiLangState;
  page: PageDataState;
  auth: AuthState;
}

export function EditorHeader({ pageSlug, triggerToast, modes, panels, lang, page, auth }: EditorHeaderProps) {
  const { setIsFanPreview } = modes;
  const { setDrawerMode } = panels;
  const { ui } = lang;
  const { saveStatus } = page;
  const { authUser, setShowAuthModal } = auth;

  return (
    <div className="space-y-2 pb-2.5 border-b border-cyan-500/25">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-bold text-sm text-white truncate">{ui.editorTitle}</h2>
          {authUser ? (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono shrink-0 ${
                saveStatus === 'saving'
                  ? 'bg-amber-500/20 text-amber-200'
                  : saveStatus === 'error'
                    ? 'bg-rose-500/20 text-rose-200'
                    : 'bg-emerald-500/20 text-emerald-200'
              }`}
            >
              {saveStatus === 'saving' ? 'Sauvegarde...' : saveStatus === 'error' ? 'Erreur' : 'Sauvegardé'}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 text-[10px] font-semibold cursor-pointer shrink-0 hover:bg-cyan-500/30"
            >
              Connecter pour sauver
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setDrawerMode('none')}
          className="px-2 py-1 rounded-lg bg-white/5 text-cyan-200 text-xs cursor-pointer shrink-0"
        >
          ✕
        </button>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={async () => {
            if (typeof window === 'undefined') return;
            const myUrl = `${window.location.origin}${pageSlug === 'home' ? '/' : `/${pageSlug}`}`;
            try {
              await navigator.clipboard.writeText(myUrl);
              triggerToast('Lien ORB copié ! Colle-le dans ta bio.');
            } catch {
              triggerToast(myUrl);
            }
          }}
          className="flex-1 py-1 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-100 text-[11px] font-bold cursor-pointer truncate"
        >
          Copier mon lien ORB
        </button>
        <button
          type="button"
          onClick={() => {
            setDrawerMode('none');
            setIsFanPreview(true);
            triggerToast('Aperçu visiteur activé');
          }}
          className="py-1 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-[11px] font-semibold cursor-pointer shrink-0"
        >
          Aperçu fan
        </button>
      </div>
    </div>
  );
}
