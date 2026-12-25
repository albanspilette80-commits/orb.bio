import { useEffect } from 'react';
import type { AuthState } from '../auth/useAuth';
import type { ChatState } from '../chat/useChat';
import type { ExplorerState } from '../explorer/useExplorer';
import type { PanelsState } from './usePanels';

interface EscapeKeyParams {
  panels: PanelsState;
  auth: AuthState;
  explorer: ExplorerState;
  chat: ChatState;
}

/** Échap ferme la fenêtre ouverte au premier plan. */
export function useEscapeKey({ panels, auth, explorer, chat }: EscapeKeyParams) {
  const {
    showVipQrPass, setShowVipQrPass, showVCardModal, setShowVCardModal, showEpkModal, setShowEpkModal, setIsEditingEpk,
    selectedPlanetId, setSelectedPlanetId, showCreatorModal, setShowCreatorModal, drawerMode, setDrawerMode,
  } = panels;
  const { showAuthModal, setShowAuthModal } = auth;
  const { showConstellationModal, setShowConstellationModal } = explorer;
  const { isChatOpen, setIsChatOpen } = chat;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showVipQrPass) setShowVipQrPass(false);
      else if (showVCardModal) setShowVCardModal(false);
      else if (showEpkModal) {
        setShowEpkModal(false);
        setIsEditingEpk(false);
      } else if (showAuthModal) setShowAuthModal(false);
      else if (showConstellationModal) setShowConstellationModal(false);
      else if (selectedPlanetId) setSelectedPlanetId(null);
      else if (showCreatorModal) setShowCreatorModal(false);
      else if (isChatOpen) setIsChatOpen(false);
      else if (drawerMode !== 'none') setDrawerMode('none');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showVipQrPass,
    showVCardModal,
    showEpkModal,
    showAuthModal,
    showConstellationModal,
    selectedPlanetId,
    showCreatorModal,
    isChatOpen,
    drawerMode,
    setShowVipQrPass,
    setShowVCardModal,
    setShowEpkModal,
    setIsEditingEpk,
    setShowAuthModal,
    setShowConstellationModal,
    setSelectedPlanetId,
    setShowCreatorModal,
    setIsChatOpen,
    setDrawerMode,
  ]);
}
