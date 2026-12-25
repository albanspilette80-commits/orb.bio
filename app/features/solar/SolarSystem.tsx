import type { AuthState } from '../auth/useAuth';
import type { AvatarState } from '../avatar/useAvatar';
import type { ToursState } from '../onboarding/useTours';
import type { PageLook } from '../page/pageLook';
import type { PageDataState } from '../page/usePageData';
import type { RotatingNotesState } from '../page/useRotatingNotes';
import type { ProState } from '../pro/usePro';
import type { ClockState } from '../shell/useClock';
import type { PanelsState } from '../shell/usePanels';
import { CentralStar } from './CentralStar';
import { OrbitRings } from './OrbitRings';
import { PlanetButton } from './PlanetButton';
import { PlanetList } from './PlanetList';
import { PlanetOrbAvatar } from './PlanetOrbAvatar';
import { WelcomeNote } from './WelcomeNote';
import type { OrbitAnimationState } from './useOrbitAnimation';
import type { PlanetViewState } from './usePlanetView';

interface SolarSystemProps {
  pageSlug: string;
  panels: PanelsState;
  tours: ToursState;
  page: PageDataState;
  auth: AuthState;
  clock: ClockState;
  pro: ProState;
  notes: RotatingNotesState;
  avatar: AvatarState;
  planetView: PlanetViewState;
  orbit: OrbitAnimationState;
  look: PageLook;
}

export function SolarSystem({
  pageSlug,
  panels,
  tours,
  page,
  auth,
  clock,
  pro,
  notes,
  avatar,
  planetView,
  orbit,
  look,
}: SolarSystemProps) {
  const { dismissedHomeWelcome, onboardingStep, proTourStep } = tours;
  const { isPageReady } = page;
  const { authUser, showAuthModal } = auth;
  const { hasProAccess } = pro;
  const { activeNote } = notes;
  const { avatarAuraColor } = avatar;
  const { activePlanets, boutiquePlanets, handleOpenPlanet, isPlanetLocked, getPlanetName } = planetView;
  const { isListView, setIsListView, parallaxRef, solarSystemRef, orbitsReady, hoveredHud } = orbit;
  const { spaceStyle, accentColor } = look;

  return (
    <>
      {/* ZONE CENTRALE : SYSTÈME SOLAIRE CENTRÉ SUR MOBILE & PC */}
      <section
        onClick={() => {
          if (isListView) setIsListView(false);
        }}
        className={`relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-1 gap-3 sm:gap-2 min-h-0 ${
          panels.drawerMode === 'none' ? '' : 'xl:pr-[464px]'
        }`}
      >
        {!isPageReady ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/70 animate-spin" />
              <span className="w-10 h-10 rounded-full overflow-hidden shadow-[0_0_24px_#22d3ee] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/orb-icon.jpg"
                  alt="ORB"
                  className="w-full h-full object-cover scale-125 brightness-110 contrast-110"
                />
              </span>
            </div>
          </div>
        ) : !isListView ? (
          <>
            <h1 className="sr-only">{page.creator.handle}</h1>
            {(activeNote ||
              (pageSlug === 'home' &&
                !authUser &&
                !dismissedHomeWelcome &&
                onboardingStep === null &&
                !showAuthModal)) && (
              <WelcomeNote pageSlug={pageSlug} tours={tours} auth={auth} notes={notes} look={look} />
            )}

            <div
              ref={parallaxRef}
              style={{ transition: 'transform 120ms ease-out' }}
              className="flex items-center justify-center shrink-0 my-1"
            >
              <div
                ref={solarSystemRef}
                className={`relative flex items-center justify-center w-[20rem] h-[20rem] sm:w-[clamp(24rem,62vw,38rem)] sm:h-[clamp(17.5rem,48dvh,26.5rem)] shrink-0 transition-opacity duration-200 ${
                  orbitsReady ? 'opacity-100' : 'opacity-0'
                } ${
                  onboardingStep === 1 || onboardingStep === 2 || onboardingStep === 8
                    ? 'rounded-full ring-2 ring-cyan-300/80 shadow-[0_0_45px_rgba(34,211,238,0.35)]'
                    : proTourStep === 4
                      ? 'rounded-full ring-2 ring-amber-300/85 shadow-[0_0_45px_rgba(245,158,11,0.4)]'
                      : ''
                }`}
              >
                <div
                  style={{
                    background: `radial-gradient(circle, ${avatarAuraColor || `${spaceStyle.starAccent}2e`} 0%, transparent 70%)`,
                  }}
                  className="nebula-breath absolute w-4/5 h-4/5 rounded-full pointer-events-none"
                />

                {hoveredHud && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-cyan-400/45 font-mono text-xs font-bold text-cyan-200 whitespace-nowrap shadow-md pointer-events-none">
                    {hoveredHud}
                  </div>
                )}

                {/* ANNEAUX D'ORBITES SVG HAUTE PRÉCISION */}
                <OrbitRings planetView={planetView} orbit={orbit} />

                {/* PLANÈTES EN MOUVEMENT GPU (translate3d) */}
                {activePlanets.map((planet, pIdx) => (
                  <PlanetButton
                    key={planet.id}
                    planet={planet}
                    pIdx={pIdx}
                    clock={clock}
                    planetView={planetView}
                    orbit={orbit}
                  />
                ))}

                {/* ÉTOILE CENTRALE (RENDU 3D + 12 FORMES & EFFETS STELLAIRES + PILULE NOM HORIZONTALE) */}
                <CentralStar panels={panels} page={page} avatar={avatar} orbit={orbit} look={look} />
              </div>
            </div>

            {/* BOUTIQUE XXL UNIQUEMENT (SI DÉTECTÉE + ACCÈS PRO) */}
            {hasProAccess && boutiquePlanets.length > 0 && (
              <div className="w-full max-w-4xl mx-auto mt-13 sm:mt-14 flex flex-wrap justify-center gap-2 sm:gap-2.5">
                {boutiquePlanets.map((planet) => {
                  const boutiqueWidth = boutiquePlanets.length > 1 ? 'w-[47%] sm:w-80' : 'w-[82%] sm:w-96';

                  return (
                    <button
                      key={`pill-${planet.id}`}
                      type="button"
                      onClick={() => handleOpenPlanet(planet.id)}
                      style={{
                        borderColor: accentColor,
                        willChange: 'transform',
                        backfaceVisibility: 'hidden',
                      }}
                      className={`${boutiqueWidth} relative overflow-hidden text-base sm:text-base lg:text-lg tracking-wide font-extrabold px-4 sm:px-5 py-2.5 sm:py-2.5 rounded-2xl bg-slate-900/95 hover:bg-cyan-950 text-white border-2 border-solid ring-1 ring-white/15 hover:border-white shadow-lg transition cursor-pointer flex items-center justify-center gap-2 sm:gap-2.5`}
                    >
                      <span
                        className="holo-shimmer absolute inset-y-0 w-16 bg-linear-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                        aria-hidden="true"
                      />
                      <PlanetOrbAvatar planet={planet} size="sm" isLocked={isPlanetLocked(planet)} />
                      <span className="truncate">{getPlanetName(planet)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* VUE LISTE MOBILE & PC (PARFAITEMENT DROITE, CENTRÉE ET SCROLLABLE) */
          <PlanetList page={page} avatar={avatar} planetView={planetView} />
        )}
      </section>
    </>
  );
}
