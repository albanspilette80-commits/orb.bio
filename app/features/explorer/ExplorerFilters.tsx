import { SUBDOMAINS_BY_DOMAIN } from '../../lib/explorer';
import { useUi } from '../../lib/i18n/useUi';
import type { FollowsState } from '../follows/useFollows';
import type { PageDataState } from '../page/usePageData';
import type { ExplorerState } from './useExplorer';

interface ExplorerFiltersProps {
  page: PageDataState;
  follows: FollowsState;
  explorer: ExplorerState;
}

export function ExplorerFilters({ page, follows, explorer }: ExplorerFiltersProps) {
  const ui = useUi();
  const { creator } = page;
  const { followedSlugs } = follows;
  const { constellationDomain, setConstellationDomain, setConstellationSubdomain, constellationSubdomain } =
    explorer;

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
      {constellationDomain !== 'all' &&
      constellationDomain !== 'following' &&
      constellationDomain !== 'constellation' ? (
        <>
          <button
            type="button"
            onClick={() => {
              setConstellationDomain('all');
              setConstellationSubdomain(null);
            }}
            className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border border-cyan-400/60 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30 transition cursor-pointer flex items-center gap-1"
            title="Revenir à tous les domaines"
          >
            <span>←</span>
            <span>{ui.back}</span>
          </button>
          <button
            type="button"
            onClick={() => setConstellationSubdomain(null)}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
              constellationSubdomain === null
                ? 'bg-white/15 text-white border-white/40'
                : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-400/50'
            }`}
          >
            {constellationDomain === 'music'
              ? '🎵 Tout'
              : constellationDomain === 'stage'
                ? '🎭 Tout'
                : constellationDomain === 'visual'
                  ? '🎨 Tout'
                  : constellationDomain === 'video'
                    ? '🎬 Tout'
                    : constellationDomain === 'business'
                      ? '💼 Tout'
                      : '🛍️ Tout'}
          </button>
          {SUBDOMAINS_BY_DOMAIN[constellationDomain].map((sub) => {
            const active = constellationSubdomain === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setConstellationSubdomain((cur) => (cur === sub.id ? null : sub.id))}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/25 text-cyan-100 border-cyan-400'
                    : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-400/50'
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </>
      ) : (
        [
          { id: 'all', label: 'Tous' },
          { id: 'following', label: `✦ En orbite (${followedSlugs.length})` },
          ...(creator.satellites && creator.satellites.length > 0
            ? [{ id: 'constellation', label: '✦ Constellation' }]
            : []),
          { id: 'music', label: '🎵 Musique' },
          { id: 'stage', label: '🎭 Scène & Art' },
          { id: 'visual', label: '🎨 Visuel & Street' },
          { id: 'video', label: '🎬 Vidéo & Stream' },
          { id: 'business', label: '💼 Business & Tech' },
          { id: 'shop', label: '🛍️ Mode & Boutique' },
        ].map((tab) => {
          const active = constellationDomain === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setConstellationDomain(
                  tab.id as
                    | 'all'
                    | 'following'
                    | 'constellation'
                    | 'music'
                    | 'stage'
                    | 'visual'
                    | 'video'
                    | 'business'
                    | 'shop'
                );
                setConstellationSubdomain(null);
              }}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                active
                  ? tab.id === 'following'
                    ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400'
                    : 'bg-cyan-500/25 text-cyan-100 border-cyan-400'
                  : tab.id === 'following'
                    ? 'bg-emerald-500/10 text-emerald-200 border-emerald-400/40 hover:border-emerald-300'
                    : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-400/50'
              }`}
            >
              {tab.label}
            </button>
          );
        })
      )}
    </div>
  );
}
