'use client';

import { AnalyticsDrawer } from '../components/drawers/AnalyticsDrawer';
import { EditorDrawer } from '../components/drawers/EditorDrawer';
import { AuthAndExplorerModals } from '../components/modals/AuthAndExplorerModals';
import { CreatorModals } from '../components/modals/CreatorModals';
import { ProTourOverlay } from '../components/onboarding/ProTourOverlay';
import { PlanetModal } from '../components/solar/PlanetModal';
import { SolarCanvasView } from '../components/solar/SolarCanvasView';
import { CREATOR, INITIAL_PLANETS } from '../lib/defaults';
import { SUBDOMAINS_BY_DOMAIN } from '../lib/explorer';
import { SPACE_THEMES, THEME_STYLES } from '../lib/themes';
import type { CreatorProfile, Planet } from '../lib/types';
import { useAnalytics } from './analytics/useAnalytics';
import { AudioPlayer } from './audio/AudioPlayer';
import { useAudio } from './audio/useAudio';
import { useAuth } from './auth/useAuth';
import { usePageAccess } from './auth/usePageAccess';
import { useAvatar } from './avatar/useAvatar';
import { useBooking } from './booking/useBooking';
import { useChat } from './chat/useChat';
import { useCrew } from './crew/useCrew';
import { useEditor } from './editor/useEditor';
import { useEnergy } from './energy/useEnergy';
import { useExplorer } from './explorer/useExplorer';
import { useFollows } from './follows/useFollows';
import { useEntryLink } from './onboarding/useEntryLink';
import { useFirstTour } from './onboarding/useFirstTour';
import { useTours } from './onboarding/useTours';
import { useAutoSave } from './page/useAutoSave';
import { usePageData } from './page/usePageData';
import { useRotatingNotes } from './page/useRotatingNotes';
import { usePro } from './pro/usePro';
import { usePwaInstall } from './pwa/usePwaInstall';
import { useShare } from './share/useShare';
import { PageFooter } from './shell/PageFooter';
import { PageHeader } from './shell/PageHeader';
import { useClock } from './shell/useClock';
import { useEscapeKey } from './shell/useEscapeKey';
import { usePageModes } from './shell/usePageModes';
import { usePanels } from './shell/usePanels';
import { useToast } from './shell/useToast';
import { useUiLang } from './shell/useUiLang';
import { useOrbitAnimation } from './solar/useOrbitAnimation';
import { usePlanetView } from './solar/usePlanetView';
import { useStarCanvas } from './space/useStarCanvas';
import { useWarp } from './space/useWarp';
import { WarpOverlay } from './space/WarpOverlay';

const THEME_ENTRIES = Object.entries(THEME_STYLES);
const SPACE_THEME_ENTRIES = Object.entries(SPACE_THEMES);

interface OrbPageProps {
  pageSlug?: string;
  initialCreator?: CreatorProfile;
  initialPlanets?: Planet[];
}

