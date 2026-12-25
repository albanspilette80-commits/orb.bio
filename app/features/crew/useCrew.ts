import React, { useState } from 'react';
import { downloadFile } from '../../lib/browser';
import { joinCreatorMission } from '../../lib/data/mission';
import { buildCrewCsv } from '../../lib/reports';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

interface CrewParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  page: PageDataState;
  access: PageAccessState;
}

export function useCrew({ pageSlug, triggerToast, modes, page, access }: CrewParams) {
  const { isFromAbout } = modes;
  const { creator } = page;
  const { isPageOwner } = access;

  const [missionEmail, setMissionEmail] = useState('');
  const [missionJoined, setMissionJoined] = useState(false);
  const [missionLoading, setMissionLoading] = useState(false);
  const [missionSubscribers, setMissionSubscribers] = useState<
    Array<{ email: string; created_at: string }>
  >([]);

  const handleJoinMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPageOwner || isFromAbout) return;
    const clean = missionEmail.trim();
    if (!clean || !clean.includes('@')) {
      triggerToast('Entre une adresse email valide');
      return;
    }
    setMissionLoading(true);
    try {
      const res = await joinCreatorMission(pageSlug, clean);
      if (res.ok) {
        setMissionJoined(true);
        setMissionEmail('');
        triggerToast(`Bienvenue dans l’équipage de ${creator.handle} !`);
      } else {
        triggerToast(res.error || 'Inscription impossible');
      }
    } finally {
      setMissionLoading(false);
    }
  };

  const handleExportMissionCsv = () => {
    downloadFile(buildCrewCsv(missionSubscribers), `orb-equipage-${pageSlug}.csv`, 'text/csv;charset=utf-8;');
    triggerToast('Liste d’équipage exportée en CSV !');
  };

  return {
    missionEmail,
    setMissionEmail,
    missionJoined,
    missionLoading,
    missionSubscribers,
    setMissionSubscribers,
    handleJoinMission,
    handleExportMissionCsv,
  };
}

export type CrewState = ReturnType<typeof useCrew>;
