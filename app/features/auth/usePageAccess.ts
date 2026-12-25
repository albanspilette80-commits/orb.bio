import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { AuthState } from './useAuth';

const SUPER_ADMIN_EMAILS = new Set(['binos.spilette@gmail.com']);

interface PageAccessParams {
  pageSlug: string;
  modes: PageModesState;
  page: PageDataState;
  auth: AuthState;
}

export function usePageAccess({ pageSlug, modes, page, auth }: PageAccessParams) {
  const { isFanPreview, isFromAbout } = modes;
  const { pageOwnerId } = page;
  const { authUser, userOwnedSlug } = auth;

  const isPageOwner = Boolean(
    authUser &&
      pageSlug !== 'home' &&
      (pageOwnerId === authUser.id ||
        (pageOwnerId === null && (!userOwnedSlug || userOwnedSlug === pageSlug)))
  );

  const isSuperAdmin = Boolean(
    authUser?.email && SUPER_ADMIN_EMAILS.has(authUser.email.toLowerCase())
  );

  const canEdit = !isFanPreview && (pageSlug === 'home' || ((isPageOwner || isSuperAdmin) && !isFromAbout));
  const canViewStats = !isFanPreview && (canEdit || isFromAbout);

  return {
    isPageOwner,
    isSuperAdmin,
    canEdit,
    canViewStats,
  };
}

export type PageAccessState = ReturnType<typeof usePageAccess>;
