import Link from 'next/link';
import { useUi } from '../../lib/i18n/useUi';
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
  const ui = useUi();
  const { dismissedHomeWelcome, onboardingStep, setDismissedHomeWelcome } = tours;
  const { authChecked, authUser, showAuthModal, openSignup } = auth;
  const { activeNote, notesList, notePhase } = notes;
  const { accentColor } = look;

  const showHomeBanner =
    pageSlug === 'home' &&
    authChecked &&
    !authUser &&
    !dismissedHomeWelcome &&
    onboardingStep === null &&
    !showAuthModal;

  return (
    <div className="relative z-20 pointer-events-none flex flex-col items-center justify-center gap-1.5 px-3">
      {activeNote && !showHomeBanner ? (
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
          } flex pointer-events-auto max-w-xs sm:max-w-sm px-3 py-0.5 rounded-full bg-slate-950/80 border text-xs text-cyan-100/90 shadow-sm items-center gap-1.5`}
        >
          <span className="shrink-0">💭</span>
          <span className="truncate">{activeNote}</span>
        </div>
      ) : null}

      {showHomeBanner && (
        <div className="pointer-events-auto w-full max-w-md sm:max-w-xl rounded-2xl bg-slate-950/90 backdrop-blur-md border border-cyan-400/50 px-3.5 py-2 shadow-[0_0_30px_rgba(34,211,238,0.22)] flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="min-w-0 flex-1 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-extrabold text-white">{ui.welcome}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-bold text-cyan-200">
                  {ui.demoBadge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-cyan-100/85 leading-snug mt-0.5">
                {ui.welcomeHint}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedHomeWelcome(true)}
              aria-label={ui.closeWelcome}
              className="sm:hidden text-slate-400 hover:text-white text-xs px-1.5 py-1 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={openSignup}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shadow-[0_4px_14px_rgba(34,211,238,0.35)]"
            >
              {ui.createMyOrb}
            </button>
            <Link
              href="/about"
              className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-cyan-400/35 text-cyan-200 font-bold text-xs whitespace-nowrap transition"
            >
              {ui.discoverOrb}
            </Link>
            <button
              type="button"
              onClick={() => setDismissedHomeWelcome(true)}
              aria-label={ui.closeWelcome}
              className="hidden sm:inline-flex text-slate-400 hover:text-white text-xs px-1.5 py-1.5 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
