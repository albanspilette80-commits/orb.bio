import { useUi } from '../../lib/i18n/useUi';
import { ORBIT_SHAPES } from '../../lib/options';
import { PLANET_THEMES } from '../../lib/themes';
import type { OrbitShape, PlanetTheme } from '../../lib/types';
import type { EditorState } from './useEditor';

interface AddPlanetFormProps {
  editor: EditorState;
}

export function AddPlanetForm({ editor }: AddPlanetFormProps) {
  const ui = useUi();
  const { handleAddPlanet, newLabel, setNewLabel, newTheme, setNewTheme, newOrbitChoice, setNewOrbitChoice } =
    editor;

  return (
    <form
      onSubmit={handleAddPlanet}
      className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 p-3 space-y-2"
    >
      <div className="text-xs font-bold tracking-wide text-white">{ui.addPlanet}</div>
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
          aria-label="Thème"
          className="flex-1 min-w-0 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
        >
          {PLANET_THEMES.map((key) => (
            <option key={key} value={key}>
              {ui.themes[key]}
            </option>
          ))}
        </select>
        <select
          value={newOrbitChoice}
          onChange={(e) => setNewOrbitChoice(e.target.value as 'auto' | OrbitShape)}
          aria-label="Forme d'orbite"
          className="w-28 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-cyan-200 shrink-0"
        >
          <option value="auto">{ui.autoOrbit}</option>
          {ORBIT_SHAPES.map((shape) => (
            <option key={shape} value={shape}>
              {ui.orbitShapes[shape]}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="w-full py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
      >
        {ui.createPlanet}
      </button>
    </form>
  );
}
