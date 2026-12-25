import { useUi } from '../../lib/i18n/useUi';
import type { ProState } from '../pro/usePro';

interface LockedStatsProps {
  pro: ProState;
}

export function LockedStats({ pro }: LockedStatsProps) {
  const ui = useUi();
  const { hasUsedTrial, openProUpgrade } = pro;

  return (
    <div className="rounded-2xl bg-linear-to-br from-amber-500/15 via-slate-900/95 to-cyan-500/15 border border-amber-400/45 p-4 space-y-2.5">
      <h3 className="text-xs font-extrabold text-amber-200">Va plus loin avec ORB PRO</h3>
      <ul className="text-xs text-slate-200 leading-relaxed list-disc pl-4">
        <li>30 et 90 jours d’historique, jour par jour</li>
        <li>Toutes tes sources, et celles qui t’amènent des contacts</li>
        <li>Résultats par planète et heures de tes visiteurs</li>
        <li>Des conseils à appliquer en un clic</li>
      </ul>
      <p className="text-[11px] text-slate-300">Tes chiffres sont déjà enregistrés : tu les retrouves aussitôt.</p>
      <button
        type="button"
        onClick={() => openProUpgrade('Débloque l’historique, toutes tes sources et les conseils avec ORB PRO.')}
        className="w-full py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
      >
        {hasUsedTrial ? ui.upgradeToPro : 'Essayer ORB PRO gratuitement (30j)'}
      </button>
    </div>
  );
}
