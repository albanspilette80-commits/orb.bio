import { useUi } from '../../lib/i18n/useUi';
import type { AvatarState } from '../avatar/useAvatar';
import type { PageLook } from '../page/pageLook';
import type { PageDataState } from '../page/usePageData';
import type { PanelsState } from '../shell/usePanels';
import { StarShapeEffects } from './StarShapeEffects';
import type { OrbitAnimationState } from './useOrbitAnimation';

interface CentralStarProps {
  panels: PanelsState;
  page: PageDataState;
  avatar: AvatarState;
  orbit: OrbitAnimationState;
  look: PageLook;
}

export function CentralStar({ panels, page, avatar, orbit, look }: CentralStarProps) {
  const ui = useUi();
  const { setShowCreatorModal } = panels;
  const { creator } = page;
  const { hasValidAvatar, normalizedAvatarUrl, setAvatarError } = avatar;
  const {} = orbit;
  const { accentColor, spaceStyle, bpmSeconds } = look;

  return (
    <button
      type="button"
      onClick={() => {
        setShowCreatorModal(true);
      }}
      aria-label={ui.profileOf(creator.handle)}
      className="relative z-30 w-[70px] h-[70px] sm:w-[88px] sm:h-[88px] flex items-center justify-center cursor-pointer group focus:outline-none"
    >
      {/* HALO CORONAL AMBIANT (COMMUN À TOUTES LES FORMES) */}
      <span
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle, ${accentColor}66 0%, ${accentColor}1f 46%, transparent 74%)`,
        }}
        className="absolute -inset-6 rounded-full blur-md opacity-80 group-hover:opacity-100 group-hover:scale-115 transition-all duration-500 pointer-events-none"
      />

      <StarShapeEffects page={page} look={look} />

      {/* CORPS PRINCIPAL DE L'ÉTOILE (BPM + FORME GÉOMÉTRIQUE + ÉCLAIRAGE 3D) */}
      <div
        style={{
          background:
            creator.starShape === 'blackhole'
              ? 'radial-gradient(circle, #020617 55%, #0f172a 85%, #ffffff 100%)'
              : spaceStyle.starBg,
          boxShadow: spaceStyle.starGlow,
          animationDuration: `${bpmSeconds}s`,
        }}
        className={`bpm-star relative z-10 w-full h-full ${
          creator.starShape === 'diamond' ? 'rounded-2xl rotate-45 scale-[0.88]' : 'rounded-full'
        } ring-1 ring-white/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}
      >
        {/* COURONNE SOLAIRE POINTILLÉE + MICRO-ÉTOILE COMPAGNE */}
        {creator.starShape !== 'eclipse' && creator.starShape !== 'blackhole' && (
          <span
            style={{ borderColor: `${accentColor}70` }}
            className={`absolute -inset-2 ${
              creator.starShape === 'diamond' ? 'rounded-2xl' : 'rounded-full'
            } border border-dashed animate-spin pointer-events-none`}
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: '#ffffff', boxShadow: `0 0 6px ${accentColor}` }}
              className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
            />
          </span>
        )}
        {creator.starShape === 'double-ring' && (
          <span
            style={{
              width: '138%',
              height: '138%',
              borderColor: `${accentColor}88`,
            }}
            className="moon-ring-reverse pointer-events-none"
          />
        )}

        {/* CŒUR DE L'ÉTOILE (AVATAR / INITIALES + REFLET 3D FRESNEL) */}
        <div
          style={{
            width: '86%',
            height: '86%',
            borderColor: accentColor,
          }}
          className={`relative ${
            creator.starShape === 'diamond' ? 'rounded-xl -rotate-45' : 'rounded-full'
          } bg-slate-950 border flex items-center justify-center overflow-hidden`}
        >
          {hasValidAvatar ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={normalizedAvatarUrl}
                src={normalizedAvatarUrl}
                alt={creator.handle}
                decoding="async"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
              <span
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.24) 0%, transparent 55%)',
                  boxShadow: `inset 0 0 12px ${spaceStyle.starAccent}66`,
                }}
              />
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.22) 0%, transparent 60%)',
                }}
                className="absolute inset-0 pointer-events-none"
              />
              <span
                className={`relative z-10 text-xs sm:text-sm leading-none font-black tracking-wider ${spaceStyle.starText}`}
              >
                {creator.shortName}
              </span>
            </>
          )}
        </div>
      </div>

      {/* PILULE NOM DU CRÉATEUR (TOUJOURS BIEN DROITE ET CENTRÉE) */}
      <span
        className={`absolute top-full left-1/2 -translate-x-1/2 mt-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/92 backdrop-blur-md border ${spaceStyle.starBorder} group-hover:border-white/60 text-xs font-bold text-white whitespace-nowrap shadow-[0_4px_16px_rgba(0,0,0,0.65)] max-w-[160px] sm:max-w-[210px] flex items-center gap-1.5 transition-colors pointer-events-none`}
      >
        <span className="truncate">{creator.handle}</span>
      </span>
    </button>
  );
}
