import { Dialog } from '../../components/ui/Dialog';
import { translateContent } from '../../lib/i18n';
import { useUi } from '../../lib/i18n/useUi';
import { ensureSafeUrl, resolveMediaEmbed } from '../../lib/media';
import { getPlanetLinks } from '../../lib/planets';
import type { Planet } from '../../lib/types';
import type { PageAccessState } from '../auth/usePageAccess';
import { BookingForm } from '../booking/BookingForm';
import type { BookingState } from '../booking/useBooking';
import type { PageDataState } from '../page/usePageData';
import type { ClockState } from '../shell/useClock';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';
import type { WarpState } from '../space/useWarp';
import { LockedPlanet } from './LockedPlanet';
import { PlanetCountdown } from './PlanetCountdown';
import { PlanetDates } from './PlanetDates';
import { PlanetGallery } from './PlanetGallery';
import { PlanetHeader } from './PlanetHeader';
import { PlanetLinks } from './PlanetLinks';
import type { PlanetViewState } from './usePlanetView';

interface PlanetModalProps {
  planet: Planet;
  triggerToast: ShowToast;
  panels: PanelsState;
  warp: WarpState;
  page: PageDataState;
  access: PageAccessState;
  clock: ClockState;
  booking: BookingState;
  planetView: PlanetViewState;
}

export function PlanetModal({
  planet,
  triggerToast,
  panels,
  warp,
  page,
  access,
  clock,
  booking,
  planetView,
}: PlanetModalProps) {
  const ui = useUi();
  const { setSelectedPlanetId } = panels;
  const { handleWarpToUrl } = warp;
  const { setPlanets, creator } = page;
  const { canEdit } = access;
  const { isPlanetLocked, getPlanetName } = planetView;
  // Le jour de la sortie, l'écoute prend la place du pré-enregistrement
  const isReleased = Boolean(planet.releaseUrl && planet.releaseDate && Date.parse(planet.releaseDate) <= clock.nowMs);
  const releaseLink = isReleased ? planet.releaseUrl : planet.preSaveUrl;

  return (
    <>
      {/* MODALE PLANÈTE */}
      <Dialog
        label={getPlanetName(planet)}
        onClose={() => setSelectedPlanetId(null)}
        overlayClassName="z-50 bg-slate-950/75 backdrop-blur-sm"
        className="max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 shadow-2xl space-y-4"
      >
        <PlanetHeader
          planet={planet}
          triggerToast={triggerToast}
          panels={panels}
          page={page}
          planetView={planetView}
        />
        {isPlanetLocked(planet) ? (
          <LockedPlanet planet={planet} planetView={planetView} />
        ) : (
          <>
            {canEdit ? (
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-cyan-300/75">
                  Description de la planète
                </label>
                <input
                  type="text"
                  value={planet.subtitle || ''}
                  onChange={(e) => {
                    const nextSubtitle = e.target.value;
                    setPlanets((prev) =>
                      prev.map((item) =>
                        item.id === planet.id ? { ...item, subtitle: nextSubtitle } : item
                      )
                    );
                  }}
                  placeholder="Ajoute une courte description..."
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/35 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
                />
              </div>
            ) : (
              <p className="text-xs text-cyan-100/85">{translateContent(planet.subtitle, ui)}</p>
            )}

            {/* LIENS DE LA PLANÈTE EN AVANT, TOUT EN HAUT */}
            {getPlanetLinks(planet).length > 0 && <PlanetLinks planet={planet} warp={warp} />}

            <PlanetDates planet={planet} />

            {planet.embedUrl &&
              (() => {
                const media = resolveMediaEmbed(planet.embedUrl);
                if (!media) return null;
                return (
                  <div className="rounded-2xl overflow-hidden border border-cyan-500/30 bg-slate-900/80">
                    {media.kind === 'audio' ? (
                      <div className="p-2.5">
                        <audio
                          controls
                          preload="metadata"
                          playsInline
                          src={media.src}
                          className="w-full h-9"
                        />
                      </div>
                    ) : (
                      <iframe
                        src={media.src}
                        width="100%"
                        height={media.height}
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        title={`${ui.player} ${planet.label}`}
                        className="block border-0"
                      />
                    )}
                  </div>
                );
              })()}

            <PlanetCountdown planet={planet} clock={clock} planetView={planetView} />
            {planet.isBooking &&
              (canEdit ? (
                <div className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white truncate">Booking actif</span>
                  <span className="text-xs text-cyan-300 truncate">
                    Via{' '}
                    {creator.bookingChannel === 'whatsapp'
                      ? 'WhatsApp'
                      : creator.bookingChannel === 'instagram'
                        ? 'Instagram'
                        : creator.bookingTarget || creator.epk?.bookingEmail || 'E-mail'}
                  </span>
                </div>
              ) : (
                <BookingForm planet={planet} page={page} booking={booking} />
              ))}

            {releaseLink && (
              <a
                href={ensureSafeUrl(releaseLink)}
                onClick={(e) => handleWarpToUrl(e, releaseLink, planet.id, isReleased ? 'release' : 'presave')}
                className="flex items-center justify-between gap-2 w-full py-2.5 px-4 rounded-2xl bg-linear-to-r from-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-xs shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:brightness-110 transition"
              >
                <span>{isReleased ? ui.listenNow : ui.preSaveRelease}</span>
                <span>↗</span>
              </a>
            )}
            <PlanetGallery planet={planet} />

            <button
              type="button"
              onClick={() => setSelectedPlanetId(null)}
              className="w-full py-2 px-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/20 text-cyan-300/80 text-xs font-semibold cursor-pointer transition"
            >
              {ui.close}
            </button>
          </>
        )}
      </Dialog>
    </>
  );
}
