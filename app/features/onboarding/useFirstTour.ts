import { useEffect } from 'react';
import { localStore, storageKeys } from '../../lib/storage';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageModesState } from '../shell/usePageModes';
import type { ToursState } from './useTours';

interface FirstTourParams {
  pageSlug: string;
  modes: PageModesState;
  tours: ToursState;
  auth: AuthState;
  access: PageAccessState;
}

export function useFirstTour({ pageSlug, modes, tours, auth, access }: FirstTourParams) {
  const { isFromAbout } = modes;
  const { setOnboardingStep } = tours;
  const { authUser } = auth;
  const { isPageOwner } = access;

  useEffect(() => {
    if (!authUser || !isPageOwner || pageSlug === 'home' || isFromAbout) return;
    if (localStore.get(storageKeys.onboardingDone(authUser.id)) !== '1') {
      setOnboardingStep((prev) => (prev === null ? 0 : prev));
    }
  }, [authUser, isPageOwner, pageSlug, isFromAbout, setOnboardingStep]);

  const finishOnboarding = () => {
    if (authUser) localStore.set(storageKeys.onboardingDone(authUser.id), '1');
    localStore.remove(storageKeys.showOnboarding);
    setOnboardingStep(null);
  };

  return { finishOnboarding };
}
