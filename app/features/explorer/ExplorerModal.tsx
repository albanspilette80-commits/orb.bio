import { Dialog } from '../../components/ui/Dialog';
import { useUi } from '../../lib/i18n/useUi';
import type { FollowsState } from '../follows/useFollows';
import type { PageDataState } from '../page/usePageData';
import { ExplorerFilters } from './ExplorerFilters';
import { ExplorerList } from './ExplorerList';
import { GalaxyMap } from './GalaxyMap';
import type { ExplorerState } from './useExplorer';

interface ExplorerModalProps {
  page: PageDataState;
  follows: FollowsState;
  explorer: ExplorerState;
}

export function ExplorerModal({ page, follows, explorer }: ExplorerModalProps) {
  const ui = useUi();
  const {
    setShowConstellationModal,
    setConstellationTab,
    constellationTab,
    constellationQuery,
    setConstellationQuery,
    allExplorerEntries,
    constellationEntries,
    handleRandomCreator,
  } = explorer;

  const isGalaxy = constellationTab === 'galaxy';
  const followedInGalaxy = allExplorerEntries.filter((e) =>
    follows.followedSlugs.includes(e.slug.toLowerCase())
  ).length;
  const displayedCount = isGalaxy ? followedInGalaxy : constellationEntries.length;

  return (
    <Dialog
      label={ui.constellations}
      onClose={() => setShowConstellationModal(false)}
      className={`${
        isGalaxy ? 'max-w-2xl' : 'max-w-md'
      } rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-4 sm:p-5 space-y-3.5 shadow-2xl transition-[max-width] duration-200`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-cyan-300 text-sm">✦</span>
          <h2 className="font-bold text-sm sm:text-base text-white">{ui.constellations}</h2>
        </div>
        <button
          type="button"
          onClick={() => setShowConstellationModal(false)}
          className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
          aria-label="Fermer la recherche"
        >
          ✕
        </button>
      </div>

      {/* ONGLETS ÉPURÉS : EXPLORER / GALAXIE (CENTRÉS 2 COLONNES) */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-900/90 border border-cyan-500/25">
        {(
          [
            { id: 'explore', label: ui.explore },
            { id: 'galaxy', label: 'Galaxie' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setConstellationTab(t.id)}
            className={`py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              constellationTab === t.id
                ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/50'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {constellationTab === 'galaxy' ? (
        /* CARTE DE LA GALAXIE SPIRALE CENTRÉE (EFFETS WOW + ÉTOILES CRÉATEURS EN ORBITE) */
        <div className="space-y-2.5">
          <GalaxyMap follows={follows} explorer={explorer} />
        </div>
      ) : (
        <>
          {/* BARRE DE RECHERCHE DIRECTE (LOUPE SVG ÉPURÉE) */}
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cyan-300/80 pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              autoFocus
              value={constellationQuery}
              onChange={(e) => setConstellationQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
            {constellationQuery && (
              <button
                type="button"
                onClick={() => setConstellationQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
                aria-label="Effacer la recherche"
              >
                ✕
              </button>
            )}
          </div>

          {/* FILTRES PAR DOMAINE & SOUS-DOMAINES (AVEC RÉTRACTATION + BOUTON RETOUR) */}
          <ExplorerFilters page={page} follows={follows} explorer={explorer} />

          {/* LISTE DÉFILABLE DES CRÉATEURS (ENCADRÉS AUX COULEURS DE LEUR AMBIANCE SPATIALE) */}
          <ExplorerList follows={follows} explorer={explorer} />
        </>
      )}

      {/* PIED DE MODALE : COMPTEUR + SAUT HYPERESPACE */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">
          {displayedCount} {displayedCount > 1 ? 'créateurs' : 'créateur'}
        </span>
        <button
          type="button"
          onClick={handleRandomCreator}
          className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs border border-amber-300/60 shadow-[0_4px_14px_rgba(249,115,22,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 cursor-pointer transition flex items-center justify-center"
        >
          <span>{ui.hyperspaceJump}</span>
        </button>
      </div>
    </Dialog>
  );
}
