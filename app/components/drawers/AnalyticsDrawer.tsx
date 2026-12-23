// @ts-nocheck
'use client';

import React from 'react';
import Link from 'next/link';
import { THEME_STYLES } from '../../orbitData';
export function AnalyticsDrawer({ ctx }: { ctx: Record<string, unknown> }) {
  const {
    pageSlug,
    isFromAbout,
    creator,
    planets,
    authUser,
    userOwnedSlug,
    followedSlugs,
    followerCount,
    followersList,
    missionEmail,
    setMissionEmail,
    missionJoined,
    missionLoading,
    missionSubscribers,
    isFanPreview,
    drawerMode,
    setDrawerMode,
    pagePlan,
    pageViews,
    detailedAnalytics,
    clickHistory7d,
    isAdmin,
    isFocusMode,
    isPlayingAudio,
    isAudioOpen,
    setIsAudioOpen,
    trackIdx,
    setTrackIdx,
    bookings,
    energyCount,
    isChatOpen,
    setIsChatOpen,
    chatAuthor,
    setChatAuthor,
    chatInput,
    setChatInput,
    chatMessages,
    chatEndRef,
    sendChatText,
    handleSendChat,
    handleDeleteChatMessage,
    handleClearChat,
    triggerToast,
    isPageOwner,
    canViewStats,
    isLifetimePro,
    hasProAccess,
    trialDaysLeft,
    openProUpgrade,
    handleToggleFollowSlugTarget,
    handleJoinMission,
    handleExportMissionCsv,
    handleDeleteBooking,
    handleExportStatsCsv,
    audioTrackList,
    normalizedAudioUrl,
    activeAudioMedia,
    activeTrackTitle,
    handleToggleAudio,
    accentColor,
    bpmSeconds,
    totalClicks,
    sortedAnalyticsPlanets,
    clicksLast7dTotal
  } = ctx;

  return (
    <>
      {/* TIROIR STATISTIQUES AVANCÉES (CRÉATEUR CONNECTÉ OU APERÇU /ABOUT) */}
      {canViewStats && !isFanPreview && drawerMode === 'analytics' && (
        <aside className="orb-editor-drawer fixed top-16 right-3 left-3 sm:left-auto sm:w-[440px] bottom-14 rounded-3xl bg-slate-950/95 backdrop-blur-md border border-cyan-400/35 p-4 z-40 flex flex-col justify-between overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-cyan-500/25">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="font-bold text-sm text-white truncate">Statistiques &amp; Analytics</h2>
              {hasProAccess ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-[10px] font-bold text-amber-200 shrink-0">
                  {pagePlan === 'trial' ? `PRO (${trialDaysLeft}j)` : 'PRO'}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => openProUpgrade('Débloque les stats complètes avec ORB PRO.')}
                  className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-[10px] font-bold text-cyan-200 hover:bg-cyan-500/30 cursor-pointer shrink-0"
                >
                  Passer PRO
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
          <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-0.5">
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
                    Graphique 7j, heures de pointe, export CSV &amp; Booking · <strong className="text-amber-200">30j offerts</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openProUpgrade(
                      'Débloque toutes les statistiques avancées avec ORB PRO dès 49 € / an.'
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer hover:brightness-110 transition shrink-0"
                >
                  Essayer PRO
                </button>
              </div>
            )}
            {(() => {
              const ctr = pageViews > 0 ? ((totalClicks / pageViews) * 100).toFixed(1) : '0.0';
              const topPlanet = sortedAnalyticsPlanets?.[0];
              const topShare =
                topPlanet && totalClicks > 0
                  ? Math.round((topPlanet.clicks / totalClicks) * 100)
                  : 0;
              return (
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-2.5">
                    <div className="text-[10px] font-mono uppercase text-cyan-300/80">Taux de clic (CTR)</div>
                    <div className="text-lg font-black text-white mt-0.5">{ctr} %</div>
                    <div className="text-[10px] text-slate-400">
                      {totalClicks} clics / {pageViews} vues
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-900/85 border border-emerald-400/25 p-2.5 min-w-0">
                    <div className="text-[10px] font-mono uppercase text-emerald-300/80">Top Planète</div>
                    <div className="text-sm font-extrabold text-white mt-0.5 truncate">
                      {topPlanet ? topPlanet.label : '—'}
                    </div>
                    <div className="text-[10px] text-emerald-200/80">
                      {topPlanet ? `${topPlanet.clicks} clics (${topShare} %)` : 'Aucun clic'}
                    </div>
                  </div>
                </div>
              );
            })()}
            {pagePlan === 'trial' && trialDaysLeft > 0 && trialDaysLeft <= 3 && !isFromAbout && (
              <button
                type="button"
                onClick={() =>
                  openProUpgrade(
                    `Plus que ${trialDaysLeft} jour${trialDaysLeft > 1 ? 's' : ''} d’essai PRO — garde tes planètes illimitées et tes stats dès 4,08 €/mois.`
                  )
                }
                className="w-full text-left rounded-2xl bg-linear-to-r from-amber-500/20 via-slate-900/95 to-orange-500/20 border border-amber-400/55 px-3 py-2 text-[11px] text-amber-100 hover:brightness-110 transition cursor-pointer"
              >
                <span className="font-extrabold text-amber-200">
                  ⏳ Plus que {trialDaysLeft} jour{trialDaysLeft > 1 ? 's' : ''} d’essai PRO
                </span>{' '}
                — garde tes outils dès <strong className="text-white">4,08 €/mois</strong> →
              </button>
            )}
            {/* BILAN HEBDOMADAIRE MOTIVANT */}
            <div className="rounded-2xl bg-linear-to-r from-cyan-500/12 via-slate-900/95 to-indigo-500/12 border border-cyan-400/35 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  ✦ Bilan de la semaine
                </span>
                {detailedAnalytics && detailedAnalytics.trendPct !== null && (
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      detailedAnalytics.trendPct >= 0 ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {detailedAnalytics.trendPct >= 0 ? `+${detailedAnalytics.trendPct}%` : `${detailedAnalytics.trendPct}%`}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-200 leading-snug">
                {(() => {
                  const topP = [...planets].sort((a, b) => b.clicks - a.clicks)[0];
                  const clicks7 = detailedAnalytics?.curr7Total ?? totalClicks;
                  return (
                    <>
                      <strong className="text-white">{pageViews}</strong> visite{pageViews > 1 ? 's' : ''} et{' '}
                      <strong className="text-cyan-200">{clicks7}</strong> clic{clicks7 > 1 ? 's' : ''} sur 7 jours
                      {topP && topP.clicks > 0 ? (
                        <>
                          {' '}· planète star : <strong className="text-white">{topP.label}</strong>
                        </>
                      ) : null}
                      {missionSubscribers.length > 0 ? (
                        <>
                          {' '}· <strong className="text-emerald-300">{missionSubscribers.length}</strong> fan{missionSubscribers.length > 1 ? 's' : ''} en Équipage
                        </>
                      ) : null}
                      .
                    </>
                  );
                })()}
              </p>
              {!isLifetimePro && !isFromAbout && pagePlan !== 'pro' && pageViews >= 50 && (
                <button
                  type="button"
                  onClick={() => openProUpgrade('Passe en Annuel (-32 %, soit 4,08 €/mois) pour sécuriser ton univers toute l’année.')}
                  className="text-[10px] font-bold text-amber-300 hover:text-amber-200 hover:underline cursor-pointer"
                >
                  ✦ Passe en annuel à 4,08 €/mois (-32 %) →
                </button>
              )}
            </div>

            {/* 4 KPI CARDS */}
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
              <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3">
                <div className="text-[11px] text-cyan-300/75 font-semibold">Vues de la page</div>
                <div className="font-extrabold text-xl text-white mt-0.5">{pageViews}</div>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3">
                <div className="text-[11px] text-cyan-300/75 font-semibold">Clics Planètes</div>
                <div className="font-extrabold text-xl text-cyan-300 mt-0.5">{totalClicks}</div>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-emerald-500/25 p-3">
                <div className="text-[11px] text-emerald-300/80 font-semibold">Taux de clic (CTR)</div>
                <div className="font-extrabold text-xl text-emerald-300 mt-0.5">
                  {pageViews > 0 ? `${Math.min(999, Math.round((totalClicks / pageViews) * 100))}%` : '—'}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-amber-500/25 p-3">
                <div className="text-[11px] text-amber-300/80 font-semibold">Énergie reçue</div>
                <div className="font-extrabold text-xl text-amber-300 mt-0.5">⚡ {energyCount}</div>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-purple-500/25 p-3">
                <div className="text-[11px] text-purple-300/80 font-semibold">Tendance 7j</div>
                <div
                  className={`font-extrabold text-lg mt-0.5 ${
                    (detailedAnalytics?.trendPct ?? 0) >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {detailedAnalytics?.trendPct !== null && detailedAnalytics?.trendPct !== undefined
                    ? `${detailedAnalytics.trendPct >= 0 ? '+' : ''}${detailedAnalytics.trendPct}%`
                    : '—'}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3">
                <div className="text-[11px] text-cyan-300/80 font-semibold">Moyenne / jour</div>
                <div className="font-extrabold text-lg text-white mt-0.5">
                  {detailedAnalytics ? `${detailedAnalytics.avgPerDay}` : '0'}
                </div>
              </div>
            </div>

            {hasProAccess ? (
              <>
                {/* GRAPHIQUE 7 DERNIERS JOURS */}
                <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Activité (7 derniers jours)</span>
                    <span className="text-[10px] font-mono text-cyan-300">
                      {clicksLast7dTotal} clics
                    </span>
                  </div>
                  {(() => {
                    const maxVal = Math.max(1, ...clickHistory7d.map((d) => d.count));
                    return (
                      <div className="flex items-end justify-between gap-1.5 h-24 pt-2">
                        {clickHistory7d.map((d) => {
                          const hPct = Math.max(8, Math.round((d.count / maxVal) * 100));
                          return (
                            <div
                              key={d.dayKey}
                              className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                              title={`${d.label} : ${d.count} clic(s)`}
                            >
                              <span className="text-[9px] font-mono text-cyan-200/80">
                                {d.count > 0 ? d.count : ''}
                              </span>
                              <div className="w-full flex-1 flex items-end">
                                <div
                                  style={{ height: `${hPct}%` }}
                                  className={`w-full rounded-t-md transition-all ${
                                    d.count > 0
                                      ? 'bg-linear-to-t from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.35)]'
                                      : 'bg-slate-800/80'
                                  }`}
                                />
                              </div>
                              <span className="text-[9px] text-slate-400 font-semibold">
                                {d.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                  {detailedAnalytics?.bestDayLabel && (
                    <div className="text-[10px] text-cyan-200/80 pt-1 border-t border-white/10">
                      Meilleur jour : <strong className="text-white">{detailedAnalytics.bestDayLabel}</strong>
                    </div>
                  )}
                </div>

                {/* CRÉNEAUX HORAIRES DE POINTE */}
                {detailedAnalytics && (
                  <div className="rounded-2xl bg-slate-900/85 border border-purple-500/25 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Heures de pointe (7j)</span>
                      <span className="text-[10px] text-purple-300">Quand poster</span>
                    </div>
                    {(() => {
                      const maxSlot = Math.max(1, ...detailedAnalytics.timeSlots.map((s) => s.count));
                      return detailedAnalytics.timeSlots.map((slot) => {
                        const wPct = Math.round((slot.count / maxSlot) * 100);
                        return (
                          <div key={slot.id} className="space-y-0.5">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-300">{slot.label}</span>
                              <span className="font-mono text-purple-200">{slot.count}</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                              <div
                                style={{ width: `${wPct}%` }}
                                className="h-full rounded-full bg-linear-to-r from-purple-500 to-cyan-400"
                              />
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}

                {/* CLASSEMENT DES PLANÈTES */}
                <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Performance par planète</span>
                    <span className="text-[10px] text-slate-400">{planets.length} planètes</span>
                  </div>
                  {sortedAnalyticsPlanets.map((p, rank) => {
                      const pct = totalClicks > 0 ? Math.round((p.clicks / totalClicks) * 100) : 0;
                      const pColor = THEME_STYLES[p.theme].badgeColor;
                      return (
                        <div key={`stat-${p.id}`} className="space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-white font-semibold flex items-center gap-1.5 truncate">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: pColor }}
                              />
                              <span className="truncate">{p.label}</span>
                              {rank === 0 && p.clicks > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[9px] font-bold shrink-0">
                                  TOP
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-cyan-200 shrink-0">
                              {p.clicks} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                            <div
                              style={{ width: `${pct}%`, backgroundColor: pColor }}
                              className="h-full rounded-full transition-all"
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* INSIGHT AUTOMATIQUE + EXPORT CSV */}
                {(() => {
                  const topPlanet = sortedAnalyticsPlanets[0];
                  return (
                    <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/30 p-3 space-y-2">
                      <div className="text-xs font-bold text-cyan-200">Insight ORB</div>
                      <p className="text-[11px] text-slate-200 leading-relaxed">
                        {topPlanet && topPlanet.clicks > 0
                          ? `Ta planète la plus cliquée est « ${topPlanet.label} » (${topPlanet.clicks} clics). Active le Signal Pulsar sur ta priorité du moment pour booster son CTR.`
                          : 'Partage ton lien orb.bio dans ta bio Instagram/TikTok pour commencer à enregistrer tes premiers clics et courbes sur 7 jours.'}
                      </p>
                      <button
                        type="button"
                        onClick={handleExportStatsCsv}
                        className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer transition"
                      >
                        Exporter le rapport (.CSV)
                      </button>
                    </div>
                  );
                })()}
              </>
            ) : (
              <div className="rounded-2xl bg-linear-to-br from-amber-500/15 via-slate-900/95 to-cyan-500/15 border border-amber-400/45 p-4 space-y-2.5 text-center">
                <div className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                  Analytics PRO verrouillés
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Débloque le graphique d’activité sur 7 jours, le classement détaillé par planète, les insights et l’export CSV. Tes statistiques restent enregistrées.
                </p>
                <button
                  type="button"
                  onClick={() => openProUpgrade('Débloque tes statistiques avancées et l’export CSV avec ORB PRO.')}
                  className="w-full py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
                >
                  Passer à ORB PRO — 6€/mois
                </button>
              </div>
            )}
            <div className="rounded-2xl bg-slate-900/80 border border-emerald-400/30 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">✦ En orbite autour de toi</span>
                <span className="font-mono font-bold text-emerald-300">{followerCount}</span>
              </div>
              {followersList.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  Aucun créateur connecté ne gravite encore autour de ton système.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                  {followersList.map((f) => {
                    const isMutual = Boolean(f.slug && followedSlugs.includes(f.slug.toLowerCase()));
                    return (
                      <div
                        key={f.followerId}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/85 border border-emerald-500/20 px-2.5 py-1.5 text-[11px]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-[10px] font-black text-emerald-200 shrink-0 overflow-hidden">
                            {f.avatarUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={f.avatarUrl} alt={f.handle} className="w-full h-full object-cover" />
                            ) : (
                              f.handle.slice(0, 2).toUpperCase()
                            )}
                          </span>
                          {f.slug ? (
                            <Link
                              href={`/${f.slug}`}
                              prefetch={true}
                              onClick={() => setDrawerMode('none')}
                              className="font-bold text-cyan-200 hover:text-white truncate transition"
                            >
                              {f.handle}
                            </Link>
                          ) : (
                            <span className="font-semibold text-slate-300 truncate">{f.handle}</span>
                          )}
                        </div>
                        {f.slug && f.slug.toLowerCase() !== pageSlug.toLowerCase() && (
                          <button
                            type="button"
                            onClick={() => handleToggleFollowSlugTarget(f.slug!)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition shrink-0 ${
                              isMutual
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                                : 'bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 hover:bg-cyan-500/35'
                            }`}
                          >
                            {isMutual ? '✦ ✓ Mutuel' : '+ Graviter en retour'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">Équipage (Liste de lancement)</span>
                <span className="font-mono text-emerald-300">{missionSubscribers.length}</span>
              </div>
              {missionSubscribers.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  Aucun inscrit via « Rejoindre la mission » pour le moment.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleExportMissionCsv}
                  className="w-full py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold cursor-pointer transition"
                >
                  Exporter l’équipage (.CSV)
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">Demandes Booking / Collab</span>
                <span className="font-mono text-cyan-300">{bookings.length}</span>
              </div>
              {bookings.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  Aucune demande reçue pour le moment.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {bookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="rounded-xl bg-slate-950/85 border border-cyan-500/20 p-2 text-[11px] space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-cyan-200 truncate">{bk.sender}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] text-amber-300">{bk.type}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                navigator.clipboard.writeText(bk.sender).catch(() => {});
                              }
                              triggerToast('Contact copié !');
                            }}
                            title="Copier les coordonnées"
                            className="px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 text-[10px] cursor-pointer transition"
                          >
                            Copier
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(bk.id)}
                            title="Supprimer cette demande"
                            aria-label="Supprimer cette demande"
                            className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer transition"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <p className="text-slate-200 leading-snug">{bk.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* CANAL DE DISCUSSION DÉPLIÉ (PREND L'ESPACE NÉCESSAIRE UNE FOIS OUVERT) */}
      {isChatOpen && (
        <div className="fixed bottom-3 left-3 z-50 w-[calc(100vw-1.5rem)] max-w-xs rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/40 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-3 py-2 bg-slate-900/80 border-b border-cyan-500/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-white truncate">
                  Canal • {creator.handle}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {isAdmin && chatMessages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Vider le chat"
                    className="px-2 py-0.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] font-semibold cursor-pointer"
                  >
                    Vider
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  title="Replier le chat"
                  aria-label="Replier le chat"
                  className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
                >
                  —
                </button>
              </div>
            </div>

            <div className="max-h-52 overflow-y-auto px-3 py-2.5 space-y-2 text-xs">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-2.5 py-1.5 ${
                    msg.isCreator
                      ? 'bg-cyan-500/15 border border-cyan-400/30 text-cyan-50'
                      : 'bg-slate-900/90 border border-slate-700/60 text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span
                      className={`font-bold text-[11px] truncate ${
                        msg.isCreator ? 'text-cyan-300' : 'text-slate-300'
                      }`}
                    >
                      {msg.author}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-slate-400">{msg.time}</span>
                      {isAdmin && msg.id !== 'welcome-1' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteChatMessage(msg.id)}
                          title="Supprimer ce message"
                          className="text-[10px] text-rose-300/80 hover:text-rose-200 cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="leading-snug break-words">{msg.text}</p>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {isFromAbout ? (
              <div className="p-2.5 border-t border-cyan-500/20 bg-slate-900/60 text-center text-[11px] text-cyan-200/80">
                Mode aperçu vitrine — lecture seule.
              </div>
            ) : (
            <form
              onSubmit={handleSendChat}
              className="p-2 border-t border-cyan-500/20 bg-slate-900/60 space-y-1.5"
            >
              <div className="flex flex-wrap gap-1">
                {['🔥 Incroyable !', '📅 Prochaine date ?', '🤝 Collab ?'].map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => sendChatText(quick)}
                    className="px-2 py-0.5 rounded-full bg-slate-950/90 hover:bg-cyan-950 border border-cyan-500/25 hover:border-cyan-400/60 text-[10px] text-cyan-200 transition cursor-pointer"
                  >
                    {quick}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={chatAuthor}
                onChange={(e) => setChatAuthor(e.target.value)}
                maxLength={20}
                placeholder={isAdmin ? `Pseudo (${creator.handle})` : 'Ton pseudo (optionnel)'}
                aria-label="Ton pseudo"
                className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-cyan-500/20 text-[11px] text-cyan-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  maxLength={180}
                  placeholder="Écrire un message..."
                  aria-label="Message"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
                >
                  ➤
                </button>
              </div>
            </form>
            )}
        </div>
      )}

      {/* PILULE LECTEUR AUDIO COMPACTE, DÉPLIABLE & PULSANTE AU BPM (AU-DESSUS DU CHAT) */}
      {!isFocusMode && normalizedAudioUrl && !isChatOpen && (
        <div className="fixed bottom-12 left-3 z-40">
          {!isAudioOpen ? (
            <button
              type="button"
              onClick={() => setIsAudioOpen(true)}
              style={{
                borderColor: `${accentColor}70`,
                boxShadow: isPlayingAudio ? `0 0 16px ${accentColor}45` : `0 0 12px ${accentColor}22`,
                animationDuration: `${bpmSeconds}s`,
              }}
              className="bpm-star flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 backdrop-blur-md border text-xs font-semibold text-cyan-100 transition cursor-pointer"
              aria-label="Ouvrir le lecteur audio"
            >
              <span
                style={{ backgroundColor: accentColor }}
                className="w-2 h-2 rounded-full shrink-0"
              />
              <span>{isPlayingAudio ? 'En lecture' : 'Audio'}</span>
              <span className="text-[10px]" style={{ color: accentColor }}>
                {isPlayingAudio ? '⏸' : '▶'}
              </span>
            </button>
          ) : (
            <div
              style={{
                borderColor: `${accentColor}70`,
                boxShadow: isPlayingAudio ? `0 0 20px ${accentColor}38` : '0 8px 24px rgba(0,0,0,0.6)',
              }}
              className="w-72 sm:w-80 rounded-2xl bg-slate-950/95 backdrop-blur-xl border p-2.5 space-y-2"
            >
              <div className="flex items-center gap-2">
              {activeAudioMedia?.kind !== 'iframe' && (
              <button
                type="button"
                onClick={handleToggleAudio}
                style={{ backgroundColor: accentColor, animationDuration: `${bpmSeconds}s` }}
                className="bpm-star w-7 h-7 rounded-full text-slate-950 font-black text-xs flex items-center justify-center shrink-0 cursor-pointer hover:brightness-110 transition"
                aria-label={isPlayingAudio ? 'Mettre en pause' : 'Lire l’extrait'}
              >
                {isPlayingAudio ? '⏸' : '▶'}
              </button>
              )}

              <div className="flex-1 min-w-0 overflow-hidden">
                <div className={isPlayingAudio ? 'audio-marquee' : 'inline-flex whitespace-nowrap'}>
                  <span className="text-[11px] font-bold text-white pr-8">
                    {activeTrackTitle}
                  </span>
                  {isPlayingAudio && (
                    <span className="text-[11px] font-bold text-white pr-8" aria-hidden="true">
                      {activeTrackTitle}
                    </span>
                  )}
                </div>
              </div>

              {audioTrackList.length > 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setTrackIdx((prev) => (prev - 1 + audioTrackList.length) % audioTrackList.length)
                    }
                    aria-label="Piste précédente"
                    className="px-1 py-0.5 rounded bg-white/5 hover:bg-white/15 text-cyan-200 text-[10px] cursor-pointer"
                  >
                    ⏮
                  </button>
                  <span className="text-[9px] font-mono text-cyan-300">
                    {(trackIdx % audioTrackList.length) + 1}/{audioTrackList.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTrackIdx((prev) => (prev + 1) % audioTrackList.length)}
                    aria-label="Piste suivante"
                    className="px-1 py-0.5 rounded bg-white/5 hover:bg-white/15 text-cyan-200 text-[10px] cursor-pointer"
                  >
                    ⏭
                  </button>
                </div>
              )}

              <div className="flex items-end gap-0.5 h-3 shrink-0" aria-hidden="true">
                <span
                  style={{ backgroundColor: accentColor, animationDelay: '0s' }}
                  className={`w-0.5 h-full rounded-full ${isPlayingAudio ? 'eq-bar' : 'opacity-40 h-1.5'}`}
                />
                <span
                  style={{ backgroundColor: accentColor, animationDelay: '0.2s' }}
                  className={`w-0.5 h-full rounded-full ${isPlayingAudio ? 'eq-bar' : 'opacity-40 h-2.5'}`}
                />
                <span
                  style={{ backgroundColor: accentColor, animationDelay: '0.4s' }}
                  className={`w-0.5 h-full rounded-full ${isPlayingAudio ? 'eq-bar' : 'opacity-40 h-1.5'}`}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsAudioOpen(false)}
                title="Replier le lecteur"
                aria-label="Replier le lecteur"
                className="px-1.5 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 text-[10px] cursor-pointer shrink-0"
              >
                —
              </button>
              </div>
              {activeAudioMedia?.kind === 'iframe' && (
                <div className="rounded-xl overflow-hidden border border-cyan-500/25 bg-slate-900">
                  <iframe
                    src={activeAudioMedia.src}
                    width="100%"
                    height={Math.min(152, activeAudioMedia.height)}
                    loading="lazy"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    className="border-0 block"
                    title={activeTrackTitle}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </>
  );
}
