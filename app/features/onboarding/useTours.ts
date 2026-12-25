import { useState } from 'react';

export function useTours() {
  const [onboardingStep, setOnboardingStep] = useState<number | null>(null);
  const [proTourStep, setProTourStep] = useState<number | null>(null);
  const [dismissedHomeWelcome, setDismissedHomeWelcome] = useState(false);

  return {
    onboardingStep,
    setOnboardingStep,
    proTourStep,
    setProTourStep,
    dismissedHomeWelcome,
    setDismissedHomeWelcome,
  };
}

export type ToursState = ReturnType<typeof useTours>;
