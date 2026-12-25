/** Répartition des visites sur les 24 heures de la journée. */
export function PeakHours({ hours }: { hours: number[] }) {
  const max = Math.max(1, ...hours);

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-white">Heures des visites</h3>
        <span className="text-[11px] text-slate-400">Quand publier</span>
      </div>
      <div className="flex items-end gap-0.5 h-14">
        {hours.map((visits, hour) => (
          <div
            key={hour}
            title={`${hour} h : ${visits} visites`}
            style={{ height: `${Math.max(4, (visits / max) * 100)}%` }}
            className={`flex-1 rounded-t-sm ${visits === max ? 'bg-amber-400' : visits > 0 ? 'bg-cyan-400/70' : 'bg-slate-800'}`}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-slate-400">
        {['0 h', '6 h', '12 h', '18 h', '23 h'].map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}
