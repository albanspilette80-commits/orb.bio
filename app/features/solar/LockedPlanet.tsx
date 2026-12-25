import { useUi } from '../../lib/i18n/useUi';
import type { Planet } from '../../lib/types';
import type { PlanetViewState } from './usePlanetView';

interface LockedPlanetProps {
  planet: Planet;
  planetView: PlanetViewState;
}

export function LockedPlanet({ planet, planetView }: LockedPlanetProps) {
  const ui = useUi();
  const { handleUnlockPlanet, secretInput, setSecretInput } = planetView;

  return (
    <div className="rounded-2xl bg-purple-950/35 border border-purple-400/45 p-4 space-y-3 text-center">
      <div className="text-2xl">🔒</div>
      <div>
        <div className="text-sm font-bold text-white">{ui.lockedPlanet}</div>
        <p className="text-xs text-purple-200/85 mt-1">
          {planet.secretHint || 'Entre le code secret pour débloquer ce contenu exclusif.'}
        </p>
      </div>
      <form onSubmit={(e) => handleUnlockPlanet(e, planet)} className="flex gap-1.5">
        <input
          type="text"
          value={secretInput}
          onChange={(e) => setSecretInput(e.target.value)}
          placeholder="Code secret..."
          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-950 border border-purple-400/40 text-xs text-white focus:outline-none focus:border-purple-300"
        />
        <button
          type="submit"
          className="px-3.5 py-2 rounded-xl bg-linear-to-r from-purple-600 to-pink-600 text-white font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
        >
          {ui.unlock}
        </button>
      </form>
    </div>
  );
}
