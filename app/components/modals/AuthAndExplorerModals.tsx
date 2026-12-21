// @ts-nocheck
'use client';

import React from 'react';
import Link from 'next/link';
import { CosmicSelect } from '../ui/CosmicSelect';
import { PlanetIcon } from '../solar/PlanetIcon';
import { OnboardingTour } from '../onboarding/OnboardingTour';
import { VipQrModal } from '../modals/VipQrModal';
import {
  THEME_STYLES,
  SPACE_THEMES,
  STAR_SHAPE_OPTIONS,
  ACCENT_COLOR_PRESETS,
  MAX_PLANET_LINKS,
  MAX_ORBIT_EMOJIS,
  PLANET_ICON_OPTIONS,
  ORBIT_EMOJI_OPTIONS,
  INITIAL_PLANETS,
  CREATORS_DB,
  getPlanetLinks,
  getPlanetOrbitEmojis,
} from '../../orbitData';
import {
  getSafeOrbitGeometry,
  ensureSafeUrl,
  getDomainFromUrl,
  resolveMediaEmbed,
  formatCountdown,
  harmonizeOrbits,
  detectMusicPlatform,
  isBoutiquePlanet,
} from '../../lib/mediaEmbed';
import { dismissProBanner, uploadOrbMedia } from '../../lib/supabase';

