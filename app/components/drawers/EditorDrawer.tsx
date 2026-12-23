// @ts-nocheck
'use client';

import React from 'react';
import { CosmicSelect } from '../ui/CosmicSelect';
import { THEME_STYLES, STAR_SHAPE_OPTIONS, ACCENT_COLOR_PRESETS, MAX_PLANET_LINKS, MAX_ORBIT_EMOJIS, PLANET_ICON_OPTIONS, ORBIT_EMOJI_OPTIONS, INITIAL_PLANETS, getPlanetLinks, getPlanetOrbitEmojis } from '../../orbitData';
import { harmonizeOrbits } from '../../lib/mediaEmbed';
import { uploadOrbMedia } from '../../lib/supabase';
export function EditorDrawer({ ctx }: { ctx: Record<string, unknown> }) {
  const {
    pageSlug,
    THEME_ENTRIES,
    SPACE_THEME_ENTRIES,
    creator,
    setCreator,
    setAvatarError,
    planets,
    setPlanets,
    patchPlanet,
    authUser,
    setShowAuthModal,
    setAuthMode,
    saveStatus,
    importBioUrl,
    setImportBioUrl,
    importBioLoading,
    setImportBioLoading,
    isFanPreview,
    setIsFanPreview,
    drawerMode,
    setDrawerMode,
    speedMultiplier,
    setSpeedMultiplier,
    ui,
    newLabel,
    setNewLabel,
    newTheme,
    setNewTheme,
    newOrbitChoice,
    setNewOrbitChoice,
    expandedLinksId,
    setExpandedLinksId,
    expandedDatesId,
    setExpandedDatesId,
    isAvatarListOpen,
    setIsAvatarListOpen,
    isAudioListOpen,
    setIsAudioListOpen,
    setIsPlayingAudio,
    setIsAudioOpen,
    setAvatarIdx,
    setTrackIdx,
    nowMs,
    audioBlobUrlRef,
    setChatMessages,
    triggerToast,
    canEdit,
    hasProAccess,
    openProUpgrade,
    handleAudioFileChange,
    handleAddPlanet,
    handleDeletePlanet,
    handleUpdatePlanetLink,
    handleAddPlanetLink,
    handleRemovePlanetLink,
    handleAddTourDate,
    handleUpdateTourDate,
    handleRemoveTourDate,
    handleAvatarFileChange,
    normalizedAvatarUrl,
    hasValidAvatar,
    accentColor,
    bpmSeconds
  } = ctx;

  return (
    <>
      {/* TIROIR ÉDITEUR COMPLET (CRÉATEUR CONNECTÉ OU ?admin=1) */}
      {canEdit && !isFanPreview && drawerMode === 'editor' && (
        <aside className="orb-editor-drawer fixed top-16 right-3 left-3 sm:left-auto sm:w-[440px] bottom-14 rounded-3xl bg-slate-950/95 backdrop-blur-md border border-cyan-400/35 p-4 z-40 flex flex-col justify-between overflow-hidden shadow-2xl">
          <div className="space-y-2 pb-2.5 border-b border-cyan-500/25">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-bold text-sm text-white truncate">{ui.editorTitle}</h2>
                {authUser ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono shrink-0 ${
                      saveStatus === 'saving'
                        ? 'bg-amber-500/20 text-amber-200'
                        : saveStatus === 'error'
                        ? 'bg-rose-500/20 text-rose-200'
                        : 'bg-emerald-500/20 text-emerald-200'
                    }`}
                  >
                    {saveStatus === 'saving'
                      ? 'Sauvegarde...'
                      : saveStatus === 'error'
                      ? 'Erreur'
                      : 'Sauvegardé'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 text-[10px] font-semibold cursor-pointer shrink-0 hover:bg-cyan-500/30"
                  >
                    Connecter pour sauver
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDrawerMode('none')}
                className="px-2 py-1 rounded-lg bg-white/5 text-cyan-200 text-xs cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  if (typeof window === 'undefined') return;
                  const myUrl = `${window.location.origin}${pageSlug === 'home' ? '/' : `/${pageSlug}`}`;
                  try {
                    await navigator.clipboard.writeText(myUrl);
                    triggerToast('Lien ORB copié ! Colle-le dans ta bio.');
                  } catch {
                    triggerToast(myUrl);
                  }
                }}
                className="flex-1 py-1 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-100 text-[11px] font-bold cursor-pointer truncate"
              >
                Copier mon lien ORB
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerMode('none');
                  setIsFanPreview(true);
                  triggerToast('Aperçu visiteur activé');
                }}
                className="py-1 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-[11px] font-semibold cursor-pointer shrink-0"
              >
                Aperçu fan
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
            {pageSlug === 'home' && !authUser && (
              <div className="rounded-2xl bg-linear-to-r from-cyan-500/20 via-slate-900/95 to-blue-500/20 border border-cyan-400/50 px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_0_18px_rgba(34,211,238,0.18)]">
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-cyan-100 truncate">
                    Mode démo en direct
                  </div>
                  <p className="text-[10px] text-slate-300 leading-snug">
                    Crée ton compte gratuit pour sauvegarder ton univers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.sessionStorage.setItem(
                        'orb-demo-draft',
                        JSON.stringify({
                          planets,
                          visuals: {
                            spaceTheme: creator.spaceTheme,
                            bpm: creator.bpm,
                            fontStyle: creator.fontStyle,
                            starShape: creator.starShape,
                            dailyNote: creator.dailyNote,
                            rotatingNotes: creator.rotatingNotes,
                          },
                        })
                      );
                    } catch {
                      // Ignore storage errors
                    }
                    setAuthMode('signup');
                    setShowAuthModal(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
                >
                  ✦ Garder (gratuit)
                </button>
              </div>
            )}

            {/* FICHE ORB PRO (MISE EN AVANT 49 €/AN) */}
            {!hasProAccess && (
              <div className="rounded-2xl bg-linear-to-r from-amber-500/20 via-slate-900/95 to-orange-500/20 border border-amber-400/55 px-3.5 py-3 flex items-center justify-between gap-3 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black tracking-wide text-amber-200">
                      ORB PRO
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[9px] font-black text-amber-100">
                      49 € / an
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-snug">
                    Planètes illimitées, galerie 10 photos, Booking &amp; stats complètes · <strong className="text-amber-200">30j offerts</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openProUpgrade(
                      'Débloque toutes les options d’édition avancées avec ORB PRO dès 49 € / an.'
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer hover:brightness-110 transition shrink-0"
                >
                  Essayer PRO
                </button>
              </div>
            )}

            {/* 4 MODÈLES PRÊTS À L'EMPLOI EN 1 CLIC */}
            <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-wide text-white">
                  Modèles prêts à l’emploi
                </span>
                <span className="text-[10px] text-cyan-300/80 font-mono">1 clic</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  {
                    id: 'music',
                    label: 'Musicien / DJ',
                    theme: 'nebula' as const,
                    bpm: 118,
                    note: 'Nouveau single disponible partout ✨',
                    planets: [
                      { ...INITIAL_PLANETS[0], id: 'preset-sp', label: 'Spotify', category: 'Musique', theme: 'emerald' as const, orbitPercent: 48, angle: 0.4, speed: 0.0022, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[1], id: 'preset-yt', label: 'Clips & Live', category: 'Vidéo', theme: 'crimson' as const, orbitPercent: 68, angle: 2.1, speed: 0.0018, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[2], id: 'preset-ig', label: 'Instagram', category: 'Réseaux', theme: 'royal' as const, orbitPercent: 84, angle: 3.9, speed: 0.0015, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[3], id: 'preset-bk', label: 'Booking / Dates', category: 'Scène', theme: 'amber' as const, orbitPercent: 96, angle: 5.2, speed: 0.0012, active: true, clicks: 0 },
                    ],
                  },
                  {
                    id: 'artist',
                    label: 'Artiste / Visuel',
                    theme: 'emerald' as const,
                    bpm: 84,
                    note: 'Commandes & prints signés ouverts',
                    planets: [
                      { ...INITIAL_PLANETS[2], id: 'preset-ig', label: 'Instagram', category: 'Art', theme: 'prism' as const, orbitPercent: 50, angle: 0.5, speed: 0.002, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[3], id: 'preset-shop', label: 'Boutique Prints', category: 'Boutique', theme: 'amber' as const, orbitPercent: 70, angle: 2.3, speed: 0.0016, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[1], id: 'preset-pf', label: 'Portfolio', category: 'Art', theme: 'cyber' as const, orbitPercent: 88, angle: 4.2, speed: 0.0013, active: true, clicks: 0 },
                    ],
                  },
                  {
                    id: 'video',
                    label: 'Vidéo / Stream',
                    theme: 'cyber' as const,
                    bpm: 110,
                    note: 'En live cette semaine — rejoins le chat',
                    planets: [
                      { ...INITIAL_PLANETS[1], id: 'preset-yt', label: 'YouTube', category: 'Vidéo', theme: 'crimson' as const, orbitPercent: 50, angle: 0.3, speed: 0.0022, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[2], id: 'preset-tw', label: 'Twitch / TikTok', category: 'Vidéo', theme: 'royal' as const, orbitPercent: 72, angle: 2.4, speed: 0.0017, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[3], id: 'preset-dc', label: 'Discord / Collab', category: 'Communauté', theme: 'eclipse' as const, orbitPercent: 90, angle: 4.5, speed: 0.0014, active: true, clicks: 0 },
                    ],
                  },
                  {
                    id: 'shop',
                    label: 'Marque / Boutique',
                    theme: 'supernova' as const,
                    bpm: 92,
                    note: 'Nouvelle collection en édition limitée',
                    planets: [
                      { ...INITIAL_PLANETS[3], id: 'preset-shop', label: 'Boutique', category: 'Boutique', theme: 'amber' as const, orbitPercent: 52, angle: 0.6, speed: 0.002, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[2], id: 'preset-ig', label: 'Galerie IG', category: 'Réseaux', theme: 'crimson' as const, orbitPercent: 72, angle: 2.6, speed: 0.0016, active: true, clicks: 0 },
                      { ...INITIAL_PLANETS[0], id: 'preset-ct', label: 'Contact / Pro', category: 'Business', theme: 'cyber' as const, orbitPercent: 90, angle: 4.7, speed: 0.0013, active: true, clicks: 0 },
                    ],
                  },
                ] satisfies Array<{ id: string; label: string; theme: SpaceTheme; bpm: number; note: string; planets: Planet[] }>).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== 'undefined' &&
                        !window.confirm(`Appliquer le modèle « ${preset.label} » ? Tes planètes actuelles seront remplacées par ce modèle prêt à l’emploi.`)
                      ) {
                        return;
                      }
                      setPlanets(preset.planets);
                      setCreator((prev) => ({
                        ...prev,
                        spaceTheme: preset.theme,
                        bpm: preset.bpm,
                        dailyNote: preset.note,
                        rotatingNotes: undefined,
                      }));
                      triggerToast(`Modèle ${preset.label} appliqué !`);
                    }}
                    className="px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-cyan-500/15 border border-cyan-500/25 hover:border-cyan-400/55 text-[11px] font-bold text-cyan-100 text-left transition cursor-pointer truncate"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* IMPORT LINKTREE / BEACONS / PAGE BIO */}
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <span className="block text-[11px] font-bold text-cyan-200">
                  Importer depuis Linktree, Beacons, Bento…
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={importBioUrl}
                    onChange={(e) => setImportBioUrl(e.target.value)}
                    placeholder="linktr.ee/tonnom ou beacons.ai/..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    disabled={importBioLoading || !importBioUrl.trim()}
                    onClick={async () => {
                      if (importBioLoading || !importBioUrl.trim()) return;
                      setImportBioLoading(true);
                      try {
                        const res = await fetch('/api/import-links', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ url: importBioUrl.trim() }),
                        });
                        const data = (await res.json()) as {
                          links?: Array<{
                            url: string;
                            label: string;
                            category: string;
                            theme: PlanetTheme;
                          }>;
                          error?: string;
                        };
                        if (!res.ok || !data.links || data.links.length === 0) {
                          triggerToast(data.error || 'Aucun lien trouvé sur cette page.');
                          return;
                        }
                        const maxPlanets = hasProAccess ? 12 : 4;
                        const maxLinksPerPlanet = hasProAccess ? MAX_PLANET_LINKS : 3;
                        const batchStamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
                        const sourceHost = importBioUrl.trim().replace(/^https?:\/\//i, '').slice(0, 28);

                        // Regrouper intelligemment les liens par catégorie (Musique, Vidéo, Réseaux, Boutique, Liens)
                        const grouped = new Map<string, typeof data.links>();
                        for (const lnk of data.links) {
                          const cat = lnk.category || 'Liens';
                          const arr = grouped.get(cat) || [];
                          if (!arr.some((x) => x.url === lnk.url)) arr.push(lnk);
                          grouped.set(cat, arr);
                        }

                        setPlanets((prev) => {
                          const next = prev.map((p) => ({ ...p, links: [...getPlanetLinks(p)] }));
                          let addedCount = 0;

                          for (const [cat, catLinks] of grouped.entries()) {
                            const existingIdx = next.findIndex(
                              (p) =>
                                (p.category || '').toLowerCase() === cat.toLowerCase() ||
                                p.label.toLowerCase() === cat.toLowerCase()
                            );
                            if (existingIdx >= 0) {
                              const cur = next[existingIdx];
                              const curLinks = getPlanetLinks(cur);
                              const merged = [...curLinks];
                              for (const lnk of catLinks) {
                                if (merged.length >= maxLinksPerPlanet) break;
                                if (!merged.some((m) => m.url === lnk.url)) {
                                  merged.push({
                                    id: `imp-l-${batchStamp}-${merged.length}`,
                                    label: lnk.label,
                                    url: lnk.url,
                                  });
                                  addedCount += 1;
                                }
                              }
                              next[existingIdx] = {
                                ...cur,
                                links: merged,
                                url: merged[0]?.url || cur.url,
                                active: true,
                              };
                            } else if (next.length < maxPlanets) {
                              const first = catLinks[0];
                              const newLinks = catLinks.slice(0, maxLinksPerPlanet).map((lnk, li) => ({
                                id: `imp-l-${batchStamp}-${next.length}-${li}`,
                                label: lnk.label,
                                url: lnk.url,
                              }));
                              addedCount += newLinks.length;
                              next.push({
                                ...INITIAL_PLANETS[next.length % INITIAL_PLANETS.length],
                                id: `imp-${batchStamp}-${next.length}`,
                                label: catLinks.length === 1 ? first.label : cat,
                                category: cat,
                                subtitle: `Importé depuis ${sourceHost}`,
                                theme: first.theme,
                                url: first.url,
                                ctaText: `Ouvrir ${catLinks.length === 1 ? first.label : cat}`,
                                links: newLinks,
                                angle: Number(((next.length / Math.max(1, next.length + 1)) * Math.PI * 2).toFixed(2)),
                                speed: Number((0.0022 - next.length * 0.00018).toFixed(4)),
                                active: true,
                                clicks: 0,
                              });
                            }
                          }
                          triggerToast(
                            addedCount > 0
                              ? `${addedCount} lien(s) rangé(s) dans tes planètes !`
                              : 'Tous ces liens étaient déjà dans tes planètes.'
                          );
                          return harmonizeOrbits(next);
                        });
                        setImportBioUrl('');
                      } catch {
                        triggerToast('Erreur réseau lors de l’import.');
                      } finally {
                        setImportBioLoading(false);
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 font-bold text-[11px] whitespace-nowrap cursor-pointer transition disabled:opacity-50 shrink-0"
                  >
                    {importBioLoading ? '...' : 'Importer'}
                  </button>
                </div>
              </div>
            </div>

            {/* AVATAR & UNIVERS DE L'ÉTOILE (EFFET RAYONNANT AU RYTHME DU BPM) */}
            <div
              style={
                {
                  borderColor: `${accentColor}88`,
                  background: `linear-gradient(145deg, ${accentColor}26 0%, rgba(15, 23, 42, 0.92) 55%, ${accentColor}14 100%)`,
                  animationDuration: `${bpmSeconds}s`,
                  '--star-glow-soft': `${accentColor}44`,
                  '--star-glow-strong': `${accentColor}90`,
                  '--star-glow-inner': `${accentColor}22`,
                } as React.CSSProperties
              }
              className="editor-star-glow rounded-2xl border p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold tracking-wide text-white">
                  ÉTOILE
                </span>
                {Boolean(creator.avatarUrl?.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarError(false);
                      setCreator((prev) => ({ ...prev, avatarUrl: '' }));
                      triggerToast('Image de l’étoile retirée');
                    }}
                    className="text-[11px] text-rose-300 hover:underline cursor-pointer"
                  >
                    Retirer l’image
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full p-0.5 bg-linear-to-br from-cyan-300 to-blue-600 shrink-0">
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden text-[10px] font-black text-cyan-200">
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
                <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-semibold text-center transition cursor-pointer">
                  Importer image / GIF
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 space-y-1">
                  <span className="text-[11px] font-bold text-slate-200">Nom du compte</span>
                  <input
                    type="text"
                    value={creator.handle}
                    maxLength={32}
                    onChange={(e) =>
                      setCreator((prev) => ({ ...prev, handle: e.target.value }))
                    }
                    placeholder="@monpseudo"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-200">Initiales</span>
                  <input
                    type="text"
                    value={creator.shortName}
                    maxLength={4}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        shortName: e.target.value.toUpperCase().slice(0, 4),
                      }))
                    }
                    placeholder="ORB"
                    title="Initiales dans l'étoile (4 caractères max)"
                    className="w-full px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-center font-mono font-bold uppercase text-cyan-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* ACCORDÉON MULTI-IMAGES / GIFS (COMME LES LIENS DES PLANÈTES) */}
              {(() => {
                const rawAvatars =
                  creator.avatarUrl?.startsWith('data:') || creator.avatarUrl?.startsWith('blob:')
                    ? []
                    : (creator.avatarUrl || '')
                        .split(/\r?\n/)
                        .map((s) => s.trim())
                        .filter(Boolean);
                const updateAvatars = (nextList: string[]) => {
                  setAvatarError(false);
                  setAvatarIdx(0);
                  setCreator((prev) => ({ ...prev, avatarUrl: nextList.join('\n') }));
                };
                return (
                  <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsAvatarListOpen((o) => !o)}
                      className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
                    >
                      <span className="font-bold flex items-center gap-1.5 text-white">
                        <span>Images / GIFs</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
                          {rawAvatars.length}
                        </span>
                      </span>
                      <span className="text-cyan-400/80 text-[10px]">
                        {isAvatarListOpen ? '▲' : '▼'}
                      </span>
                    </button>
                    {isAvatarListOpen && (
                      <div className="px-2 pb-2 pt-1 space-y-1.5 border-t border-cyan-500/15">
                        {rawAvatars.map((u, idx) => (
                          <div key={`av-row-${idx}`} className="flex items-center gap-1">
                            <span className="text-[10px] font-mono text-cyan-400/70 px-1 shrink-0">
                              #{idx + 1}
                            </span>
                            <input
                              type="url"
                              value={u}
                              onChange={(e) => {
                                const next = [...rawAvatars];
                                next[idx] = e.target.value;
                                updateAvatars(next);
                              }}
                              placeholder="https://..."
                              className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
                            />
                            <button
                              type="button"
                              onClick={() => updateAvatars(rawAvatars.filter((_, j) => j !== idx))}
                              className="px-1.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <div className="flex gap-1.5 pt-0.5">
                          <label className="flex-1 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-[11px] font-bold text-center transition cursor-pointer">
                            + Importer image / GIF
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif,image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                if (authUser) {
                                  triggerToast('Envoi de l’image en cours…');
                                  uploadOrbMedia(authUser.id, file, 'avatars').then((res) => {
                                    if (res.url) {
                                      updateAvatars([...rawAvatars, res.url]);
                                      triggerToast('Image / GIF ajouté ✓');
                                    } else {
                                      triggerToast(res.error || 'Échec de l’envoi');
                                    }
                                  });
                                } else {
                                  const objUrl = URL.createObjectURL(file);
                                  updateAvatars([...rawAvatars, objUrl]);
                                  triggerToast('Image ajoutée (mode démo)');
                                }
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => updateAvatars([...rawAvatars, 'https://'])}
                            className="px-2.5 py-1.5 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[10px] font-semibold transition cursor-pointer shrink-0"
                          >
                            + URL
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                <span className="text-xs font-bold tracking-wide text-white">Ambiance spatiale</span>
                <CosmicSelect
                  label="Ambiance spatiale"
                  value={creator.spaceTheme || 'cyber'}
                  options={SPACE_THEME_ENTRIES.map(([key, val]) => ({ value: key, label: val.label }))}
                  onChange={(v) =>
                    setCreator((prev) => ({
                      ...prev,
                      spaceTheme: v as SpaceTheme,
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
                />
              </div>

              <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                <span className="text-xs font-bold tracking-wide text-white">Forme de l’étoile</span>
                <CosmicSelect
                  label="Forme de l’étoile"
                  value={creator.starShape || 'circle'}
                  options={STAR_SHAPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                  onChange={(v) =>
                    setCreator((prev) => ({ ...prev, starShape: v as StarShape }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
                />
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-xs font-semibold text-slate-200">Couleur d’accent</span>
                  <div className="flex items-center gap-1.5">
                    {ACCENT_COLOR_PRESETS.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setCreator((prev) => ({ ...prev, accentColor: col }))}
                        style={{ backgroundColor: col }}
                        aria-label={`Couleur ${col}`}
                        className={`w-4 h-4 rounded-full cursor-pointer transition ${
                          accentColor === col ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                <span className="text-xs font-bold tracking-wide text-white">Réception Booking / Contact</span>
                <div className="flex gap-1.5">
                  <select
                    value={creator.bookingChannel || 'email'}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        bookingChannel: e.target.value as BookingChannel,
                      }))
                    }
                    aria-label="Canal de réception Booking"
                    className="w-28 px-2 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-white shrink-0"
                  >
                    <option value="email">Email</option>
                    <option value="instagram">DM Insta</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="url">Autre lien</option>
                  </select>
                  <input
                    type="text"
                    value={creator.bookingTarget ?? creator.epk?.bookingEmail ?? ''}
                    onChange={(e) =>
                      setCreator((prev) => ({ ...prev, bookingTarget: e.target.value }))
                    }
                    placeholder={
                      (creator.bookingChannel || 'email') === 'email'
                        ? 'ton@email.com'
                        : creator.bookingChannel === 'instagram'
                        ? '@ton_insta'
                        : creator.bookingChannel === 'whatsapp'
                        ? '+32470123456'
                        : 'https://t.me/...'
                    }
                    className="flex-1 min-w-0 px-2 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="pt-1.5 border-t border-white/10 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold tracking-wide text-white">Tempo de l’étoile (BPM)</span>
                  <span className="font-mono text-cyan-300">{creator.bpm || 90} BPM</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="160"
                  step="2"
                  value={creator.bpm || 90}
                  onChange={(e) =>
                    setCreator((prev) => ({ ...prev, bpm: parseInt(e.target.value, 10) }))
                  }
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                <span className="text-xs font-bold tracking-wide text-white">Message d’accueil du Chat</span>
                <input
                  type="text"
                  value={creator.chatWelcome ?? 'Bienvenue dans mon univers ! Laisse un message ici ✨'}
                  onChange={(e) => {
                    const nextWelcome = e.target.value;
                    setCreator((prev) => ({ ...prev, chatWelcome: nextWelcome }));
                    setChatMessages((prev) => {
                      const updated = prev.map((m) =>
                        m.id === 'welcome-1'
                          ? { ...m, text: nextWelcome || 'Bienvenue !' }
                          : m
                      );
                      try {
                        window.localStorage.setItem(`orbit-chat-${creator.handle}`, JSON.stringify(updated));
                      } catch {
                        // Ignore storage errors
                      }
                      return updated;
                    });
                  }}
                  maxLength={140}
                  placeholder="Message de bienvenue dans le chat..."
                  className="w-full px-2.5 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                {(() => {
                  const MAX_DAILY_NOTES = 5;
                  const currentNotes =
                    creator.rotatingNotes && creator.rotatingNotes.length > 0
                      ? creator.rotatingNotes
                      : creator.dailyNote
                      ? [creator.dailyNote]
                      : [''];
                  const updateNotes = (nextList: string[]) => {
                    const cleaned = nextList.map((s) => s.trim()).filter(Boolean);
                    setCreator((prev) => ({
                      ...prev,
                      dailyNote: nextList.length === 1 ? nextList[0] : cleaned[0] || '',
                      rotatingNotes: nextList.length > 1 ? nextList : undefined,
                    }));
                  };
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold tracking-wide text-white">
                          Mot du jour (Capsule)
                        </span>
                        <span className="text-[10px] font-mono text-cyan-300/80">
                          {currentNotes.filter((n) => n.trim()).length}/{MAX_DAILY_NOTES}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {currentNotes.map((noteVal, nIdx) => (
                          <div key={`daily-note-${nIdx}`} className="flex items-center gap-1">
                            <input
                              type="text"
                              value={noteVal}
                              onChange={(e) => {
                                const next = [...currentNotes];
                                next[nIdx] = e.target.value;
                                updateNotes(next);
                              }}
                              maxLength={90}
                              placeholder={`Message ${nIdx + 1} (ex: En studio toute la nuit)`}
                              className="flex-1 min-w-0 px-2.5 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
                            />
                            {currentNotes.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = currentNotes.filter((_, i) => i !== nIdx);
                                  updateNotes(next);
                                }}
                                aria-label={`Supprimer le message ${nIdx + 1}`}
                                className="px-1.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        ))}
                        {currentNotes.length < MAX_DAILY_NOTES && (
                          <button
                            type="button"
                            onClick={() => updateNotes([...currentNotes, ''])}
                            className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
                          >
                            + Ajouter un message ({currentNotes.length}/{MAX_DAILY_NOTES})
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="pt-1.5 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-white">Extrait audio (MP3)</span>
                  {creator.audioPreviewUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlayingAudio(false);
                        setIsAudioOpen(false);
                        if (audioBlobUrlRef.current) {
                          URL.revokeObjectURL(audioBlobUrlRef.current);
                          audioBlobUrlRef.current = null;
                        }
                        setCreator((prev) => ({ ...prev, audioPreviewUrl: '', audioTitle: '' }));
                        triggerToast('Extrait audio supprimé');
                      }}
                      className="text-[10px] text-rose-300 hover:underline cursor-pointer"
                    >
                      Retirer
                    </button>
                  )}
                </div>
                <label className="w-full py-1.5 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-semibold text-center transition cursor-pointer block">
                  Importer audio (MP3 / M4A / WAV recommandés)
                  <input
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/*"
                    onChange={handleAudioFileChange}
                    className="hidden"
                  />
                </label>
                {/* ACCORDÉON MULTI-PISTES MP3 (COMME LES LIENS DES PLANÈTES) */}
                {(() => {
                  const rawTracks = creator.audioPreviewUrl?.startsWith('blob:')
                    ? []
                    : (creator.audioPreviewUrl || '')
                        .split(/\r?\n/)
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line, i) => {
                          const pipeIdx = line.indexOf('|');
                          if (pipeIdx > 0) {
                            return {
                              title: line.slice(0, pipeIdx).trim(),
                              url: line.slice(pipeIdx + 1).trim(),
                            };
                          }
                          return {
                            title: i === 0 && creator.audioTitle ? creator.audioTitle : `Piste ${i + 1}`,
                            url: line,
                          };
                        });
                  const saveTracks = (nextTracks: Array<{ title: string; url: string }>) => {
                    setIsPlayingAudio(false);
                    setTrackIdx(0);
                    const serialized = nextTracks
                      .map((t) => `${t.title.trim() || 'Extrait'} | ${t.url.trim()}`)
                      .join('\n');
                    setCreator((prev) => ({
                      ...prev,
                      audioPreviewUrl: serialized,
                      audioTitle: nextTracks[0]?.title || prev.audioTitle,
                    }));
                  };
                  return (
                    <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setIsAudioListOpen((o) => !o)}
                        className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
                      >
                        <span className="font-bold flex items-center gap-1.5 text-white">
                          <span>Pistes MP3</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
                            {rawTracks.length}
                          </span>
                        </span>
                        <span className="text-cyan-400/80 text-[10px]">
                          {isAudioListOpen ? '▲' : '▼'}
                        </span>
                      </button>
                      {isAudioListOpen && (
                        <div className="px-2 pb-2 pt-1 space-y-2 border-t border-cyan-500/15">
                          {rawTracks.map((tr, idx) => (
                            <div
                              key={`tr-row-${idx}`}
                              className="rounded-lg bg-slate-900/80 border border-cyan-500/15 p-1.5 space-y-1"
                            >
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] font-mono text-cyan-400/70 px-1 shrink-0">
                                  #{idx + 1}
                                </span>
                                <input
                                  type="text"
                                  value={tr.title}
                                  onChange={(e) => {
                                    const next = [...rawTracks];
                                    next[idx] = { ...tr, title: e.target.value };
                                    saveTracks(next);
                                  }}
                                  placeholder="Titre du morceau"
                                  className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-xs text-white focus:outline-none focus:border-cyan-400"
                                />
                                <button
                                  type="button"
                                  onClick={() => saveTracks(rawTracks.filter((_, j) => j !== idx))}
                                  className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                                >
                                  ✕
                                </button>
                              </div>
                              <input
                                type="url"
                                value={tr.url}
                                onChange={(e) => {
                                  const next = [...rawTracks];
                                  next[idx] = { ...tr, url: e.target.value };
                                  saveTracks(next);
                                }}
                                placeholder="https://.../*.mp3 (ou lien Drive/Dropbox)"
                                className="w-full px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              saveTracks([
                                ...rawTracks,
                                { title: `Piste ${rawTracks.length + 1}`, url: 'https://' },
                              ])
                            }
                            className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
                          >
                            + Ajouter une piste MP3
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/70 border border-cyan-500/25 p-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold tracking-wide text-white">Vitesse des orbites</span>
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

            {/* ORDRE DES PLANÈTES (VUE COMPACTE POUR RÉORGANISER EN 1 CLIC) */}
            {planets.length > 1 && (
              <div className="rounded-2xl bg-slate-900/70 border border-cyan-500/25 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wide text-white">Ordre des planètes</span>
                  <span className="text-[10px] text-cyan-200/70">Vue liste &amp; orbites</span>
                </div>
                <div className="space-y-1">
                  {planets.map((p, idx) => (
                    <div
                      key={`order-${p.id}`}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-white/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono text-cyan-300/80 w-4 shrink-0">#{idx + 1}</span>
                        <span
                          style={{ background: THEME_STYLES[p.theme].sphereBg }}
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                        />
                        <span className="text-xs font-semibold text-white truncate">{p.label}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setPlanets((prev) => {
                              const curIdx = prev.findIndex((item) => item.id === p.id);
                              if (curIdx <= 0) return prev;
                              const next = [...prev];
                              [next[curIdx - 1], next[curIdx]] = [next[curIdx], next[curIdx - 1]];
                              return harmonizeOrbits(next);
                            })
                          }
                          aria-label={`Monter ${p.label}`}
                          className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 disabled:opacity-25 text-white text-xs font-bold cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === planets.length - 1}
                          onClick={() =>
                            setPlanets((prev) => {
                              const curIdx = prev.findIndex((item) => item.id === p.id);
                              if (curIdx < 0 || curIdx >= prev.length - 1) return prev;
                              const next = [...prev];
                              [next[curIdx], next[curIdx + 1]] = [next[curIdx + 1], next[curIdx]];
                              return harmonizeOrbits(next);
                            })
                          }
                          aria-label={`Descendre ${p.label}`}
                          className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 disabled:opacity-25 text-white text-xs font-bold cursor-pointer"
                        >
                          ↓
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {planets.map((p, idx) => {
                const pColor = THEME_STYLES[p.theme].badgeColor;
                return (
                <div
                  key={p.id}
                  style={{
                    borderColor: `${pColor}75`,
                    background: `linear-gradient(145deg, ${pColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${pColor}12 100%)`,
                    boxShadow: `0 0 18px ${pColor}28, inset 0 0 16px ${pColor}14`,
                  }}
                  className="rounded-2xl border p-3 space-y-2.5"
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
                        patchPlanet(idx, { label: e.target.value })
                      }
                      className="bg-transparent text-sm font-bold text-white focus:outline-none border-b border-transparent focus:border-cyan-400 w-full min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => patchPlanet(idx, (item) => ({ active: !item.active }))}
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
                    <CosmicSelect
                      label={`Thème de ${p.label}`}
                      value={p.theme}
                      options={THEME_ENTRIES.map(([key, val]) => ({ value: key, label: val.label }))}
                      onChange={(v) => {
                        const chosenTheme = v as PlanetTheme;
                        patchPlanet(idx, { theme: chosenTheme,
                                  badgeColor: THEME_STYLES[chosenTheme].badgeColor, });
                      }}
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
                    />

                    <CosmicSelect
                      label={`Effet de ${p.label}`}
                      value={p.planetEffect || 'auto'}
                      options={[
                        { value: 'auto', label: 'Effet: Auto' },
                        ...STAR_SHAPE_OPTIONS.filter((o) => o.value !== 'circle' && o.value !== 'diamond'),
                      ]}
                      onChange={(v) => patchPlanet(idx, { planetEffect: v })}
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
                    />

                    <CosmicSelect
                      label={`Orbite de ${p.label}`}
                      value={p.orbitShape}
                      options={[
                        { value: 'circle', label: 'Ronde' },
                        { value: 'oval', label: 'Ovale' },
                        { value: 'electron', label: 'Électron' },
                        { value: 'comet', label: 'Comète' },
                      ]}
                      onChange={(v) => {
                        const chosenShape = v as OrbitShape;
                        const nextTilt =
                          chosenShape === 'circle'
                            ? 0
                            : p.orbitTilt !== 0
                            ? p.orbitTilt
                            : chosenShape === 'electron'
                            ? 32
                            : -22;
                        setPlanets((prev) =>
                          harmonizeOrbits(
                            prev.map((item, i) =>
                              i === idx ? { ...item, orbitShape: chosenShape, orbitTilt: nextTilt } : item
                            )
                          )
                        );
                      }}
                      className="w-28 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 shrink-0"
                    />
                  </div>

                  <div className="flex gap-1.5">
                    <CosmicSelect
                      label={`Icône de ${p.label}`}
                      value={p.icon || 'auto'}
                      options={PLANET_ICON_OPTIONS.map((opt) => ({
                        value: opt.value,
                        label: opt.label,
                      }))}
                      onChange={(v) => {
                        const chosenIcon = v as PlanetIconType;
                        patchPlanet(idx, { icon: chosenIcon });
                      }}
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100"
                    />

                    {(() => {
                      const currentEmojis = getPlanetOrbitEmojis(p);
                      return (
                        <select
                          value=""
                          disabled={currentEmojis.length >= MAX_ORBIT_EMOJIS}
                          onChange={(e) => {
                            const chosenEmoji = e.target.value;
                            if (!chosenEmoji) return;
                            setPlanets((prev) =>
                              prev.map((item, i) => {
                                if (i !== idx) return item;
                                const list = getPlanetOrbitEmojis(item);
                                if (list.length >= MAX_ORBIT_EMOJIS) return item;
                                return {
                                  ...item,
                                  orbitEmoji: undefined,
                                  orbitEmojis: [...list, chosenEmoji],
                                };
                              })
                            );
                          }}
                          aria-label={`Ajouter un objet en orbite de ${p.label}`}
                          className="w-32 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 shrink-0 disabled:opacity-50"
                        >
                          <option value="">
                            {currentEmojis.length >= MAX_ORBIT_EMOJIS
                              ? `Max (${MAX_ORBIT_EMOJIS}/${MAX_ORBIT_EMOJIS})`
                              : `+ Objet (${currentEmojis.length}/${MAX_ORBIT_EMOJIS})`}
                          </option>
                          {ORBIT_EMOJI_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      );
                    })()}
                  </div>

                  {(() => {
                    const currentEmojis = getPlanetOrbitEmojis(p);
                    if (currentEmojis.length === 0) return null;
                    return (
                      <div className="flex flex-wrap items-center gap-1">
                        {currentEmojis.map((em, eIdx) => (
                          <button
                            key={`${p.id}-chip-${eIdx}`}
                            type="button"
                            onClick={() =>
                              setPlanets((prev) =>
                                prev.map((item, i) => {
                                  if (i !== idx) return item;
                                  const nextList = getPlanetOrbitEmojis(item).filter(
                                    (_, j) => j !== eIdx
                                  );
                                  return {
                                    ...item,
                                    orbitEmoji: undefined,
                                    orbitEmojis: nextList,
                                  };
                                })
                              )
                            }
                            title="Cliquer pour retirer"
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-950 border border-cyan-500/30 hover:border-rose-400/60 text-[11px] text-cyan-100 cursor-pointer transition"
                          >
                            <span>{em}</span>
                            <span className="text-[9px] text-rose-300/80">✕</span>
                          </button>
                        ))}
                      </div>
                    );
                  })()}

                  {(() => {
                    const planetLinks = getPlanetLinks(p);
                    const isLinksOpen = expandedLinksId === p.id;
                    return (
                      <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLinksId((cur) => (cur === p.id ? null : p.id))
                          }
                          className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
                        >
                          <span className="font-medium flex items-center gap-1.5">
                            <span>Liens</span>
                            <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
                              {planetLinks.length}/{MAX_PLANET_LINKS}
                            </span>
                          </span>
                          <span className="text-cyan-400/80 text-[10px]">
                            {isLinksOpen ? '▲' : '▼'}
                          </span>
                        </button>

                        {isLinksOpen && (
                          <div className="px-2 pb-2 pt-1 space-y-2 border-t border-cyan-500/15">
                            {planetLinks.map((lnk, lIdx) => (
                              <div
                                key={lnk.id}
                                className="rounded-lg bg-slate-900/80 border border-cyan-500/15 p-1.5 space-y-1"
                              >
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] font-mono text-cyan-400/70 px-1 shrink-0">
                                    #{lIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={lnk.label}
                                    maxLength={28}
                                    onChange={(e) =>
                                      handleUpdatePlanetLink(p.id, lnk.id, 'label', e.target.value)
                                    }
                                    placeholder="Titre du bouton"
                                    aria-label={`Titre du lien ${lIdx + 1} de ${p.label}`}
                                    className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-500/20 text-xs text-white focus:outline-none focus:border-cyan-400"
                                  />
                                  {planetLinks.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemovePlanetLink(p.id, lnk.id)}
                                      title="Supprimer ce lien"
                                      aria-label={`Supprimer le lien ${lIdx + 1}`}
                                      className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                                <input
                                  type="url"
                                  value={lnk.url}
                                  onChange={(e) =>
                                    handleUpdatePlanetLink(p.id, lnk.id, 'url', e.target.value)
                                  }
                                  placeholder="https://..."
                                  aria-label={`URL du lien ${lIdx + 1} de ${p.label}`}
                                  className="w-full px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
                                />
                              </div>
                            ))}

                            {planetLinks.length < MAX_PLANET_LINKS ? (
                              <button
                                type="button"
                                onClick={() => handleAddPlanetLink(p.id)}
                                className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
                              >
                                + Ajouter un lien ({planetLinks.length}/{MAX_PLANET_LINKS})
                              </button>
                            ) : (
                              <div className="text-center text-[10px] text-cyan-300/60 py-0.5">
                                Maximum de {MAX_PLANET_LINKS} liens atteint
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* DESCRIPTION DE LA PLANÈTE (AU-DESSUS DE L'APERÇU EN DIRECT) */}
                  <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 p-2 space-y-1">
                    <span className="block text-xs font-bold tracking-wide text-white">
                      Description
                    </span>
                    <input
                      type="text"
                      value={p.subtitle || ''}
                      onChange={(e) =>
                        patchPlanet(idx, { subtitle: e.target.value })
                      }
                      placeholder="Courte description affichée en haut de la planète"
                      className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  {/* ÉDITEUR APERÇU EN DIRECT (ON/OFF + TEXTES) */}
                  <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 p-2 space-y-1.5">
                    <label className="flex items-center justify-between text-xs text-white cursor-pointer">
                      <span className="font-bold">Aperçu en direct</span>
                      <input
                        type="checkbox"
                        checked={p.showPreview !== false}
                        onChange={(e) =>
                          patchPlanet(idx, { showPreview: e.target.checked })
                        }
                        className="accent-cyan-400"
                      />
                    </label>
                    {p.showPreview !== false && (
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={p.previewTitle}
                          onChange={(e) =>
                            patchPlanet(idx, { previewTitle: e.target.value })
                          }
                          placeholder="Titre de l'aperçu"
                          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-white focus:outline-none focus:border-cyan-400"
                        />
                        <input
                          type="text"
                          value={p.previewStats}
                          onChange={(e) =>
                            patchPlanet(idx, { previewStats: e.target.value })
                          }
                          placeholder="Sous-texte / Infos"
                          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    )}
                  </div>

                  {/* ÉDITEUR PROCHAINES DATES (AJOUT / MODIF / COMPLET / SUPPR) */}
                  {(() => {
                    const dates = p.tourDates || [];
                    const isDatesOpen = expandedDatesId === p.id;
                    return (
                      <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDatesId((cur) => (cur === p.id ? null : p.id))
                          }
                          className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
                        >
                          <span className="font-bold flex items-center gap-1.5 text-white">
                            <span>Dates</span>
                            <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
                              {dates.length}
                            </span>
                          </span>
                          <span className="text-cyan-400/80 text-[10px]">
                            {isDatesOpen ? '▲' : '▼'}
                          </span>
                        </button>

                        {isDatesOpen && (
                          <div className="px-2 pb-2 pt-1 space-y-2 border-t border-cyan-500/15">
                            {dates.map((td) => (
                              <div
                                key={td.id}
                                className="rounded-lg bg-slate-900/80 border border-cyan-500/15 p-1.5 space-y-1"
                              >
                                <div className="flex gap-1">
                                  <input
                                    type="text"
                                    value={td.date}
                                    onChange={(e) =>
                                      handleUpdateTourDate(p.id, td.id, { date: e.target.value })
                                    }
                                    placeholder="Date (ex: 14 Fév)"
                                    className="w-20 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-cyan-200 focus:outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={td.city}
                                    onChange={(e) =>
                                      handleUpdateTourDate(p.id, td.id, { city: e.target.value })
                                    }
                                    placeholder="Ville"
                                    className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-white focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveTourDate(p.id, td.id)}
                                    title="Supprimer cette date"
                                    className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={td.venue}
                                  onChange={(e) =>
                                    handleUpdateTourDate(p.id, td.id, { venue: e.target.value })
                                  }
                                  placeholder="Salle / Lieu"
                                  className="w-full px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-slate-200 focus:outline-none"
                                />
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="url"
                                    value={td.ticketUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateTourDate(p.id, td.id, { ticketUrl: e.target.value })
                                    }
                                    placeholder="Lien billets (https://...)"
                                    className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[10px] text-cyan-200/90 focus:outline-none"
                                  />
                                  <label className="flex items-center gap-1 text-[10px] text-rose-300 shrink-0 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(td.soldOut)}
                                      onChange={(e) =>
                                        handleUpdateTourDate(p.id, td.id, { soldOut: e.target.checked })
                                      }
                                      className="accent-rose-400"
                                    />
                                    <span>Complet</span>
                                  </label>
                                </div>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() => handleAddTourDate(p.id)}
                              className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
                            >
                              + Ajouter une date
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {hasProAccess ? (
                    <>
                  <div className="rounded-xl bg-slate-950/75 border border-amber-400/35 p-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-wide text-white">
                        Compte à rebours
                      </span>
                      <div className="flex items-center gap-1">
                        {[24, 48].map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() => {
                              const target = new Date(Date.now() + hrs * 3600 * 1000);
                              const localIso = new Date(
                                target.getTime() - target.getTimezoneOffset() * 60000
                              )
                                .toISOString()
                                .slice(0, 16);
                              patchPlanet(idx, { releaseDate: localIso, isMeteor: false });
                            }}
                            className="px-1.5 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-[10px] font-bold text-amber-200 cursor-pointer transition"
                            title={`Activer un compte à rebours de ${hrs}h`}
                          >
                            {hrs}h
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Affiche un décompte lumineux sur la planète jusqu’à la date choisie.
                    </p>
                    <input
                      type="datetime-local"
                      value={p.releaseDate ? p.releaseDate.slice(0, 16) : ''}
                      onChange={(e) =>
                        patchPlanet(idx, { releaseDate: e.target.value || undefined, isMeteor: false })
                      }
                      aria-label={`Date de sortie pour ${p.label}`}
                      title="Compte à rebours de sortie (optionnel)"
                      className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-amber-400/30 text-[11px] text-amber-200 focus:outline-none focus:border-amber-300"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-emerald-400/30 p-2 space-y-1.5">
                    <span className="block text-xs font-bold tracking-wide text-white">
                      Pré-enregistrement musical
                    </span>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Ajoute un bouton Pré-enregistrement lumineux en haut de cette planète.
                    </p>
                    <input
                      type="url"
                      value={p.preSaveUrl || ''}
                      onChange={(e) =>
                        patchPlanet(idx, { preSaveUrl: e.target.value || undefined })
                      }
                      placeholder="https://... (lien Pre-save Spotify / Apple)"
                      className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-emerald-500/25 text-[11px] text-emerald-100 focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-cyan-500/25 p-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-wide text-white">
                        Galerie swipeable ({(p.galleryImages || []).length}/10)
                      </span>
                      {(p.galleryImages || []).length < 10 && (
                        <div className="flex items-center gap-2">
                          {authUser && (
                            <label className="text-[10px] font-bold text-emerald-300 hover:underline cursor-pointer">
                              + Importer
                              <input
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                className="hidden"
                                onChange={async (e) => {
                                  const files = Array.from(e.target.files || []);
                                  e.target.value = '';
                                  if (files.length === 0 || !authUser) return;
                                  const remaining = Math.max(0, 10 - (p.galleryImages || []).length);
                                  const batch = files.slice(0, remaining);
                                  triggerToast(
                                    batch.length > 1
                                      ? `Upload de ${batch.length} photos vers la galerie...`
                                      : 'Upload photo vers la galerie...'
                                  );
                                  const uploaded: string[] = [];
                                  for (const f of batch) {
                                    const res = await uploadOrbMedia(authUser.id, f, 'avatars');
                                    if (res.url) uploaded.push(res.url);
                                  }
                                  if (uploaded.length > 0) {
                                    patchPlanet(idx, (item) => ({
                                      galleryImages: [...(item.galleryImages || []), ...uploaded].slice(0, 10),
                                    }));
                                    triggerToast(
                                      uploaded.length > 1
                                        ? `${uploaded.length} photos ajoutées à la galerie !`
                                        : 'Photo ajoutée à la galerie !'
                                    );
                                  }
                                }}
                              />
                            </label>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              patchPlanet(idx, (item) => ({
                                galleryImages: [...(item.galleryImages || []), ''].slice(0, 10),
                              }))
                            }
                            className="text-[10px] font-bold text-cyan-300 hover:underline cursor-pointer"
                          >
                            + URL
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Jusqu’à 10 photos HD glissables (multi-sélection + réorganisation rapide).
                    </p>
                    {(p.galleryImages || []).map((gUrl, gIdx, arr) => (
                      <div key={`g-edit-${p.id}-${gIdx}`} className="flex items-center gap-1.5">
                        {gUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={gUrl}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover border border-white/15 shrink-0 bg-slate-900"
                          />
                        ) : (
                          <span className="w-8 h-8 rounded-lg border border-dashed border-white/15 bg-slate-900/70 flex items-center justify-center text-[10px] text-slate-500 shrink-0">
                            #{gIdx + 1}
                          </span>
                        )}
                        <input
                          type="url"
                          value={gUrl}
                          onChange={(e) => {
                            const nextUrl = e.target.value;
                            setPlanets((prev) =>
                              prev.map((item, i) => {
                                if (i !== idx) return item;
                                const list = [...(item.galleryImages || [])];
                                list[gIdx] = nextUrl;
                                return { ...item, galleryImages: list };
                              })
                            );
                          }}
                          placeholder="https://... (URL image)"
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          disabled={gIdx === 0}
                          onClick={() =>
                            patchPlanet(idx, (item) => {
                              const list = [...(item.galleryImages || [])];
                              if (gIdx <= 0) return { galleryImages: list };
                              [list[gIdx - 1], list[gIdx]] = [list[gIdx], list[gIdx - 1]];
                              return { galleryImages: list };
                            })
                          }
                          aria-label="Monter la photo"
                          className="px-1.5 py-1 rounded bg-white/10 hover:bg-cyan-500/25 disabled:opacity-25 text-white text-[10px] font-bold cursor-pointer"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={gIdx === arr.length - 1}
                          onClick={() =>
                            patchPlanet(idx, (item) => {
                              const list = [...(item.galleryImages || [])];
                              if (gIdx >= list.length - 1) return { galleryImages: list };
                              [list[gIdx], list[gIdx + 1]] = [list[gIdx + 1], list[gIdx]];
                              return { galleryImages: list };
                            })
                          }
                          aria-label="Descendre la photo"
                          className="px-1.5 py-1 rounded bg-white/10 hover:bg-cyan-500/25 disabled:opacity-25 text-white text-[10px] font-bold cursor-pointer"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchPlanet(idx, (item) => ({
                              galleryImages: (item.galleryImages || []).filter((_, j) => j !== gIdx),
                            }))
                          }
                          className="px-1.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-cyan-500/25 p-2 space-y-1.5">
                    <span className="block text-xs font-bold tracking-wide text-white">
                      Lecteur intégré (Embed)
                    </span>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Colle un lien Spotify ou SoundCloud pour l’écouter directement dans la planète.
                    </p>
                    <input
                      type="url"
                      value={p.embedUrl || ''}
                      onChange={(e) =>
                        patchPlanet(idx, { embedUrl: e.target.value || undefined })
                      }
                      placeholder="https://open.spotify.com/... ou SoundCloud"
                      aria-label={`Embed audio pour ${p.label}`}
                      className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-cyan-400/35 p-2 space-y-1">
                    <label className="flex items-center justify-between text-xs font-bold text-white cursor-pointer">
                      <span>Mettre en avant (Signal Pulsar)</span>
                      <input
                        type="checkbox"
                        checked={Boolean(p.isFeatured)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setPlanets((prev) =>
                            prev.map((item, i) => ({
                              ...item,
                              isFeatured: i === idx ? checked : false,
                            }))
                          );
                        }}
                        className="accent-cyan-400"
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Ajoute un halo radar lumineux autour de cette planète prioritaire.
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-cyan-500/25 p-2 space-y-1">
                    <label className="flex items-center justify-between text-xs font-bold text-white cursor-pointer">
                      <span>Formulaire Booking / Contact</span>
                      <input
                        type="checkbox"
                        checked={Boolean(p.isBooking)}
                        onChange={(e) =>
                          patchPlanet(idx, { isBooking: e.target.checked })
                        }
                        className="accent-cyan-400"
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Permet aux visiteurs de t’envoyer une demande pro reliée à ton canal Booking.
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-950/75 border border-purple-400/35 p-2 space-y-1.5">
                    <span className="block text-xs font-bold tracking-wide text-white">
                      🔒 Code secret (Éclipse)
                    </span>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      Verrouille cette planète par un mot de passe pour du contenu exclusif.
                    </p>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={p.secretCode || ''}
                        onChange={(e) =>
                          patchPlanet(idx, { secretCode: e.target.value || undefined })
                        }
                        placeholder="🔒 Code secret"
                        className="w-1/2 px-2 py-1 rounded-lg bg-slate-900 border border-purple-400/30 text-[11px] text-purple-200 focus:outline-none focus:border-purple-300"
                      />
                      <input
                        type="text"
                        value={p.secretHint || ''}
                        onChange={(e) =>
                          patchPlanet(idx, { secretHint: e.target.value || undefined })
                        }
                        placeholder="Indice (ex: Story IG)"
                        className="w-1/2 px-2 py-1 rounded-lg bg-slate-900 border border-purple-400/25 text-[11px] text-purple-100/90 focus:outline-none focus:border-purple-300"
                      />
                    </div>
                  </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        openProUpgrade(
                          'Débloque Compte à rebours, Pré-enregistrement, Galerie 10 photos, Signal Pulsar, Booking et Code Éclipse avec ORB PRO.'
                        )
                      }
                      className="w-full text-left rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/40 p-2.5 space-y-1 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-amber-200">
                          🔒 Outils avancés ORB PRO
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shrink-0">
                          30j offerts
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-300 leading-snug">
                        Compte à rebours · Pré-enregistrement · Galerie 10 photos · Signal Pulsar · Booking · Code Éclipse
                      </p>
                    </button>
                  )}
                </div>
                );
              })}
            </div>

            <form
              onSubmit={handleAddPlanet}
              className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 p-3 space-y-2"
            >
              <div className="text-xs font-bold tracking-wide text-white">Ajouter une planète</div>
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
                  {THEME_ENTRIES.map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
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
                  <option value="comet">Comète</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Créer la planète
              </button>
            </form>
          </div>
        </aside>
      )}

    </>
  );
}
