import Link from 'next/link';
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
import type { UiLangState } from '../shell/useUiLang';
import { CreatorCardActions } from './CreatorCardActions';

interface CreatorCardProps {
  modes: PageModesState;
  panels: PanelsState;
  lang: UiLangState;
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
  modes,
  panels,
  lang,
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
  const { isFanPreview } = modes;
  const { setShowCreatorModal } = panels;
  const { creator } = page;
  const { authUser } = auth;
  const { isPageOwner, isOwnPage } = access;
  const { hasValidAvatar, normalizedAvatarUrl, setAvatarError } = avatar;
  const { handleToggleAudio, isPlayingAudio } = audio;
  const { followerCount } = follows;
  const { storyCardMsg, storyCardBusy, handleExportStoryCard } = share;

  return (
    <div
      onClick={() => setShowCreatorModal(false)}
      className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 space-y-4"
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
                <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                  ✦ {followerCount} en orbite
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
          Explore chaque planète en orbite pour accéder directement à mes dernières sorties musicales, vidéos
          studio et éditions limitées.
        </p>

        {/* JAUGE D'ÉNERGIE & RÉACTION COUP DE CŒUR */}
        <EnergyGauge lang={lang} page={page} energy={energy} />

        {/* RACCOURCI APPLI TÉLÉPHONE (PWA) */}
        <InstallCard pwa={pwa} />

        {creator.audioPreviewUrl && (
          <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                Extrait audio en direct
              </div>
              <div className="text-xs font-bold text-white truncate">
                {creator.audioTitle || 'Dernière sortie — Aperçu'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleAudio}
              className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
            >
              {isPlayingAudio ? '⏸ Pause' : '▶ Écouter'}
            </button>
          </div>
        )}

        {!isOwnPage ? (
          <CrewSignup page={page} crew={crew} />
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-cyan-100 truncate">Carte Story</div>
              <p className="text-[10px] text-slate-400 truncate">
                {storyCardMsg || 'Partage ton système solaire sur tous tes réseaux et applis.'}
              </p>
            </div>
            <button
              type="button"
              disabled={storyCardBusy}
              onClick={handleExportStoryCard}
              className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-indigo-500 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0 disabled:opacity-50"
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
              className="text-[11px] font-semibold text-cyan-300/85 hover:text-cyan-200 transition"
            >
              Crée ton propre système solaire <strong className="text-white">ORB</strong> en 30 sec →
            </Link>
          </div>
        )}

        <CreatorCardActions panels={panels} lang={lang} access={access} share={share} />

        {authUser && isPageOwner && !isFanPreview && (
          <AccountActions panels={panels} page={page} auth={auth} pro={pro} share={share} />
        )}
      </div>
    </div>
  );
}
