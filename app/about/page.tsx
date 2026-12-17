import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Découvrir ORB.bio — Ton système solaire interactif en lien de bio',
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
        {/* TOP NAV */}
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="font-black text-lg tracking-tight text-white">
            ORB.bio
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-cyan-500/30 hover:border-cyan-400 text-xs font-semibold text-cyan-200 transition"
            >
              Voir la démo
            </Link>
            <Link
              href="/?signup=1"
              className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-extrabold text-xs hover:brightness-110 transition"
            >
              Créer mon univers
            </Link>
          </div>
        </header>

        {/* HERO */}
        <section className="text-center space-y-5 pt-4">
          <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-mono uppercase tracking-wider text-cyan-200">
            Fini les listes de liens banales
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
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
              Créer mon ORB.bio gratuitement
            </Link>
            <Link
              href="/"
              className="px-5 py-3 rounded-2xl bg-slate-900/90 border border-cyan-400/45 hover:border-cyan-300 text-cyan-100 font-bold text-sm transition"
            >
              Explorer la démo en direct →
            </Link>
          </div>
        </section>

        {/* 3 PILIERS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-slate-950/85 border border-cyan-400/30 p-5 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">01 · Identité</div>
            <h2 className="text-base font-extrabold text-white">Un univers à ton image</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ambiances spatiales, rythme BPM de ton étoile, avatar photo ou GIF, lecteur MP3 intégré, son spatial et mode 3D au gyroscope.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-950/85 border border-amber-400/30 p-5 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-amber-300">02 · Outils Pro</div>
            <h2 className="text-base font-extrabold text-white">Pensé pour convertir</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Boutique XXL, Booking relié (Email/Instagram/WhatsApp), dossier presse EPK, fiche Contact .vcf 1-clic, Passe VIP QR et Capsules Météores 24h/48h.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-950/85 border border-purple-400/30 p-5 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-purple-300">03 · Analytics</div>
            <h2 className="text-base font-extrabold text-white">Pilote ton audience</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Vues, clics par planète, CTR, tendance 7 jours, créneaux horaires de pointe, liste de lancement (« Rejoindre la mission ») et export CSV.
            </p>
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
                href={`/${c.slug}`}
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
          </div>

          <div className="rounded-3xl bg-linear-to-br from-amber-500/15 via-slate-950/95 to-cyan-500/15 border border-amber-400/55 p-6 space-y-4 shadow-[0_0_40px_rgba(245,158,11,0.16)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-mono uppercase text-amber-300 font-bold">ORB.bio PRO</div>
                <div className="text-3xl font-black text-white mt-1">
                  6 € <span className="text-xs font-normal text-slate-300">/ mois</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-[10px] font-bold text-amber-200">
                1 mois offert
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              <li>✓ Planètes illimitées &amp; 6 liens par planète</li>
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
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© ORB.bio — Ton univers créatif en orbite</span>
          <Link href="/legal" className="hover:text-cyan-200 hover:underline">
            Mentions légales · Confidentialité (RGPD) · CGU
          </Link>
        </footer>
      </div>
    </main>
  );
}
