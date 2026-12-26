'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { CREATOR, INITIAL_PLANETS } from '../lib/defaults';
import type { OrbPageRow } from '../lib/data/pages';
import { useUi } from '../lib/i18n/useUi';
import { pageAddress } from '../lib/site';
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
import { getPageLook } from './page/pageLook';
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
import { SolarSystem } from './solar/SolarSystem';
import { useOrbitAnimation } from './solar/useOrbitAnimation';
import { usePlanetView } from './solar/usePlanetView';
import { WarpOverlay } from './space/WarpOverlay';
import { useStarCanvas } from './space/useStarCanvas';
import { useWarp } from './space/useWarp';

// Chargement paresseux des tiroirs et modales : allège fortement le JS initial sur mobile et PC
const StatsDrawer = dynamic(() => import('./analytics/StatsDrawer').then((m) => m.StatsDrawer), { ssr: false });
const AudioWidget = dynamic(() => import('./audio/AudioWidget').then((m) => m.AudioWidget), { ssr: false });
const AuthModal = dynamic(() => import('./auth/AuthModal').then((m) => m.AuthModal), { ssr: false });
const ChatPanel = dynamic(() => import('./chat/ChatPanel').then((m) => m.ChatPanel), { ssr: false });
const ContactModal = dynamic(() => import('./creator/ContactModal').then((m) => m.ContactModal), { ssr: false });
const CreatorCard = dynamic(() => import('./creator/CreatorCard').then((m) => m.CreatorCard), { ssr: false });
const MediaKitModal = dynamic(() => import('./creator/MediaKitModal').then((m) => m.MediaKitModal), { ssr: false });
const EditorDrawer = dynamic(() => import('./editor/EditorDrawer').then((m) => m.EditorDrawer), { ssr: false });
const ExplorerModal = dynamic(() => import('./explorer/ExplorerModal').then((m) => m.ExplorerModal), { ssr: false });
const OnboardingTour = dynamic(() => import('./onboarding/OnboardingTour').then((m) => m.OnboardingTour), { ssr: false });
const ProTourOverlay = dynamic(() => import('./onboarding/ProTourOverlay').then((m) => m.ProTourOverlay), { ssr: false });
const ProModal = dynamic(() => import('./pro/ProModal').then((m) => m.ProModal), { ssr: false });
const VipQrModal = dynamic(() => import('./share/VipQrModal').then((m) => m.VipQrModal), { ssr: false });
const PlanetModal = dynamic(() => import('./solar/PlanetModal').then((m) => m.PlanetModal), { ssr: false });

interface OrbPageProps {
  pageSlug?: string;
  initialCreator?: CreatorProfile;
  initialPlanets?: Planet[];
  initialPage?: OrbPageRow;
}

