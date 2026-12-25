import { useUi } from '../../lib/i18n/useUi';
import type { ProState } from '../pro/usePro';

interface LockedStatsProps {
  pro: ProState;
}

export function LockedStats({ pro }: LockedStatsProps) {
  const ui = useUi();
  const { hasUsedTrial, openProUpgrade } = pro;

  return (
    <div className="rounded-2xl bg-linear-to-br from-amber-500/15 via-slate-900/95 to-cyan-500/15 border border-amber-400/45 p-4 space-y-2.5 text-center">
      <div className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
        Analytics PRO verrouillés
      </div>
      <p className="text-xs text-slate-200 leading-relaxed">
        Débloque le graphique d’activité sur 7 jours, le classement détaillé par planète, les insights et
        l’export CSV. Tes statistiques restent enregistrées.
      </p>
      <p className="text-[11px] font-semibold text-amber-200">
        6 € / mois ou 49 € / an (presque 4 mois offerts)
        {hasUsedTrial ? ' · Sans engagement' : ' · Essai 30j sans carte de paiement'}
      </p>
      <button
        type="button"
        onClick={() => openProUpgrade('Débloque tes statistiques avancées et l’export CSV avec ORB PRO.')}
        className="w-full py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
      >
        {hasUsedTrial ? ui.upgradeToPro : 'Essayer ORB PRO gratuitement (30j)'}
      </button>
    </div>
  );
}
