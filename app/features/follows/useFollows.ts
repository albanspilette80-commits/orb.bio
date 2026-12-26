import { useEffect, useState } from 'react';
import {
  type OrbFollowerEntry,
  loadFollowedSlugs,
  loadFollowerCount,
  toggleFollowSlug,
} from '../../lib/data/follows';
import { useUi } from '../../lib/i18n/useUi';
import { localStore, storageKeys } from '../../lib/storage';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';

interface FollowsParams {
  pageSlug: string;
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
}

export function useFollows({ pageSlug, triggerToast, page, auth }: FollowsParams) {
  const ui = useUi();
  const { creator } = page;
  const { authUser } = auth;

  const [followedSlugs, setFollowedSlugs] = useState<string[]>([]);
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [followersList, setFollowersList] = useState<OrbFollowerEntry[]>([]);

  useEffect(() => {
    const saved = localStore.getJson<unknown[]>(storageKeys.followedSlugs);
    if (Array.isArray(saved)) setFollowedSlugs(saved.map((slug) => String(slug).toLowerCase()));
  }, []);

  useEffect(() => {
    if (!authUser) return;
    loadFollowedSlugs(authUser.id).then((remoteList) => {
      if (remoteList.length === 0) return;
      setFollowedSlugs((prev) => {
        const merged = Array.from(new Set([...prev, ...remoteList]));
        localStore.setJson(storageKeys.followedSlugs, merged);
        return merged;
      });
    });
  }, [authUser]);

  const isFollowingCurrent = followedSlugs.includes(pageSlug.toLowerCase());

  useEffect(() => {
    let active = true;
    loadFollowerCount(pageSlug).then((cnt) => {
      if (active) setFollowerCount(cnt);
    });
    return () => {
      active = false;
    };
  }, [pageSlug]);

  const handleToggleFollowSlugTarget = (targetSlug: string) => {
    const slug = targetSlug.toLowerCase();
    const willFollow = !followedSlugs.includes(slug);
    if (slug === pageSlug.toLowerCase()) {
      setFollowerCount((c) => Math.max(0, c + (willFollow ? 1 : -1)));
    }
    setFollowedSlugs((prev) => {
      const next = willFollow
        ? Array.from(new Set([...prev, slug]))
        : prev.filter((s) => s !== slug);
      localStore.setJson(storageKeys.followedSlugs, next);
      return next;
    });
    if (authUser) {
      toggleFollowSlug(authUser.id, slug, willFollow).catch(() => {});
    }
    triggerToast(
      willFollow
        ? `Tu gravites maintenant en retour autour de @${slug} !`
        : `Tu ne gravites plus autour de @${slug}.`
    );
  };

  const handleToggleFollow = () => {
    if (!authUser) return;
    const slug = pageSlug.toLowerCase();
    const willFollow = !isFollowingCurrent;
    setFollowerCount((c) => Math.max(0, c + (willFollow ? 1 : -1)));
    setFollowedSlugs((prev) => {
      const next = willFollow
        ? Array.from(new Set([...prev, slug]))
        : prev.filter((s) => s !== slug);
      localStore.setJson(storageKeys.followedSlugs, next);
      return next;
    });
    if (authUser) {
      toggleFollowSlug(authUser.id, slug, willFollow).catch(() => {});
    }
    triggerToast(
      willFollow
        ? ui.followed(creator.handle)
        : ui.unfollowed(creator.handle)
    );
  };

  return {
    followedSlugs,
    followerCount,
    setFollowerCount,
    followersList,
    setFollowersList,
    isFollowingCurrent,
    handleToggleFollowSlugTarget,
    handleToggleFollow,
  };
}

export type FollowsState = ReturnType<typeof useFollows>;
