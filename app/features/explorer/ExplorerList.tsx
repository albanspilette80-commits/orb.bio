import Link from 'next/link';
import type { FollowsState } from '../follows/useFollows';
import type { ExplorerState } from './useExplorer';

interface ExplorerListProps {
  follows: FollowsState;
  explorer: ExplorerState;
}

export function ExplorerList({ follows, explorer }: ExplorerListProps) {
  const { followedSlugs, handleToggleFollowSlugTarget } = follows;
  const {
    constellationEntries,
    setShowConstellationModal,
    isLoadingCreators,
    constellationQuery,
    constellationDomain,
    resetExplorerFilters,
  } = explorer;

  const hasActiveFilter = Boolean(constellationQuery.trim()) || constellationDomain !== 'all';

  if (isLoadingCreators && constellationEntries.length === 0) {
    return (
      <div className="space-y-2.5 py-1" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div
            key={`sk-${i}`}
            className="h-16 rounded-2xl bg-slate-900/75 border border-cyan-500/20 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="max-h-72 overflow-y-auto pr-1 space-y-2.5">
      {constellationEntries.length === 0 ? (
        <div className="py-8 text-center space-y-2.5">
          <p className="text-xs text-slate-400">Aucun créateur ne correspond à cette recherche.</p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetExplorerFilters}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-cyan-200 text-xs font-bold cursor-pointer transition"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        constellationEntries.map((entry) => {
          const isFollowed = followedSlugs.includes(entry.slug.toLowerCase());
          return (
            <div
              key={entry.slug}
              style={{
                borderColor: `${entry.spaceColor}75`,
                background: `linear-gradient(145deg, ${entry.spaceColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${entry.spaceColor}12 100%)`,
                boxShadow: `0 0 16px ${entry.spaceColor}28, inset 0 0 14px ${entry.spaceColor}14`,
              }}
              className="flex items-center gap-2 p-2 rounded-2xl border hover:brightness-110 transition group"
            >
              <Link
                href={`/${entry.slug}`}
                prefetch={true}
                onClick={() => setShowConstellationModal(false)}
                className="flex items-center gap-3 min-w-0 flex-1"
              >
                {entry.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={entry.avatarUrl}
                    alt={entry.name}
                    loading="lazy"
                    className="w-9 h-9 rounded-full object-cover border border-white/25 shrink-0"
                  />
                ) : (
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-slate-950 shrink-0"
                    style={{ backgroundColor: entry.accent }}
                  >
                    {entry.shortName}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-white truncate">{entry.name}</span>
                    <span className="text-xs font-mono text-cyan-300/80 truncate">{entry.handle}</span>
                    {entry.isSatellite && (
                      <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-semibold text-cyan-200 shrink-0">
                        ✦ Lié
                      </span>
                    )}
                    {entry.isCurrent && (
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-semibold text-emerald-200 shrink-0">
                        Actuel
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{entry.bio}</p>
                  {entry.domains.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                      {entry.domains.map((dom) => (
                        <span
                          key={dom}
                          className="px-1.5 py-0.5 rounded-full whitespace-nowrap bg-white/5 border border-white/10 text-[10px] text-slate-300"
                        >
                          {dom === 'music'
                            ? '🎵 Musique'
                            : dom === 'stage'
                              ? '🎭 Scène & Art'
                              : dom === 'visual'
                                ? '🎨 Visuel'
                                : dom === 'video'
                                  ? '🎬 Vidéo'
                                  : dom === 'business'
                                    ? '💼 Business'
                                    : '🛍️ Boutique'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>

              {!entry.isCurrent && (
                <button
                  type="button"
                  onClick={() => handleToggleFollowSlugTarget(entry.slug)}
                  title={isFollowed ? 'Retirer de Ma Galaxie' : 'Ajouter à Ma Galaxie'}
                  className={`px-2 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer shrink-0 ${
                    isFollowed
                      ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200 hover:bg-rose-500/20 hover:border-rose-400/55 hover:text-rose-200'
                      : 'bg-slate-950/75 border-cyan-400/35 text-cyan-200 hover:bg-cyan-500/20 hover:border-cyan-300'
                  }`}
                >
                  {isFollowed ? '✦ ✓' : '+'}
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
