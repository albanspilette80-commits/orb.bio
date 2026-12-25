import React, { useEffect, useRef, useState } from 'react';
import { recordPageEnergy } from '../../lib/data/pages';
import { localStore, storageKeys } from '../../lib/storage';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

interface EnergyParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  page: PageDataState;
  auth: AuthState;
}

export function useEnergy({ pageSlug, triggerToast, modes, page, auth }: EnergyParams) {
  const { isFromAbout } = modes;
  const { creator, setEnergyCount } = page;
  const { authUser } = auth;

  const [hasSentEnergy, setHasSentEnergy] = useState<boolean>(false);
  const [botHoneypot, setBotHoneypot] = useState<string>('');
  const energySendingRef = useRef<boolean>(false);
  const pageLoadedAtRef = useRef<number>(0);

  useEffect(() => {
    pageLoadedAtRef.current = Date.now();
  }, [pageSlug]);

  useEffect(() => {
    const savedEnergy = parseInt(localStore.get(storageKeys.energy(creator.handle)) || '0', 10);
    if (savedEnergy > 0) setEnergyCount(savedEnergy);
  }, [creator.handle, setEnergyCount]);

  useEffect(() => {
    setHasSentEnergy(localStore.get(storageKeys.energySent(pageSlug, authUser?.id)) === '1');
  }, [pageSlug, authUser]);

  const handleSendForce = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isFromAbout) {
      triggerToast('Mode aperçu — interaction désactivée.');
      return;
    }
    if (hasSentEnergy || energySendingRef.current) {
      triggerToast(`Tu as déjà envoyé de la force à ${creator.handle}.`);
      return;
    }

    // Couche anti-bot : événement humain réel + délai minimal + détection webdriver + honeypot
    if (
      !e.isTrusted ||
      botHoneypot.trim().length > 0 ||
      (typeof navigator !== 'undefined' && navigator.webdriver) ||
      (pageLoadedAtRef.current > 0 && Date.now() - pageLoadedAtRef.current < 1200)
    ) {
      triggerToast('Action bloquée par la protection anti-bot.');
      return;
    }

    energySendingRef.current = true;
    try {
      let voterKey = '';
      if (authUser) {
        voterKey = `user:${authUser.id}`;
      } else {
        let anonId = localStore.get(storageKeys.voterId);
        if (!anonId || anonId.length < 12) {
          anonId = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
          localStore.set(storageKeys.voterId, anonId);
        }
        voterKey = `anon:${anonId}`;
      }

      const storageKey = storageKeys.energySent(pageSlug, authUser?.id);
      const res = await recordPageEnergy(pageSlug, voterKey);

      if (res.alreadyVoted) {
        setHasSentEnergy(true);
        localStore.set(storageKey, '1');
        if (typeof res.energyCount === 'number') {
          setEnergyCount(res.energyCount);
        }
        triggerToast(`Tu as déjà envoyé de la force à ${creator.handle}.`);
        return;
      }

      if (!res.ok) {
        triggerToast('Envoi impossible — réessaie dans un instant.');
        return;
      }

      setHasSentEnergy(true);
      localStore.set(storageKey, '1');
      if (typeof res.energyCount === 'number') {
        setEnergyCount(res.energyCount);
      } else {
        setEnergyCount((prev) => prev + 1);
      }
      triggerToast(`⚡ Force envoyée à ${creator.handle} !`);
    } finally {
      energySendingRef.current = false;
    }
  };

  return {
    hasSentEnergy,
    botHoneypot,
    setBotHoneypot,
    handleSendForce,
  };
}

export type EnergyState = ReturnType<typeof useEnergy>;
