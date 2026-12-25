import { useUi } from '../../lib/i18n/useUi';
import type { Planet } from '../../lib/types';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';
import { PlanetGalleryEditor } from './PlanetGalleryEditor';

interface PlanetProToolsProps {
  idx: number;
  planet: Planet;
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
}

export function PlanetProTools({ planet, idx, triggerToast, page, auth }: PlanetProToolsProps) {
  const ui = useUi();
  const { patchPlanet, setPlanets } = page;

  return (
    <>
      <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
        <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">PRO</span>
        {auth.authUser ? 'Outils ORB PRO' : 'Outils ORB PRO · offerts 30 jours à l’inscription'}
      </div>
      <div className="rounded-xl bg-slate-950/75 border border-amber-400/35 p-2 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wide text-white">{ui.countdown}</span>
          <div className="flex items-center gap-1">
            {[24, 48].map((hrs) => (
              <button
                key={hrs}
                type="button"
                onClick={() => {
                  const target = new Date(Date.now() + hrs * 3600 * 1000);
                  const localIso = new Date(target.getTime() - target.getTimezoneOffset() * 60000)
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
          value={planet.releaseDate ? planet.releaseDate.slice(0, 16) : ''}
          onChange={(e) => patchPlanet(idx, { releaseDate: e.target.value || undefined, isMeteor: false })}
          aria-label={`Date de sortie pour ${planet.label}`}
          title="Compte à rebours de sortie (optionnel)"
          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-amber-400/30 text-[11px] text-amber-200 focus:outline-none focus:border-amber-300"
        />
      </div>

      <div className="rounded-xl bg-slate-950/75 border border-amber-400/35 p-2 space-y-1.5">
        <span className="block text-xs font-bold tracking-wide text-white">Mode lancement</span>
        <p className="text-[10px] text-slate-400 leading-snug">
          La planète apparaît toute seule à la date choisie. À la sortie, le lien d’écoute remplace le
          pré-enregistrement.
        </p>
        <input
          type="datetime-local"
          value={planet.visibleFrom ?? ''}
          onChange={(e) => patchPlanet(idx, { visibleFrom: e.target.value || undefined })}
          aria-label={`Date d’apparition de ${planet.label}`}
          title="Cachée aux visiteurs jusqu’à cette date (optionnel)"
          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-amber-400/30 text-[11px] text-amber-200 focus:outline-none focus:border-amber-300"
        />
        <input
          type="url"
          value={planet.releaseUrl ?? ''}
          onChange={(e) => patchPlanet(idx, { releaseUrl: e.target.value || undefined })}
          placeholder="https://... (lien d’écoute le jour J)"
          aria-label={`Lien d’écoute de ${planet.label} à la sortie`}
          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-amber-400/30 text-[11px] text-amber-100 focus:outline-none focus:border-amber-300"
        />
      </div>

      <div className="rounded-xl bg-slate-950/75 border border-emerald-400/30 p-2 space-y-1.5">
        <span className="block text-xs font-bold tracking-wide text-white">{ui.preSave}</span>
        <p className="text-[10px] text-slate-400 leading-snug">
          Ajoute un bouton Pré-enregistrement lumineux en haut de cette planète.
        </p>
        <input
          type="url"
          value={planet.preSaveUrl || ''}
          onChange={(e) => patchPlanet(idx, { preSaveUrl: e.target.value || undefined })}
          placeholder="https://... (lien Pre-save Spotify / Apple)"
          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-emerald-500/25 text-[11px] text-emerald-100 focus:outline-none focus:border-emerald-400"
        />
      </div>

      <PlanetGalleryEditor planet={planet} idx={idx} triggerToast={triggerToast} page={page} auth={auth} />

      <div className="rounded-xl bg-slate-950/75 border border-cyan-500/25 p-2 space-y-1.5">
        <span className="block text-xs font-bold tracking-wide text-white">Lecteur intégré (Embed)</span>
        <p className="text-[10px] text-slate-400 leading-snug">
          Colle un lien Spotify ou SoundCloud pour l’écouter directement dans la planète.
        </p>
        <input
          type="url"
          value={planet.embedUrl || ''}
          onChange={(e) => patchPlanet(idx, { embedUrl: e.target.value || undefined })}
          placeholder="https://open.spotify.com/... ou SoundCloud"
          aria-label={`Embed audio pour ${planet.label}`}
          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
        />
      </div>

      <div className="rounded-xl bg-slate-950/75 border border-cyan-400/35 p-2 space-y-1">
        <label className="flex items-center justify-between text-xs font-bold text-white cursor-pointer">
          <span>Mettre en avant (Signal Pulsar)</span>
          <input
            type="checkbox"
            checked={Boolean(planet.isFeatured)}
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
          <span>{ui.bookingForm}</span>
          <input
            type="checkbox"
            checked={Boolean(planet.isBooking)}
            onChange={(e) => patchPlanet(idx, { isBooking: e.target.checked })}
            className="accent-cyan-400"
          />
        </label>
        <p className="text-[10px] text-slate-400 leading-snug">
          Permet aux visiteurs de t’envoyer une demande pro reliée à ton canal Booking.
        </p>
      </div>

      <div className="rounded-xl bg-slate-950/75 border border-purple-400/35 p-2 space-y-1.5">
        <span className="block text-xs font-bold tracking-wide text-white">🔒 Code secret (Éclipse)</span>
        <p className="text-[10px] text-slate-400 leading-snug">
          Verrouille cette planète par un mot de passe pour du contenu exclusif.
        </p>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={planet.secretCode || ''}
            onChange={(e) => patchPlanet(idx, { secretCode: e.target.value || undefined })}
            placeholder="🔒 Code secret"
            className="w-1/2 px-2 py-1 rounded-lg bg-slate-900 border border-purple-400/30 text-[11px] text-purple-200 focus:outline-none focus:border-purple-300"
          />
          <input
            type="text"
            value={planet.secretHint || ''}
            onChange={(e) => patchPlanet(idx, { secretHint: e.target.value || undefined })}
            placeholder="Indice (ex: Story IG)"
            className="w-1/2 px-2 py-1 rounded-lg bg-slate-900 border border-purple-400/25 text-[11px] text-purple-100/90 focus:outline-none focus:border-purple-300"
          />
        </div>
      </div>
    </>
  );
}