/** Le système solaire d'un créateur : assemble les fonctionnalités, chacune dans son dossier. */
export function OrbPage({
  pageSlug = 'home',
  initialCreator = CREATOR,
  initialPlanets = INITIAL_PLANETS,
  initialPage,
}: OrbPageProps) {
  const ui = useUi();
  const { toast, triggerToast } = useToast();
  const modes = usePageModes(pageSlug);
  const panels = usePanels();
  const warp = useWarp(pageSlug);
  const { canvasRef, handleCanvasPointerDown, handleCanvasPointerMove, handleCanvasPointerUp } =
    useStarCanvas({ warp });
  const tours = useTours();
  const page = usePageData({ pageSlug, initialCreator, initialPlanets, initialPage, triggerToast });
  const auth = useAuth({ pageSlug, triggerToast, panels, warp, page });
  const access = usePageAccess({ pageSlug, modes, page, auth });
  useAutoSave({ pageSlug, triggerToast, modes, page, auth, access });
  const clock = useClock({ pageSlug, page });
  const pro = usePro({ pageSlug, triggerToast, panels, tours, page, auth, access, clock });
  useEntryLink({ pageSlug, triggerToast, panels, tours, page, auth, pro });
  const { finishOnboarding } = useFirstTour({ pageSlug, modes, tours, auth, access });

  const notes = useRotatingNotes({ page });
  const avatar = useAvatar({ triggerToast, page, auth });
  const audio = useAudio({ triggerToast, page, auth });
  const editor = useEditor({ triggerToast, panels, page, pro });
  const chat = useChat({ pageSlug, triggerToast, modes, page, access });
  const booking = useBooking({ pageSlug, triggerToast, modes, page, auth, access });
  const follows = useFollows({ pageSlug, triggerToast, page, auth });
  const crew = useCrew({ pageSlug, triggerToast, modes, page, access });
  const analytics = useAnalytics({
    pageSlug,
    triggerToast,
    modes,
    panels,
    page,
    auth,
    access,
    booking,
    follows,
    crew,
  });
  const energy = useEnergy({ pageSlug, triggerToast, modes, page, auth });
  const explorer = useExplorer({ pageSlug, triggerToast, page, follows });
  const pwa = usePwaInstall({ triggerToast });

  const { creator } = page;
  const look = useMemo(() => getPageLook(creator), [creator]);
  const { accentColor } = look;

  const planetView = usePlanetView({ pageSlug, triggerToast, modes, panels, page, access, clock, booking, pro });
  const orbit = useOrbitAnimation({ panels, warp, page });
  const share = useShare({ pageSlug, accentColor, triggerToast, page, planetView });
  useEscapeKey({ panels, auth, explorer, chat });

  return (
    <main
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      className="font-sans min-h-dvh w-full text-slate-100 flex flex-col justify-between relative overflow-x-hidden select-none"
      style={{ background: look.spaceStyle.pageBg }}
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
      <SolarSystem
        pageSlug={pageSlug}
        panels={panels}
        tours={tours}
        page={page}
        auth={auth}
        clock={clock}
        pro={pro}
        notes={notes}
        avatar={avatar}
        planetView={planetView}
        orbit={orbit}
        look={look}
      />
      {!modes.isFocusMode && <PageFooter pageSlug={pageSlug} pro={pro} chat={chat} />}

      {planetView.selectedPlanet && (
        <PlanetModal
          planet={planetView.selectedPlanet}
          triggerToast={triggerToast}
          panels={panels}
          warp={warp}
          page={page}
          access={access}
          clock={clock}
          booking={booking}
          planetView={planetView}
        />
      )}

      {/* MODALE CRÉATEUR */}
      {panels.showCreatorModal && (
        <CreatorCard
          pageSlug={pageSlug}
          modes={modes}
          panels={panels}
          page={page}
          auth={auth}
          access={access}
          pro={pro}
          avatar={avatar}
          audio={audio}
          follows={follows}
          crew={crew}
          energy={energy}
          pwa={pwa}
          share={share}
        />
      )}

      {/* MODALE MEDIA KIT / EPK PRESS */}
      {panels.showEpkModal && (
        <MediaKitModal
          triggerToast={triggerToast}
          modes={modes}
          panels={panels}
          page={page}
          access={access}
          follows={follows}
        />
      )}

      {/* MODALE FICHE CONTACT (.VCF) — ÉDITION & TÉLÉCHARGEMENT */}
      {panels.showVCardModal && <ContactModal panels={panels} page={page} share={share} />}

      {/* PASSE VIP QR CODE PLEIN ÉCRAN (MODE NUIT / CONCERT) */}
      {panels.showVipQrPass && (
        <VipQrModal
          handle={creator.handle}
          address={pageAddress(pageSlug)}
          onClose={() => panels.setShowVipQrPass(false)}
        />
      )}

      {/* BANDEAU FLOTTANT POUR QUITTER L'APERÇU VISITEUR (BAS CENTRÉ, ZÉRO CHEVAUCHEMENT) */}
      {modes.isFanPreview && (
        <button
          type="button"
          onClick={() => modes.setIsFanPreview(false)}
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-xs shadow-[0_0_24px_rgba(34,211,238,0.65)] border border-white/60 cursor-pointer whitespace-nowrap"
        >
          {ui.exitFanPreview}
        </button>
      )}

      {/* TIROIR ÉDITEUR COMPLET (CRÉATEUR CONNECTÉ OU ?admin=1) */}
      {access.canEdit && !modes.isFanPreview && panels.drawerMode === 'editor' && (
        <EditorDrawer
          pageSlug={pageSlug}
          triggerToast={triggerToast}
          modes={modes}
          panels={panels}
          page={page}
          auth={auth}
          pro={pro}
          avatar={avatar}
          audio={audio}
          editor={editor}
          chat={chat}
          orbit={orbit}
          look={look}
        />
      )}

      {/* TIROIR STATISTIQUES AVANCÉES (CRÉATEUR CONNECTÉ OU APERÇU /ABOUT) */}
      {access.canViewStats && !modes.isFanPreview && panels.drawerMode === 'analytics' && (
        <StatsDrawer
          pageSlug={pageSlug}
          triggerToast={triggerToast}
          modes={modes}
          panels={panels}
          page={page}
          pro={pro}
          booking={booking}
          follows={follows}
          crew={crew}
          analytics={analytics}
        />
      )}

      {/* CANAL DE DISCUSSION DÉPLIÉ (PREND L'ESPACE NÉCESSAIRE UNE FOIS OUVERT) */}
      {chat.isChatOpen && <ChatPanel modes={modes} page={page} chat={chat} />}

      {/* PILULE LECTEUR AUDIO COMPACTE, DÉPLIABLE & PULSANTE AU BPM (AU-DESSUS DU CHAT) */}
      {!modes.isFocusMode && audio.normalizedAudioUrl && !chat.isChatOpen && (
        <AudioWidget audio={audio} look={look} />
      )}

      {/* MODALE CONNEXION / COMPTE CRÉATEUR (SUPABASE AUTH) */}
      {auth.showAuthModal && <AuthModal pageSlug={pageSlug} auth={auth} access={access} />}

      {/* MODALE EXPLORER / CONSTELLATIONS */}
      {explorer.showConstellationModal && <ExplorerModal page={page} follows={follows} explorer={explorer} />}

      {/* TUTORIEL DE BIENVENUE INTERACTIF EN 10 ÉTAPES (POSITIONNEMENT INTELLIGENT) */}
      {tours.onboardingStep !== null && (
        <OnboardingTour
          step={tours.onboardingStep}
          creatorHandle={creator.handle}
          pageSlug={pageSlug}
          onChangeStep={tours.setOnboardingStep}
          onComplete={finishOnboarding}
        />
      )}

      {/* AFFICHE 1 : OFFRE 1 MOIS PRO GRATUIT (2ÈME CONNEXION) & AFFICHE 2 : ABONNEMENT PRO 6€/MOIS */}
      {pro.proModalMode !== 'none' && <ProModal pro={pro} />}

      {tours.proTourStep !== null && (
        <ProTourOverlay proTourStep={tours.proTourStep} setProTourStep={tours.setProTourStep} />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 border border-cyan-400/50 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </main>
  );
}
