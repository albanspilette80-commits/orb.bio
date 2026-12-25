import Link from 'next/link';
import type { Metadata } from 'next';
import { UiText } from '../components/ui/UiText';

export const metadata: Metadata = {
  title: 'Mentions légales, Confidentialité & CGV — ORB',
  description: 'Informations légales, protection des données (RGPD) et conditions générales d’utilisation et de vente de ORB.',
};

export default function LegalPage() {
  return (
    <main className="min-h-dvh w-full bg-slate-950 text-slate-100 px-4 py-10 flex justify-center">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-cyan-500/25 pb-4">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Mentions légales, Confidentialité &amp; CGV
          </h1>
          <Link
            href="/about"
            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition shrink-0"
          >
            <UiText id="backArrow" />
          </Link>
        </div>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            1. Éditeur &amp; Hébergement
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            <strong>ORB</strong> est une plateforme interactive de pages créateurs en orbite.
            Contact : <a href="mailto:binos.spilette@gmail.com" className="font-mono text-cyan-200 hover:underline">binos.spilette@gmail.com</a>.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            L’application est hébergée par <strong>Vercel Inc.</strong> (San Francisco, CA, USA) et les bases de données ainsi que les médias sont stockés via <strong>Supabase</strong> (région Europe — <span className="font-mono">eu-west-3</span>, Paris). Les paiements sont traités de manière sécurisée par <strong>Stripe</strong> et les e-mails envoyés par <strong>Resend</strong>.
          </p>
        </section>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            2. Protection des données personnelles (RGPD)
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            Les données collectées (adresse email lors de la création de compte, inscription à la liste d’un créateur, demandes de booking, médias uploadés et statistiques de visite) sont utilisées exclusivement pour fournir le service ORB. Aucune donnée personnelle n’est vendue ni cédée à des tiers.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Les visites sont mesurées sans cookie publicitaire ni adresse IP : un numéro au hasard, oublié à la fermeture de l’onglet, relie les actions d’une même visite. Ces mesures sont effacées après 13 mois. Chaque e-mail d’un créateur à son équipage et chaque bilan hebdomadaire contient un lien de désinscription.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Conformément au RGPD, tu peux supprimer définitivement ton compte, ta page, tes médias et toutes tes données en <strong>1 clic depuis le menu de ton Étoile</strong>, ou exercer tes droits d’accès et de rectification en écrivant à{' '}
            <a href="mailto:binos.spilette@gmail.com" className="font-mono text-cyan-200 hover:underline">binos.spilette@gmail.com</a>.
          </p>
        </section>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            3. Conditions d’utilisation &amp; Abonnement ORB PRO (CGU / CGV)
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            Chaque créateur bénéficie gratuitement d’une page ORB (sans carte bancaire requise). L’offre <strong>ORB PRO</strong> est proposée à <strong>6 € / mois</strong> ou <strong>49 € / an</strong> (0 % de commission, sans engagement, avec 30 jours d’essai gratuit) et débloque les outils avancés (planètes illimitées, 6 liens/planète, Boutique XXL, statistiques sur 90 jours, export CSV, EPK, Booking, campagnes e-mail, Contact .vcf, Code QR et médias).
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            L’abonnement peut être résilié à tout moment depuis la fiche de ton étoile (« Gérer ou résilier mon abonnement ») ; il reste actif jusqu’à la fin de la période payée. À l’expiration de l’essai ou d’un abonnement, la page repasse automatiquement en version gratuite. Les outils PRO et les planètes au-delà de la quatrième cessent alors d’être visibles par les visiteurs, au plus tôt 7 jours après la fin de l’essai. L’intégralité des données et statistiques est conservée et réapparaît en repassant en PRO.
          </p>
        </section>

        <section className="rounded-2xl bg-slate-900/75 border border-white/10 p-5 space-y-2">
          <h2 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            4. Contenus &amp; Responsabilité
          </h2>
          <p className="text-xs text-slate-200 leading-relaxed">
            Chaque créateur reste pleinement propriétaire et responsable des liens, textes, images, extraits audio et contenus publiés sur sa page ORB. Tout contenu illicite ou portant atteinte aux droits de tiers peut être signalé à{' '}
            <a href="mailto:binos.spilette@gmail.com" className="font-mono text-cyan-200 hover:underline">binos.spilette@gmail.com</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
