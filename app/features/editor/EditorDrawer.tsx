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
      <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
        {pageSlug === 'home' && !authUser && <SaveReminder auth={auth} />}

        {/* FICHE ORB PRO (6 €/MOIS OU 49 €/AN · 2 MOIS OFFERTS SANS CARTE) */}
        {(!hasProAccess || isTrialEnding) && <ProCard pro={pro} />}

        {/* 4 MODÈLES PRÊTS À L'EMPLOI EN 1 CLIC */}
        <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-white">{ui.templates}</span>
          </div>
          <TemplatePicker triggerToast={triggerToast} page={page} />

          {/* IMPORT LINKTREE / BEACONS / PAGE BIO */}
          <LinkImport triggerToast={triggerToast} page={page} pro={pro} editor={editor} />
        </div>

        {/* AVATAR & UNIVERS DE L'ÉTOILE (EFFET RAYONNANT AU RYTHME DU BPM) */}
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

        {/* ORDRE DES PLANÈTES (VUE COMPACTE POUR RÉORGANISER EN 1 CLIC) */}
        {planets.length > 1 && <PlanetOrder page={page} />}

        <div className="space-y-3">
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

        <AddPlanetForm editor={editor} />
      </div>
    </aside>
  );
}
