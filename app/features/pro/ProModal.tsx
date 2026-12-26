import { Dialog } from '../../components/ui/Dialog';
import { useUi } from '../../lib/i18n/useUi';
import type { ProState } from './usePro';

interface ProModalProps {
  pro: ProState;
}

export function ProModal({ pro }: ProModalProps) {
  const ui = useUi();
  const {
    proModalMode,
    proModalReason,
    proActionLoading,
    handleActivateTrial,
    setProBillingCycle,
    proBillingCycle,
    handleStartProCheckout,
    closeProModal,
    trialDaysLeft,
    trialEndsAt,
  } = pro;
  // Même seuil que la page de paiement, qui ne reporte le premier paiement qu'au-delà de 48 h
  const firstPaymentDate =
    trialDaysLeft > 2 && trialEndsAt
      ? new Date(trialEndsAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
      : null;
  const title = proModalMode === 'trial-offer' ? ui.tryProTitle : ui.upgradeToProTitle;

  return (
    <Dialog
      label={title}
      onClose={closeProModal}
      overlayClassName="z-50 bg-slate-950/85 backdrop-blur-md"
      style={{
        background: 'radial-gradient(circle at 50% 0%, rgba(245,158,11,0.18) 0%, rgba(2,6,23,0.98) 52%)',
      }}
      className="max-w-md rounded-3xl border border-amber-400/55 p-5 space-y-4 shadow-[0_0_55px_rgba(245,158,11,0.26)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-linear-to-r from-amber-400/25 to-orange-500/25 border border-amber-400/50 text-xs font-mono uppercase tracking-wider text-amber-200 font-bold">
            {proModalMode === 'trial-offer'
              ? 'Cadeau de bienvenue · 30 jours offerts'
              : 'ORB PRO · 6 € / mois'}
          </span>
          <h2 className="text-lg font-extrabold text-white leading-tight">{title}</h2>
        </div>
        <button
          type="button"
          onClick={closeProModal}
          aria-label="Fermer"
          className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-100 text-xs font-bold cursor-pointer shrink-0"
        >
          ✕
        </button>
      </div>

      {proModalReason && (
        <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/35 px-3 py-2 text-xs text-cyan-100 leading-relaxed">
          {proModalReason}
        </div>
      )}

      <div className="space-y-2.5">
        <div className="rounded-2xl bg-slate-900/85 border border-amber-400/30 p-3 space-y-1">
          <div className="text-xs font-extrabold text-amber-200">Monétisation &amp; Outils Pro</div>
          <p className="text-xs text-slate-200 leading-relaxed">
            Demandes de booking avec date, lieu et budget, campagnes e-mail à ton équipage, mode lancement,
            lien de soutien à 0 % de commission, Boutique XXL et EPK.
          </p>
        </div>
        <div className="rounded-2xl bg-slate-900/85 border border-cyan-400/30 p-3 space-y-1">
          <div className="text-xs font-extrabold text-cyan-200">Stats &amp; Croissance</div>
          <p className="text-xs text-slate-200 leading-relaxed">
            90 jours d’historique, sources de tes visiteurs, résultats par planète, conseils à appliquer en un
            clic, export CSV et Signal Pulsar.
          </p>
        </div>
        <div className="rounded-2xl bg-slate-900/85 border border-purple-400/30 p-3 space-y-1">
          <div className="text-xs font-extrabold text-purple-200">Univers Illimité</div>
          <p className="text-xs text-slate-200 leading-relaxed">
            Planètes illimitées, 6 liens/planète, Lecteur MP3 &amp; Embed, Code Secret Éclipse, GIFs, toutes
            les ambiances &amp; BPM.
          </p>
        </div>
      </div>

      {proModalMode === 'trial-offer' ? (
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={proActionLoading}
            onClick={handleActivateTrial}
            className="w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs shadow-[0_4px_16px_rgba(249,115,22,0.4)] hover:brightness-110 active:scale-95 transition cursor-pointer disabled:opacity-50"
          >
            {proActionLoading ? 'Activation...' : 'Activer mon mois PRO gratuit (30 jours)'}
          </button>
          <p className="text-xs text-center text-emerald-300/90 font-semibold">
            ✓ Aucune carte de paiement requise pour la version gratuite ni pour l’essai de 30 jours. Fin
            automatique sans perte de données.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-white/10">
            <button
              type="button"
              onClick={() => setProBillingCycle('monthly')}
              className={`py-2 px-2 rounded-xl text-xs font-bold cursor-pointer transition flex flex-col items-center justify-center ${
                proBillingCycle === 'monthly'
                  ? 'bg-cyan-500/20 text-white border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              <span>{ui.monthly}</span>
              <span className="text-xs font-mono text-cyan-200">6 € / mois</span>
            </button>
            <button
              type="button"
              onClick={() => setProBillingCycle('yearly')}
              className={`pro-annual-breath relative py-2 px-2 rounded-xl text-xs font-extrabold cursor-pointer transition flex flex-col items-center justify-center border ${
                proBillingCycle === 'yearly'
                  ? 'bg-linear-to-r from-amber-400/25 to-orange-500/25 text-amber-100 border-amber-300'
                  : 'bg-amber-500/10 text-amber-200 border-amber-400/55 hover:border-amber-300'
              }`}
            >
              <span className="absolute -top-2 right-2 px-1.5 py-0.2 rounded-full bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black uppercase">
                -32 %
              </span>
              <span>{ui.yearly}</span>
              <span className="text-xs font-mono text-amber-200">49 € / an</span>
              <span className="text-xs text-emerald-300/90 font-semibold">soit 4,08 € / mois</span>
            </button>
          </div>
          <button
            type="button"
            disabled={proActionLoading}
            onClick={handleStartProCheckout}
            className="w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center shadow-[0_4px_18px_rgba(249,115,22,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:scale-95 transition cursor-pointer disabled:opacity-50"
          >
            {proActionLoading
              ? 'Redirection sécurisée Stripe...'
              : proBillingCycle === 'yearly'
                ? 'Commencer ORB PRO — 49 € / an'
                : 'Commencer ORB PRO — 6 € / mois'}
          </button>
          {firstPaymentDate && (
            <p className="text-xs text-center text-emerald-300/90 font-semibold">
              ✓ Tu gardes tes {trialDaysLeft} jours gratuits : premier paiement le {firstPaymentDate}.
            </p>
          )}
          <p className="text-xs text-center text-slate-400">
            0 % de commission · Sans engagement · Données &amp; stats toujours conservées.
          </p>
        </div>
      )}
    </Dialog>
  );
}
