import Link from 'next/link';
import { Dialog } from '../../components/ui/Dialog';
import { trackEvent } from '../../lib/data/events';
import { useUi } from '../../lib/i18n/useUi';
import { ensureSafeUrl } from '../../lib/media';
import type { AudioState } from '../audio/useAudio';
import { AccountActions } from '../auth/AccountActions';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { AvatarState } from '../avatar/useAvatar';
import { CrewSignup } from '../crew/CrewSignup';
import type { CrewState } from '../crew/useCrew';
import { EnergyGauge } from '../energy/EnergyGauge';
import type { EnergyState } from '../energy/useEnergy';
import type { FollowsState } from '../follows/useFollows';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import { InstallCard } from '../pwa/InstallCard';
import type { PwaInstallState } from '../pwa/usePwaInstall';
import type { ShareState } from '../share/useShare';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import { CreatorCardActions } from './CreatorCardActions';

interface CreatorCardProps {
  pageSlug: string;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
  pro: ProState;
  avatar: AvatarState;
  audio: AudioState;
  follows: FollowsState;
  crew: CrewState;
  energy: EnergyState;
  pwa: PwaInstallState;
  share: ShareState;
}

export function CreatorCard({
  pageSlug,
  modes,
  panels,
  page,
  auth,
  access,
  pro,
  avatar,
  audio,
  follows,
  crew,
  energy,
  pwa,
  share,
}: CreatorCardProps) {
  const ui = useUi();
  const { isFanPreview } = modes;
  const { setShowCreatorModal } = panels;
  const { creator } = page;
  const { authUser } = auth;
  const { isPageOwner, isOwnPage } = access;
  const { hasValidAvatar, normalizedAvatarUrl, setAvatarError } = avatar;
  const { handleToggleAudio, isPlayingAudio } = audio;
  const { followerCount } = follows;
  const { isProAsleep } = pro;
  const { storyCardMsg, storyCardBusy, handleExportStoryCard } = share;

  return (
    <Dialog
      label={creator.handle}
      onClose={() => setShowCreatorModal(false)}
      overlayClassName="z-50 bg-slate-950/75 backdrop-blur-sm"
      className="max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {hasValidAvatar && (
            <div className="w-11 h-11 rounded-full p-0.5 bg-linear-to-br from-cyan-300 to-blue-600 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.4)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={normalizedAvatarUrl}
                alt={creator.handle}
                onError={() => setAvatarError(true)}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-bold text-lg text-white truncate">{creator.handle}</h2>
            <p className="text-xs text-cyan-300 truncate">{creator.bio}</p>
            {followerCount > 0 && (
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-xs font-bold text-emerald-200">
                ✦ {followerCount} {ui.inOrbit}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCreatorModal(false)}
          className="px-2.5 py-1 rounded-xl bg-white/5 text-cyan-200 text-xs cursor-pointer"
        >
          ✕
        </button>
      </div>
      <p className="text-xs text-cyan-100/85 leading-relaxed">
        {ui.creatorIntro}
      </p>

      {/* JAUGE D'ÉNERGIE & RÉACTION COUP DE CŒUR */}
      <EnergyGauge page={page} energy={energy} />
      {creator.supportUrl && !isProAsleep && (
        <a
          href={ensureSafeUrl(creator.supportUrl)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent(pageSlug, 'link', { linkId: 'support' })}
          className="block w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center hover:brightness-110 transition"
        >
          {ui.supportCreator(creator.handle)}
        </a>
      )}

      {/* RACCOURCI APPLI TÉLÉPHONE (PWA) */}
      <InstallCard pwa={pwa} />

      {creator.audioPreviewUrl && (
        <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
              {ui.liveAudio}
            </div>
            <div className="text-xs font-bold text-white truncate">
              {creator.audioTitle || ui.latestRelease}
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggleAudio}
            className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
          >
            {isPlayingAudio ? `⏸ ${ui.pause}` : `▶ ${ui.listen}`}
          </button>
        </div>
      )}

      {!isOwnPage ? (
        <CrewSignup page={page} crew={crew} />
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-cyan-100 truncate">Carte Story</div>
            <p className="text-xs text-slate-400 truncate">
              {storyCardMsg || 'Partage ton système solaire sur tous tes réseaux et applis.'}
            </p>
          </div>
          <button
            type="button"
            disabled={storyCardBusy}
            onClick={handleExportStoryCard}
            className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-indigo-500 text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0 disabled:opacity-50"
          >
            {storyCardBusy ? 'Création...' : '✦ Carte Story'}
          </button>
        </div>
      )}

      {!isPageOwner && !authUser && (
        <div className="text-center">
          <Link
            href="/about"
            onClick={() => setShowCreatorModal(false)}
            className="inline-block py-1 text-xs font-semibold text-cyan-300/85 hover:text-cyan-200 transition"
          >
            {ui.createYours}
          </Link>
        </div>
      )}

      <CreatorCardActions panels={panels} access={access} share={share} />

      {authUser && isPageOwner && !isFanPreview && (
        <AccountActions panels={panels} page={page} auth={auth} pro={pro} share={share} />
      )}
    </Dialog>
  );
}
