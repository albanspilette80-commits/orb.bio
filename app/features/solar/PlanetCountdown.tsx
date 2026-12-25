import { useUi } from '../../lib/i18n/useUi';
import { formatCountdown } from '../../lib/planets';
import type { Planet } from '../../lib/types';
import type { ClockState } from '../shell/useClock';
import type { PlanetViewState } from './usePlanetView';

interface PlanetCountdownProps {
  planet: Planet;
  clock: ClockState;
  planetView: PlanetViewState;
}

export function PlanetCountdown({ planet, clock, planetView }: PlanetCountdownProps) {
  const ui = useUi();
  const { nowMs } = clock;
  const { remindedIds, handleSetReminder } = planetView;

  if (!planet.releaseDate) return null;
  const cd = formatCountdown(planet.releaseDate, nowMs, ui.dayPrefix);
  if (!cd) return null;
  const isReminded = Boolean(remindedIds[planet.id]);
  return (
    <div className="rounded-2xl bg-amber-500/10 border border-amber-400/40 p-3 flex items-center justify-between gap-2">
      <div>
        <div className="text-xs uppercase tracking-wider font-bold text-amber-300">
          {cd.isLive ? ui.dropLive : ui.dropSoon}
        </div>
        <div className="font-mono text-sm font-black text-white">{cd.isLive ? '● LIVE' : cd.label}</div>
      </div>
      {!cd.isLive && (
        <button
          type="button"
          onClick={() => handleSetReminder(planet)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            isReminded
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
              : 'bg-amber-400 text-slate-950 hover:brightness-110'
          }`}
        >
          {isReminded ? ui.reminderAdded : ui.remindMe}
        </button>
      )}
    </div>
  );
}
