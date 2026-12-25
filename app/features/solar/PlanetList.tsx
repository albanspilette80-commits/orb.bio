import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { THEME_STYLES } from '../../lib/themes';
import type { AvatarState } from '../avatar/useAvatar';
import type { PageDataState } from '../page/usePageData';
import { PlanetOrbAvatar } from './PlanetOrbAvatar';
import type { PlanetViewState } from './usePlanetView';

interface PlanetListProps {
  page: PageDataState;
  avatar: AvatarState;
  planetView: PlanetViewState;
}

export function PlanetList({ page, avatar, planetView }: PlanetListProps) {
  const ui = useUi();
  const { creator } = page;
  const { hasValidAvatar, normalizedAvatarUrl, setAvatarError } = avatar;
  const { activePlanets, handleOpenPlanet, isPlanetLocked, getPlanetName } = planetView;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ transform: 'none' }}
      className="orb-editor-drawer relative z-20 self-center w-full max-w-md mx-auto my-auto max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-3xl bg-slate-950/92 backdrop-blur-md border border-cyan-400/35 p-5 space-y-4 shadow-2xl"
    >
      <div className="flex items-center gap-3 pb-3 border-b border-cyan-500/20">
        <div className="w-12 h-12 rounded-full bg-linear-to-br from-cyan-300 to-blue-600 p-0.5 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.35)]">
          <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-black text-xs text-cyan-300 overflow-hidden">
            {hasValidAvatar ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={normalizedAvatarUrl}
                alt={creator.handle}
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              creator.shortName
            )}
          </div>
        </div>
        <div className="min-w-0">
          <h1 className="font-bold text-base text-white truncate">{creator.handle}</h1>
          <p className="text-xs text-cyan-200/75 truncate">{creator.bio}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {activePlanets.map((planet) => {
          const style = THEME_STYLES[planet.theme];
          const pColor = style.badgeColor;
          const isLocked = isPlanetLocked(planet);
          return (
            <button
              key={`list-${planet.id}`}
              type="button"
              onClick={() => handleOpenPlanet(planet.id)}
              style={{
                borderColor: `${pColor}75`,
                background: `linear-gradient(145deg, ${pColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${pColor}12 100%)`,
                boxShadow: `0 0 18px ${pColor}28, inset 0 0 16px ${pColor}14`,
              }}
              className="w-full text-left rounded-2xl border hover:brightness-110 p-3 flex items-center justify-between gap-3 transition cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PlanetOrbAvatar
                  planet={planet}
                  size="md"
                  isLocked={isLocked}
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-white truncate">
                    {getPlanetName(planet)}
                  </div>
                  {!isLocked && (
                    <div className="text-xs text-cyan-200/70 truncate">
                      {translateContent(planet.subtitle, ui)}
                    </div>
                  )}
                </div>
              </div>
              <span className="text-cyan-300 text-sm shrink-0">→</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
