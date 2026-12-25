import { sessionStore, storageKeys } from '../../lib/storage';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';

interface SaveReminderProps {
  page: PageDataState;
  auth: AuthState;
}

export function SaveReminder({ page, auth }: SaveReminderProps) {
  const { planets, creator } = page;
  const { setAuthMode, setShowAuthModal } = auth;

  return (
    <div className="rounded-2xl bg-linear-to-r from-cyan-500/20 via-slate-900/95 to-blue-500/20 border border-cyan-400/50 px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_0_18px_rgba(34,211,238,0.18)]">
      <div className="min-w-0">
        <div className="text-[11px] font-extrabold text-cyan-100 truncate">Mode démo en direct</div>
        <p className="text-[10px] text-slate-300 leading-snug">
          Crée ton compte gratuit pour sauvegarder ton univers.
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          sessionStore.setJson(storageKeys.demoDraft, {
            planets,
            visuals: {
              spaceTheme: creator.spaceTheme,
              bpm: creator.bpm,
              fontStyle: creator.fontStyle,
              starShape: creator.starShape,
              dailyNote: creator.dailyNote,
              rotatingNotes: creator.rotatingNotes,
            },
          });
          setAuthMode('signup');
          setShowAuthModal(true);
        }}
        className="px-2.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
      >
        ✦ Garder (gratuit)
      </button>
    </div>
  );
}
