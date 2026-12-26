import React from 'react';
import { CosmicSelect } from '../../components/ui/CosmicSelect';
import { useUi } from '../../lib/i18n/useUi';
import {
  MAX_ORBIT_EMOJIS,
  ORBIT_EMOJI_OPTIONS,
  ORBIT_SHAPES,
  PLANET_ICONS,
  STAR_SHAPES,
} from '../../lib/options';
import { harmonizeOrbits } from '../../lib/orbits';
import { getPlanetOrbitEmojis } from '../../lib/planets';
import { PLANET_THEMES, THEME_STYLES } from '../../lib/themes';
import type { Planet } from '../../lib/types';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { ShowToast } from '../shell/useToast';
import { PlanetDatesEditor } from './PlanetDatesEditor';
import { PlanetLinksEditor } from './PlanetLinksEditor';
import { PlanetProTools } from './PlanetProTools';
import type { EditorState } from './useEditor';

interface PlanetEditorProps {
  planet: Planet;
  idx: number;
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
  pro: ProState;
  editor: EditorState;
}

export const PlanetEditor = React.memo(function PlanetEditor({
  planet,
  idx,
  triggerToast,
  page,
  auth,
  pro,
  editor,
}: PlanetEditorProps) {
  const ui = useUi();
  const { patchPlanet, setPlanets } = page;
  const { hasProAccess, openProUpgrade, hasUsedTrial } = pro;
  const { handleDeletePlanet, expandedPlanetId, setExpandedPlanetId } = editor;

  const isExpanded = expandedPlanetId === planet.id;
  const style = THEME_STYLES[planet.theme];
  const pColor = style.badgeColor;
  const currentEmojis = getPlanetOrbitEmojis(planet);
  return (
    <div
      style={{
        borderColor: `${pColor}${isExpanded ? '95' : '60'}`,
        background: `linear-gradient(145deg, ${pColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${pColor}12 100%)`,
        boxShadow: isExpanded ? `0 0 22px ${pColor}32, inset 0 0 18px ${pColor}18` : `0 0 12px ${pColor}18`,
      }}
      className="rounded-2xl border p-3 space-y-2.5 transition-shadow"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpandedPlanetId((cur) => (cur === planet.id ? null : planet.id))}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? `Replier ${planet.label}` : `Déplier ${planet.label}`}
          className="relative w-6 h-6 rounded-full shrink-0 overflow-hidden cursor-pointer ring-1 ring-white/30"
          style={{
            background: style.sphereBg,
            boxShadow: style.glow,
          }}
        >
          <span
            aria-hidden="true"
            style={{ background: style.textureBg }}
            className="pointer-events-none absolute inset-0 rounded-full"
          />
        </button>
        <input
          type="text"
          value={planet.label}
          maxLength={18}
          aria-label="Nom de la planète"
          onFocus={() => setExpandedPlanetId(planet.id)}
          onChange={(e) => patchPlanet(idx, { label: e.target.value })}
          className="bg-transparent text-sm font-bold text-white focus:outline-none border-b border-transparent focus:border-cyan-400 w-full min-w-0"
        />
        <button
          type="button"
          onClick={() => setExpandedPlanetId((cur) => (cur === planet.id ? null : planet.id))}
          aria-expanded={isExpanded}
          title={isExpanded ? 'Replier les réglages' : 'Modifier cette planète'}
          className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer shrink-0 border transition ${
            isExpanded
              ? 'bg-white/15 text-white border-white/35'
              : 'bg-slate-950/70 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
          }`}
        >
          {isExpanded ? '▲' : '✎'}
        </button>
        <button
          type="button"
          onClick={() => patchPlanet(idx, (item) => ({ active: !item.active }))}
          className={`px-2 py-1 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
            planet.active
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {planet.active ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => handleDeletePlanet(planet.id, planet.label)}
          title={`Supprimer ${planet.label}`}
          aria-label={`Supprimer ${planet.label}`}
          className="px-2 py-1 rounded-lg text-xs font-bold bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-400/40 transition cursor-pointer shrink-0"
        >
          ✕
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-2.5 pt-1 border-t border-white/10">

      <div className="flex gap-1.5">
        <CosmicSelect
          label={`Thème de ${planet.label}`}
          value={planet.theme}
          options={PLANET_THEMES.map((value) => ({ value, label: ui.themes[value] }))}
          onChange={(theme) => patchPlanet(idx, { theme, badgeColor: THEME_STYLES[theme].badgeColor })}
          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
        />

        <CosmicSelect
          label={`Effet de ${planet.label}`}
          value={planet.planetEffect || 'auto'}
          options={[
            { value: 'auto', label: ui.autoEffect },
            ...STAR_SHAPES.filter((shape) => shape !== 'circle' && shape !== 'diamond').map((value) => ({
              value,
              label: ui.starShapes[value],
            })),
          ]}
          onChange={(v) => patchPlanet(idx, { planetEffect: v })}
          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
        />

        <CosmicSelect
          label={`Orbite de ${planet.label}`}
          value={planet.orbitShape}
          options={ORBIT_SHAPES.map((value) => ({ value, label: ui.orbitShapes[value] }))}
          onChange={(chosenShape) => {
            const nextTilt =
              chosenShape === 'circle'
                ? 0
                : planet.orbitTilt !== 0
                  ? planet.orbitTilt
                  : chosenShape === 'electron'
                    ? 32
                    : -22;
            setPlanets((prev) =>
              harmonizeOrbits(
                prev.map((item, i) =>
                  i === idx ? { ...item, orbitShape: chosenShape, orbitTilt: nextTilt } : item
                )
              )
            );
          }}
          className="w-28 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 shrink-0"
        />
      </div>

      <div className="flex gap-1.5">
        <CosmicSelect
          label={`Icône de ${planet.label}`}
          value={planet.icon || 'auto'}
          options={PLANET_ICONS.map((value) => ({ value, label: ui.planetIcons[value] }))}
          onChange={(icon) => patchPlanet(idx, { icon })}
          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
        />

        <select
          value=""
          disabled={currentEmojis.length >= MAX_ORBIT_EMOJIS}
          onChange={(e) => {
            const chosenEmoji = e.target.value;
            if (!chosenEmoji) return;
            patchPlanet(idx, (item) => ({
              orbitEmoji: undefined,
              orbitEmojis: [...getPlanetOrbitEmojis(item), chosenEmoji].slice(0, MAX_ORBIT_EMOJIS),
            }));
          }}
          aria-label={`Ajouter un objet en orbite de ${planet.label}`}
          className="w-32 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 shrink-0 disabled:opacity-50"
        >
          <option value="">
            {currentEmojis.length >= MAX_ORBIT_EMOJIS
              ? `Max (${MAX_ORBIT_EMOJIS}/${MAX_ORBIT_EMOJIS})`
              : `+ Objet (${currentEmojis.length}/${MAX_ORBIT_EMOJIS})`}
          </option>
          {ORBIT_EMOJI_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {currentEmojis.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {currentEmojis.map((em, eIdx) => (
            <button
              key={`${planet.id}-chip-${eIdx}`}
              type="button"
              onClick={() =>
                patchPlanet(idx, (item) => ({
                  orbitEmoji: undefined,
                  orbitEmojis: getPlanetOrbitEmojis(item).filter((_, j) => j !== eIdx),
                }))
              }
              title="Cliquer pour retirer"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-950 border border-cyan-500/30 hover:border-rose-400/60 text-[11px] text-cyan-100 cursor-pointer transition"
            >
              <span>{em}</span>
              <span className="text-[10px] text-rose-300/80">✕</span>
            </button>
          ))}
        </div>
      )}

      <PlanetLinksEditor planet={planet} editor={editor} />

      {/* DESCRIPTION DE LA PLANÈTE (AU-DESSUS DE L'APERÇU EN DIRECT) */}
      <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 p-2 space-y-1">
        <span className="block text-xs font-bold tracking-wide text-white">Description</span>
        <input
          type="text"
          value={planet.subtitle || ''}
          onChange={(e) => patchPlanet(idx, { subtitle: e.target.value })}
          placeholder="Courte description affichée en haut de la planète"
          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* ÉDITEUR PROCHAINES DATES (AJOUT / MODIF / COMPLET / SUPPR) */}
      <PlanetDatesEditor planet={planet} editor={editor} />

      {hasProAccess ? (
        <PlanetProTools idx={idx} planet={planet} triggerToast={triggerToast} page={page} auth={auth} />
      ) : (
        <button
          type="button"
          onClick={() =>
            openProUpgrade(
              'Débloque Compte à rebours, Pré-enregistrement, Galerie 10 photos, Signal Pulsar, Booking et Code Éclipse avec ORB PRO.'
            )
          }
          className="w-full text-left rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/40 p-2.5 space-y-1 transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-amber-200">🔒 Outils avancés ORB PRO</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shrink-0">
              Presque 4 mois offerts
            </span>
          </div>
          <p className="text-[10px] text-slate-300 leading-snug">
            Compte à rebours, Pré-enregistrement, Galerie 10 photos, Pulsar, Booking &amp; Éclipse ·{' '}
            <strong className="text-amber-200">6 € / mois ou 49 € / an</strong>
            {hasUsedTrial ? '' : ' (essai 30j sans carte de paiement)'}
          </p>
        </button>
      )}
        </div>
      )}
    </div>
  );
});
