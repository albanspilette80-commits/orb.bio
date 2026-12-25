import { THEME_ENTRIES } from '../../lib/themes';
import type { OrbitShape, PlanetTheme } from '../../lib/types';
import type { EditorState } from './useEditor';

interface AddPlanetFormProps {
  editor: EditorState;
}

export function AddPlanetForm({ editor }: AddPlanetFormProps) {
  const { handleAddPlanet, newLabel, setNewLabel, newTheme, setNewTheme, newOrbitChoice, setNewOrbitChoice } =
    editor;

  return (
    <form
      onSubmit={handleAddPlanet}
      className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 p-3 space-y-2"
    >
      <div className="text-xs font-bold tracking-wide text-white">Ajouter une planète</div>
      <input
        type="text"
        value={newLabel}
        onChange={(e) => setNewLabel(e.target.value)}
        placeholder="Nom (ex: Discord, Boutique)"
        maxLength={18}
        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
      />
      <div className="flex gap-1.5">
        <select
          value={newTheme}
          onChange={(e) => setNewTheme(e.target.value as PlanetTheme)}
          className="flex-1 min-w-0 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
        >
          {THEME_ENTRIES.map(([key, val]) => (
            <option key={key} value={key}>
              {val.label}
            </option>
          ))}
        </select>
        <select
          value={newOrbitChoice}
          onChange={(e) => setNewOrbitChoice(e.target.value as 'auto' | OrbitShape)}
          aria-label="Forme d'orbite"
          className="w-28 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-cyan-200 shrink-0"
        >
          <option value="auto">Orbite Auto</option>
          <option value="circle">Ronde</option>
          <option value="oval">Ovale</option>
          <option value="electron">Électron</option>
          <option value="comet">Comète</option>
        </select>
      </div>
      <button
        type="submit"
        className="w-full py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
      >
        Créer la planète
      </button>
    </form>
  );
}
