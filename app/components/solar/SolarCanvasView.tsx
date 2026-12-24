// @ts-nocheck
'use client';

import React from 'react';
import { PlanetIcon } from '../solar/PlanetIcon';
import { THEME_STYLES, getPlanetOrbitEmojis } from '../../orbitData';
import { getSafeOrbitGeometry, formatCountdown, isBoutiquePlanet } from '../../lib/mediaEmbed';
export function SolarCanvasView({ ctx }: { ctx: Record<string, unknown> }) {
  const {
    pageSlug,
    creator,
    setAvatarError,
    authUser,
    authChecked,
    showAuthModal,
    setShowAuthModal,
    onboardingStep,
    proTourStep,
    dismissedHomeWelcome,
    setDismissedHomeWelcome,
    isPageReady,
    isListView,
    setIsListView,
    setShowCreatorModal,
    nowMs,
    parallaxRef,
    unlockedIds,
    hoveredHud,
    setHoveredHud,
    avatarAuraColor,
    notePhase,
    starFlash,
    slowMoActiveRef,
    hoveredPlanetIdRef,
    hoveredPlanetId,
    setHoveredPlanetId,
    gravityLineRef,
    solarSystemRef,
    orbitsReady,
    planetRefs,
    hasProAccess,
    handleOpenPlanet,
    notesList,
    normalizedAvatarUrl,
    hasValidAvatar,
    spaceStyle,
    accentColor,
    activeNote,
    bpmSeconds,
    activePlanets,
    boutiquePlanets
  } = ctx;

  return (
    <>
      {/* ZONE CENTRALE : SYSTÈME SOLAIRE CENTRÉ SUR MOBILE & PC */}
      <section
        onClick={() => {
          if (isListView) setIsListView(false);
        }}
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-1 gap-3 sm:gap-2 min-h-0"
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
            {(activeNote || (pageSlug === 'home' && !authUser && !dismissedHomeWelcome && onboardingStep === null && !showAuthModal)) && (
              <div className="absolute top-4 sm:top-8 inset-x-0 z-20 pointer-events-none flex flex-col items-center justify-center gap-1.5 px-3">
                {activeNote ? (
                  <div
                    style={{
                      borderColor: `${accentColor}45`,
                      ...(notesList.length > 1
                        ? {
                            opacity: notePhase === 'leaving' ? 0 : 1,
                            transform: notePhase === 'leaving' ? 'scale(0.92)' : 'scale(1)',
                            filter: notePhase === 'leaving' ? 'blur(4px)' : 'blur(0px)',
                            transition:
                              'opacity 460ms ease, transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 460ms ease',
                          }
                        : {}),
                    }}
                    className={`${
                      notesList.length === 1 ? 'capsule-breath' : ''
                    } ${pageSlug === 'home' ? 'hidden sm:flex' : 'flex'} pointer-events-auto max-w-xs sm:max-w-sm px-3 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border text-[11px] text-cyan-100/90 shadow-sm items-center gap-1.5`}
                  >
                    <span className="shrink-0">💭</span>
                    <span className="truncate">{activeNote}</span>
                  </div>
                ) : null}

                {pageSlug === 'home' && authChecked && !authUser && !dismissedHomeWelcome && onboardingStep === null && !showAuthModal && (
                  <div className="pointer-events-auto flex items-center gap-2 max-w-xs sm:max-w-md rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-cyan-400/45 px-3 py-1.5 shadow-[0_0_24px_rgba(34,211,238,0.2)]">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-extrabold text-white">✦ Bienvenue sur ORB</span>
                      <span className="text-[10px] text-cyan-200/85 ml-1.5 hidden sm:inline">
                        Crée ton système solaire gratuitement.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="px-2.5 py-1 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
                    >
                      Se connecter
                    </button>
                    <button
                      type="button"
                      onClick={() => setDismissedHomeWelcome(true)}
                      aria-label="Fermer le message de bienvenue"
                      className="text-slate-400 hover:text-white text-[11px] px-0.5 cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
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
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-cyan-400/45 font-mono text-[10px] font-bold text-cyan-200 whitespace-nowrap shadow-md pointer-events-none">
                  {hoveredHud}
                </div>
              )}

              {/* ANNEAUX D'ORBITES SVG HAUTE PRÉCISION */}
              <svg
                viewBox="0 0 400 400"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  {/* #1 Dégradé 3D avant/arrière : haut discret (0.14), bas lumineux (0.55) */}
                  <linearGradient id="orbit-depth-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.14" />
                    <stop offset="50%" stopColor="#e2e8f0" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.58" />
                  </linearGradient>
                  <linearGradient id="orbit-depth-grad-active" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                <line
                  ref={gravityLineRef}
                  x1="200"
                  y1="200"
                  x2="200"
                  y2="200"
                  stroke="#00f0ff"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  style={{ opacity: 0, transition: 'opacity 180ms ease' }}
                />
                {activePlanets.map((planet) => {
                  const { rx, ry, cometShift } = getSafeOrbitGeometry(planet);
                  const cx = 200 + cometShift;
                  const isHoveredOrbit = hoveredPlanetId === planet.id;
                  const isDimmedOrbit = Boolean(hoveredPlanetId && !isHoveredOrbit);

                  return (
                    <g
                      key={`ring-${planet.id}`}
                      transform={`rotate(${planet.orbitTilt} 200 200)`}
                      style={{
                        opacity: isDimmedOrbit ? 0.35 : 1,
                        transition: 'opacity 200ms ease',
                      }}
                    >
                      {/* Fil de lumière continu 3D (ultra-léger, 0 tirets/points) */}
                      <ellipse
                        cx={cx}
                        cy="200"
                        rx={rx}
                        ry={ry}
                        fill="none"
                        stroke={isHoveredOrbit ? 'url(#orbit-depth-grad-active)' : 'url(#orbit-depth-grad)'}
                        strokeWidth={isHoveredOrbit ? '1.75' : '1.1'}
                        vectorEffect="non-scaling-stroke"
                      />
                      {isHoveredOrbit && (
                        <ellipse
                          cx={cx}
                          cy="200"
                          rx={rx}
                          ry={ry}
                          fill="none"
                          stroke="#e0f2fe"
                          strokeOpacity="0.28"
                          strokeWidth="5"
                          vectorEffect="non-scaling-stroke"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* PLANÈTES EN MOUVEMENT GPU (translate3d) */}
              {activePlanets.map((planet, pIdx) => {
                const style = THEME_STYLES[planet.theme];
                const isLocked = Boolean(planet.secretCode && !unlockedIds[planet.id]);
                const hudText = `ORB-0${pIdx + 1} • ${planet.orbitPercent} UA`;

                return (
                  <button
                    key={planet.id}
                    ref={(el) => {
                      planetRefs.current[planet.id] = el;
                    }}
                    type="button"
                    onClick={(e) => handleOpenPlanet(planet.id, e)}
                    onPointerEnter={() => {
                      slowMoActiveRef.current = true;
                      hoveredPlanetIdRef.current = planet.id;
                      setHoveredPlanetId(planet.id);
                      setHoveredHud(hudText);
                    }}
                    onPointerLeave={() => {
                      slowMoActiveRef.current = false;
                      hoveredPlanetIdRef.current = null;
                      setHoveredPlanetId(null);
                      setHoveredHud(null);
                    }}
                    onTouchStart={() => {
                      slowMoActiveRef.current = true;
                      hoveredPlanetIdRef.current = planet.id;
                      setHoveredPlanetId(planet.id);
                      setHoveredHud(hudText);
                    }}
                    onTouchEnd={() => {
                      slowMoActiveRef.current = false;
                      hoveredPlanetIdRef.current = null;
                      setHoveredPlanetId(null);
                      setHoveredHud(null);
                    }}
                    aria-label={isLocked ? 'Planète secrète' : planet.label}
                    style={{
                      left: '50%',
                      top: '50%',
                      willChange: 'transform',
                    }}
                    className="planet-orb-btn absolute w-9 h-9 sm:w-10 sm:h-10 z-20 group cursor-pointer focus:outline-none touch-manipulation opacity-100"
                  >
                    <div
                      style={
                        isLocked
                          ? {
                              background:
                                'radial-gradient(circle at 35% 35%, #27272a 0%, #09090b 75%, #000000 100%)',
                              boxShadow: '0 0 18px rgba(168, 85, 247, 0.75), inset 0 0 8px rgba(255,255,255,0.18)',
                            }
                          : {
                              background: style.sphereBg,
                              boxShadow: style.glow,
                            }
                      }
                      className="relative w-full h-full rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-115 group-active:scale-95"
                    >
                      {/* Contour atmosphérique Fresnel 3D épuré */}
                      {!isLocked && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/25"
                        />
                      )}
                      {/* Double anneau Saturne bleuté sur les planètes avec signal pulsar */}
                      {!isLocked && planet.isFeatured ? (
                        <>
                          <span
                            aria-hidden="true"
                            style={{
                              transform: 'rotate(-22deg) scaleY(0.32)',
                              borderColor: 'rgba(56, 189, 248, 0.9)',
                              boxShadow: '0 0 12px rgba(56, 189, 248, 0.7), inset 0 0 6px rgba(186, 230, 253, 0.5)',
                            }}
                            className="pointer-events-none absolute -inset-3 rounded-full border-[2.5px]"
                          />
                          <span
                            aria-hidden="true"
                            style={{
                              transform: 'rotate(-22deg) scaleY(0.32)',
                              borderColor: 'rgba(125, 211, 252, 0.65)',
                              boxShadow: '0 0 14px rgba(14, 165, 233, 0.5)',
                            }}
                            className="pointer-events-none absolute -inset-5 rounded-full border-[1.5px]"
                          />
                        </>
                      ) : !isLocked && (isBoutiquePlanet(planet) || planet.theme === 'amber') ? (
                        <span
                          aria-hidden="true"
                          style={{
                            transform: 'rotate(-22deg) scaleY(0.32)',
                            borderColor: planet.theme === 'amber' ? 'rgba(253, 224, 71, 0.78)' : 'rgba(103, 232, 249, 0.75)',
                            boxShadow:
                              planet.theme === 'amber'
                                ? '0 0 10px rgba(251, 191, 36, 0.55)'
                                : '0 0 10px rgba(34, 211, 238, 0.55)',
                          }}
                          className="pointer-events-none absolute -inset-3.5 rounded-full border-[2.5px]"
                        />
                      ) : null}
                      {planet.isFeatured && (
                        <>
                          <span className="featured-sonar w-full h-full" />
                          <span
                            className="featured-sonar w-full h-full"
                            style={{ animationDelay: '0.9s' }}
                          />
                        </>
                      )}
                      {Boolean(planet.releaseDate) && (
                        <>
                          <span
                            aria-hidden="true"
                            className="meteor-shockwave pointer-events-none absolute inset-0 rounded-full border-2 border-orange-400/90 shadow-[0_0_14px_rgba(249,115,22,0.85)]"
                          />
                          <span
                            aria-hidden="true"
                            style={{ animationDelay: '0.75s' }}
                            className="meteor-shockwave pointer-events-none absolute inset-0 rounded-full border border-amber-300/80"
                          />
                          <span
                            aria-hidden="true"
                            className="meteor-corona pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-amber-300/90 shadow-[0_0_12px_rgba(251,146,60,0.65)]"
                          />
                        </>
                      )}
                      {/* Effet personnalisé choisi pour la planète (mêmes effets que l'Étoile) */}
                      {!isLocked && planet.planetEffect === 'pulsar' && (
                        <>
                          <span aria-hidden="true" style={{ borderColor: `${style.badgeColor}aa` }} className="star-pulsar-ring absolute inset-0 rounded-full border-2 pointer-events-none" />
                          <span aria-hidden="true" style={{ borderColor: `${style.badgeColor}66` }} className="star-pulsar-ring-delayed absolute inset-0 rounded-full border pointer-events-none" />
                        </>
                      )}
                      {!isLocked && planet.planetEffect === 'supernova' && (
                        <>
                          <span aria-hidden="true" style={{ background: `linear-gradient(90deg, transparent, ${style.badgeColor}, #ffffff, ${style.badgeColor}, transparent)` }} className="star-flare-beam absolute w-[210%] h-[1.5px] rounded-full pointer-events-none" />
                          <span aria-hidden="true" style={{ background: `linear-gradient(180deg, transparent, ${style.badgeColor}, #ffffff, ${style.badgeColor}, transparent)` }} className="star-flare-beam absolute h-[210%] w-[1.5px] rounded-full pointer-events-none" />
                        </>
                      )}
                      {!isLocked && planet.planetEffect === 'saturn' && (
                        <span aria-hidden="true" style={{ transform: 'rotate(-22deg) scaleY(0.32)', borderColor: `${style.badgeColor}cc`, boxShadow: `0 0 12px ${style.badgeColor}77` }} className="absolute -inset-4 rounded-full border-2 pointer-events-none" />
                      )}
                      {!isLocked && planet.planetEffect === 'gyroscope' && (
                        <>
                          <span aria-hidden="true" style={{ transform: 'rotate(32deg) scaleY(0.36)', borderColor: `${style.badgeColor}cc`, boxShadow: `0 0 10px ${style.badgeColor}66` }} className="absolute -inset-3.5 rounded-full border-[1.5px] pointer-events-none" />
                          <span aria-hidden="true" style={{ transform: 'rotate(-32deg) scaleY(0.36)', borderColor: 'rgba(255,255,255,0.8)', boxShadow: `0 0 8px ${style.badgeColor}55` }} className="absolute -inset-3.5 rounded-full border-[1.5px] pointer-events-none" />
                        </>
                      )}
                      {!isLocked && planet.planetEffect === 'portal' && (
                        <span aria-hidden="true" style={{ background: `conic-gradient(from 0deg, transparent, ${style.badgeColor}cc, #ffffff, transparent)` }} className="star-vortex-ring absolute -inset-2.5 rounded-full blur-[2px] opacity-85 pointer-events-none" />
                      )}
                      {!isLocked && planet.planetEffect === 'blackhole' && (
                        <span aria-hidden="true" style={{ background: `conic-gradient(from 0deg, transparent, ${style.badgeColor}cc, #ffffff, transparent)` }} className="star-accretion-spin absolute -inset-2 rounded-full blur-[1.5px] opacity-90 pointer-events-none" />
                      )}
                      {!isLocked && planet.planetEffect === 'double-ring' && (
                        <>
                          <span aria-hidden="true" style={{ transform: 'rotate(-20deg) scaleY(0.34)', borderColor: `${style.badgeColor}cc` }} className="absolute -inset-3 rounded-full border-[1.5px] pointer-events-none" />
                          <span aria-hidden="true" style={{ transform: 'rotate(-20deg) scaleY(0.34)', borderColor: 'rgba(255,255,255,0.65)' }} className="absolute -inset-4.5 rounded-full border pointer-events-none" />
                        </>
                      )}
                      {!isLocked && planet.planetEffect === 'eclipse' && (
                        <span aria-hidden="true" style={{ boxShadow: `inset 3px 0 6px -1px #ffffff, -2px 0 12px ${style.badgeColor}`, animationDuration: '10s' }} className="absolute -inset-1 rounded-full border border-white/60 animate-spin pointer-events-none" />
                      )}

                      {/* Effets signature par thème (arrangements 3D lisses inspirés de Prisme, 0 pointillé) */}
                      {(!planet.planetEffect || planet.planetEffect === 'auto') && (
                        <>
                          {planet.theme === 'emerald' && (
                            <>
                              <span className="wave-ring w-full h-full" />
                              <span className="wave-ring w-full h-full" style={{ animationDelay: '1.2s' }} />
                            </>
                          )}

                          {planet.theme === 'royal' && (
                            <span
                              style={{
                                width: '158%',
                                height: '158%',
                                borderStyle: 'solid',
                                borderColor: 'rgba(216, 180, 254, 0.45)',
                                boxShadow: '0 0 8px rgba(192, 132, 252, 0.3)',
                              }}
                              className="moon-ring"
                            >
                              <span
                                style={{
                                  background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #f0abfc 45%, #7c3aed 100%)',
                                  boxShadow: '0 0 10px #e879f9, 0 0 4px #ffffff',
                                }}
                                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
                              />
                            </span>
                          )}

                          {planet.theme === 'cyber' && (
                            <span
                              style={{
                                width: '152%',
                                height: '152%',
                                borderStyle: 'solid',
                                borderColor: 'rgba(56, 189, 248, 0.42)',
                                boxShadow: '0 0 8px rgba(56, 189, 248, 0.25)',
                              }}
                              className="moon-ring-reverse"
                            >
                              <span
                                style={{
                                  background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #7dd3fc 50%, #0284c7 100%)',
                                  boxShadow: '0 0 8px #38bdf8, 0 0 4px #ffffff',
                                }}
                                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                              />
                            </span>
                          )}

                          {planet.theme === 'vinyl' && (
                            <span
                              aria-hidden="true"
                              style={{
                                borderTopColor: '#fbbf24',
                                borderBottomColor: '#f97316',
                                borderLeftColor: 'rgba(251, 191, 36, 0.2)',
                                borderRightColor: 'rgba(249, 115, 22, 0.2)',
                                boxShadow: '0 0 12px rgba(249, 115, 22, 0.55)',
                                animationDuration: '6.5s',
                              }}
                              className="absolute -inset-2 rounded-full border-2 animate-spin pointer-events-none"
                            />
                          )}

                          {planet.theme === 'eclipse' && (
                            <span
                              aria-hidden="true"
                              style={{
                                boxShadow:
                                  'inset 2.5px 0 3px 0 #ffffff, -2px 0 10px rgba(249,115,22,1), -1px 0 4px #ffffff',
                                animationDuration: '10s',
                              }}
                              className="absolute inset-0 rounded-full border-[1.5px] border-white/95 animate-spin pointer-events-none"
                            />
                          )}

                          {planet.theme === 'crimson' && (
                            <span
                              style={{
                                width: '162%',
                                height: '162%',
                                borderStyle: 'solid',
                                borderColor: 'rgba(251, 113, 133, 0.42)',
                                boxShadow: '0 0 8px rgba(244, 63, 94, 0.25)',
                              }}
                              className="moon-ring-fast"
                            >
                              <span
                                style={{
                                  background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #fda4af 45%, #e11d48 100%)',
                                  boxShadow: '0 0 8px #fb7185, 0 0 3px #ffffff',
                                }}
                                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                              />
                              <span
                                style={{
                                  background: 'radial-gradient(circle at 30% 30%, #ffe4e6 0%, #fb7185 50%, #9f1239 100%)',
                                  boxShadow: '0 0 8px #f43f5e',
                                }}
                                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                              />
                            </span>
                          )}

                          {planet.theme === 'prism' && (
                            <>
                              <span
                                style={{
                                  transform: 'rotate(32deg) scaleY(0.36)',
                                  borderColor: 'rgba(224, 242, 254, 0.85)',
                                  boxShadow: '0 0 10px rgba(196, 181, 253, 0.65)',
                                }}
                                className="absolute -inset-3 rounded-full border-[1.5px] pointer-events-none"
                              />
                              <span
                                style={{
                                  transform: 'rotate(-32deg) scaleY(0.36)',
                                  borderColor: 'rgba(244, 114, 182, 0.78)',
                                  boxShadow: '0 0 10px rgba(244, 114, 182, 0.5)',
                                }}
                                className="absolute -inset-3 rounded-full border-[1.5px] pointer-events-none"
                              />
                            </>
                          )}
                        </>
                      )}

                      {(() => {
                        const emojis = getPlanetOrbitEmojis(planet);
                        if (emojis.length === 0) return null;
                        return (
                          <span
                            style={{ width: '172%', height: '172%' }}
                            className="emoji-orbit pointer-events-none"
                          >
                            {emojis.map((em, eIdx) => (
                              <span
                                key={`${planet.id}-em-${eIdx}`}
                                style={{
                                  transform: `rotate(${(360 / emojis.length) * eIdx}deg)`,
                                }}
                                className="absolute inset-0 pointer-events-none"
                              >
                                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] leading-none drop-shadow-[0_0_4px_rgba(0,0,0,0.85)]">
                                  {em}
                                </span>
                              </span>
                            ))}
                          </span>
                        );
                      })()}

                      <span className="relative z-10 w-5 h-5 rounded-full bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center border border-white/25">
                        {isLocked ? (
                          <span className="text-[10px] leading-none">🔒</span>
                        ) : (
                          <PlanetIcon theme={planet.theme} icon={planet.icon} />
                        )}
                      </span>
                    </div>

                    <span
                      className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded-full bg-slate-950/90 border ${
                        isLocked ? 'border-purple-400/60' : style.borderClass
                      } text-[10px] sm:text-[11px] font-semibold text-white whitespace-nowrap max-w-[96px] truncate shadow-md flex items-center gap-1 pointer-events-none`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: isLocked ? '#a855f7' : planet.badgeColor }}
                      />
                      <span className="truncate">{isLocked ? '???' : planet.label}</span>
                    </span>

                    {(() => {
                      if (!planet.releaseDate) return null;
                      const cd = formatCountdown(planet.releaseDate, nowMs);
                      if (!cd) return null;
                      return (
                        <span
                          className={`absolute top-full left-1/2 -translate-x-1/2 mt-7 px-1.5 py-0.5 rounded-full font-mono text-[9px] font-bold whitespace-nowrap pointer-events-none shadow-md border ${
                            cd.isLive
                              ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
                              : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          }`}
                        >
                          {cd.isLive ? '● LIVE' : `⏱ ${cd.label}`}
                        </span>
                      );
                    })()}
                  </button>
                );
              })}

              {/* ÉTOILE CENTRALE (RENDU 3D + 12 FORMES & EFFETS STELLAIRES + PILULE NOM HORIZONTALE) */}
              <button
                type="button"
                onClick={() => {
                  setShowCreatorModal(true);
                }}
                aria-label={`Profil de ${creator.handle}`}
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

                {/* EFFET PULSAR : DOUBLE ONDE CONCENTRIQUE */}
                {creator.starShape === 'pulsar' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{ borderColor: `${accentColor}99` }}
                      className="star-pulsar-ring absolute inset-0 rounded-full border-2 pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      style={{ borderColor: `${accentColor}66` }}
                      className="star-pulsar-ring-delayed absolute inset-0 rounded-full border pointer-events-none"
                    />
                  </>
                )}

                {/* EFFET SUPERNOVA : CROIX DE RAYONS LUMINEUX */}
                {creator.starShape === 'supernova' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${accentColor}, #ffffff, ${accentColor}, transparent)`,
                      }}
                      className="star-flare-beam absolute w-[215%] h-[2px] rounded-full blur-[0.5px] pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(180deg, transparent, ${accentColor}, #ffffff, ${accentColor}, transparent)`,
                      }}
                      className="star-flare-beam absolute h-[215%] w-[2px] rounded-full blur-[0.5px] pointer-events-none"
                    />
                  </>
                )}

                {/* EFFET ÉCLIPSE SOLAIRE : CROISSANT LUMINEUX EN ROTATION LENTE */}
                {creator.starShape === 'eclipse' && (
                  <span
                    aria-hidden="true"
                    style={{
                      boxShadow: `inset 6px 0 11px -2px #ffffff, -5px 0 20px ${accentColor}, 0 0 26px ${accentColor}66`,
                      animationDuration: '14s',
                    }}
                    className="absolute -inset-2 rounded-full border border-white/30 animate-spin pointer-events-none"
                  />
                )}

                {/* EFFET ANNEAU SATURNE : ANNEAU 3D INCLINÉ */}
                {creator.starShape === 'saturn' && (
                  <span
                    aria-hidden="true"
                    style={{
                      borderColor: `${accentColor}bb`,
                      boxShadow: `0 0 16px ${accentColor}77, inset 0 0 8px ${accentColor}44`,
                      transform: 'rotate(-20deg) scaleY(0.32)',
                    }}
                    className="absolute -inset-6 rounded-full border-2 pointer-events-none z-20"
                  />
                )}

                {/* EFFET TROU NOIR : DISQUE D'ACCRÉTION LUMINEUX EN ROTATION */}
                {creator.starShape === 'blackhole' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        background: `conic-gradient(from 0deg, transparent 0%, ${accentColor}cc 22%, #ffffff 32%, ${accentColor}88 48%, transparent 65%, ${accentColor}aa 88%, transparent 100%)`,
                      }}
                      className="star-accretion-spin absolute -inset-3 rounded-full blur-[2px] opacity-90 pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      style={{ boxShadow: `0 0 18px ${accentColor}, inset 0 0 10px #ffffff` }}
                      className="absolute -inset-1 rounded-full border border-white/70 pointer-events-none z-20"
                    />
                  </>
                )}

                {/* EFFET GYROSCOPE 3D : DOUBLE ANNEAU CROISÉ EN PERSPECTIVE */}
                {creator.starShape === 'gyroscope' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        borderColor: `${accentColor}aa`,
                        boxShadow: `0 0 12px ${accentColor}55`,
                        transform: 'rotate(35deg) scaleY(0.42)',
                      }}
                      className="absolute -inset-5 rounded-full border-[1.5px] pointer-events-none z-20"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        borderColor: 'rgba(255,255,255,0.75)',
                        boxShadow: `0 0 10px ${accentColor}66`,
                        transform: 'rotate(-35deg) scaleY(0.42)',
                      }}
                      className="absolute -inset-5 rounded-full border-[1.5px] pointer-events-none z-20"
                    />
                  </>
                )}

                {/* EFFET PORTAIL VORTEX : HALO CONIQUE TOURBILLONNANT */}
                {creator.starShape === 'portal' && (
                  <span
                    aria-hidden="true"
                    style={{
                      background: `conic-gradient(from 0deg, ${accentColor}00, ${accentColor}cc, #ffffff, ${accentColor}00, ${accentColor}99, ${accentColor}00)`,
                    }}
                    className="star-vortex-ring absolute -inset-3.5 rounded-full blur-[3px] opacity-85 pointer-events-none"
                  />
                )}

                {/* CORPS PRINCIPAL DE L'ÉTOILE (BPM + FORME GÉOMÉTRIQUE + ÉCLAIRAGE 3D) */}
                <div
                  style={{
                    background:
                      creator.starShape === 'blackhole'
                        ? 'radial-gradient(circle, #020617 55%, #0f172a 85%, #ffffff 100%)'
                        : spaceStyle.starBg,
                    boxShadow: starFlash
                      ? `0 0 42px #fde047, 0 0 75px ${accentColor}, inset 0 0 18px #ffffff`
                      : spaceStyle.starGlow,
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
                        <span className={`relative z-10 text-xs sm:text-sm leading-none font-black tracking-wider ${spaceStyle.starText}`}>
                          {creator.shortName}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* PILULE NOM DU CRÉATEUR (TOUJOURS BIEN DROITE ET CENTRÉE) */}
                <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/92 backdrop-blur-md border ${spaceStyle.starBorder} group-hover:border-white/60 text-[10px] sm:text-xs font-bold text-white whitespace-nowrap shadow-[0_4px_16px_rgba(0,0,0,0.65)] max-w-[160px] sm:max-w-[210px] flex items-center gap-1.5 transition-colors pointer-events-none`}>
                  <span className="truncate">{creator.handle}</span>
                </span>
              </button>
            </div>
            </div>

            {/* BOUTIQUE XXL UNIQUEMENT (SI DÉTECTÉE + ACCÈS PRO) */}
            {hasProAccess && boutiquePlanets.length > 0 && (
              <div className="w-full max-w-4xl mx-auto mt-5 sm:mt-8 flex flex-wrap justify-center gap-2 sm:gap-2.5">
                {boutiquePlanets.map((planet) => {
                  const style = THEME_STYLES[planet.theme];
                  const boutiqueWidth =
                    boutiquePlanets.length > 1 ? 'w-[47%] sm:w-80' : 'w-[82%] sm:w-96';

                  return (
                    <button
                      key={`pill-${planet.id}`}
                      type="button"
                      onClick={() => handleOpenPlanet(planet.id)}
                      style={{ borderColor: accentColor }}
                      className={`${boutiqueWidth} relative overflow-hidden text-base sm:text-base lg:text-lg tracking-wide font-extrabold px-4 sm:px-5 py-2.5 sm:py-2.5 rounded-2xl bg-slate-900/95 hover:bg-cyan-950 text-white border-2 border-solid ring-1 ring-white/15 hover:border-white shadow-lg transition cursor-pointer flex items-center justify-center gap-2 sm:gap-2.5`}
                    >
                      <span
                        className="holo-shimmer absolute inset-y-0 w-16 bg-linear-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                        aria-hidden="true"
                      />
                      <span
                        style={{ background: style.sphereBg, boxShadow: style.glow }}
                        className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full ring-1 ring-inset ring-white/30 flex items-center justify-center shrink-0 overflow-hidden"
                      >
                        <span
                          aria-hidden="true"
                          style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28) 0%, transparent 55%)' }}
                          className="absolute inset-0 pointer-events-none"
                        />
                        <PlanetIcon theme={planet.theme} icon={planet.icon} sizeClass="w-4 h-4" />
                      </span>
                      <span className="truncate">{planet.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* VUE LISTE MOBILE & PC (PARFAITEMENT DROITE, CENTRÉE ET SCROLLABLE) */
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
                      <span
                        style={{ background: style.sphereBg, boxShadow: style.glow }}
                        className="relative w-10 h-10 rounded-full ring-1 ring-inset ring-white/30 flex items-center justify-center shrink-0 overflow-hidden"
                      >
                        <span
                          aria-hidden="true"
                          style={{ background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28) 0%, transparent 55%)' }}
                          className="absolute inset-0 pointer-events-none"
                        />
                        <PlanetIcon theme={planet.theme} icon={planet.icon} sizeClass="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">{planet.label}</div>
                        <div className="text-xs text-cyan-200/70 truncate">{planet.subtitle}</div>
                      </div>
                    </div>
                    <span className="text-cyan-300 text-sm shrink-0">→</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

    </>
  );
}
