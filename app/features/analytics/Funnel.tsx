import type { PageStats } from '../../lib/data/stats';

/** Combien de visiteurs passent chaque étape, de l'arrivée au contact. */
export function Funnel({ stats }: { stats: PageStats }) {
  const { visits, planetVisits, linkVisits, contacts } = stats.current;
  const steps = [
    { label: 'Ont visité ta page', count: visits },
    { label: 'Ont ouvert une planète', count: planetVisits },
    { label: 'Ont suivi un lien', count: linkVisits },
    { label: 'T’ont laissé un contact', count: contacts },
  ];

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
      <h3 className="text-xs font-bold text-white">Parcours des visiteurs</h3>
      {steps.map(({ label, count }) => {
        const share = visits > 0 ? Math.min(100, Math.round((count / visits) * 100)) : 0;
        return (
          <div key={label} className="space-y-0.5">
            <div className="flex justify-between gap-2 text-[11px]">
              <span className="text-slate-300">{label}</span>
              <span className="font-mono text-cyan-200">
                {count} · {share} %
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div style={{ width: `${share}%` }} className="h-full rounded-full bg-cyan-400" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
