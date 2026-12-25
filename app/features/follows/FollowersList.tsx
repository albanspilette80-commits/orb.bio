import Link from 'next/link';
import type { PanelsState } from '../shell/usePanels';
import type { FollowsState } from './useFollows';

interface FollowersListProps {
  pageSlug: string;
  panels: PanelsState;
  follows: FollowsState;
}

export function FollowersList({ pageSlug, panels, follows }: FollowersListProps) {
  const { setDrawerMode } = panels;
  const { followerCount, followersList, followedSlugs, handleToggleFollowSlugTarget } = follows;

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-emerald-400/30 p-3 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-white">✦ En orbite autour de toi</span>
        <span className="font-mono font-bold text-emerald-300">{followerCount}</span>
      </div>
      {followersList.length === 0 ? (
        <p className="text-[11px] text-slate-400">
          Aucun créateur connecté ne gravite encore autour de ton système.
        </p>
      ) : (
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
          {followersList.map((f) => {
            const isMutual = Boolean(f.slug && followedSlugs.includes(f.slug.toLowerCase()));
            return (
              <div
                key={f.followerId}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/85 border border-emerald-500/20 px-2.5 py-1.5 text-[11px]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-[10px] font-black text-emerald-200 shrink-0 overflow-hidden">
                    {f.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={f.avatarUrl} alt={f.handle} className="w-full h-full object-cover" />
                    ) : (
                      f.handle.slice(0, 2).toUpperCase()
                    )}
                  </span>
                  {f.slug ? (
                    <Link
                      href={`/${f.slug}`}
                      prefetch={true}
                      onClick={() => setDrawerMode('none')}
                      className="font-bold text-cyan-200 hover:text-white truncate transition"
                    >
                      {f.handle}
                    </Link>
                  ) : (
                    <span className="font-semibold text-slate-300 truncate">{f.handle}</span>
                  )}
                </div>
                {f.slug && f.slug.toLowerCase() !== pageSlug.toLowerCase() && (
                  <button
                    type="button"
                    onClick={() => handleToggleFollowSlugTarget(f.slug!)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition shrink-0 ${
                      isMutual
                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                        : 'bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 hover:bg-cyan-500/35'
                    }`}
                  >
                    {isMutual ? '✦ ✓ Mutuel' : '+ Graviter en retour'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
