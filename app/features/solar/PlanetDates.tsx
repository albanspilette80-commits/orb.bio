import { useUi } from '../../lib/i18n/useUi';
import { ensureSafeUrl } from '../../lib/media';
import type { Planet } from '../../lib/types';

interface PlanetDatesProps {
  planet: Planet;
}

export function PlanetDates({ planet }: PlanetDatesProps) {
  const ui = useUi();
  const dates = planet.tourDates || [];
  if (dates.length === 0) return null;
  return (
    <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">{ui.upcomingDates}</span>
        <span className="text-xs font-mono text-cyan-300">{ui.dateCount(dates.length)}</span>
      </div>
      <div className="space-y-1.5">
        {dates.map((td) => (
          <div
            key={td.id}
            className="rounded-xl bg-slate-950/85 border border-cyan-500/20 px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-mono text-xs font-bold shrink-0">
                {td.date}
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-white truncate">{td.city}</div>
                <div className="text-xs text-cyan-200/70 truncate">{td.venue}</div>
              </div>
            </div>
            {td.soldOut ? (
              <span className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-bold shrink-0">
                {ui.soldOut}
              </span>
            ) : (
              <a
                href={ensureSafeUrl(td.ticketUrl || planet.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/50 text-cyan-200 text-xs font-bold shrink-0 transition"
              >
                {ui.tickets}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
