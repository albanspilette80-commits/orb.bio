import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { listPublicOrbPages } from '../../lib/data/pages';
import { type ExplorerDomain, buildExplorerEntries, filterExplorerEntries } from '../../lib/explorer';
import type { CreatorProfile, Planet } from '../../lib/types';
import type { FollowsState } from '../follows/useFollows';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';

interface ExplorerParams {
  pageSlug: string;
  triggerToast: ShowToast;
  page: PageDataState;
  follows: FollowsState;
}

export function useExplorer({ pageSlug, triggerToast, page, follows }: ExplorerParams) {
  const { planets, creator } = page;
  const { followedSlugs } = follows;

  const router = useRouter();
  const [showConstellationModal, setShowConstellationModal] = useState(false);
  const [constellationQuery, setConstellationQuery] = useState('');
  const [constellationDomain, setConstellationDomain] = useState<ExplorerDomain>('all');
  const [constellationTab, setConstellationTab] = useState<'explore' | 'galaxy'>('explore');
  const [galaxyZoom, setGalaxyZoom] = useState(1);
  const [galaxyPan, setGalaxyPan] = useState({ x: 0, y: 0 });
  const galaxyDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [constellationSubdomain, setConstellationSubdomain] = useState<string | null>(null);
  const [remoteCreators, setRemoteCreators] = useState<
    Array<{ slug: string; creator: CreatorProfile; planets: Planet[] }>
  >([]);
  const [isLoadingCreators, setIsLoadingCreators] = useState(false);
  const remoteCreatorsLoadedRef = useRef(false);
  const deferredQuery = useDeferredValue(constellationQuery);

  // Raccourci clavier Ctrl+K / Cmd+K pour ouvrir la recherche de constellations
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowConstellationModal((prev) => !prev);
      } else if (e.key === 'Escape' && showConstellationModal) {
        setShowConstellationModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConstellationModal]);

  // Charger les pages publiques depuis Supabase à l'ouverture de la recherche
  useEffect(() => {
    if (!showConstellationModal || remoteCreatorsLoadedRef.current) return;
    remoteCreatorsLoadedRef.current = true;
    let active = true;
    setIsLoadingCreators(true);
    listPublicOrbPages()
      .then((rows) => {
        if (active && rows.length > 0) setRemoteCreators(rows);
      })
      .finally(() => {
        if (active) setIsLoadingCreators(false);
      });
    return () => {
      active = false;
    };
  }, [showConstellationModal]);

  const allExplorerEntries = useMemo(
    () => buildExplorerEntries({ pageSlug, planets, satellites: creator.satellites || [], pages: remoteCreators }),
    [pageSlug, planets, creator.satellites, remoteCreators]
  );
  const constellationEntries = useMemo(
    () =>
      filterExplorerEntries(allExplorerEntries, {
        domain: constellationDomain,
        subdomain: constellationSubdomain,
        query: deferredQuery,
        followedSlugs,
      }),
    [allExplorerEntries, constellationDomain, constellationSubdomain, deferredQuery, followedSlugs]
  );

  const resetExplorerFilters = () => {
    setConstellationQuery('');
    setConstellationDomain('all');
    setConstellationSubdomain(null);
  };

  const handleRandomCreator = () => {
    const candidates = constellationEntries.filter((e) => !e.isCurrent);
    if (candidates.length === 0) {
      triggerToast('Aucun autre créateur trouvé');
      return;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setShowConstellationModal(false);
    router.push(`/${pick.slug}`);
  };

  return {
    showConstellationModal,
    setShowConstellationModal,
    constellationQuery,
    setConstellationQuery,
    constellationDomain,
    setConstellationDomain,
    constellationTab,
    setConstellationTab,
    galaxyZoom,
    setGalaxyZoom,
    galaxyPan,
    setGalaxyPan,
    galaxyDragRef,
    constellationSubdomain,
    setConstellationSubdomain,
    isLoadingCreators,
    resetExplorerFilters,
    allExplorerEntries,
    constellationEntries,
    handleRandomCreator,
  };
}

export type ExplorerState = ReturnType<typeof useExplorer>;
