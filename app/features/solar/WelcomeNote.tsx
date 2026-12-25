import type { AuthState } from '../auth/useAuth';
import type { ToursState } from '../onboarding/useTours';
import type { PageLook } from '../page/pageLook';
import type { RotatingNotesState } from '../page/useRotatingNotes';

interface WelcomeNoteProps {
  pageSlug: string;
  tours: ToursState;
  auth: AuthState;
  notes: RotatingNotesState;
  look: PageLook;
}

export function WelcomeNote({ pageSlug, tours, auth, notes, look }: WelcomeNoteProps) {
  const { dismissedHomeWelcome, onboardingStep, setDismissedHomeWelcome } = tours;
  const { authChecked, authUser, showAuthModal, setShowAuthModal } = auth;
  const { activeNote, notesList, notePhase } = notes;
  const { accentColor } = look;

  return (
    <div className="absolute top-4 sm:top-8 inset-x-0 z-20 pointer-events-none flex flex-col items-center justify-center gap-1.5 px-3">
      {activeNote ? (
        <div
          style={{
            borderColor: `${accentColor}45`,
            ...(notesList.length > 1
              ? {
                  opacity: notePhase === 'leaving' ? 0 : 1,
                  transform: notePhase === 'leaving' ? 'scale(0.92)' : 'scale(1)',
                  filter: notePhase === 'leaving' ? 'blur(4px)' : 'blur(0px)',
                  transition:
                    'opacity 460ms ease, transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 460ms ease',
                }
              : {}),
          }}
          className={`${
            notesList.length === 1 ? 'capsule-breath' : ''
          } ${pageSlug === 'home' ? 'hidden sm:flex' : 'flex'} pointer-events-auto max-w-xs sm:max-w-sm px-3 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border text-[11px] text-cyan-100/90 shadow-sm items-center gap-1.5`}
        >
          <span className="shrink-0">💭</span>
          <span className="truncate">{activeNote}</span>
        </div>
      ) : null}

      {pageSlug === 'home' &&
        authChecked &&
        !authUser &&
        !dismissedHomeWelcome &&
        onboardingStep === null &&
        !showAuthModal && (
          <div className="pointer-events-auto flex items-center gap-2 max-w-xs sm:max-w-md rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-cyan-400/45 px-3 py-1.5 shadow-[0_0_24px_rgba(34,211,238,0.2)]">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-extrabold text-white">✦ Bienvenue sur ORB</span>
              <span className="text-[10px] text-cyan-200/85 ml-1.5 hidden sm:inline">
                Crée ton système solaire gratuitement.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="px-2.5 py-1 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => setDismissedHomeWelcome(true)}
              aria-label="Fermer le message de bienvenue"
              className="text-slate-400 hover:text-white text-[11px] px-0.5 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        )}
    </div>
  );
}
