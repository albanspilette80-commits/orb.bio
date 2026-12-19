import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Découvrir ORB — Ton système solaire interactif en lien de bio',
  description:
    'Transforme tes liens, musiques, vidéos, dates et boutique en un système solaire vivant. Gratuit + 1 mois PRO offert, puis 6 €/mois.',
};

const FEATURED = [
  {
    slug: '2ken',
    name: '@2ken',
    shortName: '2KN',
    role: 'Rap • Altitude Music',
    color: '#e2e8f0',
  },
  {
    slug: 'el',
    name: '@el.eleonorburgo',
    shortName: 'EL',
    role: 'Chanteuse, actrice & art',
    color: '#f472b6',
  },
  {
    slug: 'loupbellem',
    name: '@l.o.u.p__',
    shortName: 'LP',
    role: 'Graffeur, muraliste & illustrateur',
    color: '#38bdf8',
  },
];

export default function AboutPage() {
  return (
    <main
      className="min-h-dvh w-full text-slate-100 px-4 sm:px-6 py-8 sm:py-12 flex flex-col items-center"
      style={{
        background:
          'radial-gradient(circle at 50% 15%, rgba(0, 81, 255, 0.28) 0%, rgba(0, 240, 255, 0.08) 32%, transparent 65%), linear-gradient(180deg, #01040d 0%, #030b26 55%, #010513 100%)',
      }}
    >
      <div className="w-full max-w-4xl space-y-12">
        {/* HERO MONUMENTAL — SYMBOLE ORB EN ORBITE */}
        <section className="relative text-center space-y-6 pt-6 sm:pt-10 pb-2">
          {/* DOUBLE HALO AMBIANT CYAN / VIOLET */}
          <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-80 h-80 sm:w-[28rem] sm:h-[28rem] opacity-40 blur-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/orb-icon.jpg" alt="" aria-hidden="true" className="w-full h-full object-cover rounded-full" />
          </div>

          {/* EMBLÈME ORB EN LÉVITATION AVEC ANNEAUX ORBITAUX */}
          <div className="relative mx-auto w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
            <span
              style={{ animation: 'spin 28s linear infinite' }}
              className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-cyan-400/45"
            >
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
            </span>
            <span
              style={{ animation: 'spin 18s linear infinite reverse' }}
              className="pointer-events-none absolute inset-2.5 rounded-full border border-blue-400/30"
            >
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-300 shadow-[0_0_10px_#818cf8]" />
            </span>
            <Link
              href="/?from=about"
              className="relative group block w-20 h-20 sm:w-24 sm:h-24 rounded-3xl p-0.5 bg-linear-to-br from-cyan-300/80 via-blue-500/60 to-violet-500/80 shadow-[0_0_45px_rgba(34,211,238,0.45),0_0_80px_rgba(99,102,241,0.28)] hover:scale-105 transition duration-300"
            >
              <span className="block w-full h-full rounded-[22px] overflow-hidden bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/orb-icon.jpg"
                  alt="ORB"
                  className="w-full h-full object-cover scale-120 brightness-110 contrast-110"
                />
              </span>
            </Link>
          </div>

          <div className="relative space-y-2">
            <div className="text-4xl sm:text-6xl font-black tracking-[0.26em] pl-[0.26em] bg-linear-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(34,211,238,0.35)]">
              ORB
            </div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-mono uppercase tracking-widest text-cyan-200">
              Fini les listes de liens banales
            </span>
          </div>

          <h1 className="relative text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight max-w-2xl mx-auto">
            Transforme ton lien en bio en un{' '}
            <span className="bg-linear-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              système solaire vivant
            </span>
          </h1>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">
            Ton étoile centrale te présente, et chaque planète en orbite regroupe tes liens, sons, clips, dates, boutique ou formulaire booking. Prêt en 2 minutes sur téléphone et ordinateur.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/?signup=1"
              className="px-6 py-3 rounded-2xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-sm shadow-[0_4px_24px_rgba(249,115,22,0.4)] hover:brightness-110 transition"
            >
              Créer mon ORB gratuitement
            </Link>
            <Link
              href="/?from=about"
              className="px-5 py-3 rounded-2xl bg-slate-900/90 border border-cyan-400/45 hover:border-cyan-300 text-cyan-100 font-bold text-sm transition"
            >
              Explorer la démo en direct →
            </Link>
          </div>
          <p className="text-[11px] font-semibold text-emerald-300/90">
            ✓ Adopté par des musiciens, artistes visuels &amp; créateurs · 100 % gratuit, sans carte bancaire · Prêt en 60 secondes
          </p>
        </section>

        {/* 3 PILIERS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-slate-950/85 border border-cyan-400/35 p-5 space-y-3 shadow-[0_0_24px_rgba(34,211,238,0.08)]">
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                01 · Identité
              </div>
              <h2 className="text-base font-extrabold text-white">Un univers à ton image</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
              <li>
                <span className="text-cyan-300 mr-1.5">✦</span>
                <strong className="text-white">Ambiances &amp; Étoile</strong> : thèmes spatiaux, polices, formes d’étoile et rythme BPM.
              </li>
              <li>
                <span className="text-cyan-300 mr-1.5">✦</span>
                <strong className="text-white">Médias immersifs</strong> : avatar photo ou GIF, lecteur MP3 intégré et son spatial.
              </li>
              <li>
                <span className="text-cyan-300 mr-1.5">✦</span>
                <strong className="text-white">Planètes sur mesure</strong> : jusqu’à 6 liens, orbites rondes/ovales/électron et mode 3D.
              </li>
              <li>
                <span className="text-cyan-300 mr-1.5">✦</span>
                <strong className="text-white">Galaxie &amp; Constellations</strong> : fais-toi découvrir par domaine ou via le Saut hyperespace.
              </li>
            </ul>
          </div>

          <div className="rounded-3xl bg-slate-950/85 border border-amber-400/35 p-5 space-y-3 shadow-[0_0_24px_rgba(245,158,11,0.08)]">
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                02 · Outils Pro
              </div>
              <h2 className="text-base font-extrabold text-white">Pensé pour convertir</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
              <li>
                <span className="text-amber-300 mr-1.5">✦</span>
                <strong className="text-white">Boutique XXL</strong> : détection automatique de tes liens de vente et mise en avant.
              </li>
              <li>
                <span className="text-amber-300 mr-1.5">✦</span>
                <strong className="text-white">Booking &amp; EPK Presse</strong> : demandes reliées (Email/IG/WhatsApp) et dossier presse éditable.
              </li>
              <li>
                <span className="text-amber-300 mr-1.5">✦</span>
                <strong className="text-white">Contact .vcf &amp; Passe VIP QR</strong> : carte de visite 1-clic et mode événement NFC (`?focus=1`).
              </li>
              <li>
                <span className="text-amber-300 mr-1.5">✦</span>
                <strong className="text-white">Urgence &amp; Exclusivité</strong> : Capsules Météores 24h/48h, Compte à rebours et Code Secret Éclipse.
              </li>
            </ul>
          </div>

          <div className="rounded-3xl bg-slate-950/85 border border-purple-400/35 p-5 space-y-3 shadow-[0_0_24px_rgba(168,85,247,0.08)]">
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-purple-300">
                03 · Analytics
              </div>
              <h2 className="text-base font-extrabold text-white">Pilote ton audience</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
              <li>
                <span className="text-purple-300 mr-1.5">✦</span>
                <strong className="text-white">KPIs en direct</strong> : vues de page, clics par planète, taux de clic (CTR) et énergie reçue (⚡).
              </li>
              <li>
                <span className="text-purple-300 mr-1.5">✦</span>
                <strong className="text-white">Tendances 7 jours</strong> : évolution hebdomadaire (`+X%`), moyenne/jour et meilleur jour.
              </li>
              <li>
                <span className="text-purple-300 mr-1.5">✦</span>
                <strong className="text-white">Heures de pointe</strong> : découvre exactement à quel créneau ton audience clique le plus.
              </li>
              <li>
                <span className="text-purple-300 mr-1.5">✦</span>
                <strong className="text-white">Équipage &amp; Export CSV</strong> : capture d’emails (« Rejoindre la mission ») et rapports exportables.
              </li>
            </ul>
          </div>
        </section>

        {/* CRÉATEURS EN VEDETTE */}
        <section className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-extrabold text-white">Systèmes solaires en orbite</h2>
            <p className="text-xs text-slate-400">Clique pour visiter un univers créateur en direct</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {FEATURED.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}?from=about`}
                style={{
                  borderColor: `${c.color}65`,
                  background: `linear-gradient(145deg, ${c.color}1e 0%, rgba(15, 23, 42, 0.92) 60%)`,
                }}
                className="rounded-2xl border p-4 flex items-center gap-3 hover:brightness-110 transition"
              >
                <span
                  style={{ backgroundColor: c.color }}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-slate-950 shrink-0"
                >
                  {c.shortName}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-white truncate">{c.name}</div>
                  <div className="text-[11px] text-slate-300 truncate">{c.role}</div>
                </div>
                <span className="text-cyan-300 text-xs">↗</span>
              </Link>
            ))}
          </div>
        </section>

        {/* TARIFS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-slate-950/85 border border-white/15 p-6 space-y-4">
            <div>
              <div className="text-xs font-mono uppercase text-slate-400">Gratuit</div>
              <div className="text-3xl font-black text-white mt-1">
                0 € <span className="text-xs font-normal text-slate-400">/ mois</span>
              </div>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>✓ Système solaire interactif + Vue Liste</li>
              <li>✓ Jusqu’à 4 planètes et 3 liens par planète</li>
              <li>✓ Étoile centrale, avatar, partage &amp; force (⚡)</li>
              <li>✓ Sauvegarde automatique dans le cloud</li>
            </ul>
            <Link
              href="/?signup=1"
              className="block w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 font-bold text-xs text-center transition"
            >
              Commencer gratuitement
            </Link>
            <p className="text-[10px] text-center text-emerald-300/85 font-semibold">
              Aucune carte de paiement requise
            </p>
          </div>

          <div className="rounded-3xl bg-linear-to-br from-amber-500/15 via-slate-950/95 to-cyan-500/15 border border-amber-400/55 p-6 space-y-4 shadow-[0_0_40px_rgba(245,158,11,0.16)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-mono uppercase text-amber-300 font-bold">ORB PRO</div>
                <div className="text-3xl font-black text-white mt-1">
                  6 € <span className="text-xs font-normal text-slate-300">/ mois</span>
                </div>
                <div className="text-[11px] font-semibold text-amber-200/90 mt-0.5">
                  ou <strong className="text-white">49 € / an</strong> (2 mois offerts · -32 %)
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-[10px] font-bold text-amber-200">
                1 mois offert
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              <li>✓ Planètes illimitées, 6 liens/planète &amp; suppression du badge ORB</li>
              <li>✓ Smart Links musicaux, Pre-save &amp; Galerie d’images swipeable</li>
              <li>✓ Boutique XXL, Booking, EPK, Contact .vcf &amp; Passe VIP QR</li>
              <li>✓ Capsules Météores 24h/48h, Code Secret Éclipse, MP3 &amp; GIFs</li>
              <li>✓ Analytics complets (7j, heures de pointe, CTR, export CSV)</li>
            </ul>
            <Link
              href="/?signup=1"
              className="block w-full py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-xs text-center hover:brightness-110 transition"
            >
              Essayer 30 jours gratuitement
            </Link>
            <p className="text-[10px] text-center text-emerald-300/90 font-semibold">
              Aucune carte de paiement requise pour la version gratuite et l’essai de 30 jours
            </p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© ORB — Ton univers créatif en orbite</span>
          <Link href="/legal" className="hover:text-cyan-200 hover:underline">
            Mentions légales · Confidentialité (RGPD) · CGU
          </Link>
        </footer>
      </div>
    </main>
  );
}
