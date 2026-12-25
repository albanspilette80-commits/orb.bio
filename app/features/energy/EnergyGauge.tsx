import type { PageDataState } from '../page/usePageData';
import type { UiLangState } from '../shell/useUiLang';
import type { EnergyState } from './useEnergy';

interface EnergyGaugeProps {
  lang: UiLangState;
  page: PageDataState;
  energy: EnergyState;
}

export function EnergyGauge({ lang, page, energy }: EnergyGaugeProps) {
  const { ui } = lang;
  const { energyCount } = page;
  const { botHoneypot, setBotHoneypot, hasSentEnergy, handleSendForce } = energy;

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/30 p-3 flex items-center justify-between gap-3">
      <div>
        <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
          Énergie du système
        </div>
        <div className="font-mono text-sm font-black text-white">⚡ {energyCount}</div>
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
  );
}
