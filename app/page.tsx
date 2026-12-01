'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  PlanetTheme,
  OrbitShape,
  Planet,
  PlanetLink,
  CREATOR,
  INITIAL_PLANETS,
  THEME_STYLES,
} from './orbitData';

function PlanetIcon({ theme }: { theme: PlanetTheme }) {
  if (theme === 'volcanic') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-white fill-current">
        <polygon points="6,4 20,12 6,20" />
      </svg>
    );
  }
  if (theme === 'emerald') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-white stroke-current" fill="none" strokeWidth="2.2">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    );
  }
  if (theme === 'royal') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-white stroke-current" fill="none" strokeWidth="2.2">
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    );
  }
  if (theme === 'amber') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-white stroke-current" fill="none" strokeWidth="2.2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }
  if (theme === 'vinyl') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-amber-300 stroke-current" fill="none" strokeWidth="2.2">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }
  if (theme === 'nebula') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-pink-200 stroke-current" fill="none" strokeWidth="2.2">
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
      </svg>
    );
  }
  if (theme === 'holo') {
    return (
      <svg viewBox="0 0 24 24" className="w-3 h-3 text-sky-100 stroke-current" fill="none" strokeWidth="2.2">
        <polygon points="12 2 22 12 12 22 2 12 12 2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-3 h-3 text-white stroke-current" fill="none" strokeWidth="2.2">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function isBoutiquePlanet(planet: Planet): boolean {
  if (planet.id === 'merch') return true;
  return /boutique|merch|shop|store|vinyle|billetterie/i.test(
    `${planet.category} ${planet.label}`
  );
}

const ORBIT_VERTICAL_RATIO: Record<OrbitShape, number> = {
  circle: 1,
  oval: 0.62,
  electron: 0.38,
};

function getOrbitPoint(planet: Planet) {
  const rx = planet.orbitPercent / 2;
  const ry = rx * ORBIT_VERTICAL_RATIO[planet.orbitShape];
  const localX = Math.cos(planet.angle) * rx;
  const localY = Math.sin(planet.angle) * ry;
  const tiltRad = (planet.orbitTilt * Math.PI) / 180;
  const rotatedX = localX * Math.cos(tiltRad) - localY * Math.sin(tiltRad);
  const rotatedY = localX * Math.sin(tiltRad) + localY * Math.cos(tiltRad);

  return {
    leftPct: 50 + rotatedX,
    topPct: 50 + rotatedY,
    widthPct: planet.orbitPercent,
    heightPct: planet.orbitPercent * ORBIT_VERTICAL_RATIO[planet.orbitShape],
  };
}

const BADGE_BY_THEME: Record<PlanetTheme, string> = {
  cyber: '#00f0ff',
  volcanic: '#fb7185',
  emerald: '#34d399',
  royal: '#c084fc',
  amber: '#fbbf24',
  vinyl: '#f59e0b',
  nebula: '#f472b6',
  holo: '#7dd3fc',
};

function isPlanetLinkUrl(url: string) {
  const href = url.trim();
  if (!/^https?:\/\//i.test(href)) return false;

  try {
    return Boolean(new URL(href).hostname);
  } catch {
    return false;
  }
}

export default function OrbitBioPage() {
  const [planets, setPlanets] = useState<Planet[]>(INITIAL_PLANETS);
  const [isPaused, setIsPaused] = useState(false);
  const [isListView, setIsListView] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'none' | 'editor' | 'analytics'>('none');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);
  const [showCreatorModal, setShowCreatorModal] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [isProMode, setIsProMode] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newTheme, setNewTheme] = useState<PlanetTheme>('amber');
  const [newOrbitChoice, setNewOrbitChoice] = useState<'auto' | OrbitShape>('auto');
  const [toast, setToast] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nextLinkId = useRef(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsAdmin(params.get('admin') === '1');
    }
  }, []);

  const triggerToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const stars = Array.from({ length: 95 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.3,
      a: Math.random() * Math.PI * 2,
      s: Math.random() * 0.015 + 0.004,
      color: Math.random() > 0.35 ? '#00f0ff' : '#ffffff',
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const renderStars = () => {
      ctx.clearRect(0, 0, width, height);
      for (const st of stars) {
        st.a += st.s;
        ctx.globalAlpha = ((Math.sin(st.a) + 1) / 2) * 0.8 + 0.12;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.fill();
      }
      animId = requestAnimationFrame(renderStars);
    };
    renderStars();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (isPaused || isListView || selectedPlanetId || showCreatorModal) return;
    let frameId = 0;
    const tick = () => {
      setPlanets((prev) =>
        prev.map((p) =>
          p.active
            ? { ...p, angle: (p.angle + p.speed * speedMultiplier) % (Math.PI * 2) }
            : p
        )
      );
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPaused, isListView, selectedPlanetId, showCreatorModal, speedMultiplier]);

  const handleOpenPlanet = (planetId: string) => {
    setPlanets((prev) =>
      prev.map((p) => (p.id === planetId ? { ...p, clicks: p.clicks + 1 } : p))
    );
    setSelectedPlanetId(planetId);
  };

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`https://${CREATOR.profileUrl}`);
    }
    triggerToast(`Lien ${CREATOR.profileUrl} copié !`);
  };

  const handleAddPlanet = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = newLabel.trim() || 'Nouveau Lien';
    const nextOrbit = Math.min(96, 56 + (planets.length % 5) * 9);
    const isShop = /boutique|merch|shop|store|vinyle|billetterie/i.test(cleanLabel);

    const shapeCycle: OrbitShape[] = ['oval', 'electron', 'circle'];
    const chosenShape: OrbitShape =
      newOrbitChoice === 'auto'
        ? shapeCycle[planets.length % shapeCycle.length]
        : newOrbitChoice;

    const tiltAngles = [-26, 34, 0, -34, 24];
    const chosenTilt =
      chosenShape === 'circle' ? 0 : tiltAngles[planets.length % tiltAngles.length];

    const created: Planet = {
      id: `custom-${Date.now()}`,
      label: cleanLabel,
      category: isShop ? 'Boutique / Merch' : 'Lien Créateur',
      subtitle: 'Ajouté en direct depuis l’éditeur ORBIT.BIO',
      orbitPercent: nextOrbit,
      orbitShape: chosenShape,
      orbitTilt: chosenTilt,
      angle: Math.random() * Math.PI * 2,
      speed: chosenShape === 'electron' ? 0.0024 : 0.0019,
      theme: newTheme,
      links: [{ id: 'orbit-bio', label: 'Ouvrir le lien', url: 'https://orbit.bio' }],
      clicks: 1,
      active: true,
      previewTitle: `${cleanLabel} — Destination active`,
      previewStats: 'Créé à l’instant • Prêt à partager',
      badgeColor: BADGE_BY_THEME[newTheme],
    };
    setPlanets((prev) => [...prev, created]);
    setNewLabel('');
    triggerToast(`Planète "${cleanLabel}" mise en orbite !`);
  };

  const handleDeletePlanet = (planetId: string, planetLabel: string) => {
    setPlanets((prev) => prev.filter((item) => item.id !== planetId));
    if (selectedPlanetId === planetId) {
      setSelectedPlanetId(null);
    }
    triggerToast(`Planète "${planetLabel}" supprimée`);
  };

  const updatePlanetLinks = (planetId: string, update: (links: PlanetLink[]) => PlanetLink[]) => {
    setPlanets((prev) =>
      prev.map((planet) =>
        planet.id === planetId ? { ...planet, links: update(planet.links) } : planet
      )
    );
  };

  const handleAddPlanetLink = (planetId: string) => {
    nextLinkId.current += 1;
    const link = { id: `custom-link-${nextLinkId.current}`, label: '', url: '' };
    updatePlanetLinks(planetId, (links) => [...links, link]);
  };

  const handleEditPlanetLink = (
    planetId: string,
    linkId: string,
    changes: Partial<Pick<PlanetLink, 'label' | 'url'>>
  ) => {
    updatePlanetLinks(planetId, (links) =>
      links.map((link) => (link.id === linkId ? { ...link, ...changes } : link))
    );
  };

  const activePlanets = planets.filter((p) => p.active);
  const standardPlanets = activePlanets.filter((p) => !isBoutiquePlanet(p));
  const boutiquePlanets = activePlanets.filter((p) => isBoutiquePlanet(p));
  const selectedPlanet = planets.find((p) => p.id === selectedPlanetId) || null;
  const selectedLinks = selectedPlanet?.links.filter((link) => isPlanetLinkUrl(link.url)) ?? [];
  const totalClicks = planets.reduce((sum, p) => sum + p.clicks, 0);

  return (
    <main
      className="min-h-dvh w-full text-slate-100 flex flex-col justify-between relative overflow-x-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(0, 81, 255, 0.28) 0%, rgba(0, 240, 255, 0.08) 32%, transparent 68%), linear-gradient(180deg, #01040d 0%, #030b26 50%, #010513 100%)',
      }}
    >
      <style>{`
        @keyframes starPulse {
          0%, 100% { box-shadow: 0 0 26px #00f0ff, 0 0 52px #0051ff, inset 0 0 14px #ffffff; transform: scale(1); }
          50% { box-shadow: 0 0 38px #00f0ff, 0 0 74px #0051ff, inset 0 0 18px #ffffff; transform: scale(1.03); }
        }
        @keyframes acousticWave {
          0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.85; }
          100% { transform: translate(-50%, -50%) scale(1.65); opacity: 0; }
        }
        @keyframes spinOrbit {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .star-core { animation: starPulse 4s ease-in-out infinite; }
        .wave-ring { position: absolute; top: 50%; left: 50%; border-radius: 9999px; border: 1.5px solid #10b981; animation: acousticWave 2.4s ease-out infinite; pointer-events: none; }
        .moon-ring { position: absolute; top: 50%; left: 50%; border-radius: 9999px; border: 1px dashed rgba(255,255,255,0.28); animation: spinOrbit 7s linear infinite; pointer-events: none; }
        .vinyl-ring { position: absolute; top: 50%; left: 50%; border-radius: 9999px; border: 1.5px dashed rgba(251,191,36,0.85); animation: spinOrbit 10s linear infinite; pointer-events: none; }
      `}</style>

      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-60"
        style={{
          backgroundSize: '48px 48px',
          backgroundImage:
            'linear-gradient(to right, rgba(0, 240, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 240, 255, 0.05) 1px, transparent 1px)',
        }}
      />

      {/* BARRE SUPÉRIEURE */}
      <header className="relative z-30 w-full px-3 sm:px-6 pt-3">
        <div className="max-w-4xl mx-auto rounded-2xl bg-slate-950/85 backdrop-blur-md border border-cyan-400/25 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-linear-to-br from-cyan-300 to-blue-600 flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-950" />
            </div>
            <span className="font-bold tracking-wider text-xs sm:text-base bg-clip-text text-transparent bg-linear-to-r from-white via-cyan-300 to-blue-400 shrink-0">
              ORBIT.BIO
            </span>
            {isProMode && (
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/40 shrink-0">
                PRO
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyUrl}
              className="hidden lg:flex items-center gap-2 ml-2 bg-slate-900 border border-cyan-500/30 rounded-lg px-3 py-1 text-xs text-cyan-100 hover:border-cyan-400 transition cursor-pointer shrink-0"
            >
              <span>{CREATOR.profileUrl}</span>
              <span className="text-cyan-400 font-semibold">Copier</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                isPaused
                  ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400'
                  : 'bg-slate-900/80 text-cyan-200/85 border-cyan-500/30 hover:border-cyan-400'
              }`}
              title="Mettre en pause ou relancer la rotation"
            >
              {isPaused ? '▶' : '⏸'}
              <span className="hidden md:inline ml-1.5">{isPaused ? 'Reprendre' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsListView((v) => !v)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 transition cursor-pointer"
            >
              {isListView ? 'Orbite' : 'Liste'}
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setDrawerMode((m) => (m === 'editor' ? 'none' : 'editor'))}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    drawerMode === 'editor'
                      ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300'
                      : 'bg-slate-900/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
                  }`}
                >
                  Éditer
                </button>

                <button
                  type="button"
                  onClick={() => setDrawerMode((m) => (m === 'analytics' ? 'none' : 'analytics'))}
                  className={`inline-flex px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    drawerMode === 'analytics'
                      ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300'
                      : 'bg-slate-900/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
                  }`}
                >
                  Stats
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ZONE CENTRALE : SYSTÈME SOLAIRE CENTRÉ SUR MOBILE & PC */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-4 gap-8 sm:gap-10">
        {!isListView ? (
          <>
            <div className="relative flex items-center justify-center w-80 h-80 sm:w-112 sm:h-112 shrink-0">
              <div className="absolute w-3/5 h-3/5 rounded-full bg-linear-to-tr from-blue-600/25 via-cyan-400/15 to-indigo-600/25 blur-2xl pointer-events-none" />

              {/* ANNEAUX D'ORBITES : RONDS, OVALES & ÉLECTRONS INCLINÉS */}
              {activePlanets.map((planet) => {
                const pos = getOrbitPoint(planet);
                const ringBorder =
                  planet.orbitShape === 'electron'
                    ? 'border-violet-400/35'
                    : planet.orbitShape === 'oval'
                    ? 'border-emerald-400/30'
                    : 'border-cyan-400/25';

                return (
                  <div
                    key={`ring-${planet.id}`}
                    style={{
                      width: `${pos.widthPct}%`,
                      height: `${pos.heightPct}%`,
                      transform: `rotate(${planet.orbitTilt}deg)`,
                    }}
                    className={`absolute rounded-full border border-dashed ${ringBorder} pointer-events-none`}
                  />
                );
              })}

              {/* PLANÈTES EN MOUVEMENT SUR LEUR TRAJECTOIRE RESPECTIVE */}
              {activePlanets.map((planet) => {
                const style = THEME_STYLES[planet.theme];
                const pos = getOrbitPoint(planet);

                return (
                  <button
                    key={planet.id}
                    type="button"
                    onClick={() => handleOpenPlanet(planet.id)}
                    aria-label={planet.label}
                    style={{ left: `${pos.leftPct}%`, top: `${pos.topPct}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 z-20 group cursor-pointer focus:outline-none"
                  >
                    <div
                      style={{ background: style.sphereBg, boxShadow: style.glow }}
                      className="relative w-full h-full rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                    >
                      {planet.theme === 'volcanic' && (
                        <span
                          style={{ width: '160%', height: '46%' }}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-rose-400/90 ring-1 ring-amber-300/40 -rotate-24 pointer-events-none"
                        />
                      )}

                      {planet.theme === 'emerald' && (
                        <>
                          <span className="wave-ring w-full h-full" />
                          <span className="wave-ring w-full h-full" style={{ animationDelay: '1.2s' }} />
                        </>
                      )}

                      {planet.theme === 'royal' && (
                        <span style={{ width: '150%', height: '150%' }} className="moon-ring">
                          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-200 shadow-sm" />
                        </span>
                      )}

                      {planet.theme === 'cyber' && (
                        <>
                          <span className="absolute -inset-1.5 rounded-full border border-cyan-300/75 animate-pulse pointer-events-none" />
                          <span className="absolute -inset-2.5 rounded-full border border-dotted border-cyan-400/35 pointer-events-none" />
                        </>
                      )}

                      {planet.theme === 'amber' && (
                        <span className="absolute -inset-1.5 rounded-full border-2 border-dashed border-amber-300/70 animate-spin pointer-events-none" />
                      )}

                      {planet.theme === 'vinyl' && (
                        <span style={{ width: '138%', height: '138%' }} className="vinyl-ring" />
                      )}

                      {planet.theme === 'nebula' && (
                        <span
                          style={{ width: '148%', height: '50%' }}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-pink-300/80 rotate-24 pointer-events-none"
                        />
                      )}

                      {planet.theme === 'holo' && (
                        <span className="absolute -inset-1.5 rounded-full border border-sky-200/80 ring-1 ring-indigo-300/40 pointer-events-none" />
                      )}

                      <span className="relative z-10 w-5 h-5 rounded-full bg-slate-950/75 flex items-center justify-center border border-white/25">
                        <PlanetIcon theme={planet.theme} />
                      </span>
                    </div>

                    <span
                      className={`absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded-full bg-slate-950/90 border ${style.borderClass} text-xs font-semibold text-white whitespace-nowrap shadow-md flex items-center gap-1 pointer-events-none`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: planet.badgeColor }}
                      />
                      {planet.label}
                    </span>
                  </button>
                );
              })}

              {/* ÉTOILE CENTRALE */}
              <button
                type="button"
                onClick={() => setShowCreatorModal(true)}
                style={{
                  background:
                    'radial-gradient(circle at 35% 35%, #ffffff 0%, #7df9ff 28%, #00b8ff 65%, #0044ff 100%)',
                }}
                className="star-core relative z-30 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center cursor-pointer group"
              >
                <span className="absolute -inset-2 rounded-full border border-dashed border-cyan-300/40 animate-spin pointer-events-none" />
                <div
                  style={{ width: '84%', height: '84%' }}
                  className="rounded-full bg-slate-950 border border-cyan-300/80 flex flex-col items-center justify-center px-1"
                >
                  <span className="text-xs sm:text-sm leading-none font-black tracking-wider text-cyan-200">
                    {CREATOR.shortName}
                  </span>
                  <span
                    style={{ maxWidth: '90%' }}
                    className="text-xs scale-75 origin-center leading-none mt-0.5 text-cyan-300/85 truncate"
                  >
                    {CREATOR.handle}
                  </span>
                </div>
              </button>
            </div>

            {/* SÉLECTEURS : 3 PLANÈTES CLASSIQUES EN LIGNE 1 + BOUTIQUE XXL EN LIGNE 2 */}
            <div className="w-full max-w-4xl mx-auto flex flex-wrap justify-center gap-2 sm:gap-3">
              {standardPlanets.map((planet) => {
                const style = THEME_STYLES[planet.theme];
                return (
                  <button
                    key={`pill-${planet.id}`}
                    type="button"
                    onClick={() => handleOpenPlanet(planet.id)}
                    className="w-[31%] sm:w-48 text-xs sm:text-base font-bold px-2 sm:px-4 py-3 sm:py-4 rounded-2xl bg-slate-900/90 hover:bg-cyan-950 text-white border border-cyan-400/40 hover:border-cyan-300 shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2.5"
                  >
                    <span
                      style={{ background: style.sphereBg, boxShadow: style.glow }}
                      className="w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0"
                    >
                      <PlanetIcon theme={planet.theme} />
                    </span>
                    <span className="truncate">{planet.label}</span>
                  </button>
                );
              })}

              {boutiquePlanets.length > 0 && standardPlanets.length > 0 && (
                <div className="basis-full h-0" />
              )}

              {boutiquePlanets.map((planet) => {
                const style = THEME_STYLES[planet.theme];
                const boutiqueWidth =
                  boutiquePlanets.length > 1 ? 'w-[47%] sm:w-80' : 'w-[82%] sm:w-96';

                return (
                  <button
                    key={`pill-${planet.id}`}
                    type="button"
                    onClick={() => handleOpenPlanet(planet.id)}
                    className={`${boutiqueWidth} text-sm sm:text-lg font-extrabold px-4 sm:px-6 py-4 rounded-2xl bg-slate-900/95 hover:bg-cyan-950 text-white border-2 border-solid border-cyan-300 ring-1 ring-cyan-400/40 hover:border-white shadow-lg transition cursor-pointer flex items-center justify-center gap-2.5 sm:gap-3`}
                  >
                    <span
                      style={{ background: style.sphereBg, boxShadow: style.glow }}
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0"
                    >
                      <PlanetIcon theme={planet.theme} />
                    </span>
                    <span className="truncate">{planet.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* VUE LISTE MOBILE */
          <div className="w-full max-w-md rounded-3xl bg-slate-950/85 backdrop-blur-md border border-cyan-400/30 p-5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-cyan-500/20">
              <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-cyan-300 to-blue-600 p-0.5 shrink-0">
                <div className="w-full h-full rounded-xl bg-slate-950 flex items-center justify-center font-black text-xs text-cyan-300">
                  {CREATOR.shortName}
                </div>
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-base text-white truncate">{CREATOR.handle}</h1>
                <p className="text-xs text-cyan-200/75 truncate">{CREATOR.bio}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {activePlanets.map((planet) => {
                const style = THEME_STYLES[planet.theme];
                return (
                  <button
                    key={`list-${planet.id}`}
                    type="button"
                    onClick={() => handleOpenPlanet(planet.id)}
                    className="w-full text-left rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/25 hover:border-cyan-400 p-3 flex items-center justify-between gap-3 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{ background: style.sphereBg, boxShadow: style.glow }}
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      >
                        <PlanetIcon theme={planet.theme} />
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

      {/* PIED DE PAGE FREEMIUM */}
      <footer className="relative z-20 w-full px-4 pb-3 pt-1 flex justify-center">
        {!isProMode && (
          <div className="rounded-full bg-slate-950/90 backdrop-blur-md border border-cyan-400/35 px-3.5 py-1.5 flex items-center gap-2 text-xs shadow-md">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span className="text-cyan-100/90">
              Propulsé par <strong className="text-white">ORBIT.BIO</strong>
            </span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setDrawerMode('editor')}
                className="text-cyan-300 font-semibold hover:underline cursor-pointer"
              >
                Créer le mien →
              </button>
            )}
          </div>
        )}
      </footer>

      {/* MODALE PLANÈTE */}
      {selectedPlanet && (
        <div
          onClick={() => setSelectedPlanetId(null)}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-full overflow-y-auto rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  style={{
                    background: THEME_STYLES[selectedPlanet.theme].sphereBg,
                    boxShadow: THEME_STYLES[selectedPlanet.theme].glow,
                  }}
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                >
                  <PlanetIcon theme={selectedPlanet.theme} />
                </div>
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    {selectedPlanet.category}
                  </span>
                  <h2 className="font-bold text-lg text-white mt-1">{selectedPlanet.label}</h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlanetId(null)}
                aria-label="Fermer la planète"
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-cyan-100/85">{selectedPlanet.subtitle}</p>
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-3.5 space-y-1">
              <div className="flex justify-between text-xs text-cyan-300/80">
                <span>Aperçu en direct</span>
                <span className="font-mono">{selectedPlanet.clicks} clics</span>
              </div>
              <div className="text-xs font-semibold text-white">{selectedPlanet.previewTitle}</div>
              <div className="text-xs text-cyan-200/70">{selectedPlanet.previewStats}</div>
            </div>
            {selectedLinks.length > 0 ? (
              <ul className="space-y-2" aria-label={`Liens de ${selectedPlanet.label}`}>
                {selectedLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 py-2.5 px-4 rounded-xl bg-linear-to-r from-blue-600 via-cyan-500 to-cyan-300 text-slate-950 font-bold text-xs sm:text-sm hover:brightness-110 transition"
                    >
                      <span className="wrap-anywhere">{link.label.trim() || link.url.trim()}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-cyan-100/85">Aucun lien disponible.</p>
            )}
          </div>
        </div>
      )}

      {/* MODALE CRÉATEUR */}
      {showCreatorModal && (
        <div
          onClick={() => setShowCreatorModal(false)}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-white">{CREATOR.handle}</h2>
                <p className="text-xs text-cyan-300">{CREATOR.bio}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreatorModal(false)}
                className="px-2.5 py-1 rounded-xl bg-white/5 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-cyan-100/85 leading-relaxed">
              Explore chaque planète en orbite pour accéder directement à mes dernières sorties musicales, vidéos studio et éditions limitées.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  handleCopyUrl();
                  setShowCreatorModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Partager {CREATOR.profileUrl}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreatorModal(false);
                  setIsListView(true);
                }}
                className="py-2.5 px-3.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-200 text-xs cursor-pointer"
              >
                Liste
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TIROIR ÉDITEUR COMPLET (?admin=1 uniquement) */}
      {isAdmin && drawerMode === 'editor' && (
        <aside className="fixed top-16 right-3 left-3 sm:left-auto sm:w-96 bottom-14 rounded-3xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/35 p-4 z-40 flex flex-col justify-between overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between pb-2.5 border-b border-cyan-500/25">
            <h2 className="font-bold text-sm text-white">Éditeur Système Solaire</h2>
            <button
              type="button"
              onClick={() => setDrawerMode('none')}
              className="px-2 py-1 rounded-lg bg-white/5 text-cyan-200 text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
            <div className="rounded-2xl bg-slate-900/70 border border-cyan-500/20 p-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-cyan-100">Vitesse des orbites</span>
                <span className="font-mono text-cyan-300">{speedMultiplier.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.5"
                step="0.1"
                value={speedMultiplier}
                onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="space-y-2.5">
              {planets.map((p, idx) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{
                        background: THEME_STYLES[p.theme].sphereBg,
                        boxShadow: THEME_STYLES[p.theme].glow,
                      }}
                      className="w-5 h-5 rounded-full shrink-0"
                    />
                    <input
                      type="text"
                      value={p.label}
                      maxLength={18}
                      onChange={(e) =>
                        setPlanets((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                        )
                      }
                      className="bg-transparent text-xs font-semibold text-white focus:outline-none border-b border-transparent focus:border-cyan-400 w-full min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPlanets((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, active: !item.active } : item))
                        )
                      }
                      className={`px-2 py-1 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                        p.active
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {p.active ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePlanet(p.id, p.label)}
                      title={`Supprimer ${p.label}`}
                      aria-label={`Supprimer ${p.label}`}
                      className="px-2 py-1 rounded-lg text-xs font-bold bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-400/40 transition cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    <select
                      value={p.theme}
                      onChange={(e) => {
                        const chosenTheme = e.target.value as PlanetTheme;
                        setPlanets((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  theme: chosenTheme,
                                  badgeColor: BADGE_BY_THEME[chosenTheme],
                                }
                              : item
                          )
                        );
                      }}
                      aria-label={`Thème de ${p.label}`}
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
                    >
                      <option value="cyber">Bleu Cyber</option>
                      <option value="volcanic">Rouge Volcan</option>
                      <option value="emerald">Émeraude</option>
                      <option value="royal">Violet Royal</option>
                      <option value="amber">Ambre Doré</option>
                      <option value="vinyl">Vinyle</option>
                      <option value="nebula">Nébuleuse</option>
                      <option value="holo">Prisme Holo</option>
                    </select>

                    <select
                      value={p.orbitShape}
                      onChange={(e) => {
                        const chosenShape = e.target.value as OrbitShape;
                        const nextTilt =
                          chosenShape === 'circle'
                            ? 0
                            : p.orbitTilt !== 0
                            ? p.orbitTilt
                            : chosenShape === 'electron'
                            ? 32
                            : -22;
                        setPlanets((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, orbitShape: chosenShape, orbitTilt: nextTilt }
                              : item
                          )
                        );
                      }}
                      aria-label={`Orbite de ${p.label}`}
                      className="w-28 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 shrink-0"
                    >
                      <option value="circle">Ronde</option>
                      <option value="oval">Ovale</option>
                      <option value="electron">Électron</option>
                    </select>
                  </div>

                  <fieldset className="space-y-2 border-t border-cyan-500/20 pt-1">
                    <legend className="pr-2 text-xs font-medium text-cyan-100">Liens</legend>
                    {p.links.map((link, index) => {
                      const invalidUrl = link.url.trim() !== '' && !isPlanetLinkUrl(link.url);
                      const linkName = `lien ${index + 1} de ${p.label}`;

                      return (
                        <div key={link.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) => handleEditPlanetLink(p.id, link.id, { label: e.target.value })}
                            placeholder="Libellé du lien"
                            aria-label={`Libellé du ${linkName}`}
                            className="px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-200/90 focus:outline-none focus:border-cyan-400"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updatePlanetLinks(p.id, (links) => links.filter((item) => item.id !== link.id))
                            }
                            aria-label={`Supprimer le ${linkName}`}
                            className="px-2 py-1 rounded-lg text-xs font-bold bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-400/40 transition cursor-pointer"
                          >
                            ✕
                          </button>
                          <input
                            type="url"
                            value={link.url}
                            onChange={(e) => handleEditPlanetLink(p.id, link.id, { url: e.target.value })}
                            placeholder="https://..."
                            aria-label={`Adresse du ${linkName}`}
                            aria-invalid={invalidUrl}
                            className="col-span-2 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-200/90 focus:outline-none focus:border-cyan-400 aria-invalid:border-rose-400"
                          />
                          {invalidUrl && (
                            <p className="col-span-2 text-xs text-rose-300">Saisis une adresse valide en https:// ou http://.</p>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => handleAddPlanetLink(p.id)}
                      aria-label={`Ajouter un lien à ${p.label}`}
                      className="px-2.5 py-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 transition cursor-pointer"
                    >
                      Ajouter un lien
                    </button>
                  </fieldset>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddPlanet}
              className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 p-3 space-y-2"
            >
              <div className="text-xs font-semibold text-white">Ajouter une planète</div>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Nom (ex: Discord, Boutique)"
                maxLength={18}
                className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <div className="flex gap-1.5">
                <select
                  value={newTheme}
                  onChange={(e) => setNewTheme(e.target.value as PlanetTheme)}
                  className="flex-1 min-w-0 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
                >
                  <option value="cyber">Bleu Cyber</option>
                  <option value="volcanic">Rouge Volcan</option>
                  <option value="emerald">Émeraude</option>
                  <option value="royal">Violet Royal</option>
                  <option value="amber">Ambre Doré</option>
                  <option value="vinyl">Vinyle</option>
                  <option value="nebula">Nébuleuse</option>
                  <option value="holo">Prisme Holo</option>
                </select>
                <select
                  value={newOrbitChoice}
                  onChange={(e) => setNewOrbitChoice(e.target.value as 'auto' | OrbitShape)}
                  aria-label="Forme d'orbite"
                  className="w-28 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-cyan-200 shrink-0"
                >
                  <option value="auto">Orbite Auto</option>
                  <option value="circle">Ronde</option>
                  <option value="oval">Ovale</option>
                  <option value="electron">Électron</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Créer la planète
              </button>
            </form>

            <label className="flex items-center justify-between rounded-2xl bg-cyan-950/40 border border-cyan-400/35 px-3 py-2.5 text-xs cursor-pointer">
              <span className="font-medium text-white">Mode Créateur PRO (8 €/mois)</span>
              <input
                type="checkbox"
                checked={isProMode}
                onChange={(e) => setIsProMode(e.target.checked)}
                className="accent-cyan-400 w-4 h-4"
              />
            </label>
          </div>
        </aside>
      )}

      {/* TIROIR STATISTIQUES (?admin=1 uniquement) */}
      {isAdmin && drawerMode === 'analytics' && (
        <aside className="fixed top-16 right-3 left-3 sm:left-auto sm:w-96 bottom-14 rounded-3xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/35 p-4 z-40 flex flex-col justify-between overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between pb-2.5 border-b border-cyan-500/25">
            <h2 className="font-bold text-sm text-white">Statistiques en direct</h2>
            <button
              type="button"
              onClick={() => setDrawerMode('none')}
              className="px-2 py-1 rounded-lg bg-white/5 text-cyan-200 text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3">
                <div className="text-xs text-cyan-300/75">Visites (30j)</div>
                <div className="font-bold text-xl text-white">14 820</div>
              </div>
              <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3">
                <div className="text-xs text-cyan-300/75">Clics Planètes</div>
                <div className="font-bold text-xl text-cyan-300">{totalClicks}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2.5">
              {planets.map((p) => {
                const pct = totalClicks > 0 ? Math.round((p.clicks / totalClicks) * 100) : 0;
                return (
                  <div key={`stat-${p.id}`}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white font-medium">{p.label}</span>
                      <span className="font-mono text-cyan-200">
                        {p.clicks} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-blue-600 to-cyan-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      )}

      {toast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 border border-cyan-400/50 text-xs font-medium text-white shadow-lg">
          ✓ {toast}
        </div>
      )}
    </main>
  );
}
