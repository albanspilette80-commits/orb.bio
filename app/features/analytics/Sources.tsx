import { copyToClipboard } from '../../lib/browser';
import type { PageStats } from '../../lib/data/stats';
import { pageAddress } from '../../lib/site';
import { sourceLabel, TRACKED_SOURCES } from '../../lib/source';
import type { ProState } from '../pro/usePro';
import type { ShowToast } from '../shell/useToast';

interface SourcesProps {
  pageSlug: string;
  stats: PageStats;
  pro: ProState;
  triggerToast: ShowToast;
}

/** D'où viennent les visiteurs, et un lien à coller par réseau pour les distinguer. */
export function Sources({ pageSlug, stats, pro, triggerToast }: SourcesProps) {
  const { hasProAccess, openProUpgrade } = pro;
  const { sources, current } = stats;

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
      <h3 className="text-xs font-bold text-white">D’où viennent tes visiteurs</h3>
      {sources.length === 0 && <p className="text-[11px] text-slate-400">Aucune visite sur cette période.</p>}
      {sources.map(({ source, visits, contacts }) => (
        <div key={source} className="flex justify-between gap-2 text-[11px]">
          <span className="text-slate-200 truncate">{sourceLabel(source)}</span>
          <span className="font-mono text-cyan-200 shrink-0">
            {visits} · {current.visits > 0 ? Math.round((visits / current.visits) * 100) : 0} %
            {contacts > 0 && <span className="text-emerald-300"> · {contacts} contact{contacts > 1 ? 's' : ''}</span>}
          </span>
        </div>
      ))}
      {!hasProAccess && sources.length > 0 && (
        <button
          type="button"
          onClick={() => openProUpgrade('Vois toutes tes sources et celles qui t’amènent des contacts.')}
          className="text-[11px] font-bold text-amber-300 hover:text-amber-200 hover:underline cursor-pointer"
        >
          Voir toutes les sources avec PRO →
        </button>
      )}
      <div className="pt-2 border-t border-white/10 space-y-1.5">
        <p className="text-[11px] text-slate-400">Copie un lien par réseau pour savoir lequel marche :</p>
        <div className="flex flex-wrap gap-1.5">
          {TRACKED_SOURCES.map((source) => (
            <button
              key={source}
              type="button"
              onClick={() => {
                copyToClipboard(`https://${pageAddress(pageSlug)}?s=${source}`);
                triggerToast(`Lien ${sourceLabel(source)} copié — colle-le dans ta bio`);
              }}
              className="px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-[11px] font-semibold text-cyan-200 cursor-pointer transition"
            >
              {sourceLabel(source)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
