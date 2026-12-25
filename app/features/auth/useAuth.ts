import React, { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { deleteMyOrbAccount } from '../../lib/data/account';
import { supabase } from '../../lib/data/client';
import { createOrbPage, getUserOwnedSlug, isSlugAvailable } from '../../lib/data/pages';
import { CREATOR, INITIAL_PLANETS } from '../../lib/defaults';
import { slugify } from '../../lib/slug';
import { localStore, sessionStore, storageKeys } from '../../lib/storage';
import type { CreatorProfile, Planet } from '../../lib/types';
import type { ToursState } from '../onboarding/useTours';
import type { PageDataState } from '../page/usePageData';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import type { WarpState } from '../space/useWarp';

interface AuthParams {
  pageSlug: string;
  triggerToast: ShowToast;
  panels: PanelsState;
  warp: WarpState;
  tours: ToursState;
  page: PageDataState;
}

export function useAuth({ pageSlug, triggerToast, panels, warp, tours, page }: AuthParams) {
  const { setDrawerMode, setShowCreatorModal } = panels;
  const { setIsWarping } = warp;
  const { setOnboardingStep } = tours;
  const { setIsPageReady } = page;

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [userOwnedSlug, setUserOwnedSlug] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPasswordConfirm, setAuthPasswordConfirm] = useState('');
  const [authAccountName, setAuthAccountName] = useState('');
  const [authInitials, setAuthInitials] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | 'reset' | 'verify-email'>('login');
  const [emailJustConfirmed, setEmailJustConfirmed] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!userOwnedSlug) return;
    router.prefetch(userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`);
  }, [userOwnedSlug, router]);

  // Suivre la session Supabase Auth (connexion créateur)
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setAuthUser(data.session.user);
      }
      setAuthChecked(true);
    });
    supabase.auth.getUser().then(({ data }) => {
      setAuthUser(data.user ?? null);
      setAuthChecked(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setAuthPassword('');
        setShowAuthModal(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authUser) {
      setUserOwnedSlug(null);
      return;
    }
    getUserOwnedSlug(authUser.id).then(async (owned) => {
      if (owned) {
        setUserOwnedSlug(owned);
        if (emailJustConfirmed && pageSlug !== owned) {
          setShowAuthModal(false);
          router.replace(owned === 'home' ? '/' : `/${owned}`);
        }
        return;
      }
      const meta = authUser.user_metadata as
        | { account_name?: string; initials?: string; slug?: string }
        | undefined;
      if (meta?.slug && meta?.account_name) {
        const cleanInitials = (meta.initials || meta.account_name.slice(0, 3))
          .toUpperCase()
          .slice(0, 4);
        const newCreator: CreatorProfile = {
          ...CREATOR,
          shortName: cleanInitials,
          handle: meta.account_name.startsWith('@')
            ? meta.account_name
            : `@${meta.account_name.replace(/\s+/g, '')}`,
          bio: `Univers créatif de ${meta.account_name}`,
          profileUrl: `https://orb.bio/${meta.slug}`,
        };
        const res = await createOrbPage(meta.slug, authUser.id, newCreator, INITIAL_PLANETS);
        if (res.ok) {
          setUserOwnedSlug(meta.slug);
          setShowAuthModal(false);
          localStore.set(storageKeys.showOnboarding, '1');
          if (pageSlug !== meta.slug) {
            router.replace(`/${meta.slug}`);
          } else {
            setOnboardingStep(0);
          }
        }
      }
    });
  }, [authUser, pageSlug, router, emailJustConfirmed, setOnboardingStep]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      triggerToast('Supabase non configuré');
      return;
    }
    const email = authEmail.trim();
    const password = authPassword;

    if (authMode === 'forgot') {
      if (!email) {
        triggerToast('Entre ton adresse email');
        return;
      }
      setAuthLoading(true);
      try {
        const redirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}${window.location.pathname}`
            : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) {
          triggerToast(error.message);
        } else {
          triggerToast('Email de réinitialisation envoyé ! Vérifie ta boîte mail.');
          setAuthMode('login');
        }
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (authMode === 'reset') {
      if (password.length < 6) {
        triggerToast('Nouveau mot de passe (6+ car.) requis');
        return;
      }
      setAuthLoading(true);
      try {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          triggerToast(error.message);
        } else {
          triggerToast('Mot de passe mis à jour !');
          setAuthMode('login');
          setAuthPassword('');
          setShowAuthModal(false);
        }
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!email || password.length < 6) {
      triggerToast('Email valide et mot de passe (6+ car.) requis');
      return;
    }
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        if (password !== authPasswordConfirm) {
          triggerToast('Les mots de passe ne correspondent pas.');
          return;
        }
        const cleanName = authAccountName.trim();
        const cleanInitials = authInitials.trim().toUpperCase().slice(0, 4);
        if (cleanName.length < 2) {
          triggerToast('Choisis un nom de compte (2+ car.)');
          return;
        }
        if (cleanInitials.length < 1 || cleanInitials.length > 4) {
          triggerToast('Choisis tes initiales (1 à 4 car. max)');
          return;
        }
        const newSlug = slugify(cleanName);
        if (!newSlug) {
          triggerToast('Nom de compte réservé ou invalide pour une URL');
          return;
        }
        let finalSlug = newSlug;
        let slugAutoDisambiguated = false;
        if (!(await isSlugAvailable(finalSlug))) {
          slugAutoDisambiguated = true;
          let suffix = 2;
          while (suffix <= 99 && !(await isSlugAvailable(`${newSlug}-${suffix}`))) {
            suffix += 1;
          }
          finalSlug = `${newSlug}-${suffix}`;
        }
        localStore.set(storageKeys.showOnboarding, '1');
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              typeof window !== 'undefined' ? `${window.location.origin}/?confirmed=1` : undefined,
            data: {
              account_name: cleanName,
              initials: cleanInitials,
              slug: finalSlug,
            },
          },
        });
        if (error) {
          triggerToast(error.message);
        } else {
          let activeUser = data.user;
          let activeSession = data.session;
          if (!activeSession) {
            const signInRes = await supabase.auth.signInWithPassword({ email, password });
            if (!signInRes.error && signInRes.data.session) {
              activeUser = signInRes.data.user;
              activeSession = signInRes.data.session;
            }
          }
          if (activeUser && activeSession) {
            const draft = sessionStore.getJson<{ planets?: Planet[]; visuals?: Partial<CreatorProfile> }>(
              storageKeys.demoDraft
            );
            sessionStore.remove(storageKeys.demoDraft);
            const draftPlanets =
              Array.isArray(draft?.planets) && draft.planets.length > 0 ? draft.planets : INITIAL_PLANETS;
            const newCreator: CreatorProfile = {
              ...CREATOR,
              ...draft?.visuals,
              audioTitle: '',
              audioPreviewUrl: '',
              shortName: cleanInitials,
              handle: cleanName.startsWith('@')
                ? cleanName
                : `@${cleanName.replace(/\s+/g, '')}`,
              bio: `Univers créatif de ${cleanName}`,
              profileUrl: `https://orb.bio/${finalSlug}`,
            };
            await createOrbPage(finalSlug, activeUser.id, newCreator, draftPlanets);
            setUserOwnedSlug(finalSlug);
            triggerToast(
              slugAutoDisambiguated
                ? `Nom « ${cleanName} » accepté ! Pour éviter tout malentendu, ton lien unique est /${finalSlug}.`
                : `Bienvenue ${cleanName} ! Ton système solaire est prêt.`
            );
            setShowAuthModal(false);
            setAuthPasswordConfirm('');
            setIsPageReady(false);
            router.replace(`/${finalSlug}?welcome=1`);
          } else {
            triggerToast('Compte créé ! Connecte-toi pour ouvrir ton univers.');
            setAuthPasswordConfirm('');
            setAuthMode('login');
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          triggerToast(error.message);
        } else {
          triggerToast('Connecté — tes modifications sont sauvegardées auto !');
          setShowAuthModal(false);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setDrawerMode('none');
    triggerToast('Déconnecté');
  };

  const handleDeleteAccount = async () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        'Supprimer définitivement ton compte, ta page et toutes tes statistiques ? Cette action est irréversible.'
      )
    ) {
      return;
    }
    const res = await deleteMyOrbAccount();
    if (res.ok) {
      setShowCreatorModal(false);
      setDrawerMode('none');
      setIsWarping(true);
      setIsPageReady(false);
      localStore.remove(storageKeys.followedSlugs);
      localStore.set(storageKeys.showOnboarding, '1');
      if (supabase) {
        try {
          await supabase.auth.signOut({ scope: 'local' });
        } catch {
          // Session déjà invalidée côté serveur après suppression
        }
      }
      triggerToast('Ton compte a bien été supprimé. Retour sur ORB…');
      window.setTimeout(() => {
        window.location.replace('/');
      }, 360);
    } else {
      triggerToast(res.error || 'Impossible de supprimer le compte.');
    }
  };

  return {
    authUser,
    authChecked,
    userOwnedSlug,
    setUserOwnedSlug,
    showAuthModal,
    setShowAuthModal,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authPasswordConfirm,
    setAuthPasswordConfirm,
    authAccountName,
    setAuthAccountName,
    authInitials,
    setAuthInitials,
    authMode,
    setAuthMode,
    emailJustConfirmed,
    setEmailJustConfirmed,
    authLoading,
    handleAuthSubmit,
    handleSignOut,
    handleDeleteAccount,
  };
}

export type AuthState = ReturnType<typeof useAuth>;
