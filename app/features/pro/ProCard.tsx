import type { ProState } from './usePro';

interface ProCardProps {
  pro: ProState;
}

export function ProCard({ pro }: ProCardProps) {
  const { hasUsedTrial, openProUpgrade } = pro;

  return (
    <div className="rounded-2xl bg-linear-to-r from-amber-500/20 via-slate-900/95 to-orange-500/20 border border-amber-400/55 px-3.5 py-3 flex items-center justify-between gap-3 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
      <div className="min-w-0 space-y-0.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-black tracking-wide text-amber-200">ORB PRO</span>
          <span className="px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[10px] font-black text-amber-100">
            2 mois offerts
          </span>
        </div>
        <p className="text-[11px] text-slate-200 leading-snug">
          <strong className="text-white">6 € / mois</strong> ou{' '}
          <strong className="text-amber-200">49 € / an</strong>
          {hasUsedTrial ? ' · Sans engagement' : ' · Essai 30j sans carte de paiement'}
        </p>
      </div>
      <button
        type="button"
        onClick={() =>
          openProUpgrade(
            hasUsedTrial
              ? 'Passe à ORB PRO — 6 € / mois ou 49 € / an (2 mois offerts).'
              : 'Débloque tous les outils ORB PRO — 6 € / mois ou 49 € / an (2 mois offerts), essai gratuit sans carte de paiement.'
          )
        }
        className="px-3 py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer hover:brightness-110 transition shrink-0"
      >
        {hasUsedTrial ? 'Passer PRO' : 'Essayer PRO'}
      </button>
    </div>
  );
}
