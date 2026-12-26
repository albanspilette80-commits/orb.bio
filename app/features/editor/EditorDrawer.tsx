import { useRef, useState } from 'react';
import { useUi } from '../../lib/i18n/useUi';
import type { AudioState } from '../audio/useAudio';
import type { AuthState } from '../auth/useAuth';
import type { AvatarState } from '../avatar/useAvatar';
import type { ChatState } from '../chat/useChat';
import type { PageLook } from '../page/pageLook';
import type { PageDataState } from '../page/usePageData';
import { ProCard } from '../pro/ProCard';
import type { ProState } from '../pro/usePro';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import type { OrbitAnimationState } from '../solar/useOrbitAnimation';
import { AddPlanetForm } from './AddPlanetForm';
import { EditorHeader } from './EditorHeader';
import { LinkImport } from './LinkImport';
import { PlanetEditor } from './PlanetEditor';
import { PlanetOrder } from './PlanetOrder';
import { SaveReminder } from './SaveReminder';
import { StarEditor } from './StarEditor';
import { TemplatePicker } from './TemplatePicker';
import type { EditorState } from './useEditor';

interface EditorDrawerProps {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  auth: AuthState;
  pro: ProState;
  avatar: AvatarState;
  audio: AudioState;
  editor: EditorState;
  chat: ChatState;
  orbit: OrbitAnimationState;
  look: PageLook;
}

export function EditorDrawer({
  pageSlug,
  triggerToast,
  modes,
  panels,
  page,
  auth,
  pro,
  avatar,
  audio,
  editor,
  chat,
  orbit,
  look,
}: EditorDrawerProps) {
  const ui = useUi();
  const { planets } = page;
  const { authUser } = auth;
  const { hasProAccess, trialDaysLeft } = pro;
  const isTrialEnding = trialDaysLeft > 0 && trialDaysLeft <= 7;
  const { speedMultiplier, setSpeedMultiplier } = orbit;

  const [showTemplates, setShowTemplates] = useState(false);
  const starRef = useRef<HTMLDivElement | null>(null);
  const planetsRef = useRef<HTMLDivElement | null>(null);
  const addRef = useRef<HTMLDivElement | null>(null);

  const jumpTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside className="orb-editor-drawer fixed top-16 right-3 left-3 sm:left-auto sm:w-[440px] bottom-14 rounded-3xl bg-slate-950/95 backdrop-blur-md border border-cyan-400/35 p-4 z-40 flex flex-col justify-between overflow-hidden shadow-2xl">
      <EditorHeader
        pageSlug={pageSlug}
        triggerToast={triggerToast}
        modes={modes}
        panels={panels}
        page={page}
        auth={auth}
      />

      {/* BARRE D'ACCÈS RAPIDE INTUITIVE (SAUT DIRECT VERS CHAQUE SECTION) */}
      <div className="grid grid-cols-3 gap-1.5 pt-2 pb-2 border-b border-white/10">
        <button
          type="button"
          onClick={() => jumpTo(starRef)}
          className="py-1 px-2 rounded-xl bg-slate-900/90 hover:bg-cyan-500/20 border border-cyan-500/25 text-[11px] font-bold text-cyan-100 cursor-pointer transition truncate"
        >
          ✦ {ui.star}
        </button>
        <button
          type="button"
          onClick={() => jumpTo(planetsRef)}
          className="py-1 px-2 rounded-xl bg-slate-900/90 hover:bg-cyan-500/20 border border-cyan-500/25 text-[11px] font-bold text-cyan-100 cursor-pointer transition truncate"
        >
          🪐 Planètes ({planets.length})
        </button>
        <button
          type="button"
          onClick={() => jumpTo(addRef)}
          className="py-1 px-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-[11px] font-bold text-cyan-200 cursor-pointer transition truncate"
        >
          + Ajouter
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
        {pageSlug === 'home' && !authUser && <SaveReminder auth={auth} />}

        {/* FICHE ORB PRO (6 €/MOIS OU 49 €/AN · 2 MOIS OFFERTS SANS CARTE) */}
        {(!hasProAccess || isTrialEnding) && <ProCard pro={pro} />}

        {/* MODÈLES & IMPORT LINKTREE REPLIABLES POUR UN ACCÈS IMMÉDIAT À L'ÉTOILE ET AUX PLANÈTES */}
        <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowTemplates((v) => !v)}
            aria-expanded={showTemplates}
            className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-800/50 transition cursor-pointer"
          >
            <span className="text-xs font-bold tracking-wide text-white">
              ⚡ {ui.templates} &amp; {ui.import}
            </span>
            <span className="text-[11px] text-cyan-300 font-bold">{showTemplates ? '▲' : '▼'}</span>
          </button>
          {showTemplates && (
            <div className="px-3 pb-3 pt-1 space-y-2 border-t border-cyan-500/15">
              <TemplatePicker triggerToast={triggerToast} page={page} />
              <LinkImport triggerToast={triggerToast} page={page} pro={pro} editor={editor} />
            </div>
          )}
        </div>

        {/* AVATAR & UNIVERS DE L'ÉTOILE */}
        <div ref={starRef}>
          <StarEditor
            triggerToast={triggerToast}
            page={page}
            auth={auth}
            pro={pro}
            avatar={avatar}
            audio={audio}
            editor={editor}
            chat={chat}
            look={look}
          />
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-cyan-500/25 p-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-bold tracking-wide text-white">{ui.orbitSpeed}</span>
            <span className="font-mono text-cyan-300">{speedMultiplier.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.5"
            step="0.1"
            aria-label={ui.orbitSpeed}
            value={speedMultiplier}
            onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* ORDRE DES PLANÈTES */}
        {planets.length > 1 && <PlanetOrder page={page} />}

        {/* LISTE ACCORDÉON DES PLANÈTES (1 SEULE OUVERTE À LA FOIS = ULTRA-FLUIDE) */}
        <div ref={planetsRef} className="space-y-2.5">
          {planets.map((p, idx) => (
            <PlanetEditor
              key={p.id}
              planet={p}
              idx={idx}
              triggerToast={triggerToast}
              page={page}
              auth={auth}
              pro={pro}
              editor={editor}
            />
          ))}
        </div>

        <div ref={addRef}>
          <AddPlanetForm editor={editor} />
        </div>
      </div>
    </aside>
  );
}
