import Link from 'next/link';
import type { FollowsState } from '../follows/useFollows';
import type { ExplorerState } from './useExplorer';

interface ExplorerListProps {
  follows: FollowsState;
  explorer: ExplorerState;
}

export function ExplorerList({ follows, explorer }: ExplorerListProps) {
  const { followedSlugs } = follows;
  const { constellationEntries, setShowConstellationModal } = explorer;

  return (
    <div className="max-h-72 overflow-y-auto pr-1 space-y-2.5">
      {constellationEntries.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Aucun créateur ne correspond à cette recherche.
        </div>
      ) : (
        constellationEntries.map((entry) => (
          <Link
            key={entry.slug}
            href={`/${entry.slug}`}
            prefetch={true}
            onClick={() => setShowConstellationModal(false)}
            style={{
              borderColor: `${entry.spaceColor}75`,
              background: `linear-gradient(145deg, ${entry.spaceColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${entry.spaceColor}12 100%)`,
              boxShadow: `0 0 16px ${entry.spaceColor}28, inset 0 0 14px ${entry.spaceColor}14`,
            }}
            className="flex items-center gap-3 p-2.5 rounded-2xl border hover:brightness-110 transition group"
          >
            {entry.avatarUrl ? (
              <img
                src={entry.avatarUrl}
                alt={entry.name}
                className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0"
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
                {followedSlugs.includes(entry.slug.toLowerCase()) && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-xs font-bold text-emerald-200 shrink-0">
                    ✦ En orbite
                  </span>
                )}
                {entry.isSatellite && (
                  <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-xs font-semibold text-cyan-200 shrink-0">
                    ✦ Lié
                  </span>
                )}
                {entry.isCurrent && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-xs font-semibold text-emerald-200 shrink-0">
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
                      className="px-1.5 py-0.5 rounded-full whitespace-nowrap bg-white/5 border border-white/10 text-xs text-slate-300"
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
            <span className="text-cyan-300/70 group-hover:text-cyan-200 text-xs shrink-0 transition">↗</span>
          </Link>
        ))
      )}
    </div>
  );
}
