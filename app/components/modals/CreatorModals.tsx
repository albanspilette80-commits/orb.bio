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
import { uploadOrbMedia } from '../../lib/supabase';

export function CreatorModals({ ctx }: { ctx: Record<string, unknown> }) {
  const {
    pageSlug,
    creator,
    setCreator,
    setAvatarError,
    authUser,
    userOwnedSlug,
    followerCount,
    storyCardBusy,
    storyCardMsg,
    isPwaInstalled,
    showPwaGuide,
    missionEmail,
    setMissionEmail,
    missionJoined,
    missionLoading,
    isFanPreview,
    setIsFanPreview,
    showCreatorModal,
    setShowCreatorModal,
    isEditingEpk,
    setIsEditingEpk,
    showVCardModal,
    setShowVCardModal,
    pagePlan,
    ui,
    showQrCode,
    isPlayingAudio,
    showEpkModal,
    setShowEpkModal,
    showVipQrPass,
    setShowVipQrPass,
    energyCount,
    hasSentEnergy,
    botHoneypot,
    setBotHoneypot,
    triggerToast,
    isPageOwner,
    isFanPreview,
    handleSignOut,
    handleDowngradeToFree,
    handleDeleteAccount,
    canEdit,
    isLifetimePro,
    handleInstallPwaClick,
    handleJoinMission,
    handleSendForce,
    handleToggleAudio,
    handleDownloadVCard,
    handleShareProfile,
    handleCopyUrl,
    normalizedAvatarUrl,
    hasValidAvatar,
    handleExportStoryCard
  } = ctx;

  return (
    <>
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
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {hasValidAvatar && (
                  <div className="w-11 h-11 rounded-full p-0.5 bg-linear-to-br from-cyan-300 to-blue-600 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.4)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={normalizedAvatarUrl}
                      alt={creator.handle}
                      onError={() => setAvatarError(true)}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-bold text-lg text-white truncate">{creator.handle}</h2>
                  <p className="text-xs text-cyan-300 truncate">{creator.bio}</p>
                  {followerCount > 0 && (
                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                      ✦ {followerCount} en orbite
                    </span>
                  )}
                </div>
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

            {/* JAUGE D'ÉNERGIE & RÉACTION COUP DE CŒUR */}
            <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/30 p-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                  Énergie du système
                </div>
                <div className="font-mono text-sm font-black text-white">
                  ⚡ {energyCount}
                </div>
              </div>
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={botHoneypot}
                onChange={(e) => setBotHoneypot(e.target.value)}
                className="sr-only"
              />
              <button
                type="button"
                disabled={hasSentEnergy}
                onClick={handleSendForce}
                className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition shrink-0 ${
                  hasSentEnergy
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                    : 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 cursor-pointer hover:brightness-110 active:scale-95'
                }`}
              >
                {hasSentEnergy ? ui.forceSent : ui.sendForce}
              </button>
            </div>

            {/* RACCOURCI APPLI TÉLÉPHONE (PWA) */}
            <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                    Appli raccourci téléphone
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">
                    {isPwaInstalled
                      ? 'Installée sur ton écran d’accueil'
                      : 'Ouvre ton système solaire en 1 clic'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleInstallPwaClick}
                  disabled={isPwaInstalled}
                  className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition shrink-0 ${
                    isPwaInstalled
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 cursor-default'
                      : 'bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-100 border border-cyan-400/50 cursor-pointer'
                  }`}
                >
                  {isPwaInstalled ? '✓ Installée' : 'Installer'}
                </button>
              </div>
              {showPwaGuide && !isPwaInstalled && (
                <div className="rounded-xl bg-slate-950/90 border border-cyan-400/25 p-2.5 text-[11px] text-slate-200 space-y-1 leading-snug">
                  <p>
                    <strong className="text-cyan-200">iPhone (Safari) :</strong> appuie sur{' '}
                    <span className="font-mono text-white">Partager (□↑)</span> →{' '}
                    <em>« Sur l’écran d’accueil »</em> → <strong>Ajouter</strong>.
                  </p>
                  <p>
                    <strong className="text-emerald-300">Android (Chrome) :</strong> appuie sur{' '}
                    <span className="font-mono text-white">⋮</span> en haut à droite →{' '}
                    <em>« Installer l’application »</em>.
                  </p>
                  <p>
                    <strong className="text-sky-300">PC (Chrome / Edge) :</strong> clique sur l’icône{' '}
                    <span className="font-mono text-white">⊕ / ⬇</span> à droite de la barre d’adresse →{' '}
                    <strong>Installer</strong>.
                  </p>
                </div>
              )}
            </div>

            {creator.audioPreviewUrl && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                    Extrait audio en direct
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {creator.audioTitle || 'Dernière sortie — Aperçu'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
                >
                  {isPlayingAudio ? '⏸ Pause' : '▶ Écouter'}
                </button>
              </div>
            )}

            {showQrCode && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/45 p-3.5 flex flex-col items-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.18)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=00f0ff&bgcolor=020617&margin=8&data=${encodeURIComponent(
                    `https://${creator.profileUrl}`
                  )}`}
                  alt={`QR Code ${creator.profileUrl}`}
                  width={160}
                  height={160}
                  className="rounded-xl border border-cyan-400/40"
                />
                <span className="text-[11px] font-mono text-cyan-200">
                  https://{creator.profileUrl}
                </span>
              </div>
            )}

            {!(isPageOwner || (authUser && userOwnedSlug?.toLowerCase() === pageSlug.toLowerCase())) ? (
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-200">Alertes Orbitales</span>
                <span className="text-[10px] text-slate-400">Sorties &amp; dates par e-mail</span>
              </div>
              {missionJoined ? (
                <div className="text-xs font-semibold text-emerald-300">
                  ✓ Tu es inscrit aux alertes de {creator.handle} !
                </div>
              ) : (
                <form onSubmit={handleJoinMission} className="flex gap-1.5">
                  <input
                    type="email"
                    required
                    value={missionEmail}
                    onChange={(e) => setMissionEmail(e.target.value)}
                    placeholder="ton@email.com"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={missionLoading}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-100 font-bold text-xs cursor-pointer transition shrink-0 disabled:opacity-50"
                  >
                    {missionLoading ? '...' : 'S’inscrire'}
                  </button>
                </form>
              )}
            </div>
            ) : (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-cyan-100 truncate">
                  Carte Story
                </div>
                <p className="text-[10px] text-slate-400 truncate">
                  {storyCardMsg || 'Partage ton système solaire sur tous tes réseaux et applis.'}
                </p>
              </div>
              <button
                type="button"
                disabled={storyCardBusy}
                onClick={handleExportStoryCard}
                className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-indigo-500 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0 disabled:opacity-50"
              >
                {storyCardBusy ? 'Création...' : '✦ Carte Story'}
              </button>
            </div>
            )}

            {!isPageOwner && !authUser && (
              <div className="text-center">
                <Link
                  href="/about"
                  onClick={() => setShowCreatorModal(false)}
                  className="text-[11px] font-semibold text-cyan-300/85 hover:text-cyan-200 transition"
                >
                  Crée ton propre système solaire <strong className="text-white">ORB</strong> en 30 sec →
                </Link>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleShareProfile();
                  setShowCreatorModal(false);
                }}
                className="py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {ui.share}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (canEdit) {
                    setShowCreatorModal(false);
                    setShowVCardModal(true);
                  } else {
                    handleDownloadVCard();
                  }
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-emerald-400/45 hover:border-emerald-300 text-emerald-200 text-xs font-bold cursor-pointer transition"
              >
                {ui.contactVcf}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreatorModal(false);
                  setShowVipQrPass(true);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-400/50 hover:border-cyan-300 text-cyan-200 text-xs font-bold cursor-pointer transition"
              >
                {ui.vipPass}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreatorModal(false);
                  setShowEpkModal(true);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-200 text-xs font-semibold cursor-pointer transition"
              >
                {ui.epkPro}
              </button>
            </div>

            {authUser && isPageOwner && !isFanPreview && (
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] text-emerald-300/90 font-semibold truncate">
                      ● {authUser.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-bold text-[11px] cursor-pointer transition shrink-0"
                  >
                    Copier mon lien
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col items-start gap-1">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="text-[10px] text-slate-400 hover:text-rose-300 hover:underline cursor-pointer transition"
                    >
                      Supprimer mon compte
                    </button>
                    {!isLifetimePro && (pagePlan === 'pro' || pagePlan === 'trial') ? (
                      <button
                        type="button"
                        onClick={handleDowngradeToFree}
                        className="text-[10px] text-amber-300/85 hover:text-amber-200 hover:underline cursor-pointer transition"
                      >
                        Revenir en version Gratuite
                      </button>
                    ) : isLifetimePro ? (
                      <span className="text-[10px] text-amber-300/80 font-semibold">
                        ✦ Abonnement PRO à vie
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleSignOut();
                      setShowCreatorModal(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 font-bold text-[11px] cursor-pointer transition shrink-0"
                  >
                    Se déconnecter
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODALE MEDIA KIT / EPK PRESS */}
      {showEpkModal && (
        <div
          onClick={() => {
            setShowEpkModal(false);
            setIsEditingEpk(false);
          }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-5 space-y-4 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                  Dossier Presse / EPK
                </span>
                <h2 className="font-bold text-lg text-white mt-1">{creator.handle}</h2>
              </div>
              <div className="flex items-center gap-1.5">
                {canEdit && !isFanPreview && (
                  <button
                    type="button"
                    onClick={() => setIsEditingEpk((v) => !v)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                      isEditingEpk
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                        : 'bg-cyan-500/15 text-cyan-200 border-cyan-400/40 hover:bg-cyan-500/25'
                    }`}
                  >
                    {isEditingEpk ? '✓ Terminer' : '✏️ Éditer'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowEpkModal(false);
                    setIsEditingEpk(false);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {isEditingEpk && canEdit ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Bio officielle (dossier presse)
                  </label>
                  <textarea
                    rows={4}
                    value={creator.epk?.pressBio ?? creator.bio}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: e.target.value,
                          bookingEmail: prev.epk?.bookingEmail || 'contact@orb.bio',
                          pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
                          keyStats: prev.epk?.keyStats || [],
                        },
                      }))
                    }
                    placeholder="Présentation officielle prête à copier par les médias et programmateurs..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Chiffres clés / Badges (séparés par des virgules)
                  </label>
                  <input
                    type="text"
                    value={(creator.epk?.keyStats || []).join(', ')}
                    onChange={(e) => {
                      const stats = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: prev.epk?.pressBio || prev.bio,
                          bookingEmail: prev.epk?.bookingEmail || 'contact@orb.bio',
                          pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
                          keyStats: stats,
                        },
                      }));
                    }}
                    placeholder="Ex : 120K+ streams, Belgique, Booking ouvert"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Email Pro / Booking
                  </label>
                  <input
                    type="email"
                    value={creator.epk?.bookingEmail || ''}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: prev.epk?.pressBio || prev.bio,
                          bookingEmail: e.target.value,
                          pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
                          keyStats: prev.epk?.keyStats || [],
                        },
                      }))
                    }
                    placeholder="booking@exemple.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Lien Photos HD &amp; Logo (Drive, Dropbox...)
                  </label>
                  <input
                    type="url"
                    value={creator.epk?.pressPhotosUrl || ''}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: prev.epk?.pressBio || prev.bio,
                          bookingEmail: prev.epk?.bookingEmail || 'contact@orb.bio',
                          pressPhotosUrl: e.target.value,
                          keyStats: prev.epk?.keyStats || [],
                        },
                      }))
                    }
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <p className="text-[10px] text-emerald-300/80">
                  ✓ Sauvegarde automatique activée sur ton compte.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-cyan-300">
                      Bio officielle (Prête à copier)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const bioText = creator.epk?.pressBio || creator.bio;
                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          navigator.clipboard.writeText(bioText).catch(() => {});
                        }
                        triggerToast('Bio officielle copiée !');
                      }}
                      className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-[11px] font-semibold cursor-pointer"
                    >
                      📋 Copier
                    </button>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {creator.epk?.pressBio || creator.bio}
                  </p>
                </div>

                {creator.epk?.keyStats && creator.epk.keyStats.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {creator.epk.keyStats.map((stat, sIdx) => (
                      <span
                        key={`epk-stat-${sIdx}`}
                        className="px-2.5 py-1 rounded-full bg-slate-900 border border-cyan-400/30 text-[11px] font-semibold text-cyan-100"
                      >
                        ✦ {stat}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  {creator.epk?.pressPhotosUrl && (
                    <a
                      href={creator.epk.pressPhotosUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs text-center hover:brightness-110 transition"
                    >
                      Photos HD &amp; Logo →
                    </a>
                  )}
                  <a
                    href={`mailto:${creator.epk?.bookingEmail || 'contact@orb.bio'}?subject=Booking%20${encodeURIComponent(creator.handle)}`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 font-bold text-xs text-center transition"
                  >
                    Contact Pro / Booking
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODALE FICHE CONTACT (.VCF) — ÉDITION & TÉLÉCHARGEMENT */}
      {showVCardModal && (
        <div
          onClick={() => setShowVCardModal(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-emerald-400/45 p-5 space-y-3.5 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  Fiche Contact (.vcf)
                </span>
                <h2 className="font-bold text-base text-white mt-1">
                  Informations personnelles
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowVCardModal(false)}
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              Renseigne uniquement les infos que tu souhaites partager quand un visiteur enregistre ta fiche contact sur son téléphone.
            </p>

            <div className="space-y-2.5">
              <input
                type="text"
                value={creator.vcard?.fullName ?? creator.handle}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, fullName: e.target.value },
                  }))
                }
                placeholder="Nom complet ou nom de scène"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              {!(isPageOwner || (authUser && userOwnedSlug?.toLowerCase() === pageSlug.toLowerCase())) ? (
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-200">Alertes Orbitales</span>
                <span className="text-[10px] text-slate-400">Sorties &amp; dates par e-mail</span>
              </div>
              {missionJoined ? (
                <div className="text-xs font-semibold text-emerald-300">
                  ✓ Tu es inscrit aux alertes de {creator.handle} !
                </div>
              ) : (
                <form onSubmit={handleJoinMission} className="flex gap-1.5">
                  <input
                    type="email"
                    required
                    value={missionEmail}
                    onChange={(e) => setMissionEmail(e.target.value)}
                    placeholder="ton@email.com"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={missionLoading}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-100 font-bold text-xs cursor-pointer transition shrink-0 disabled:opacity-50"
                  >
                    {missionLoading ? '...' : 'S’inscrire'}
                  </button>
                </form>
              )}
            </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  value={creator.vcard?.phone || ''}
                  onChange={(e) =>
                    setCreator((prev) => ({
                      ...prev,
                      vcard: { ...prev.vcard, phone: e.target.value },
                    }))
                  }
                  placeholder="Téléphone (optionnel)"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
                <input
                  type="text"
                  value={creator.vcard?.city || ''}
                  onChange={(e) =>
                    setCreator((prev) => ({
                      ...prev,
                      vcard: { ...prev.vcard, city: e.target.value },
                    }))
                  }
                  placeholder="Ville (optionnel)"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <input
                type="email"
                value={creator.vcard?.email ?? creator.epk?.bookingEmail ?? ''}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, email: e.target.value },
                  }))
                }
                placeholder="Email de contact"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <input
                type="text"
                value={creator.vcard?.organization ?? ''}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, organization: e.target.value },
                  }))
                }
                placeholder="Collectif / Label / Entreprise (optionnel)"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <textarea
                rows={2}
                value={creator.vcard?.note ?? creator.bio}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, note: e.target.value },
                  }))
                }
                placeholder="Note courte dans la fiche contact"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadVCard}
              className="w-full py-2.5 rounded-xl bg-linear-to-r from-emerald-500 to-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 active:scale-95 transition"
            >
              📥 Télécharger &amp; tester ma fiche (.vcf)
            </button>
          </div>
        </div>
      )}

      {/* PASSE VIP QR CODE PLEIN ÉCRAN (MODE NUIT / CONCERT) */}
      {showVipQrPass && (
        <VipQrModal
          handle={creator.handle}
          profileUrl={creator.profileUrl}
          onClose={() => setShowVipQrPass(false)}
        />
      )}

      {/* BANDEAU FLOTTANT POUR QUITTER L'APERÇU VISITEUR (BAS CENTRÉ, ZÉRO CHEVAUCHEMENT) */}
      {isFanPreview && (
        <button
          type="button"
          onClick={() => setIsFanPreview(false)}
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-xs shadow-[0_0_24px_rgba(34,211,238,0.65)] border border-white/60 cursor-pointer whitespace-nowrap"
        >
          ← Quitter l’aperçu fan
        </button>
      )}

    </>
  );
}
