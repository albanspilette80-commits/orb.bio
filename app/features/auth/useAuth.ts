import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { deleteMyOrbAccount } from '../../lib/data/account';
import { supabase } from '../../lib/data/client';
import { createOrbPage, findFreeSlug, getUserOwnedSlug } from '../../lib/data/pages';
import { activateProTrial } from '../../lib/data/plan';
import { CREATOR, INITIAL_PLANETS } from '../../lib/defaults';
import { pageAddress } from '../../lib/site';
import { slugify, toInitials } from '../../lib/slug';
import { localStore, storageKeys } from '../../lib/storage';
import type { CreatorProfile, Planet } from '../../lib/types';
import { type PageDataState, pageContent } from '../page/usePageData';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import type { WarpState } from '../space/useWarp';

/** Page préparée par un visiteur dans la démo, reprise à son inscription. */
interface DemoDraft {
  planets: Planet[];
  visuals: Partial<CreatorProfile>;
}

/** `name` : compte Google encore sans page, à qui il ne manque qu'un nom. */
type AuthMode = 'login' | 'signup' | 'name' | 'forgot' | 'reset' | 'verify-email';

interface AuthParams {
  pageSlug: string;
  triggerToast: ShowToast;
  panels: PanelsState;
  warp: WarpState;
  page: PageDataState;
}

export function useAuth({ pageSlug, triggerToast, panels, warp, page }: AuthParams) {
  const { setDrawerMode, setShowCreatorModal } = panels;
  const { setIsWarping } = warp;
  const { creator, planets, savedContentRef, setIsPageReady } = page;

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [userOwnedSlug, setUserOwnedSlug] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authAccountName, setAuthAccountName] = useState('');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [emailJustConfirmed, setEmailJustConfirmed] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!userOwnedSlug) return;
    router.prefetch(userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`);
  }, [userOwnedSlug, router]);

  // Suivre la session Supabase Auth (évite une requête réseau inutile si aucune session locale)
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        setAuthUser(data.session.user);
        setAuthChecked(true);
        supabase!.auth.getUser().then(({ data: verified }) => {
          if (!active) return;
          setAuthUser((prev) =>
            verified.user && prev?.id === verified.user.id && prev?.email === verified.user.email
              ? prev
              : (verified.user ?? null)
          );
        });
      } else {
        setAuthUser(null);
        setAuthChecked(true);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setAuthPassword('');
        setShowAuthModal(true);
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  /** Reste vrai une fois la page créée : Supabase annonce plusieurs fois la même connexion. */
  const isCreatingRef = useRef(false);

  /** Met en ligne la page d'un nouveau compte, avec ce qu'il a préparé dans la démo et ses 30 jours PRO. */
  const createMyPage = useCallback(
    async (userId: string, accountName: string) => {
      if (isCreatingRef.current) return;
      isCreatingRef.current = true;
      const slug = await findFreeSlug(accountName);
      const draft = localStore.getJson<DemoDraft>(storageKeys.demoDraft);
      const newCreator: CreatorProfile = {
        ...CREATOR,
        ...draft?.visuals,
        shortName: toInitials(accountName),
        handle: accountName.startsWith('@') ? accountName : `@${accountName.replace(/\s+/g, '')}`,
        bio: `Univers créatif de ${accountName}`,
      };
      const res = await createOrbPage(slug, userId, newCreator, draft?.planets ?? INITIAL_PLANETS);
      if (!res.ok) {
        isCreatingRef.current = false;
        triggerToast('Ta page n’a pas pu être créée — recharge pour réessayer.');
        return;
      }
      localStore.remove(storageKeys.demoDraft);
      const hasTrial = localStore.get(storageKeys.deviceTrialUsed) !== '1' && (await activateProTrial(slug)).ok;
      if (hasTrial) localStore.set(storageKeys.deviceTrialUsed, '1');
      setUserOwnedSlug(slug);
      setShowAuthModal(false);
      setAuthMode('login');
      setIsPageReady(false);
      triggerToast(`Ta page est en ligne : ${pageAddress(slug)}${hasTrial ? ' · 30 jours PRO offerts' : ''}`);
      router.replace(`/${slug}?welcome=1`);
    },
    [router, setIsPageReady, triggerToast]
  );

  useEffect(() => {
    if (!authUser) {
      isCreatingRef.current = false;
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
      const { account_name: accountName } = authUser.user_metadata as { account_name?: string };
      if (accountName) {
        await createMyPage(authUser.id, accountName);
      } else if (authUser.app_metadata.provider === 'google') {
        setAuthMode('name');
        setShowAuthModal(true);
      }
    });
  }, [authUser, pageSlug, router, emailJustConfirmed, createMyPage]);

  /** Garde ce que le visiteur a préparé dans la démo : l'inscription peut quitter la page (Google, e-mail). */
  const keepDemoDraft = () => {
    if (pageSlug !== 'home' || pageContent(creator, planets) === savedContentRef.current) {
      localStore.remove(storageKeys.demoDraft);
      return;
    }
    const { spaceTheme, bpm, fontStyle, starShape, accentColor, dailyNote, rotatingNotes } = creator;
    localStore.setJson(storageKeys.demoDraft, {
      planets: planets.map((planet) => ({ ...planet, clicks: 0 })),
      visuals: { spaceTheme, bpm, fontStyle, starShape, accentColor, dailyNote, rotatingNotes },
    } satisfies DemoDraft);
  };

  const openSignup = useCallback(() => {
    setAuthMode('signup');
    setShowAuthModal(true);
  }, []);

  const handleGoogleSignIn = async () => {
    if (!supabase) return;
    keepDemoDraft();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/me` },
    });
    if (error) triggerToast(error.message);
  };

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

    const cleanName = authAccountName.trim();
    if ((authMode === 'signup' || authMode === 'name') && !slugify(cleanName)) {
      triggerToast('Ce nom ne peut pas servir d’adresse — choisis-en un autre.');
      return;
    }

    if (authMode === 'name') {
      setAuthLoading(true);
      if (authUser) await createMyPage(authUser.id, cleanName);
      setAuthLoading(false);
      return;
    }

    if (!email || password.length < 6) {
      triggerToast('Email valide et mot de passe (6+ car.) requis');
      return;
    }
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        keepDemoDraft();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/?confirmed=1`,
            data: { account_name: cleanName },
          },
        });
        if (error) {
          triggerToast(error.message);
        } else if (!data.session) {
          // Sans session, soit l'adresse reste à confirmer, soit le compte est déjà utilisable
          const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
          if (signInError) setAuthMode('verify-email');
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
    authAccountName,
    setAuthAccountName,
    authMode,
    setAuthMode,
    emailJustConfirmed,
    setEmailJustConfirmed,
    authLoading,
    openSignup,
    handleGoogleSignIn,
    handleAuthSubmit,
    handleSignOut,
    handleDeleteAccount,
  };
}

export type AuthState = ReturnType<typeof useAuth>;
