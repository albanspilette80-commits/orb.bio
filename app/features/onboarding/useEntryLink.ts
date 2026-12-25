import { useEffect } from 'react';
import { localStore, storageKeys } from '../../lib/storage';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import type { ToursState } from './useTours';

interface EntryLinkParams {
  pageSlug: string;
  triggerToast: ShowToast;
  panels: PanelsState;
  tours: ToursState;
  page: PageDataState;
  auth: AuthState;
  pro: ProState;
}

export function useEntryLink({ pageSlug, triggerToast, panels, tours, page, auth, pro }: EntryLinkParams) {
  const { setProTourStep, setOnboardingStep } = tours;
  const { setDrawerMode } = panels;
  const { setPagePlan } = page;
  const { openSignup, setEmailJustConfirmed, setAuthMode, setShowAuthModal } = auth;
  const { setProModalMode } = pro;

  // Paramètres à usage unique des liens d'entrée (?signup=1, ?upgrade=1, ?welcome=1…)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    /** Lit un paramètre à usage unique et le retire de l'adresse. */
    const consume = (name: string) => {
      if (params.get(name) !== '1') return false;
      params.delete(name);
      const query = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
      return true;
    };
    if (consume('confirmed')) {
      setEmailJustConfirmed(true);
      setAuthMode('login');
      setShowAuthModal(true);
    } else if (consume('signup')) {
      openSignup();
    } else if (consume('start_trial')) {
      setProModalMode('trial-offer');
    } else if (consume('stats')) {
      setDrawerMode('analytics');
    } else if (consume('upgrade')) {
      setProModalMode('upgrade');
    } else if (consume('pro_success')) {
      setPagePlan('pro');
      setProModalMode('none');
      setProTourStep(0);
      triggerToast('Bienvenue dans ORB PRO ! Toutes les options sont débloquées.');
    } else if (consume('welcome')) {
      setOnboardingStep(0);
      localStore.remove(storageKeys.showOnboarding);
    }
    if (pageSlug !== 'home' && localStore.get(storageKeys.showOnboarding) === '1') {
      setOnboardingStep(0);
    }
  }, [
    openSignup, pageSlug, setAuthMode, setDrawerMode, setEmailJustConfirmed, setOnboardingStep, setPagePlan, setProModalMode, setProTourStep,
    setShowAuthModal, triggerToast,
  ]);
}
