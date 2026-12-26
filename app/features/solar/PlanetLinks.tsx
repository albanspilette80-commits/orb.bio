import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { detectMusicPlatform, getDomainFromUrl } from '../../lib/media';
import { getPlanetLinks } from '../../lib/planets';
import type { Planet } from '../../lib/types';
import type { WarpState } from '../space/useWarp';
import { LinkBrandIcon } from './LinkBrandIcon';

interface PlanetLinksProps {
  planet: Planet;
  warp: WarpState;
}

export function PlanetLinks({ planet, warp }: PlanetLinksProps) {
  const ui = useUi();
  const { handleWarpToUrl } = warp;

  return (
    <div className="space-y-2.5">
      {getPlanetLinks(planet).map((lnk) => {
        const domain = getDomainFromUrl(lnk.url);
        const platform = detectMusicPlatform(lnk.url);
        return (
          <a
            key={lnk.id}
            href={lnk.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleWarpToUrl(e, lnk.url, planet.id, lnk.id)}
            className="group relative overflow-hidden w-full p-2.5 pr-3 rounded-2xl bg-linear-to-r from-cyan-500/35 via-sky-500/30 to-blue-600/40 hover:from-cyan-400/45 hover:via-sky-400/40 hover:to-blue-500/50 backdrop-blur-md border border-cyan-400/70 hover:border-cyan-200 text-white font-bold text-xs sm:text-sm flex items-center justify-between gap-3 transition-all shadow-[0_6px_24px_rgba(34,211,238,0.28)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-cyan-200/70 to-transparent"
            />
            <div className="flex items-center gap-3 min-w-0">
              <LinkBrandIcon domain={domain} url={lnk.url} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate leading-tight tracking-tight text-white">
                    {lnk.label ? translateContent(lnk.label, ui) : ui.openLink}
                  </span>
                  {platform && platform.name !== lnk.label && (
                    <span
                      style={{ backgroundColor: platform.color }}
                      className="px-1.5 py-0.5 rounded-md text-xs font-black text-slate-950 shrink-0 shadow-xs"
                    >
                      {platform.name}
                    </span>
                  )}
                </div>
                {domain && (
                  <div className="text-xs font-mono truncate mt-0.5 text-cyan-100/85">{domain}</div>
                )}
              </div>
            </div>
            <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 transition-transform group-hover:translate-x-0.5 bg-cyan-400/25 border border-cyan-200/50 text-white">
              →
            </span>
          </a>
        );
      })}
    </div>
  );
}
