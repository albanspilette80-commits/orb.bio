import { useState } from 'react';

export function usePanels() {
  const [drawerMode, setDrawerMode] = useState<'none' | 'editor' | 'analytics'>('none');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);
  const [showCreatorModal, setShowCreatorModal] = useState(false);
  const [isEditingEpk, setIsEditingEpk] = useState(false);
  const [showVCardModal, setShowVCardModal] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [showEpkModal, setShowEpkModal] = useState(false);
  const [showVipQrPass, setShowVipQrPass] = useState(false);

  return {
    drawerMode,
    setDrawerMode,
    selectedPlanetId,
    setSelectedPlanetId,
    showCreatorModal,
    setShowCreatorModal,
    isEditingEpk,
    setIsEditingEpk,
    showVCardModal,
    setShowVCardModal,
    showQrCode,
    showEpkModal,
    setShowEpkModal,
    showVipQrPass,
    setShowVipQrPass,
  };
}

export type PanelsState = ReturnType<typeof usePanels>;
