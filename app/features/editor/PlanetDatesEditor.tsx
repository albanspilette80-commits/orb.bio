import type { Planet } from '../../lib/types';
import type { EditorState } from './useEditor';

interface PlanetDatesEditorProps {
  planet: Planet;
  editor: EditorState;
}

export function PlanetDatesEditor({ planet, editor }: PlanetDatesEditorProps) {
  const {
    expandedDatesId,
    setExpandedDatesId,
    handleUpdateTourDate,
    handleRemoveTourDate,
    handleAddTourDate,
  } = editor;

  const dates = planet.tourDates || [];
  const isDatesOpen = expandedDatesId === planet.id;
  return (
    <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpandedDatesId((cur) => (cur === planet.id ? null : planet.id))}
        className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
      >
        <span className="font-bold flex items-center gap-1.5 text-white">
          <span>Dates</span>
          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
            {dates.length}
          </span>
        </span>
        <span className="text-cyan-400/80 text-[10px]">{isDatesOpen ? '▲' : '▼'}</span>
      </button>

      {isDatesOpen && (
        <div className="px-2 pb-2 pt-1 space-y-2 border-t border-cyan-500/15">
          {dates.map((td) => (
            <div key={td.id} className="rounded-lg bg-slate-900/80 border border-cyan-500/15 p-1.5 space-y-1">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={td.date}
                  onChange={(e) => handleUpdateTourDate(planet.id, td.id, { date: e.target.value })}
                  placeholder="Date (ex: 14 Fév)"
                  className="w-20 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-cyan-200 focus:outline-none"
                />
                <input
                  type="text"
                  value={td.city}
                  onChange={(e) => handleUpdateTourDate(planet.id, td.id, { city: e.target.value })}
                  placeholder="Ville"
                  className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveTourDate(planet.id, td.id)}
                  title="Supprimer cette date"
                  className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>
              <input
                type="text"
                value={td.venue}
                onChange={(e) => handleUpdateTourDate(planet.id, td.id, { venue: e.target.value })}
                placeholder="Salle / Lieu"
                className="w-full px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-slate-200 focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="url"
                  value={td.ticketUrl || ''}
                  onChange={(e) => handleUpdateTourDate(planet.id, td.id, { ticketUrl: e.target.value })}
                  placeholder="Lien billets (https://...)"
                  className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[10px] text-cyan-200/90 focus:outline-none"
                />
                <label className="flex items-center gap-1 text-[10px] text-rose-300 shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(td.soldOut)}
                    onChange={(e) => handleUpdateTourDate(planet.id, td.id, { soldOut: e.target.checked })}
                    className="accent-rose-400"
                  />
                  <span>Complet</span>
                </label>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => handleAddTourDate(planet.id)}
            className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
          >
            + Ajouter une date
          </button>
        </div>
      )}
    </div>
  );
}
