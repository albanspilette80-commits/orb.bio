import Link from 'next/link';
import { useUi } from '../../lib/i18n/useUi';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { AvatarState } from '../avatar/useAvatar';
import type { ExplorerState } from '../explorer/useExplorer';
import type { FollowsState } from '../follows/useFollows';
import type { ToursState } from '../onboarding/useTours';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { OrbitAnimationState } from '../solar/useOrbitAnimation';
import type { PageModesState } from './usePageModes';
import type { PanelsState } from './usePanels';

interface PageHeaderProps {
  pageSlug: string;
  modes: PageModesState;
  panels: PanelsState;
  tours: ToursState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
  pro: ProState;
  avatar: AvatarState;
  follows: FollowsState;
  explorer: ExplorerState;
  orbit: OrbitAnimationState;
}

export function PageHeader({ pageSlug, modes, panels, tours, page, auth, access, pro, avatar, follows, explorer, orbit }: PageHeaderProps) {
  const { isFanPreview, isFromAbout } = modes;
  const { setShowCreatorModal, setDrawerMode, drawerMode } = panels;
  const ui = useUi();
  const { proTourStep, onboardingStep } = tours;
  const { creator } = page;
  const { authChecked, authUser, userOwnedSlug, setShowAuthModal, openSignup } = auth;
  const { canEdit, canViewStats, isPageOwner } = access;
  const { hasProAccess } = pro;
  const { hasValidAvatar, normalizedAvatarUrl, setAvatarError } = avatar;
  const { handleToggleFollow, isFollowingCurrent } = follows;
  const { setShowConstellationModal } = explorer;
  const { setIsListView, isListView, togglePause, isPaused } = orbit;

  return (
    <header className="relative z-30 w-full px-3 sm:px-6 pt-3">
      <div className="max-w-4xl mx-auto rounded-2xl bg-slate-950/85 border border-cyan-400/25 px-2.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-3 shadow-lg overflow-hidden">
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 min-w-0 overflow-hidden">
          {/* MARQUE ORB (SYMBOLE HAUTE DÉFINITION + NOM) */}
          <Link
            href={pageSlug === 'home' ? '/about' : '/'}
            className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0 group"
            title="ORB"
          >
            <span className="w-7 h-7 rounded-xl overflow-hidden border border-cyan-400/50 shadow-[0_0_14px_rgba(34,211,238,0.4)] bg-slate-950 flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/orb-icon.jpg"
                alt="ORB"
                className="w-full h-full object-cover scale-125 brightness-110 contrast-110 group-hover:scale-135 transition duration-200"
              />
            </span>
            <span
              className="hidden sm:inline font-black tracking-[0.14em] text-sm bg-clip-text text-transparent bg-linear-to-r from-white via-cyan-200 to-blue-400"
            >
              ORB
            </span>
          </Link>

          <span className="w-px h-4 bg-white/15 shrink-0" aria-hidden="true" />

          {/* PILULE CRÉATEUR UNIFIÉE (AVATAR + NOM DU COMPTE) */}
          <button
            type="button"
            onClick={() => setShowCreatorModal(true)}
            title={ui.openProfile}
            className={`inline-flex items-center gap-1.5 pl-1 pr-2 sm:pr-2.5 py-0.5 rounded-full text-xs font-semibold min-w-0 max-w-full sm:max-w-[210px] border transition cursor-pointer hover:brightness-110 active:scale-95 ${
              proTourStep === 0
                ? 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold border-white ring-2 ring-amber-300 shadow-[0_0_24px_#f59e0b] scale-105'
                : hasProAccess
                ? 'bg-linear-to-r from-amber-500/20 via-slate-900/95 to-orange-500/20 border-amber-400/60 text-amber-100 shadow-[0_0_14px_rgba(245,158,11,0.28)]'
                : 'bg-slate-900/90 border-cyan-400/35 text-cyan-200'
            }`}
          >
            {hasValidAvatar ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={normalizedAvatarUrl}
                alt={creator.handle}
                onError={() => setAvatarError(true)}
                className="w-5 h-5 rounded-full object-cover border border-white/30 shrink-0"
              />
            ) : (
              <span className="w-5 h-5 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 text-[9px] font-black text-slate-950 flex items-center justify-center shrink-0">
                {(creator.shortName || creator.handle.slice(0, 2)).slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="truncate">{creator.handle}</span>
          </button>
        </div>

        <div className={`flex items-center gap-1.5 sm:gap-2 shrink-0 transition-opacity duration-150 ${authChecked ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <button
            type="button"
            onClick={() => setIsListView((v) => !v)}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              onboardingStep === 7
                ? 'bg-cyan-400 text-slate-950 font-bold border-white ring-2 ring-cyan-300 shadow-[0_0_22px_#22d3ee] scale-105'
                : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-400/40'
            }`}
          >
            {isListView ? ui.orbit : ui.list}
          </button>

          {canEdit && !isFanPreview && (
              <button
                type="button"
                onClick={() => setDrawerMode((m) => (m === 'editor' ? 'none' : 'editor'))}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  onboardingStep === 3
                    ? 'bg-cyan-400 text-slate-950 font-bold border-white ring-2 ring-cyan-300 shadow-[0_0_22px_#22d3ee] scale-105'
                    : proTourStep === 1 || proTourStep === 3
                    ? 'bg-amber-400 text-slate-950 font-bold border-white ring-2 ring-amber-300 shadow-[0_0_22px_#f59e0b] scale-105'
                    : drawerMode === 'editor'
                    ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300'
                    : 'bg-slate-900/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
                }`}
              >
                {ui.edit}
              </button>
          )}
          {canViewStats && !isFanPreview && (
              <button
                type="button"
                onClick={() => setDrawerMode((m) => (m === 'analytics' ? 'none' : 'analytics'))}
                className={`${pageSlug === 'home' ? 'hidden sm:inline-flex' : 'inline-flex'} px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  onboardingStep === 4
                    ? 'bg-cyan-400 text-slate-950 font-bold border-white ring-2 ring-cyan-300 shadow-[0_0_22px_#22d3ee] scale-105'
                    : proTourStep === 5
                    ? 'bg-amber-400 text-slate-950 font-bold border-white ring-2 ring-amber-300 shadow-[0_0_22px_#f59e0b] scale-105'
                    : drawerMode === 'analytics'
                    ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300'
                    : 'bg-slate-900/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
                }`}
              >
                {ui.stats}
              </button>
          )}

          {authUser && !isPageOwner && pageSlug !== 'home' && !isFromAbout && (
            <button
              type="button"
              onClick={handleToggleFollow}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                isFollowingCurrent
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                  : 'bg-slate-900/80 text-cyan-200 border-cyan-500/35 hover:border-emerald-400/60 hover:text-emerald-200'
              }`}
              title={isFollowingCurrent ? ui.unfollowHint : ui.followHint}
            >
              {isFollowingCurrent ? '✦ ✓' : ui.follow}
            </button>
          )}

          {authUser && !isPageOwner && userOwnedSlug && userOwnedSlug.toLowerCase() !== pageSlug.toLowerCase() && !isFromAbout && (
            <Link
              href={userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`}
              prefetch={true}
              title={`${ui.myPage} (/${userOwnedSlug})`}
              aria-label={ui.myPage}
              className="relative w-8 h-8 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/55 text-emerald-200 flex items-center justify-center transition shadow-[0_0_10px_rgba(16,185,129,0.28)] shrink-0"
            >
              <span
                style={{ width: '24px', height: '24px', animationDuration: '3.6s' }}
                className="emoji-orbit"
                aria-hidden="true"
              >
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_6px_#34d399]" />
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5 relative z-10"
                aria-hidden="true"
              >
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5.5 9.5V20h13V9.5" />
              </svg>
            </Link>
          )}

          {pageSlug === 'home' && authChecked && !authUser && (
            <button
              type="button"
              onClick={openSignup}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110"
            >
              {ui.createMyOrb}
            </button>
          )}

          {authChecked && !authUser && (
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer bg-slate-900/80 text-cyan-200/90 border-cyan-500/30 hover:border-cyan-400"
              title={ui.loginHint}
            >
              {ui.login}
            </button>
          )}
        </div>
      </div>

      {/* SOUS-BARRE DE CONTRÔLES (PAUSE / SON / HOLOGRAMME 3D / RECHERCHE) */}
      <div
        className={`max-w-4xl mx-auto mt-2 flex items-center justify-center gap-2 transition ${
          onboardingStep === 5 || onboardingStep === 6
            ? 'px-3 py-1.5 rounded-full bg-cyan-500/15 ring-2 ring-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.5)] w-fit'
            : ''
        }`}
      >
        <button
          type="button"
          onClick={togglePause}
          className={`flex px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer items-center justify-center ${
            isPaused
              ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400'
              : 'bg-slate-950/80 text-cyan-200/85 border-cyan-500/25 hover:border-cyan-400'
          }`}
          title={isPaused ? ui.resumeOrbits : ui.pauseOrbits}
          aria-label={isPaused ? ui.resume : ui.pause}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
            <path d={isPaused ? 'M7 4.5v15l12-7.5z' : 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z'} />
          </svg>
        </button>

        {authUser && !isFromAbout && (
        <button
          type="button"
          onClick={() => setShowConstellationModal(true)}
          className="flex px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer items-center justify-center bg-slate-950/80 text-cyan-200/80 border-cyan-500/25 hover:border-cyan-400"
          title={ui.searchCreatorsHint}
          aria-label={ui.searchCreators}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
        )}
      </div>
    </header>
  );
}
