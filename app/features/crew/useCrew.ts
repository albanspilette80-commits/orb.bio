import React, { useState } from 'react';
import { downloadFile } from '../../lib/browser';
import { trackEvent } from '../../lib/data/events';
import { joinCreatorMission } from '../../lib/data/mission';
import { useUi } from '../../lib/i18n/useUi';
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
  const ui = useUi();
  const { isFromAbout } = modes;
  const { creator } = page;
  const { isPageOwner } = access;

  const [missionEmail, setMissionEmail] = useState('');
  const [joinedSlug, setJoinedSlug] = useState<string | null>(null);
  const missionJoined = joinedSlug === pageSlug;
  const [missionLoading, setMissionLoading] = useState(false);
  const [missionSubscribers, setMissionSubscribers] = useState<
    Array<{ email: string; created_at: string }>
  >([]);

  const handleJoinMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPageOwner || isFromAbout) return;
    const clean = missionEmail.trim();
    if (!clean || !clean.includes('@')) {
      triggerToast(ui.invalidEmail);
      return;
    }
    setMissionLoading(true);
    try {
      const res = await joinCreatorMission(pageSlug, clean);
      if (res.ok) {
        trackEvent(pageSlug, 'contact', { linkId: 'crew' });
        setJoinedSlug(pageSlug);
        setMissionEmail('');
        triggerToast(ui.crewWelcome(creator.handle));
      } else {
        triggerToast(res.error || ui.crewFailed);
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