/** Le système solaire d'un créateur : assemble les fonctionnalités, chacune dans son dossier. */
export function OrbPage({
  pageSlug = 'home',
  initialCreator = CREATOR,
  initialPlanets = INITIAL_PLANETS,
}: OrbPageProps) {
  const { toast, triggerToast } = useToast();
  const modes = usePageModes(pageSlug);
  const panels = usePanels();
  const lang = useUiLang(pageSlug);
  const warp = useWarp(pageSlug);
  const { canvasRef, handleCanvasPointerDown, handleCanvasPointerMove, handleCanvasPointerUp } = useStarCanvas({ warp });
  const tours = useTours();
  const page = usePageData({ pageSlug, initialCreator, initialPlanets, triggerToast });
  const auth = useAuth({ pageSlug, triggerToast, panels, warp, tours, page });
  const access = usePageAccess({ pageSlug, modes, page, auth });
  useAutoSave({ pageSlug, triggerToast, modes, page, auth, access });
  const clock = useClock({ pageSlug, page });
  const pro = usePro({ pageSlug, triggerToast, panels, tours, page, auth, access, clock });
  useEntryLink({ pageSlug, triggerToast, tours, page, auth, pro });
  useFirstTour({ pageSlug, modes, tours, auth, access });

  const notes = useRotatingNotes({ page });
  const avatar = useAvatar({ triggerToast, page, auth });
  const audio = useAudio({ triggerToast, page, auth });
  const editor = useEditor({ triggerToast, panels, page, pro });
  const chat = useChat({ pageSlug, triggerToast, modes, page, access });
  const booking = useBooking({ pageSlug, triggerToast, modes, page, auth, access });
  const follows = useFollows({ pageSlug, triggerToast, page, auth });
  const crew = useCrew({ pageSlug, triggerToast, modes, page, access });
  const analytics = useAnalytics({
    pageSlug, triggerToast, modes, panels, page, auth, access, booking, follows, crew,
  });
  const energy = useEnergy({ pageSlug, triggerToast, modes, page, auth });
  const explorer = useExplorer({ pageSlug, triggerToast, page, follows });
  const pwa = usePwaInstall({ triggerToast });

  const { creator } = page;
  const spaceStyle = SPACE_THEMES[creator.spaceTheme || 'cyber'];
  const accentColor = creator.accentColor || spaceStyle.starAccent;
  const bpmSeconds = (60 / Math.max(50, Math.min(180, creator.bpm || 90))).toFixed(3);

  const planetView = usePlanetView({ pageSlug, triggerToast, modes, panels, page, booking });
  const orbit = useOrbitAnimation({ panels, warp, page });
  const share = useShare({ pageSlug, accentColor, triggerToast, page, planetView });
  useEscapeKey({ panels, auth, explorer, chat });

  // Contexte partagé avec les grandes vues, en attendant des props typées
  const sharedUiCtx = {
    pageSlug,
    triggerToast,
    spaceStyle,
    accentColor,
    bpmSeconds,
    THEME_ENTRIES,
    SPACE_THEME_ENTRIES,
    SUBDOMAINS_BY_DOMAIN,
    ...modes,
    ...panels,
    ...lang,
    ...warp,
    ...tours,
    ...page,
    ...auth,
    ...access,
    ...clock,
    ...pro,
    ...notes,
    ...avatar,
    ...audio,
    ...editor,
    ...chat,
    ...booking,
    ...follows,
    ...crew,
    ...analytics,
    ...energy,
    ...explorer,
    ...pwa,
    ...planetView,
    ...orbit,
    ...share,
  };

  return (
    <main
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      className="font-sans min-h-dvh sm:h-dvh sm:overflow-hidden w-full text-slate-100 flex flex-col justify-between relative overflow-x-hidden select-none"
      style={{ background: spaceStyle.pageBg }}
    >
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
      {warp.isWarping && <WarpOverlay accentColor={accentColor} />}
      {audio.directAudioSrc && <AudioPlayer audio={audio} />}

      {/* Barre supérieure et pied de page masqués en mode NFC (?focus=1) */}
      {!modes.isFocusMode && (
        <PageHeader
          pageSlug={pageSlug}
          modes={modes}
          panels={panels}
          lang={lang}
          tours={tours}
          page={page}
          auth={auth}
          access={access}
          pro={pro}
          avatar={avatar}
          follows={follows}
          explorer={explorer}
          orbit={orbit}
        />
      )}
      <SolarCanvasView ctx={sharedUiCtx} />
      {!modes.isFocusMode && <PageFooter pageSlug={pageSlug} pro={pro} chat={chat} />}

      <PlanetModal key={panels.selectedPlanetId} ctx={sharedUiCtx} />
      <CreatorModals ctx={sharedUiCtx} />
      <EditorDrawer ctx={sharedUiCtx} />
      <AnalyticsDrawer ctx={sharedUiCtx} />
      <AuthAndExplorerModals ctx={sharedUiCtx} />
      <ProTourOverlay proTourStep={tours.proTourStep} setProTourStep={tours.setProTourStep} />

      {toast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 border border-cyan-400/50 text-xs font-medium text-white shadow-lg">
          ✓ {toast}
        </div>
      )}
    </main>
  );
}
