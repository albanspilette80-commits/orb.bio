import type { PageStats, StatsPeriod } from '../../lib/data/stats';

const RESULTS: Array<{ key: keyof StatsPeriod; label: string }> = [
  { key: 'visits', label: 'Visites' },
  { key: 'clicks', label: 'Clics' },
  { key: 'contacts', label: 'Contacts' },
];

/** Les trois chiffres de la période, comparés à la précédente. */
export function Results({ stats }: { stats: PageStats }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {RESULTS.map(({ key, label }) => {
        const value = stats.current[key];
        const before = stats.previous[key];
        const trend = before > 0 ? Math.round(((value - before) / before) * 100) : null;
        return (
          <div key={key} className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-2.5 min-w-0">
            <div className="text-[11px] text-cyan-200/80 font-semibold">{label}</div>
            <div className="text-xl font-black text-white mt-0.5">{value.toLocaleString('fr-FR')}</div>
            <div
              className={`text-[11px] font-semibold ${
                trend === null || trend === 0 ? 'text-slate-400' : trend > 0 ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {trend === null ? `Avant : ${before}` : `${trend > 0 ? '+' : ''}${trend} %`}
            </div>
          </div>
        );
      })}
    </div>
  );
}
