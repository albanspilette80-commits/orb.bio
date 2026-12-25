import { useEffect, useState } from 'react';
import { postAsCreator } from '../../lib/data/api';
import { activateProTrial, dismissProBanner, downgradeMyOrbPlan, trackCreatorLogin } from '../../lib/data/plan';
import { localStore, sessionStore, storageKeys } from '../../lib/storage';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { ToursState } from '../onboarding/useTours';
import type { PageDataState } from '../page/usePageData';
import type { ClockState } from '../shell/useClock';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';

const PRO_GRACE_MS = 7 * 86_400_000;

const LIFETIME_PRO_SLUGS = new Set(['home', '2ken', 'el', 'loupbellem', 'yume']);

interface ProParams {
  pageSlug: string;
  triggerToast: ShowToast;
  panels: PanelsState;
  tours: ToursState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
  clock: ClockState;
}

export function usePro({ pageSlug, triggerToast, panels, tours, page, auth, access, clock }: ProParams) {
  const { setShowCreatorModal } = panels;
  const { setProTourStep } = tours;
  const { setPagePlan, setTrialEndsAt, pagePlan, trialEndsAt } = page;
  const { authUser } = auth;
  const { isPageOwner } = access;
  const { nowMs } = clock;

  const [proModalMode, setProModalMode] = useState<'none' | 'trial-offer' | 'upgrade'>('none');
  const [proModalReason, setProModalReason] = useState<string>('');
  const [proBillingCycle, setProBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [proActionLoading, setProActionLoading] = useState(false);

  /** Un abonnement payé se gère et se résilie chez Stripe ; un essai ou un PRO offert s'arrête ici. */
  const handleManagePlan = async () => {
    if (pagePlan === 'pro') {
      const { url, error } = await postAsCreator<{ url?: string }>('/api/stripe/portal');
      if (url) {
        window.location.assign(url);
        return;
      }
      if (error) {
        triggerToast(error);
        return;
      }
    }
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        'Revenir en version Gratuite ? Toutes tes planètes, liens et statistiques seront conservés en sécurité.'
      )
    ) {
      return;
    }
    const res = await downgradeMyOrbPlan(pageSlug);
    if (res.ok) {
      setPagePlan('free');
      setTrialEndsAt(null);
      setShowCreatorModal(false);
      triggerToast('Tu es repassé en version Gratuite (tes données sont conservées).');
    } else {
      triggerToast(res.error || 'Impossible de changer de version.');
    }
  };

  const isLifetimePro = LIFETIME_PRO_SLUGS.has(pageSlug.toLowerCase());

  const hasProAccess =
    isLifetimePro ||
    pagePlan === 'pro' ||
    (pagePlan === 'trial' && (!trialEndsAt || nowMs === 0 || nowMs < new Date(trialEndsAt).getTime()));

  // Après l'essai, les outils PRO restent visibles une semaine puis passent en veille pour les visiteurs
  const graceEndsAt = !hasProAccess && trialEndsAt ? new Date(trialEndsAt).getTime() + PRO_GRACE_MS : 0;
  const isProAsleep = graceEndsAt > 0 && nowMs > graceEndsAt;
  const graceDaysLeft = graceEndsAt > 0 && nowMs > 0 && !isProAsleep ? Math.ceil((graceEndsAt - nowMs) / 86_400_000) : 0;

  const trialDaysLeft =
    pagePlan === 'trial' && trialEndsAt && nowMs > 0
      ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - nowMs) / 86_400_000))
      : 0;

  const deviceTrialUsed = localStore.get(storageKeys.deviceTrialUsed) === '1';
  const hasUsedTrial = Boolean(trialEndsAt) || deviceTrialUsed;

  const openProUpgrade = (reason = '') => {
    setProModalReason(reason);
    if (!hasUsedTrial && pagePlan === 'free') {
      setProModalMode('trial-offer');
    } else {
      setProModalMode('upgrade');
    }
  };

  // Suivi du statut PRO / expiration à la connexion
  useEffect(() => {
    if (!authUser || !isPageOwner) return;
    const trackKey = storageKeys.loginTracked(pageSlug, authUser.id);
    if (sessionStore.get(trackKey)) return;
    sessionStore.set(trackKey, '1');
    trackCreatorLogin(pageSlug).then((res) => {
      if (!res || !res.found) return;
      if (res.plan) setPagePlan(res.plan);
      if (res.trial_ends_at !== undefined) setTrialEndsAt(res.trial_ends_at ?? null);
      if (
        res.expired_now ||
        (res.plan === 'free' && Boolean(res.trial_started_at) && !res.trial_expired_shown)
      ) {
        setProModalReason(
          'Ton mois PRO gratuit est terminé. Tes outils PRO restent visibles encore 7 jours, puis passent en veille : rien n’est supprimé.'
        );
        setProModalMode('upgrade');
      }
    });
  }, [authUser, isPageOwner, pageSlug, setPagePlan, setTrialEndsAt]);

  // Proposition automatique du mois PRO gratuit après 30 minutes (1800s) d'utilisation depuis la connexion
  useEffect(() => {
    if (!authUser || !isPageOwner || hasProAccess || pagePlan !== 'free') return;
    const secondsKey = storageKeys.siteSeconds(pageSlug);
    const offeredKey = storageKeys.trialOffered(pageSlug);
    const timer = window.setInterval(() => {
      if (document.hidden || localStore.get(offeredKey) === '1') return;
      const seconds = (parseInt(localStore.get(secondsKey) || '0', 10) || 0) + 15;
      localStore.set(secondsKey, String(seconds));
      if (seconds >= 1800) {
        localStore.set(offeredKey, '1');
        setProModalMode('trial-offer');
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [authUser, isPageOwner, hasProAccess, pagePlan, pageSlug]);

  const closeProModal = () => {
    setProModalMode('none');
    dismissProBanner(pageSlug, proModalMode === 'trial-offer' ? 'offer' : 'expired');
  };

  const handleStartProCheckout = async () => {
    setProActionLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: pageSlug,
          billing: proBillingCycle,
          email: authUser?.email,
        }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        url?: string;
        fallbackEmail?: string;
        error?: string;
      };
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      if (data.fallbackEmail) {
        window.location.assign(data.fallbackEmail);
        return;
      }
      triggerToast(data.error || 'Paiement indisponible pour le moment.');
    } catch {
      triggerToast('Erreur réseau lors du lancement du paiement.');
    } finally {
      setProActionLoading(false);
    }
  };

  const handleActivateTrial = async () => {
    setProActionLoading(true);
    try {
      const res = await activateProTrial(pageSlug);
      if (res.ok) {
        localStore.set(storageKeys.deviceTrialUsed, '1');
        setPagePlan('trial');
        setTrialEndsAt(res.trial_ends_at ?? null);
        setProModalMode('none');
        setProTourStep(0);
        triggerToast('Mois ORB PRO gratuit activé pour 30 jours !');
      } else {
        localStore.set(storageKeys.deviceTrialUsed, '1');
        setProModalReason(
          'Tu as déjà bénéficié de ton essai gratuit de 30 jours. Passe à ORB PRO dès 49 € / an (presque 4 mois offerts).'
        );
        setProModalMode('upgrade');
      }
    } finally {
      setProActionLoading(false);
    }
  };

  return {
    proModalMode,
    setProModalMode,
    proModalReason,
    proBillingCycle,
    setProBillingCycle,
    proActionLoading,
    handleManagePlan,
    isLifetimePro,
    hasProAccess,
    trialDaysLeft,
    trialEndsAt,
    graceDaysLeft,
    isProAsleep,
    hasUsedTrial,
    openProUpgrade,
    closeProModal,
    handleStartProCheckout,
    handleActivateTrial,
  };
}

export type ProState = ReturnType<typeof usePro>;
