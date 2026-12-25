import { useUi } from '../../lib/i18n/useUi';
import { MAX_PLANET_LINKS, getPlanetLinks } from '../../lib/planets';
import type { Planet } from '../../lib/types';
import type { EditorState } from './useEditor';

interface PlanetLinksEditorProps {
  planet: Planet;
  editor: EditorState;
}

export function PlanetLinksEditor({ planet, editor }: PlanetLinksEditorProps) {
  const ui = useUi();
  const {
    expandedLinksId,
    setExpandedLinksId,
    handleUpdatePlanetLink,
    handleRemovePlanetLink,
    handleAddPlanetLink,
  } = editor;

  const planetLinks = getPlanetLinks(planet);
  const isLinksOpen = expandedLinksId === planet.id;
  return (
    <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpandedLinksId((cur) => (cur === planet.id ? null : planet.id))}
        className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
      >
        <span className="font-medium flex items-center gap-1.5">
          <span>{ui.links}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
            {planetLinks.length}/{MAX_PLANET_LINKS}
          </span>
        </span>
        <span className="text-cyan-400/80 text-[10px]">{isLinksOpen ? '▲' : '▼'}</span>
      </button>

      {isLinksOpen && (
        <div className="px-2 pb-2 pt-1 space-y-2 border-t border-cyan-500/15">
          {planetLinks.map((lnk, lIdx) => (
            <div
              key={lnk.id}
              className="rounded-lg bg-slate-900/80 border border-cyan-500/15 p-1.5 space-y-1"
            >
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-mono text-cyan-400/70 px-1 shrink-0">#{lIdx + 1}</span>
                <input
                  type="text"
                  value={lnk.label}
                  maxLength={28}
                  onChange={(e) => handleUpdatePlanetLink(planet.id, lnk.id, 'label', e.target.value)}
                  placeholder="Titre du bouton"
                  aria-label={`Titre du lien ${lIdx + 1} de ${planet.label}`}
                  className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-500/20 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                {planetLinks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePlanetLink(planet.id, lnk.id)}
                    title="Supprimer ce lien"
                    aria-label={`Supprimer le lien ${lIdx + 1}`}
                    className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                  >
                    ✕
                  </button>
                )}
              </div>
              <input
                type="url"
                value={lnk.url}
                onChange={(e) => handleUpdatePlanetLink(planet.id, lnk.id, 'url', e.target.value)}
                placeholder="https://..."
                aria-label={`URL du lien ${lIdx + 1} de ${planet.label}`}
                className="w-full px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
              />
            </div>
          ))}

          {planetLinks.length < MAX_PLANET_LINKS ? (
            <button
              type="button"
              onClick={() => handleAddPlanetLink(planet.id)}
              className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
            >
              + Ajouter un lien ({planetLinks.length}/{MAX_PLANET_LINKS})
            </button>
          ) : (
            <div className="text-center text-[10px] text-cyan-300/60 py-0.5">
              Maximum de {MAX_PLANET_LINKS} liens atteint
            </div>
          )}
        </div>
      )}
    </div>
  );
}
