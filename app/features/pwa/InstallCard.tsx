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
          <div className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
            {ui.appShortcut}
          </div>
          <p className="text-xs text-slate-300 truncate">
            {isPwaInstalled ? ui.appOnHomeScreen : ui.appShortcutHint}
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
          {isPwaInstalled ? ui.installed : ui.install}
        </button>
      </div>
      {showPwaGuide && !isPwaInstalled && (
        <div className="rounded-xl bg-slate-950/90 border border-cyan-400/25 p-2.5 text-xs text-slate-200 space-y-1 leading-snug">
          <p>
            <strong className="text-cyan-200">iPhone (Safari) :</strong> {ui.installIphone}
          </p>
          <p>
            <strong className="text-emerald-300">Android (Chrome) :</strong> {ui.installAndroid}
          </p>
          <p>
            <strong className="text-sky-300">PC (Chrome / Edge) :</strong> {ui.installPc}
          </p>
        </div>
      )}
    </div>
  );
}
