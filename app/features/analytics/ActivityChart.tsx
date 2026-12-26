import type { PageStats } from '../../lib/data/stats';

const formatDay = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', options);

/** Visites par jour ; les chiffres exacts s'affichent au survol. */
export function ActivityChart({ daily }: { daily: NonNullable<PageStats['daily']> }) {
  const max = Math.max(1, ...daily.map((d) => d.visits));
  const isWeek = daily.length <= 7;

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
      <h3 className="text-xs font-bold text-white">Visites par jour</h3>
      <div className={`flex items-end h-24 ${isWeek ? 'gap-1.5' : 'gap-px'}`}>
        {daily.map(({ day, visits, clicks }) => (
          <div
            key={day}
            title={`${formatDay(day, { day: 'numeric', month: 'long' })} : ${visits} visites, ${clicks} clics`}
            className="flex-1 h-full flex flex-col justify-end items-center gap-1"
          >
            {isWeek && visits > 0 && <span className="text-[10px] font-mono text-cyan-200/80">{visits}</span>}
            <div
              style={{ height: `${Math.max(3, (visits / max) * 100)}%` }}
              className={`w-full rounded-t-sm shrink ${visits > 0 ? 'bg-cyan-400' : 'bg-slate-800'}`}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-slate-400">
        {(isWeek ? daily : [daily[0], daily[daily.length - 1]]).map(({ day }) => (
          <span key={day} className={isWeek ? 'flex-1 text-center' : ''}>
            {formatDay(day, isWeek ? { weekday: 'short' } : { day: 'numeric', month: 'short' })}
          </span>
        ))}
      </div>
    </div>
  );
}
