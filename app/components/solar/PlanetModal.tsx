// @ts-nocheck
'use client';

import React from 'react';
import { PlanetIcon } from '../solar/PlanetIcon';
import { THEME_STYLES, getPlanetLinks } from '../../orbitData';
import { ensureSafeUrl, getDomainFromUrl, resolveMediaEmbed, formatCountdown, detectMusicPlatform } from '../../lib/mediaEmbed';
export function PlanetModal({ ctx }: { ctx: Record<string, unknown> }) {
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);
  const {
    creator,
    isPageOwner,
    isFanPreview,
    setPlanets,
    setSelectedPlanetId,
    nowMs,
    remindedIds,
    bookingSender,
    setBookingSender,
    bookingContact,
    setBookingContact,
    bookingType,
    setBookingType,
    bookingMessage,
    setBookingMessage,
    bookingSent,
    unlockedIds,
    secretInput,
    setSecretInput,
    triggerToast,
    handleSubmitBooking,
    handleUnlockPlanet,
    handleWarpToUrl,
    canEdit,
    handleSetReminder,
    selectedPlanet
  } = ctx;

  return (
    <>
      {/* MODALE PLANÈTE */}
      {selectedPlanet && (
        <div
          onClick={() => setSelectedPlanetId(null)}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  style={{
                    background: THEME_STYLES[selectedPlanet.theme].sphereBg,
                    boxShadow: THEME_STYLES[selectedPlanet.theme].glow,
                  }}
                  className="relative w-12 h-12 rounded-full ring-1 ring-inset ring-white/30 flex items-center justify-center shrink-0 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28) 0%, transparent 55%)',
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                  <PlanetIcon theme={selectedPlanet.theme} icon={selectedPlanet.icon} sizeClass="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-white">{selectedPlanet.label}</h2>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    if (typeof window === 'undefined') return;
                    const shareUrl = `${window.location.origin}${window.location.pathname}?planet=${encodeURIComponent(selectedPlanet.id)}`;
                    try {
                      if (navigator.share) {
                        await navigator.share({
                          title: `${creator.handle} — ${selectedPlanet.label}`,
                          url: shareUrl,
                        });
                        return;
                      }
                    } catch {
                      /* utilisateur a annulé le partage natif */
                    }
                    try {
                      await navigator.clipboard.writeText(shareUrl);
                      triggerToast(`Lien direct vers « ${selectedPlanet.label} » copié !`);
                    } catch {
                      try {
                        const ta = document.createElement('textarea');
                        ta.value = shareUrl;
                        ta.style.position = 'fixed';
                        ta.style.opacity = '0';
                        document.body.appendChild(ta);
                        ta.select();
                        document.execCommand('copy');
                        ta.remove();
                        triggerToast(`Lien direct vers « ${selectedPlanet.label} » copié !`);
                      } catch {
                        triggerToast(shareUrl);
                      }
                    }
                  }}
                  title="Partager un lien direct vers cette planète"
                  className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-semibold cursor-pointer"
                >
                  Partager
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlanetId(null)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            {selectedPlanet.secretCode && !unlockedIds[selectedPlanet.id] ? (
              <div className="rounded-2xl bg-purple-950/35 border border-purple-400/45 p-4 space-y-3 text-center">
                <div className="text-2xl">🔒</div>
                <div>
                  <div className="text-sm font-bold text-white">Planète Éclipse Verrouillée</div>
                  <p className="text-xs text-purple-200/85 mt-1">
                    {selectedPlanet.secretHint || 'Entre le code secret pour débloquer ce contenu exclusif.'}
                  </p>
                </div>
                <form
                  onSubmit={(e) => handleUnlockPlanet(e, selectedPlanet)}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    placeholder="Code secret..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-950 border border-purple-400/40 text-xs text-white focus:outline-none focus:border-purple-300"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-linear-to-r from-purple-500 to-pink-500 text-white font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
                  >
                    Déverrouiller
                  </button>
                </form>
              </div>
            ) : (
              <>
            {canEdit ? (
              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300/75">
                  Description de la planète
                </label>
                <input
                  type="text"
                  value={selectedPlanet.subtitle || ''}
                  onChange={(e) => {
                    const nextSubtitle = e.target.value;
                    setPlanets((prev) =>
                      prev.map((item) =>
                        item.id === selectedPlanet.id ? { ...item, subtitle: nextSubtitle } : item
                      )
                    );
                  }}
                  placeholder="Ajoute une courte description..."
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/35 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
                />
              </div>
            ) : (
              <p className="text-xs text-cyan-100/85">{selectedPlanet.subtitle}</p>
            )}

            {/* LIENS DE LA PLANÈTE EN AVANT, TOUT EN HAUT */}
            {getPlanetLinks(selectedPlanet).length > 0 && (
              <div className="space-y-2">
                {getPlanetLinks(selectedPlanet).map((lnk, linkIdx) => {
                  const domain = getDomainFromUrl(lnk.url);
                  const platform = detectMusicPlatform(lnk.url);
                  return (
                    <a
                      key={lnk.id}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleWarpToUrl(e, lnk.url)}
                      className={
                        linkIdx === 0
                          ? 'w-full py-2.5 px-3 rounded-2xl bg-linear-to-r from-blue-600 via-cyan-500 to-cyan-300 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-between gap-2.5 hover:brightness-110 transition shadow-[0_6px_22px_rgba(34,211,238,0.32)] border border-white/30'
                          : 'w-full py-2.5 px-3 rounded-2xl bg-slate-900/92 hover:bg-slate-800/95 border border-cyan-500/35 hover:border-cyan-300/80 text-white font-bold text-xs sm:text-sm flex items-center justify-between gap-2.5 transition shadow-[0_4px_14px_rgba(0,0,0,0.35)]'
                      }
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {domain ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`}
                            alt=""
                            width={28}
                            height={28}
                            loading="lazy"
                            className="w-7 h-7 rounded-xl object-cover shrink-0 shadow-sm"
                          />
                        ) : platform ? (
                          <span
                            style={{ backgroundColor: platform.color }}
                            className="px-2 py-1 rounded-lg text-[10px] font-black text-slate-950 shrink-0"
                          >
                            {platform.name}
                          </span>
                        ) : null}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate leading-tight">{lnk.label || 'Ouvrir le lien'}</span>
                            {platform && domain && (
                              <span
                                style={{ backgroundColor: platform.color }}
                                className="px-1.5 py-0.5 rounded-md text-[9px] font-black text-slate-950 shrink-0"
                              >
                                {platform.name}
                              </span>
                            )}
                          </div>
                          {domain && (
                            <div
                              className={`text-[10px] font-mono truncate ${
                                linkIdx === 0 ? 'text-slate-900/75' : 'text-cyan-300/70'
                              }`}
                            >
                              {domain}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                          linkIdx === 0
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-cyan-500/15 text-cyan-300'
                        }`}
                      >
                        →
                      </span>
                    </a>
                  );
                })}
              </div>
            )}

            {selectedPlanet.tourDates && selectedPlanet.tourDates.length > 0 && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">📅 Prochaines Dates</span>
                  <span className="text-[10px] font-mono text-cyan-300">
                    {selectedPlanet.tourDates.length} dates
                  </span>
                </div>
                <div className="space-y-1.5">
                  {selectedPlanet.tourDates.map((td) => (
                    <div
                      key={td.id}
                      className="rounded-xl bg-slate-950/85 border border-cyan-500/20 px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-mono text-[10px] font-bold shrink-0">
                          {td.date}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{td.city}</div>
                          <div className="text-[11px] text-cyan-200/70 truncate">{td.venue}</div>
                        </div>
                      </div>
                      {td.soldOut ? (
                        <span className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[10px] font-bold shrink-0">
                          Complet
                        </span>
                      ) : (
                        <a
                          href={td.ticketUrl || selectedPlanet.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/50 text-cyan-200 text-[11px] font-bold shrink-0 transition"
                        >
                          Billets →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedPlanet.embedUrl && (() => {
              const media = resolveMediaEmbed(selectedPlanet.embedUrl);
              if (!media) return null;
              return (
                <div className="rounded-2xl overflow-hidden border border-cyan-500/30 bg-slate-900/80">
                  {media.kind === 'audio' ? (
                    <div className="p-2.5">
                      <audio controls preload="metadata" playsInline src={media.src} className="w-full h-9" />
                    </div>
                  ) : (
                    <iframe
                      src={media.src}
                      width="100%"
                      height={media.height}
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      title={`Lecteur ${selectedPlanet.label}`}
                      className="block border-0"
                    />
                  )}
                </div>
              );
            })()}

            {(() => {
              if (!selectedPlanet.releaseDate) return null;
              const cd = formatCountdown(selectedPlanet.releaseDate, nowMs);
              if (!cd) return null;
              const isReminded = Boolean(remindedIds[selectedPlanet.id]);
              return (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-400/40 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
                      {cd.isLive ? 'Drop disponible maintenant' : 'Drop imminent'}
                    </div>
                    <div className="font-mono text-sm font-black text-white">
                      {cd.isLive ? '● LIVE' : cd.label}
                    </div>
                  </div>
                  {!cd.isLive && (
                    <button
                      type="button"
                      onClick={() => handleSetReminder(selectedPlanet)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                        isReminded
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                          : 'bg-amber-400 text-slate-950 hover:brightness-110'
                      }`}
                    >
                      {isReminded ? '✓ Rappel ajouté' : '🔔 Me rappeler'}
                    </button>
                  )}
                </div>
              );
            })()}
            {selectedPlanet.isBooking && (
              canEdit ? (
                <div className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white truncate">Booking actif</span>
                  <span className="text-[11px] text-cyan-300 truncate">
                    Via {creator.bookingChannel === 'whatsapp' ? 'WhatsApp' : creator.bookingChannel === 'instagram' ? 'Instagram' : creator.bookingTarget || creator.epk?.bookingEmail || 'E-mail'}
                  </span>
                </div>
              ) : (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Booking / Collab directe</span>
                  <span className="text-[10px] font-mono text-cyan-300">Réponse rapide</span>
                </div>
                {bookingSent ? (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-2.5 text-xs text-emerald-200 font-semibold text-center">
                    ✓ Demande envoyée à {creator.handle} !
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => handleSubmitBooking(e, selectedPlanet)}
                    className="space-y-1.5"
                  >
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        required
                        value={bookingSender}
                        onChange={(e) => setBookingSender(e.target.value)}
                        placeholder="Ton nom"
                        maxLength={32}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <select
                        value={bookingType}
                        onChange={(e) => setBookingType(e.target.value)}
                        aria-label="Type de demande"
                        className="w-32 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-200 shrink-0"
                      >
                        <option value="Concert / Live">Concert / Live</option>
                        <option value="Collab / Feat">Collab / Feat</option>
                        <option value="Devis / Commande">Devis / Commande</option>
                        <option value="Autre">Autre</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      value={bookingContact}
                      onChange={(e) => setBookingContact(e.target.value)}
                      placeholder="Ton email, @Instagram ou téléphone"
                      maxLength={64}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
                    />
                    <textarea
                      value={bookingMessage}
                      onChange={(e) => setBookingMessage(e.target.value)}
                      rows={2}
                      maxLength={240}
                      placeholder="Décris ta date, ton projet ou ta demande..."
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition"
                    >
                      Envoyer la demande →
                    </button>
                  </form>
                )}
              </div>
              )
            )}

            {selectedPlanet.preSaveUrl && (
              <a
                href={ensureSafeUrl(selectedPlanet.preSaveUrl)}
                onClick={(e) => handleWarpToUrl(e, selectedPlanet.preSaveUrl!)}
                className="flex items-center justify-between gap-2 w-full py-2.5 px-4 rounded-2xl bg-linear-to-r from-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-xs shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:brightness-110 transition"
              >
                <span>Pré-enregistrer la sortie</span>
                <span>↗</span>
              </a>
            )}
            {selectedPlanet.galleryImages && selectedPlanet.galleryImages.filter(Boolean).length > 0 && (() => {
              const validImgs = selectedPlanet.galleryImages.filter(Boolean);
              const scrollGallery = (dir: -1 | 1) => {
                const track = document.getElementById(`planet-gallery-track-${selectedPlanet.id}`);
                if (track) track.scrollBy({ left: dir * 280, behavior: 'smooth' });
              };
              return (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-cyan-300/80 font-mono uppercase">
                    <span>Galerie · {validImgs.length} visuel{validImgs.length > 1 ? 's' : ''}</span>
                    {validImgs.length > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => scrollGallery(-1)}
                          aria-label="Image précédente"
                          className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/25 text-white text-xs font-bold cursor-pointer"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollGallery(1)}
                          aria-label="Image suivante"
                          className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-cyan-500/25 text-white text-xs font-bold cursor-pointer"
                        >
                          ›
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    id={`planet-gallery-track-${selectedPlanet.id}`}
                    className="flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 no-scrollbar scroll-smooth"
                  >
                    {validImgs.map((imgUrl, gIdx) => {
                      const safeImg = ensureSafeUrl(imgUrl);
                      return (
                        <button
                          key={`gal-img-${gIdx}`}
                          type="button"
                          onClick={() => setLightboxIdx(gIdx)}
                          title="Agrandir l'image"
                          className="snap-center shrink-0 w-36 h-28 sm:w-40 sm:h-32 rounded-2xl overflow-hidden border border-white/15 bg-slate-950 block cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={safeImg}
                            alt={`${selectedPlanet.label} ${gIdx + 1}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                  {lightboxIdx !== null && validImgs[lightboxIdx] && (
                    <div
                      onClick={() => setLightboxIdx(null)}
                      className="fixed inset-0 z-[90] bg-slate-950/92 flex items-center justify-center p-4"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(null)}
                        aria-label="Fermer"
                        className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-bold cursor-pointer z-10"
                      >
                        ✕
                      </button>
                      {validImgs.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxIdx((i) => (i === null ? 0 : (i - 1 + validImgs.length) % validImgs.length));
                            }}
                            aria-label="Image précédente"
                            className="absolute left-3 sm:left-6 px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-lg font-bold cursor-pointer z-10"
                          >
                            ‹
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxIdx((i) => (i === null ? 0 : (i + 1) % validImgs.length));
                            }}
                            aria-label="Image suivante"
                            className="absolute right-3 sm:right-6 px-3 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-lg font-bold cursor-pointer z-10"
                          >
                            ›
                          </button>
                        </>
                      )}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="max-w-3xl max-h-[84dvh] flex flex-col items-center gap-2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ensureSafeUrl(validImgs[lightboxIdx])}
                          alt={`${selectedPlanet.label} ${lightboxIdx + 1}`}
                          className="max-w-full max-h-[76dvh] rounded-2xl object-contain border border-white/20 shadow-2xl"
                        />
                        <span className="px-3 py-0.5 rounded-full bg-slate-900/90 border border-white/15 text-xs font-mono text-cyan-200">
                          {lightboxIdx + 1} / {validImgs.length}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <button
              type="button"
              onClick={() => setSelectedPlanetId(null)}
              className="w-full py-2 px-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/20 text-cyan-300/80 text-xs font-semibold cursor-pointer transition"
            >
              Fermer
            </button>
              </>
            )}
          </div>
        </div>
      )}

    </>
  );
}
