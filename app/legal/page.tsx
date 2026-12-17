import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mentions légales, Confidentialité & CGU — ORB.bio',
  description: 'Informations légales, protection des données (RGPD) et conditions générales d’utilisation de ORB.bio.',
};

export default function LegalPage() {
  return (
    <main className="min-h-dvh w-full bg-slate-950 text-slate-100 px-4 py-10 flex justify-center">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-cyan-500/25 pb-4">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Mentions légales, Confidentialité &amp; CGU
          </h1>
          <Link
            href="/"
            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition shrink-0"
          >
            ← Retour
          </Link>
        </div>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            1. Éditeur &amp; Hébergement
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            <strong>ORB.bio</strong> est une plateforme interactive de pages créateurs en orbite.
            Contact : <span className="font-mono text-cyan-200">contact@orb.bio</span>.
            L’application est hébergée sur Vercel Inc. et les données sont stockées sur Supabase (région Europe — eu-west-3).
          </p>
        </section>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            2. Protection des données personnelles (RGPD)
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            Les données collectées (adresse email lors de la création de compte, inscription à la liste de lancement d’un créateur, demandes de booking, médias uploadés et statistiques anonymisées de clics) sont utilisées uniquement pour fournir le service ORB.bio. Aucune donnée n’est vendue à des tiers.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Conformément au RGPD, tu peux demander l’accès, la rectification ou la suppression définitive de ton compte et de tes données à tout moment en écrivant à{' '}
            <span className="font-mono text-cyan-200">contact@orb.bio</span>.
          </p>
        </section>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            3. Conditions d’utilisation &amp; Abonnement ORB.bio PRO
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            Chaque compte créateur bénéficie gratuitement d’une page ORB.bio (1 page max par compte). L’offre <strong>ORB.bio PRO</strong> (6 € / mois, sans engagement, avec période d’essai gratuite de 30 jours) débloque les outils avancés (planètes illimitées, 6 liens/planète, Boutique XXL, Analytics 7 jours, export CSV, EPK, Booking et médias). À l’expiration de l’essai ou d’un abonnement, toutes les données et statistiques restent conservées.
          </p>
        </section>
      </div>
    </main>
  );
}
