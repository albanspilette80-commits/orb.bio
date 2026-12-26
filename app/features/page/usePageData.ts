import { useEffect, useRef, useState } from 'react';
import { loadPlanetClicks } from '../../lib/data/clicks';
import { startVisit } from '../../lib/data/events';
import { loadOrbPage, type OrbPageRow, recordPageView } from '../../lib/data/pages';
import { sessionStore, storageKeys } from '../../lib/storage';
import type { CreatorProfile, OrbPlan, Planet } from '../../lib/types';
import { isAboutPreview } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

interface PageDataParams {
  pageSlug: string;
  initialCreator: CreatorProfile;
  initialPlanets: Planet[];
  initialPage?: OrbPageRow;
  triggerToast: ShowToast;
}

/** Ce qui est enregistré d'une page, sans les clics : ils ont leur propre compteur. */
export const pageContent = (creator: CreatorProfile, planets: Planet[]) =>
  JSON.stringify([creator, planets.map((p) => ({ ...p, clicks: 0 }))]);

export function usePageData({ pageSlug, initialCreator, initialPlanets, initialPage, triggerToast }: PageDataParams) {
  const [creator, setCreator] = useState<CreatorProfile>(initialPage?.creator ?? initialCreator);
  const [planets, setPlanets] = useState<Planet[]>(initialPage?.planets ?? initialPlanets);
  const patchPlanet = (idx: number, patch: Partial<Planet> | ((item: Planet) => Partial<Planet>)): void =>
    setPlanets((prev) => prev.map((item, i) => (i === idx ? { ...item, ...(typeof patch === 'function' ? patch(item) : patch) } : item)));
  const [pageOwnerId, setPageOwnerId] = useState<string | null>(initialPage?.owner_id ?? null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const cloudLoadedRef = useRef<boolean>(false);
  /** Dernière version chargée ou envoyée : seul ce qui en diffère est à enregistrer. */
  const savedContentRef = useRef<string | null>(
    initialPage ? pageContent(initialPage.creator, initialPage.planets) : null
  );
  const [isPageReady, setIsPageReady] = useState(true);
  const [pagePlan, setPagePlan] = useState<OrbPlan>(initialPage?.plan ?? 'free');
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(initialPage?.trial_ends_at ?? null);
  const [pageViews, setPageViews] = useState<number>(initialPage?.page_views ?? 0);
  const [energyCount, setEnergyCount] = useState<number>(initialPage?.energy_count ?? 0);

  // Charger la config sauvegardée + les vrais compteurs de clics depuis Supabase
  useEffect(() => {
    let cancelled = false;
    cloudLoadedRef.current = false;
    savedContentRef.current = initialPage ? pageContent(initialPage.creator, initialPage.planets) : null;
    (async () => {
      let loadFailed = false;
      const [remotePage, remoteClicks] = await Promise.all([
        loadOrbPage(pageSlug, true).catch(() => {
          loadFailed = true;
          return null;
        }),
        loadPlanetClicks(pageSlug),
      ]);
      if (cancelled) return;
      if (loadFailed) {
        // Sans la version en ligne, une sauvegarde écraserait la vraie page
        setSaveStatus('error');
        triggerToast('Chargement incomplet — recharge la page avant de la modifier.');
      }
      if (remotePage) {
        const loadedPlanets = remotePage.planets.map((p) => ({
          ...p,
          clicks: remoteClicks[p.id] ?? p.clicks ?? 0,
        }));
        setPageOwnerId(remotePage.owner_id ?? null);
        setCreator(remotePage.creator);
        setPlanets(loadedPlanets);
        savedContentRef.current = pageContent(remotePage.creator, loadedPlanets);
        if (typeof remotePage.energy_count === 'number') {
          setEnergyCount(remotePage.energy_count);
        }
        if (typeof remotePage.page_views === 'number') {
          setPageViews(remotePage.page_views);
        }
        if (remotePage.plan) {
          setPagePlan(remotePage.plan);
        }
        if (remotePage.trial_ends_at !== undefined) {
          setTrialEndsAt(remotePage.trial_ends_at ?? null);
        }
      } else if (Object.keys(remoteClicks).length > 0) {
        setPlanets((prev) =>
          prev.map((p) => ({
            ...p,
            clicks: remoteClicks[p.id] ?? p.clicks ?? 0,
          }))
        );
      }
      cloudLoadedRef.current = !loadFailed;
      setIsPageReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [pageSlug, triggerToast]);

  useEffect(() => {
    const viewKey = storageKeys.pageViewed(pageSlug);
    if (!isAboutPreview() && !sessionStore.get(viewKey)) {
      sessionStore.set(viewKey, '1');
      startVisit(pageSlug);
      recordPageView(pageSlug).then((v) => {
        if (typeof v === 'number' && v > 0) setPageViews(v);
      });
    }
  }, [pageSlug]);

  return {
    creator,
    setCreator,
    planets,
    setPlanets,
    patchPlanet,
    pageOwnerId,
    setPageOwnerId,
    saveStatus,
    setSaveStatus,
    cloudLoadedRef,
    savedContentRef,
    isPageReady,
    setIsPageReady,
    pagePlan,
    setPagePlan,
    trialEndsAt,
    setTrialEndsAt,
    pageViews,
    setPageViews,
    energyCount,
    setEnergyCount,
  };
}

export type PageDataState = ReturnType<typeof usePageData>;
