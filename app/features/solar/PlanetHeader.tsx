import { copyToClipboard } from '../../lib/browser';
import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import type { Planet } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import { PlanetOrbAvatar } from './PlanetOrbAvatar';
import type { PlanetViewState } from './usePlanetView';

interface PlanetHeaderProps {
  planet: Planet;
  triggerToast: ShowToast;
  panels: PanelsState;
  page: PageDataState;
  planetView: PlanetViewState;
}

export function PlanetHeader({ planet, triggerToast, panels, page, planetView }: PlanetHeaderProps) {
  const ui = useUi();
  const { setSelectedPlanetId } = panels;
  const { creator } = page;
  const { unlockedIds } = planetView;

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <PlanetOrbAvatar
          planet={planet}
          size="lg"
          isLocked={Boolean(planet.secretCode && !unlockedIds[planet.id])}
        />
        <div>
          <h2 className="font-bold text-lg text-white leading-tight">{translateContent(planet.label, ui)}</h2>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={async () => {
            const shareUrl = `${window.location.origin}${window.location.pathname}?planet=${encodeURIComponent(planet.id)}`;
            try {
              if (navigator.share) {
                await navigator.share({
                  title: `${creator.handle} — ${planet.label}`,
                  url: shareUrl,
                });
                return;
              }
            } catch {
              /* utilisateur a annulé le partage natif */
            }
            copyToClipboard(shareUrl);
            triggerToast(`Lien direct vers « ${planet.label} » copié !`);
          }}
          title="Partager un lien direct vers cette planète"
          className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-semibold cursor-pointer"
        >
          {ui.share}
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlanetId(null)}
          className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
