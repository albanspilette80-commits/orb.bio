'use client';

import { useLang } from '../../lib/i18n/useUi';
import { pageAddress } from '../../lib/site';

export function OnboardingTour({
  step,
  creatorHandle,
  pageSlug,
  onChangeStep,
  onComplete,
}: {
  step: number;
  creatorHandle: string;
  pageSlug: string;
  onChangeStep: (next: number) => void;
  onComplete: () => void;
}) {
  const isEn = useLang() !== 'fr';
  const steps = isEn
    ? [
        {
          pos: 'bottom',
          badge: 'Welcome to ORB',
          title: `Welcome to your universe, ${creatorHandle}!`,
          body: 'Your ORB page is ready. Instead of a plain list of links, you give your visitors a living interactive solar system to explore.',
        },
        {
          pos: 'bottom',
          badge: 'Step 1 / 9 · Your Star',
          title: 'The Central Star: your identity',
          body: 'Your star pulses to your BPM. Clicking it reveals your bio, avatar (or GIF) and lets visitors send you energy (⚡).',
        },
        {
          pos: 'bottom',
          badge: 'Step 2 / 9 · Your Planets',
          title: 'Each planet = one universe',
          body: 'Music, Instagram, YouTube, Shop or Portfolio: each orbiting planet holds up to 6 links, a live preview and a unique luminous theme.',
        },
        {
          pos: 'bottom',
          badge: 'Step 3 / 9 · Editor',
          title: '« Edit » button (top right)',
          body: 'Your cockpit! Customize your space ambiance, avatar, BPM tempo, audio track and planets. Every change auto-saves.',
        },
        {
          pos: 'bottom',
          badge: 'Step 4 / 9 · Stats',
          title: '« Stats » button (top right)',
          body: 'Track views, clicks per planet, engagement rate (CTR), 7-day chart, bookings and export your stats to CSV.',
        },
        {
          pos: 'bottom',
          badge: 'Step 5 / 9 · Controls',
          title: 'Quick Controls (Pause · Search)',
          body: 'Top center: pause or resume your planet orbits in 1 tap, or open the magnifying glass to explore other creators.',
        },
        {
          pos: 'bottom',
          badge: 'Step 6 / 9 · Discovery',
          title: 'Search & Constellations',
          body: 'Click the magnifying glass (or Ctrl+K) to discover creators by domain and explore your Galaxy.',
        },
        {
          pos: 'top',
          badge: 'Step 7 / 9 · List & Chat',
          title: 'List View & Visitor Chat',
          body: '« List » gives a fast overview of your planets. Bottom left, Chat lets visitors leave a message in your universe.',
        },
        {
          pos: 'bottom',
          badge: 'Step 8 / 9 · Pro Tools',
          title: 'Contact .vcf, Press Kit & QR Code',
          body: 'Inside your Star, pro contacts can save your .vcf card in 1 click, read your Press Kit (EPK) or scan your full-screen QR Code.',
        },
        {
          pos: 'bottom',
          badge: 'Step 9 / 9 · Ready for liftoff',
          title: 'Share & install the ORB app!',
          body: `Copy ${pageAddress(pageSlug)} into your bio and export your Story Card from your Star. Install the ORB app shortcut from your Star to jump straight back to your system in 1 tap.`,
        },
      ]
    : [
    {
      pos: 'bottom',
      badge: 'Bienvenue sur ORB',
      title: `Bienvenue dans ton univers, ${creatorHandle} !`,
      body: 'Ta page ORB est prête. Au lieu d’une simple liste de liens, tu offres à tes visiteurs un véritable système solaire interactif à explorer.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 1 / 9 · Ton Étoile',
      title: 'L’Étoile centrale : ton identité',
      body: 'Ton étoile pulse au rythme de ton BPM. En cliquant dessus, tes visiteurs découvrent ta bio, ton avatar (ou GIF) et peuvent t’envoyer de la force (⚡).',
    },
    {
      pos: 'bottom',
      badge: 'Étape 2 / 9 · Tes Planètes',
      title: 'Chaque planète = un univers',
      body: 'Musique, Instagram, YouTube, Boutique ou Portfolio : chaque planète en orbite regroupe jusqu’à 6 liens, un aperçu en direct et un thème lumineux unique.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 3 / 9 · Éditeur',
      title: 'Bouton « Éditer » (en haut à droite)',
      body: 'C’est ton cockpit ! Modifie ton ambiance spatiale, ton avatar, ton tempo BPM, ton extrait MP3 et tes planètes. Chaque changement est sauvegardé automatiquement.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 4 / 9 · Statistiques',
      title: 'Bouton « Stats » (en haut à droite)',
      body: 'Suis tes vues, tes clics par planète, ton taux d’engagement (CTR), ton graphique sur 7 jours, tes demandes Booking et exporte tes stats en CSV.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 5 / 9 · Contrôles',
      title: 'Barre de contrôles (Pause · Recherche)',
      body: 'En haut au centre : mets tes orbites en pause ou relance-les en 1 clic, et ouvre la loupe pour explorer d’autres créateurs.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 6 / 9 · Exploration',
      title: 'La Loupe & les Constellations',
      body: 'Clique sur la loupe (ou Ctrl+K) pour chercher d’autres créateurs par domaine et sous-domaine, ou lance un « Saut hyperespace » aléatoire.',
    },
    {
      pos: 'top',
      badge: 'Étape 7 / 9 · Accessibilité & Échange',
      title: 'Vue Liste & Chat visiteurs',
      body: 'Le bouton « Liste » offre un affichage rapide de tes planètes. En bas à gauche, le Chat permet à tes visiteurs de te laisser un mot dans ton univers.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 8 / 9 · Outils Pro',
      title: 'Contact .vcf, EPK & Code QR',
      body: 'Dans ton Étoile, tes contacts pro peuvent enregistrer ta fiche .vcf en 1 clic, consulter ton dossier presse (EPK) ou scanner ton Code QR en concert.',
    },
    {
      pos: 'bottom',
      badge: 'Étape 9 / 9 · Prêt au décollage',
      title: 'Partage & installe l’appli ORB !',
      body: `Copie ${pageAddress(pageSlug)} dans ta bio et exporte ta Carte Story depuis ton Étoile pour tous tes réseaux. Pour revenir sur ton compte en 1 clic sans passer par Insta, installe l’appli depuis ton Étoile (iPhone : Safari → Partager □↑ → Sur l’écran d’accueil ; Android : Chrome → ⋮ → Installer l’application).`,
    },
  ];
  const current = steps[step] || steps[0];
  const isLast = step === steps.length - 1;

  return (
    <div
      className={`fixed inset-x-0 z-50 flex justify-center px-4 pointer-events-none transition-all ${
        current.pos === 'top' ? 'top-24' : 'bottom-5'
      }`}
    >
      <div className="pointer-events-auto w-full max-w-md rounded-3xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/60 p-4 sm:p-5 shadow-[0_0_40px_rgba(34,211,238,0.28)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-xs font-mono uppercase tracking-wider text-cyan-200">
            {current.badge}
          </span>
          <button
            type="button"
            onClick={onComplete}
            className="text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            {isEn ? 'Skip ✕' : 'Passer ✕'}
          </button>
        </div>
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-extrabold text-white">{current.title}</h3>
          <p className="text-xs text-slate-200/90 leading-relaxed">{current.body}</p>
        </div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1">
            {steps.map((_, idx) => (
              <span
                key={`ob-dot-${idx}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === step
                    ? 'w-4 bg-cyan-300'
                    : idx < step
                    ? 'w-1.5 bg-cyan-500/70'
                    : 'w-1.5 bg-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => onChangeStep(Math.max(0, step - 1))}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer transition"
              >
                {isEn ? 'Back' : 'Précédent'}
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onComplete() : onChangeStep(step + 1))}
              className="px-4 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 transition"
            >
              {step === 0
                ? isEn
                  ? 'Start tour'
                  : 'Commencer la visite'
                : isLast
                ? isEn
                  ? "Let's go!"
                  : "C'est parti !"
                : isEn
                ? 'Next →'
                : 'Suivant →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
