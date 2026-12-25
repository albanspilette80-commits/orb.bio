import React, { useEffect, useMemo, useRef, useState } from 'react';
import { downloadFile } from '../../lib/browser';
import { buildReminderIcs } from '../../lib/contact';
import { recordPlanetClick } from '../../lib/data/clicks';
import { trackEvent } from '../../lib/data/events';
import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { withoutProTools } from '../../lib/planetEditing';
import { isBoutiquePlanet } from '../../lib/planets';
import type { Planet } from '../../lib/types';
import type { PageAccessState } from '../auth/usePageAccess';
import type { BookingState } from '../booking/useBooking';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { ClockState } from '../shell/useClock';
import { type PageModesState, isAboutPreview } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';

interface PlanetViewParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  access: PageAccessState;
  clock: ClockState;
  booking: BookingState;
  pro: ProState;
}

export function usePlanetView({ pageSlug, triggerToast, modes, panels, page, access, clock, booking, pro }: PlanetViewParams) {
  const ui = useUi();
  const { isFromAbout } = modes;
  const { selectedPlanetId, setSelectedPlanetId } = panels;
  const { planets, isPageReady, setPlanets, creator } = page;
  const { setBookingSent } = booking;
  const { canEdit } = access;
  const { nowMs } = clock;
  const { isProAsleep } = pro;

  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [secretInput, setSecretInput] = useState('');

  // Une planète programmée n'apparaît aux visiteurs qu'à sa date ; son créateur la voit déjà
  const publicPlanets = useMemo(
    () => (canEdit ? planets : planets.filter((p) => !p.visibleFrom || Date.parse(p.visibleFrom) <= nowMs)),
    [planets, canEdit, nowMs]
  );
  const activePlanets = useMemo(
    () => (isProAsleep ? withoutProTools(publicPlanets) : publicPlanets.filter((p) => p.active)),
    [publicPlanets, isProAsleep]
  );
  const boutiquePlanets = useMemo(
    () => activePlanets.filter((p) => isBoutiquePlanet(p)),
    [activePlanets]
  );
  const selectedPlanet = useMemo(
    () => (isProAsleep ? activePlanets : publicPlanets).find((p) => p.id === selectedPlanetId) || null,
    [activePlanets, publicPlanets, isProAsleep, selectedPlanetId]
  );

  const isPlanetLocked = (planet: Planet) => Boolean(planet.secretCode && !unlockedIds[planet.id]);
  /** Nom affiché aux visiteurs : celui d'une planète verrouillée reste secret. */
  const getPlanetName = (planet: Planet) =>
    isPlanetLocked(planet) ? ui.secretPlanet : translateContent(planet.label, ui);

  // Ouverture directe d'une planète via lien partagé (?planet=<id>)
  const deepLinkHandledRef = useRef(false);

  useEffect(() => {
    if (!isPageReady || deepLinkHandledRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const targetPlanetId = params.get('planet');
    if (targetPlanetId && planets.some((p) => p.id === targetPlanetId && p.active)) {
      deepLinkHandledRef.current = true;
      setSelectedPlanetId(targetPlanetId);
    }
  }, [isPageReady, planets, setSelectedPlanetId]);

  const handleOpenPlanet = (planetId: string) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(6); } catch { /* ignore */ }
    }
    if (!isFromAbout && !isAboutPreview()) {
      setPlanets((prev) =>
        prev.map((p) => (p.id === planetId ? { ...p, clicks: p.clicks + 1 } : p))
      );
      trackEvent(pageSlug, 'planet', { planetId });
      recordPlanetClick(pageSlug, planetId).then((realClicks) => {
        if (typeof realClicks === 'number') {
          setPlanets((prev) =>
            prev.map((p) => (p.id === planetId ? { ...p, clicks: realClicks } : p))
          );
        }
      });
    }

    setBookingSent(false);
    setSecretInput('');
    setSelectedPlanetId(planetId);
  };

  const handleUnlockPlanet = (e: React.FormEvent, planet: Planet) => {
    e.preventDefault();
    const expected = (planet.secretCode || '').trim().toLowerCase();
    const entered = secretInput.trim().toLowerCase();
    if (entered && entered === expected) {
      setUnlockedIds((prev) => ({ ...prev, [planet.id]: true }));
      setSecretInput('');

      triggerToast(ui.planetUnlocked(translateContent(planet.label, ui)));
    } else {
      triggerToast(ui.wrongCode);
    }
  };

  const handleSetReminder = (planet: Planet) => {
    setRemindedIds((prev) => ({ ...prev, [planet.id]: true }));
    const ics = buildReminderIcs(planet, creator, pageSlug);
    if (ics) downloadFile(ics, `drop-${planet.id}.ics`, 'text/calendar;charset=utf-8');
    triggerToast(ui.reminderSet(getPlanetName(planet)));
  };

  return {
    remindedIds,
    isPlanetLocked,
    getPlanetName,
    secretInput,
    setSecretInput,
    activePlanets,
    boutiquePlanets,
    selectedPlanet,
    handleOpenPlanet,
    handleUnlockPlanet,
    handleSetReminder,
  };
}

export type PlanetViewState = ReturnType<typeof usePlanetView>;
