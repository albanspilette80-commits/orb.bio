import type { PageDataState } from '../page/usePageData';
import type { CrewState } from './useCrew';

interface CrewSignupProps {
  page: PageDataState;
  crew: CrewState;
}

export function CrewSignup({ page, crew }: CrewSignupProps) {
  const { creator } = page;
  const { missionJoined, handleJoinMission, missionEmail, setMissionEmail, missionLoading } = crew;

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-cyan-200">Alertes Orbitales</span>
        <span className="text-[10px] text-slate-400">Sorties &amp; dates par e-mail</span>
      </div>
      {missionJoined ? (
        <div className="text-xs font-semibold text-emerald-300">
          ✓ Tu es inscrit aux alertes de {creator.handle} !
        </div>
      ) : (
        <form onSubmit={handleJoinMission} className="flex gap-1.5">
          <input
            type="email"
            required
            value={missionEmail}
            onChange={(e) => setMissionEmail(e.target.value)}
            placeholder="ton@email.com"
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={missionLoading}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-100 font-bold text-xs cursor-pointer transition shrink-0 disabled:opacity-50"
          >
            {missionLoading ? '...' : 'S’inscrire'}
          </button>
        </form>
      )}
    </div>
  );
}
