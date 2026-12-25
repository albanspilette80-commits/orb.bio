import { useUi } from '../../lib/i18n/useUi';
import type { PwaInstallState } from './usePwaInstall';

interface InstallCardProps {
  pwa: PwaInstallState;
}

export function InstallCard({ pwa }: InstallCardProps) {
  const ui = useUi();
  const { isPwaInstalled, handleInstallPwaClick, showPwaGuide } = pwa;

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
            APPLI RACCOURCI TÉLÉPHONE/ORDINATEUR
          </div>
          <p className="text-[11px] text-slate-300 truncate">
            {isPwaInstalled ? 'Installée sur ton écran d’accueil' : 'Ouvre ton système solaire en 1 clic'}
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
          {isPwaInstalled ? '✓ Installée' : ui.install}
        </button>
      </div>
      {showPwaGuide && !isPwaInstalled && (
        <div className="rounded-xl bg-slate-950/90 border border-cyan-400/25 p-2.5 text-[11px] text-slate-200 space-y-1 leading-snug">
          <p>
            <strong className="text-cyan-200">iPhone (Safari) :</strong> appuie sur{' '}
            <span className="font-mono text-white">Partager (□↑)</span> → <em>« Sur l’écran d’accueil »</em> →{' '}
            <strong>Ajouter</strong>.
          </p>
          <p>
            <strong className="text-emerald-300">Android (Chrome) :</strong> appuie sur{' '}
            <span className="font-mono text-white">⋮</span> en haut à droite →{' '}
            <em>« Installer l’application »</em>.
          </p>
          <p>
            <strong className="text-sky-300">PC (Chrome / Edge) :</strong> clique sur l’icône{' '}
            <span className="font-mono text-white">⊕ / ⬇</span> à droite de la barre d’adresse →{' '}
            <strong>{ui.install}</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
