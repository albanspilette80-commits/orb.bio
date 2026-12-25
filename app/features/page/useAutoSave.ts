import { useEffect, useRef } from 'react';
import { saveOrbPage } from '../../lib/data/pages';
import type { CreatorProfile } from '../../lib/types';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';
import type { PageDataState } from './usePageData';

interface AutoSaveParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
}

export function useAutoSave({ pageSlug, triggerToast, modes, page, auth, access }: AutoSaveParams) {
  const { isFromAbout } = modes;
  const { cloudLoadedRef, setSaveStatus, creator, pageOwnerId, planets, setPageOwnerId } = page;
  const { authUser, setUserOwnedSlug } = auth;
  const { isSuperAdmin, isPageOwner } = access;

  const saveTimerRef = useRef<number>(0);

  // Sauvegarde automatique (Auto-Save 900ms) dès que le propriétaire connecté ou le Super-Admin modifie la page
  useEffect(() => {
    if (isFromAbout || (pageSlug === 'home' && !isSuperAdmin)) return;
    if (!authUser || (!isPageOwner && !isSuperAdmin) || !cloudLoadedRef.current) return;
    setSaveStatus('saving');
    window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      const cleanCreator: CreatorProfile = {
        ...creator,
        avatarUrl:
          creator.avatarUrl?.startsWith('data:') || creator.avatarUrl?.startsWith('blob:')
            ? ''
            : creator.avatarUrl,
        audioPreviewUrl:
          creator.audioPreviewUrl?.startsWith('data:') || creator.audioPreviewUrl?.startsWith('blob:')
            ? ''
            : creator.audioPreviewUrl,
      };
      const targetOwnerId = isPageOwner ? authUser.id : pageOwnerId;
      const res = await saveOrbPage(pageSlug, targetOwnerId, cleanCreator, planets);
      if (res.ok) {
        if (isPageOwner) {
          setPageOwnerId(authUser.id);
          setUserOwnedSlug(pageSlug);
        }
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
        if (res.error && /orb_pages_one_per_owner_idx|duplicate key/i.test(res.error)) {
          triggerToast('Limite atteinte : 1 page maximum par compte créateur.');
        }
      }
    }, 900);
    return () => window.clearTimeout(saveTimerRef.current);
  }, [
    authUser, isPageOwner, isSuperAdmin, pageOwnerId, creator, planets, pageSlug, isFromAbout,
    cloudLoadedRef, setPageOwnerId, setSaveStatus, setUserOwnedSlug, triggerToast,
  ]);
}
