import { useEffect, useRef, useState } from 'react';
import { copyToClipboard, downloadFile } from '../../lib/browser';
import { buildVCard } from '../../lib/contact';
import { trackEvent } from '../../lib/data/events';
import { useUi } from '../../lib/i18n/useUi';
import { pageAddress } from '../../lib/site';
import { drawStoryCard } from '../../lib/storyCard';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';
import type { PlanetViewState } from '../solar/usePlanetView';

interface ShareParams {
  pageSlug: string;
  accentColor: string;
  triggerToast: ShowToast;
  page: PageDataState;
  planetView: PlanetViewState;
}

export function useShare({ pageSlug, accentColor, triggerToast, page, planetView }: ShareParams) {
  const ui = useUi();
  const { creator } = page;
  const { activePlanets } = planetView;

  const [storyCardBusy, setStoryCardBusy] = useState(false);
  const [storyCardMsg, setStoryCardMsg] = useState<string | null>(null);
  const storyMsgTimerRef = useRef<number | null>(null);
  const pageUrl = `https://${pageAddress(pageSlug)}`;

  const showStoryCardMsg = (msg: string | null, clearAfterMs?: number) => {
    if (storyMsgTimerRef.current !== null) {
      window.clearTimeout(storyMsgTimerRef.current);
      storyMsgTimerRef.current = null;
    }
    setStoryCardMsg(msg);
    if (msg && clearAfterMs) {
      storyMsgTimerRef.current = window.setTimeout(() => {
        setStoryCardMsg(null);
        storyMsgTimerRef.current = null;
      }, clearAfterMs);
    }
  };

  useEffect(
    () => () => {
      if (storyMsgTimerRef.current !== null) {
        window.clearTimeout(storyMsgTimerRef.current);
      }
    },
    []
  );

  const handleDownloadVCard = () => {
    const { fileName, fullName, content } = buildVCard(creator, pageSlug);
    downloadFile(content, fileName, 'text/vcard;charset=utf-8');
    trackEvent(pageSlug, 'contact', { linkId: 'vcard' });
    triggerToast(ui.contactSaved(fullName));
  };

  const handleShareProfile = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${creator.handle} — ORB`,
          text: creator.bio,
          url: pageUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    handleCopyUrl();
  };

  const handleCopyUrl = () => {
    copyToClipboard(pageUrl);
    triggerToast(ui.linkCopied(pageAddress(pageSlug)));
  };

  const handleExportStoryCard = async () => {
    if (storyCardBusy) return;
    setStoryCardBusy(true);
    showStoryCardMsg(null);
    try {
      const urlText = pageAddress(pageSlug);
      const canvas = drawStoryCard({ creator, planets: activePlanets, accentColor, urlText });
      const fileName = `orb-bio-carte-story-${pageSlug}.png`;
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Canvas indisponible');

      const file = new File([blob], fileName, { type: 'image/png' });
      const isMobileDevice =
        typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const canNativeShare =
        isMobileDevice &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if (canNativeShare) {
        try {
          await navigator.share({
            title: `${creator.handle} · ORB`,
            text: `Explore mon système solaire sur ${urlText}`,
            files: [file],
          });
          showStoryCardMsg('Carte Story partagée ✓', 3500);
        } catch (shareErr) {
          const errName = shareErr instanceof Error ? shareErr.name : '';
          // Si l'utilisateur ferme ou annule la feuille de partage, on ne force pas un téléchargement
          if (errName === 'AbortError' || errName === 'NotAllowedError') {
            showStoryCardMsg(null);
          } else {
            downloadFile(blob, fileName, 'image/png');
            showStoryCardMsg('Carte Story prête ✓', 3500);
          }
        }
      } else {
        downloadFile(blob, fileName, 'image/png');
        showStoryCardMsg('Carte Story téléchargée ✓', 3500);
      }
    } catch {
      showStoryCardMsg('Réessaie dans un instant', 2500);
    } finally {
      setStoryCardBusy(false);
    }
  };

  return {
    storyCardBusy,
    storyCardMsg,
    handleDownloadVCard,
    handleShareProfile,
    handleCopyUrl,
    handleExportStoryCard,
  };
}

export type ShareState = ReturnType<typeof useShare>;