export function AuthAndExplorerModals({ ctx }: { ctx: Record<string, unknown> }) {
  const {
    pageSlug,
    creator,
    authUser,
    userOwnedSlug,
    showAuthModal,
    setShowAuthModal,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authPasswordConfirm,
    setAuthPasswordConfirm,
    authAccountName,
    setAuthAccountName,
    authInitials,
    setAuthInitials,
    authMode,
    setAuthMode,
    emailJustConfirmed,
    authLoading,
    onboardingStep,
    setOnboardingStep,
    showConstellationModal,
    setShowConstellationModal,
    constellationQuery,
    setConstellationQuery,
    constellationDomain,
    setConstellationDomain,
    followedSlugs,
    constellationTab,
    setConstellationTab,
    galaxyZoom,
    setGalaxyZoom,
    galaxyPan,
    setGalaxyPan,
    galaxyDragRef,
    constellationSubdomain,
    setConstellationSubdomain,
    proModalMode,
    setProModalMode,
    proModalReason,
    proBillingCycle,
    setProBillingCycle,
    proActionLoading,
    uiLang,
    ui,
    isPageOwner,
    handleAuthSubmit,
    handleSignOut,
    handleStartProCheckout,
    handleActivateTrial,
    SUBDOMAINS_BY_DOMAIN,
    constellationEntries,
    handleRandomCreator
  } = ctx;

  return (
    <>
      {/* MODALE CONNEXION / COMPTE CRÉATEUR (SUPABASE AUTH) */}
      {showAuthModal && (
        <div
          onClick={() => setShowAuthModal(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-white">
                {authMode === 'reset'
                  ? 'Nouveau mot de passe'
                  : authMode === 'verify-email'
                  ? 'Confirme ton adresse email'
                  : authUser
                  ? 'Mon Compte Créateur'
                  : authMode === 'login'
                  ? 'Connexion Créateur'
                  : authMode === 'forgot'
                  ? 'Mot de passe oublié'
                  : 'Créer un Compte'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {authMode === 'verify-email' ? (
              <div className="space-y-3.5 text-center">
                <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/35 p-4 space-y-2">
                  <div className="text-sm font-extrabold text-cyan-200">
                    Email de confirmation envoyé !
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Ouvre ta boîte mail (<span className="font-mono text-cyan-300">{authEmail}</span>) et clique sur le lien de confirmation Supabase (pense à vérifier tes spams).
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Une fois confirmé, tu seras ramené ici automatiquement pour te connecter à ton système solaire.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
                >
                  J’ai confirmé mon email → Me connecter
                </button>
              </div>
            ) : authUser && authMode !== 'reset' ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/35 p-3 text-xs space-y-1">
                  <div className="text-emerald-300 font-bold">✓ Connecté (1 page max / compte)</div>
                  <div className="text-slate-200 truncate">{authUser.email}</div>
                  <div className="text-[11px] text-cyan-200/75">
                    {isPageOwner ? (
                      <>
                        Page synchronisée : <span className="font-mono text-cyan-300">/{pageSlug}</span>
                      </>
                    ) : userOwnedSlug ? (
                      <>
                        Ta page :{' '}
                        <Link
                          href={userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`}
                          onClick={() => setShowAuthModal(false)}
                          className="font-mono text-cyan-300 underline"
                        >
                          /{userOwnedSlug} →
                        </Link>
                      </>
                    ) : (
                      'Cette page appartient déjà à un autre créateur.'
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 font-bold text-xs cursor-pointer transition"
                >
                  Se déconnecter
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {emailJustConfirmed && authMode === 'login' && (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/45 px-3 py-2 text-xs text-emerald-200 font-semibold">
                    ✓ Email confirmé ! Connecte-toi pour entrer dans ton système solaire.
                  </div>
                )}
                <p className="text-xs text-cyan-100/80 leading-relaxed">
                  {authMode === 'forgot'
                    ? 'Entre ton email pour recevoir un lien de réinitialisation de mot de passe.'
                    : authMode === 'reset'
                    ? 'Choisis ton nouveau mot de passe (6 caractères minimum).'
                    : 'Connecte-toi pour sauvegarder automatiquement tes planètes, liens et statistiques de clics sur Supabase.'}
                </p>
                {authMode === 'signup' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={32}
                        value={authAccountName}
                        onChange={(e) => setAuthAccountName(e.target.value)}
                        placeholder="Nom du compte"
                        className="col-span-2 px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        required
                        minLength={1}
                        maxLength={4}
                        value={authInitials}
                        onChange={(e) => setAuthInitials(e.target.value.toUpperCase().slice(0, 4))}
                        placeholder="Init. (4)"
                        title="Initiales affichées au centre de l'étoile (1 à 4 caractères max)"
                        className="px-2.5 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-center font-mono font-bold uppercase text-cyan-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    {authAccountName.trim().length >= 2 && (
                      <div className="text-[10px] font-mono text-cyan-300/80 px-1 truncate">
                        Ta page : orb.bio/
                        {authAccountName
                          .trim()
                          .toLowerCase()
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-+|-+$/g, '')
                          .slice(0, 32)}
                      </div>
                    )}
                  </div>
                )}
                {authMode !== 'reset' && (
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="ton@email.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                )}
                {authMode !== 'forgot' && (
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={
                      authMode === 'reset'
                        ? 'Nouveau mot de passe (6+ caractères)'
                        : 'Mot de passe (6+ caractères)'
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                )}
                {authMode === 'signup' && (
                  <div className="space-y-1">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={authPasswordConfirm}
                      onChange={(e) => setAuthPasswordConfirm(e.target.value)}
                      placeholder="Confirmer le mot de passe"
                      className={`w-full px-3 py-2 rounded-xl bg-slate-900 border text-xs text-white focus:outline-none ${
                        authPasswordConfirm && authPassword !== authPasswordConfirm
                          ? 'border-rose-400 focus:border-rose-400'
                          : 'border-cyan-500/30 focus:border-cyan-400'
                      }`}
                    />
                    {authPasswordConfirm && authPassword !== authPasswordConfirm && (
                      <p className="text-[11px] text-rose-300 px-1">
                        Les mots de passe ne correspondent pas.
                      </p>
                    )}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition disabled:opacity-50"
                >
                  {authLoading
                    ? 'Chargement...'
                    : authMode === 'login'
                    ? 'Se connecter'
                    : authMode === 'forgot'
                    ? 'Envoyer le lien'
                    : authMode === 'reset'
                    ? 'Enregistrer le mot de passe'
                    : 'Créer mon compte'}
                </button>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="w-full text-center text-[11px] text-slate-300 hover:text-cyan-200 hover:underline cursor-pointer"
                  >
                    Mot de passe oublié ?
                  </button>
                )}
                {authMode === 'signup' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={32}
                        value={authAccountName}
                        onChange={(e) => setAuthAccountName(e.target.value)}
                        placeholder="Nom du compte"
                        className="col-span-2 px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        required
                        minLength={1}
                        maxLength={4}
                        value={authInitials}
                        onChange={(e) => setAuthInitials(e.target.value.toUpperCase().slice(0, 4))}
                        placeholder="Init. (4)"
                        title="Initiales affichées au centre de l'étoile (1 à 4 caractères max)"
                        className="px-2.5 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-center font-mono font-bold uppercase text-cyan-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    {authAccountName.trim().length >= 2 && (
                      <div className="text-[10px] font-mono text-cyan-300/80 px-1 truncate">
                        Ta page : orb.bio/
                        {authAccountName
                          .trim()
                          .toLowerCase()
                          .normalize('NFD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-+|-+$/g, '')
                          .slice(0, 32)}
                      </div>
                    )}
                  </div>
                )}
                {authMode !== 'reset' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))}
                    className="w-full text-center text-[11px] text-cyan-300 hover:underline cursor-pointer"
                  >
                    {authMode === 'login'
                      ? 'Pas encore de compte ? Créer un compte'
                      : 'Retour à la connexion'}
                  </button>
                )}
                <div className="pt-1 text-center">
                  <Link
                    href="/legal"
                    onClick={() => setShowAuthModal(false)}
                    className="text-[10px] text-slate-400 hover:text-cyan-200 hover:underline"
                  >
                    Mentions légales · Confidentialité (RGPD) · CGU
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODALE EXPLORER / CONSTELLATIONS */}
      {showConstellationModal && (
        <div
          onClick={() => setShowConstellationModal(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-cyan-300 text-sm">✦</span>
                <h2 className="font-bold text-sm sm:text-base text-white">
                  {ui.constellations}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowConstellationModal(false)}
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
                aria-label="Fermer la recherche"
              >
                ✕
              </button>
            </div>

            {/* ONGLETS ÉPURÉS : EXPLORER / GALAXIE / JOURNAL DE BORD */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-900/90 border border-white/10">
              {(
                [
                  { id: 'explore', label: 'Explorer' },
                  { id: 'galaxy', label: 'Galaxie' },
                  { id: 'logbook', label: 'Journal' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setConstellationTab(t.id)}
                  className={`py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    constellationTab === t.id
                      ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {constellationTab === 'galaxy' ? (
              /* CARTE DE LA GALAXIE SPIRALE CENTRÉE (EFFETS WOW + ÉTOILES CRÉATEURS EN ORBITE) */
              <div className="space-y-2.5">
                {(() => {
                  const orbitCreators = constellationEntries.filter((e) =>
                    followedSlugs.includes(e.slug.toLowerCase())
                  );
                  if (orbitCreators.length === 0) {
                    return (
                      <div className="py-10 text-center space-y-2">
                        <p className="text-xs text-slate-300 font-semibold">
                          Ta Galaxie est encore vide.
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Clique sur « + Graviter » sur d’autres systèmes solaires pour voir leurs étoiles orbiter dans ta galaxie.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div
                      onWheel={(e) => {
                        e.preventDefault();
                        const delta = e.deltaY < 0 ? 0.16 : -0.16;
                        setGalaxyZoom((z) => Math.max(0.65, Math.min(2.4, Number((z + delta).toFixed(2)))));
                      }}
                      onPointerDown={(e) => {
                        if ((e.target as HTMLElement).closest('a,button')) return;
                        galaxyDragRef.current = {
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: galaxyPan.x,
                          origY: galaxyPan.y,
                        };
                      }}
                      onPointerMove={(e) => {
                        if (!galaxyDragRef.current) return;
                        const dx = e.clientX - galaxyDragRef.current.startX;
                        const dy = e.clientY - galaxyDragRef.current.startY;
                        setGalaxyPan({
                          x: Math.max(-160, Math.min(160, galaxyDragRef.current.origX + dx)),
                          y: Math.max(-140, Math.min(140, galaxyDragRef.current.origY + dy)),
                        });
                      }}
                      onPointerUp={() => {
                        galaxyDragRef.current = null;
                      }}
                      onPointerLeave={() => {
                        galaxyDragRef.current = null;
                      }}
                      style={{
                        background:
                          'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.28) 0%, rgba(139,92,246,0.22) 32%, rgba(236,72,153,0.10) 54%, rgba(2,6,23,0.99) 82%)',
                      }}
                      className="relative w-full h-80 rounded-3xl border border-cyan-400/45 overflow-hidden shadow-[0_0_35px_rgba(34,211,238,0.2),inset_0_0_55px_rgba(99,102,241,0.25)] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
                    >
                      {/* CONTROLES ZOOM & RECENTRER */}
                      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 rounded-full bg-slate-950/85 border border-cyan-400/35 px-1.5 py-1 backdrop-blur-md">
                        <button
                          type="button"
                          onClick={() => setGalaxyZoom((z) => Math.max(0.65, Number((z - 0.25).toFixed(2))))}
                          className="w-5 h-5 rounded-full hover:bg-white/10 text-cyan-200 text-xs font-bold cursor-pointer"
                          title="Dézoomer"
                        >
                          −
                        </button>
                        <span className="text-[9px] font-mono text-cyan-100/90 px-1">
                          {Math.round(galaxyZoom * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setGalaxyZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
                          className="w-5 h-5 rounded-full hover:bg-white/10 text-cyan-200 text-xs font-bold cursor-pointer"
                          title="Zoomer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGalaxyZoom(1);
                            setGalaxyPan({ x: 0, y: 0 });
                          }}
                          className="w-5 h-5 rounded-full hover:bg-white/10 text-cyan-300 text-[10px] font-bold cursor-pointer"
                          title="Recentrer la galaxie"
                        >
                          ⌖
                        </button>
                      </div>

                      <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 text-[9px] text-slate-400/80 font-mono">
                        {orbitCreators.length} étoile{orbitCreators.length > 1 ? 's' : ''} · glisser / zoomer
                      </span>

                      {/* CALQUE ZOOMABLE & DÉPLAÇABLE */}
                      <div
                        style={{
                          transform: `translate(${galaxyPan.x}px, ${galaxyPan.y}px) scale(${galaxyZoom})`,
                          transition: galaxyDragRef.current ? 'none' : 'transform 160ms ease-out',
                        }}
                        className="relative w-full h-full flex items-center justify-center"
                      >
                        {/* NÉBULEUSE RESPIRANTE CENTRÉE */}
                        <div
                          style={{
                            background:
                              'conic-gradient(from 0deg, rgba(56,189,248,0.25), rgba(168,85,247,0.22), rgba(244,114,182,0.16), rgba(56,189,248,0.25))',
                            animation: 'galaxySpin 36s linear infinite',
                          }}
                          className="pointer-events-none absolute w-72 h-72 rounded-full opacity-55 blur-2xl"
                        />

                        {/* DISQUE SPIRAL SVG + LIGNES DE CONSTELLATIONS */}
                        <svg
                          viewBox="0 0 240 240"
                          className="pointer-events-none absolute inset-0 w-full h-full"
                          aria-hidden="true"
                        >
                          <defs>
                            <radialGradient id="galCoreWow" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                              <stop offset="22%" stopColor="#67e8f9" stopOpacity="0.85" />
                              <stop offset="52%" stopColor="#818cf8" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
                            </radialGradient>
                            <linearGradient id="armCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
                              <stop offset="55%" stopColor="#818cf8" stopOpacity="0.45" />
                              <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="armViolet" x1="100%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#e879f9" stopOpacity="0.85" />
                              <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                            </linearGradient>
                          </defs>

                          {/* Halo central */}
                          <circle cx="120" cy="120" r="46" fill="url(#galCoreWow)" />

                          {/* 4 bras spiraux en rotation centrée sur (120, 120) */}
                          <g
                            style={{
                              transformBox: 'fill-box',
                              transformOrigin: 'center',
                              animation: 'galaxySpin 42s linear infinite',
                            }}
                          >
                            <path d="M120 120 C 145 102, 178 112, 194 144 C 204 166, 190 198, 158 212" fill="none" stroke="url(#armCyan)" strokeWidth="2.4" strokeLinecap="round" />
                            <path d="M120 120 C 95 138, 62 128, 46 96 C 36 74, 50 42, 82 28" fill="none" stroke="url(#armCyan)" strokeWidth="2.4" strokeLinecap="round" />
                            <path d="M120 120 C 138 145, 128 178, 96 194 C 74 204, 42 190, 28 158" fill="none" stroke="url(#armViolet)" strokeWidth="2" strokeLinecap="round" />
                            <path d="M120 120 C 102 95, 112 62, 144 46 C 166 36, 198 50, 212 82" fill="none" stroke="url(#armViolet)" strokeWidth="2" strokeLinecap="round" />
                            <circle cx="120" cy="120" r="46" fill="none" stroke="rgba(103,232,249,0.28)" strokeWidth="0.9" strokeDasharray="3 5" />
                            <circle cx="120" cy="120" r="78" fill="none" stroke="rgba(167,139,250,0.26)" strokeWidth="0.9" strokeDasharray="4 6" />
                            <circle cx="120" cy="120" r="106" fill="none" stroke="rgba(244,114,182,0.2)" strokeWidth="0.8" strokeDasharray="2 7" />
                          </g>

                          {/* Champ d'étoiles scintillantes */}
                          {[
                            [24, 30, 1.3, '#e0f2fe'],
                            [210, 38, 1.5, '#f5d0fe'],
                            [36, 204, 1.2, '#bae6fd'],
                            [206, 196, 1.4, '#fde68a'],
                            [172, 48, 1.1, '#ffffff'],
                            [56, 68, 1.1, '#c4b5fd'],
                            [182, 174, 1.3, '#67e8f9'],
                            [84, 212, 1.0, '#ffffff'],
                            [142, 24, 1.2, '#f9a8d4'],
                            [26, 124, 1.1, '#ffffff'],
                            [216, 118, 1.2, '#67e8f9'],
                            [94, 42, 0.9, '#fde68a'],
                            [158, 206, 1.0, '#c4b5fd'],
                          ].map(([cx, cy, r, fill], sIdx) => (
                            <circle key={`gal-bg-star-${sIdx}`} cx={Number(cx)} cy={Number(cy)} r={Number(r)} fill={String(fill)} opacity="0.85" />
                          ))}
                        </svg>

                        {/* SINGULARITÉ / NOYAU GALACTIQUE CENTRAL */}
                        <div className="pointer-events-none relative flex items-center justify-center">
                          <span style={{ animation: 'galaxySpin 8s linear infinite' }} className="absolute w-11 h-11 rounded-full border border-dashed border-cyan-300/70" />
                          <span className="w-6 h-6 rounded-full bg-white shadow-[0_0_24px_#ffffff,0_0_46px_#22d3ee,0_0_72px_#818cf8]" />
                        </div>

                        {/* ÉTOILES CRÉATEURS EN MOUVEMENT ORBITAL CENTRÉ */}
                        {orbitCreators.map((p, idx) => {
                          const ringRadius = orbitCreators.length === 1 ? 66 : 54 + (idx % 3) * 32;
                          const durationSec = 18 + (idx % 4) * 7;
                          const startDelay = -(idx * (durationSec / Math.max(1, orbitCreators.length)));
                          return (
                            <div
                              key={`gal-orbit-${p.slug}`}
                              style={{
                                width: `${ringRadius * 2}px`,
                                height: `${ringRadius * 2}px`,
                                animation: `galaxySpin ${durationSec}s linear infinite`,
                                animationDelay: `${startDelay.toFixed(2)}s`,
                              }}
                              className="pointer-events-none absolute flex items-start justify-center"
                            >
                              <div
                                style={{
                                  animation: `galaxySpinRev ${durationSec}s linear infinite`,
                                  animationDelay: `${startDelay.toFixed(2)}s`,
                                }}
                                className="pointer-events-auto -mt-4"
                              >
                                <Link
                                  href={`/${p.slug}`}
                                  prefetch={true}
                                  onClick={() => setShowConstellationModal(false)}
                                  className="flex flex-col items-center gap-1 group"
                                >
                                  <span
                                    style={{
                                      background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${p.spaceColor} 58%, #0f172a 100%)`,
                                      boxShadow: `0 0 18px ${p.spaceColor}, 0 0 34px ${p.spaceColor}90`,
                                    }}
                                    className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black text-slate-950 border-2 border-white/85 group-hover:scale-125 transition overflow-hidden"
                                  >
                                    {p.avatarUrl ? (
                                      /* eslint-disable-next-line @next/next/no-img-element */
                                      <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                                    ) : (
                                      p.shortName
                                    )}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-slate-950/90 border border-cyan-300/35 text-[9px] font-extrabold text-white whitespace-nowrap shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                                    {p.name}
                                  </span>
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : constellationTab === 'logbook' ? (
              /* JOURNAL DE BORD (ACTUALITÉS DES CRÉATEURS EN ORBITE) */
              <div className="max-h-72 overflow-y-auto pr-1 space-y-2">
                {(() => {
                  const orbitCreators = constellationEntries.filter((e) =>
                    followedSlugs.includes(e.slug.toLowerCase())
                  );
                  if (orbitCreators.length === 0) {
                    return (
                      <div className="py-10 text-center space-y-2">
                        <p className="text-xs text-slate-300 font-semibold">
                          Aucun signal dans ton Journal de Bord.
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Gravite autour de créateurs pour suivre leurs actualités ici.
                        </p>
                      </div>
                    );
                  }
                  return orbitCreators.map((entry) => (
                    <Link
                      key={`log-${entry.slug}`}
                      href={`/${entry.slug}`}
                      prefetch={true}
                      onClick={() => setShowConstellationModal(false)}
                      style={{
                        borderColor: `${entry.spaceColor}60`,
                        background: `linear-gradient(145deg, ${entry.spaceColor}1c 0%, rgba(15, 23, 42, 0.92) 60%)`,
                      }}
                      className="block rounded-2xl border p-3 space-y-1 hover:brightness-110 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">{entry.name}</span>
                        <span className="text-[10px] font-mono text-emerald-300 shrink-0">
                          ✦ En orbite
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 line-clamp-2">{entry.bio}</p>
                    </Link>
                  ));
                })()}
              </div>
            ) : (
              <>
            {/* BARRE DE RECHERCHE DIRECTE (LOUPE SVG ÉPURÉE) */}
            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cyan-300/80 pointer-events-none"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                autoFocus
                value={constellationQuery}
                onChange={(e) => setConstellationQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
              {constellationQuery && (
                <button
                  type="button"
                  onClick={() => setConstellationQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Effacer la recherche"
                >
                  ✕
                </button>
              )}
            </div>

            {/* FILTRES PAR DOMAINE & SOUS-DOMAINES (AVEC RÉTRACTATION + BOUTON RETOUR) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {constellationDomain !== 'all' &&
              constellationDomain !== 'following' &&
              constellationDomain !== 'constellation' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setConstellationDomain('all');
                      setConstellationSubdomain(null);
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border border-cyan-400/60 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30 transition cursor-pointer flex items-center gap-1"
                    title="Revenir à tous les domaines"
                  >
                    <span>←</span>
                    <span>Retour</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConstellationSubdomain(null)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                      constellationSubdomain === null
                        ? 'bg-white/15 text-white border-white/40'
                        : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-400/50'
                    }`}
                  >
                    {constellationDomain === 'music'
                      ? '🎵 Tout'
                      : constellationDomain === 'stage'
                      ? '🎭 Tout'
                      : constellationDomain === 'visual'
                      ? '🎨 Tout'
                      : constellationDomain === 'video'
                      ? '🎬 Tout'
                      : constellationDomain === 'business'
                      ? '💼 Tout'
                      : '🛍️ Tout'}
                  </button>
                  {SUBDOMAINS_BY_DOMAIN[constellationDomain].map((sub) => {
                    const active = constellationSubdomain === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          setConstellationSubdomain((cur) => (cur === sub.id ? null : sub.id))
                        }
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                          active
                            ? 'bg-cyan-500/25 text-cyan-100 border-cyan-400'
                            : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-400/50'
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </>
              ) : (
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'following', label: `✦ En orbite (${followedSlugs.length})` },
                  ...(creator.satellites && creator.satellites.length > 0
                    ? [{ id: 'constellation', label: '✦ Constellation' }]
                    : []),
                  { id: 'music', label: '🎵 Musique' },
                  { id: 'stage', label: '🎭 Scène & Art' },
                  { id: 'visual', label: '🎨 Visuel & Street' },
                  { id: 'video', label: '🎬 Vidéo & Stream' },
                  { id: 'business', label: '💼 Business & Tech' },
                  { id: 'shop', label: '🛍️ Mode & Boutique' },
                ].map((tab) => {
                  const active = constellationDomain === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setConstellationDomain(
                          tab.id as
                            | 'all'
                            | 'following'
                            | 'constellation'
                            | 'music'
                            | 'stage'
                            | 'visual'
                            | 'video'
                            | 'business'
                            | 'shop'
                        );
                        setConstellationSubdomain(null);
                      }}
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                        active
                          ? tab.id === 'following'
                            ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400'
                            : 'bg-cyan-500/25 text-cyan-100 border-cyan-400'
                          : tab.id === 'following'
                          ? 'bg-emerald-500/10 text-emerald-200 border-emerald-400/40 hover:border-emerald-300'
                          : 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-cyan-400/50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })
              )}
            </div>

            {/* LISTE DÉFILABLE DES CRÉATEURS (ENCADRÉS AUX COULEURS DE LEUR AMBIANCE SPATIALE) */}
            <div className="max-h-72 overflow-y-auto pr-1 space-y-2.5">
              {constellationEntries.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Aucun créateur ne correspond à cette recherche.
                </div>
              ) : (
                constellationEntries.map((entry) => (
                  <Link
                    key={entry.slug}
                    href={`/${entry.slug}`}
                    prefetch={true}
                    onClick={() => setShowConstellationModal(false)}
                    style={{
                      borderColor: `${entry.spaceColor}75`,
                      background: `linear-gradient(145deg, ${entry.spaceColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${entry.spaceColor}12 100%)`,
                      boxShadow: `0 0 16px ${entry.spaceColor}28, inset 0 0 14px ${entry.spaceColor}14`,
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-2xl border hover:brightness-110 transition group"
                  >
                    {entry.avatarUrl ? (
                      <img
                        src={entry.avatarUrl}
                        alt={entry.name}
                        className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0"
                      />
                    ) : (
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-black text-slate-950 shrink-0"
                        style={{ backgroundColor: entry.accent }}
                      >
                        {entry.shortName}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white truncate">{entry.name}</span>
                        <span className="text-[10px] font-mono text-cyan-300/80 truncate">
                          {entry.handle}
                        </span>
                        {followedSlugs.includes(entry.slug.toLowerCase()) && (
                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[9px] font-bold text-emerald-200 shrink-0">
                            ✦ En orbite
                          </span>
                        )}
                        {entry.isSatellite && (
                          <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[9px] font-semibold text-cyan-200 shrink-0">
                            ✦ Lié
                          </span>
                        )}
                        {entry.isCurrent && (
                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[9px] font-semibold text-emerald-200 shrink-0">
                            Actuel
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{entry.bio}</p>
                      {entry.domains.length > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          {entry.domains.map((dom) => (
                            <span
                              key={dom}
                              className="px-1.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[9px] text-slate-300"
                            >
                              {dom === 'music'
                                ? '🎵 Musique'
                                : dom === 'stage'
                                ? '🎭 Scène & Art'
                                : dom === 'visual'
                                ? '🎨 Visuel'
                                : dom === 'video'
                                ? '🎬 Vidéo'
                                : dom === 'business'
                                ? '💼 Business'
                                : '🛍️ Boutique'}
                            </span>
                          ))}
                        </div>
                      )}
                     </div>
                    <span className="text-cyan-300/70 group-hover:text-cyan-200 text-xs shrink-0 transition">
                      ↗
                    </span>
                  </Link>
                ))
              )}
            </div>
              </>
            )}

            {/* PIED DE MODALE : COMPTEUR + SAUT HYPERESPACE */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400">
                {constellationEntries.length}{' '}
                {constellationEntries.length > 1 ? 'créateurs' : 'créateur'}
              </span>
              <button
                type="button"
                onClick={handleRandomCreator}
                className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs border border-amber-300/60 shadow-[0_4px_14px_rgba(249,115,22,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 cursor-pointer transition flex items-center justify-center"
              >
                <span>{ui.hyperspaceJump}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TUTORIEL DE BIENVENUE INTERACTIF EN 10 ÉTAPES (POSITIONNEMENT INTELLIGENT) */}
      {onboardingStep !== null && (
        <OnboardingTour
          step={onboardingStep}
          creatorHandle={creator.handle}
          pageSlug={pageSlug}
          lang={uiLang}
          onChangeStep={setOnboardingStep}
          onComplete={() => {
            try {
              if (authUser) {
                window.localStorage.setItem(`orb-onboarding-completed-${authUser.id}`, '1');
              }
              window.localStorage.removeItem('orb-show-onboarding');
            } catch {
              // Ignore storage errors
            }
            setOnboardingStep(null);
          }}
        />
      )}

      {/* AFFICHE 1 : OFFRE 1 MOIS PRO GRATUIT (2ÈME CONNEXION) & AFFICHE 2 : ABONNEMENT PRO 6€/MOIS */}
      {proModalMode !== 'none' && (
        <div
          onClick={() => {
            const curMode = proModalMode;
            setProModalMode('none');
            try {
              if (curMode === 'trial-offer') dismissProBanner(pageSlug, 'offer');
              else dismissProBanner(pageSlug, 'expired');
            } catch {
              // Ignore
            }
          }}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background:
                'radial-gradient(circle at 50% 0%, rgba(245,158,11,0.18) 0%, rgba(2,6,23,0.98) 52%)',
            }}
            className="w-full max-w-md rounded-3xl border border-amber-400/55 p-5 space-y-4 shadow-[0_0_55px_rgba(245,158,11,0.26)] max-h-[90dvh] overflow-y-auto overscroll-contain"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-linear-to-r from-amber-400/25 to-orange-500/25 border border-amber-400/50 text-[10px] font-mono uppercase tracking-wider text-amber-200 font-bold">
                  {proModalMode === 'trial-offer'
                    ? 'Cadeau de bienvenue · 30 jours offerts'
                    : 'ORB PRO · 6 € / mois'}
                </span>
                <h2 className="text-lg font-extrabold text-white leading-tight">
                  {proModalMode === 'trial-offer'
                    ? 'Essaie ORB PRO gratuitement pendant 1 mois'
                    : 'Passe à ORB PRO'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  const curMode = proModalMode;
                  setProModalMode('none');
                  try {
                    if (curMode === 'trial-offer') dismissProBanner(pageSlug, 'offer');
                    else dismissProBanner(pageSlug, 'expired');
                  } catch {
                    // Ignore
                  }
                }}
                aria-label="Fermer"
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-100 text-xs font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {proModalReason && proModalMode === 'upgrade' && (
              <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/35 px-3 py-2 text-xs text-cyan-100 leading-relaxed">
                {proModalReason}
              </div>
            )}

            <div className="space-y-2.5">
              <div className="rounded-2xl bg-slate-900/85 border border-amber-400/30 p-3 space-y-1">
                <div className="text-xs font-extrabold text-amber-200">Monétisation &amp; Outils Pro</div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Boutique XXL, formulaire Booking relié (Email/IG/WhatsApp), EPK éditable, Contact .vcf, Carte QR, Dates &amp; Compte à rebours.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-cyan-400/30 p-3 space-y-1">
                <div className="text-xs font-extrabold text-cyan-200">Stats &amp; Croissance</div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Graphique d’activité 7 jours, taux de clic (CTR), classement par planète, export CSV et Signal Pulsar.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-purple-400/30 p-3 space-y-1">
                <div className="text-xs font-extrabold text-purple-200">Univers Illimité</div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Planètes illimitées, 6 liens/planète, Lecteur MP3 &amp; Embed, Code Secret Éclipse, GIFs, toutes les ambiances &amp; BPM.
                </p>
              </div>
            </div>

            {proModalMode === 'trial-offer' ? (
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={proActionLoading}
                  onClick={handleActivateTrial}
                  className="w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs shadow-[0_4px_16px_rgba(249,115,22,0.4)] hover:brightness-110 active:scale-95 transition cursor-pointer disabled:opacity-50"
                >
                  {proActionLoading ? 'Activation...' : 'Activer mon mois PRO gratuit (30 jours)'}
                </button>
                <p className="text-[11px] text-center text-emerald-300/90 font-semibold">
                  ✓ Aucune carte de paiement requise pour la version gratuite ni pour l’essai de 30 jours. Fin automatique sans perte de données.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setProBillingCycle('monthly')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold cursor-pointer transition flex flex-col items-center justify-center ${
                      proBillingCycle === 'monthly'
                        ? 'bg-cyan-500/20 text-white border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                        : 'text-slate-300 hover:text-white border border-transparent'
                    }`}
                  >
                    <span>Mensuel</span>
                    <span className="text-[11px] font-mono text-cyan-200">6 € / mois</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProBillingCycle('yearly')}
                    className={`pro-annual-breath relative py-2 px-2 rounded-xl text-xs font-extrabold cursor-pointer transition flex flex-col items-center justify-center border ${
                      proBillingCycle === 'yearly'
                        ? 'bg-linear-to-r from-amber-400/25 to-orange-500/25 text-amber-100 border-amber-300'
                        : 'bg-amber-500/10 text-amber-200 border-amber-400/55 hover:border-amber-300'
                    }`}
                  >
                    <span className="absolute -top-2 right-2 px-1.5 py-0.2 rounded-full bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 text-[8px] font-black uppercase">
                      -32 %
                    </span>
                    <span>Annuel</span>
                    <span className="text-[11px] font-mono text-amber-200">49 € / an</span>
                    <span className="text-[9px] text-emerald-300/90 font-semibold">soit 4,08 € / mois</span>
                  </button>
                </div>
                <button
                  type="button"
                  disabled={proActionLoading}
                  onClick={handleStartProCheckout}
                  className="w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center shadow-[0_4px_18px_rgba(249,115,22,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 transition cursor-pointer disabled:opacity-50"
                >
                  {proActionLoading
                    ? 'Redirection sécurisée Stripe...'
                    : proBillingCycle === 'yearly'
                    ? 'Commencer ORB PRO — 49 € / an'
                    : 'Commencer ORB PRO — 6 € / mois'}
                </button>
                <p className="text-[10px] text-center text-slate-400">
                  0 % de commission · Sans engagement · Données &amp; stats toujours conservées.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

    </>
  );
}
