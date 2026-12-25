import { useState } from 'react';
import { copyToClipboard, downloadFile } from '../../lib/browser';
import { buildVCard } from '../../lib/contact';
import { useUi } from '../../lib/i18n/useUi';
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

  const handleDownloadVCard = () => {
    const { fileName, fullName, content } = buildVCard(creator, pageSlug);
    downloadFile(content, fileName, 'text/vcard;charset=utf-8');
    triggerToast(ui.contactSaved(fullName));
  };

  const handleShareProfile = async () => {
    const shareUrl = getCleanPublicUrl();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${creator.handle} — ORB`,
          text: creator.bio,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    handleCopyUrl();
  };

  const getCleanPublicUrl = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('admin');
      return url.toString();
    }
    return `https://${creator.profileUrl}`;
  };

  const handleCopyUrl = () => {
    const cleanUrl = getCleanPublicUrl();
    copyToClipboard(cleanUrl);
    triggerToast(ui.linkCopied(cleanUrl.replace(/^https?:\/\//, '')));
  };

  const handleExportStoryCard = async () => {
    if (storyCardBusy) return;
    setStoryCardBusy(true);
    setStoryCardMsg(null);
    try {
      const urlText = `orb.bio/${pageSlug === 'home' ? '' : pageSlug}`;
      const canvas = drawStoryCard({ creator, planets: activePlanets, accentColor, urlText });
      const fileName = `orb-bio-carte-story-${pageSlug}.png`;
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Canvas indisponible');

      const file = new File([blob], fileName, { type: 'image/png' });
      const canNativeShare =
        typeof navigator !== 'undefined' &&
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
          setStoryCardMsg('Carte Story partagée ✓');
        } catch (shareErr) {
          const errName = shareErr instanceof Error ? shareErr.name : '';
          // Si l'utilisateur ferme ou annule la feuille de partage, on ne force pas un téléchargement
          if (errName === 'AbortError' || errName === 'NotAllowedError') {
            setStoryCardMsg(null);
          } else {
            downloadFile(blob, fileName, 'image/png');
            setStoryCardMsg('Carte Story prête ✓');
          }
        }
      } else {
        downloadFile(blob, fileName, 'image/png');
        setStoryCardMsg('Carte Story téléchargée ✓');
      }
      setTimeout(() => setStoryCardMsg(null), 3500);
    } catch {
      setStoryCardMsg('Réessaie dans un instant');
      setTimeout(() => setStoryCardMsg(null), 2500);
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
