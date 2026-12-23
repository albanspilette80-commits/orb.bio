'use client';

import { useEffect, useState } from 'react';
import { detectBrowserLang, type SupportedLang } from '../../lib/i18n';

const FR_TO_EN: Record<string, string> = {
  'Éditer': 'Edit',
  'Stats': 'Stats',
  'Liste': 'List',
  'Orbite': 'Orbit',
  'Connexion': 'Sign in',
  'Créer ma page': 'Create my page',
  'Mon compte': 'My account',
  'Mon univers': 'My universe',
  'Explorer': 'Explore',
  'Graviter': 'Follow',
  'En orbite': 'Following',
  'Chat': 'Chat',
  'Retour': 'Back',
  '← Retour': '← Back',
  'Fermer': 'Close',
  'Fermer ✕': 'Close ✕',
  'Suivant →': 'Next →',
  'Précédent': 'Previous',
  'C’est parti !': 'Let’s go!',
  'Éditeur': 'Editor',
  'Sauvegardé': 'Saved',
  'Sauvegarde...': 'Saving...',
  'Erreur': 'Error',
  'Connecter pour sauver': 'Sign in to save',
  'Copier mon lien ORB': 'Copy my ORB link',
  'Copier mon lien': 'Copy my link',
  'Aperçu fan': 'Fan preview',
  '← Quitter l’aperçu fan': '← Exit fan preview',
  'ÉTOILE': 'STAR',
  'Retirer l’image': 'Remove image',
  'Importer image / GIF': 'Upload image / GIF',
  'Nom du compte': 'Account name',
  'Initiales': 'Initials',
  'Bio courte': 'Short bio',
  'Ambiance spatiale': 'Space theme',
  'Forme de l’étoile': 'Star shape',
  'Couleur d’accent': 'Accent color',
  'Extrait audio (MP3)': 'Audio preview (MP3)',
  'Importer audio (MP3 / M4A / WAV recommandés)': 'Upload audio (MP3 / M4A / WAV recommended)',
  'Retirer': 'Remove',
  'Vitesse des orbites': 'Orbit speed',
  'Ordre des planètes': 'Planet order',
  'Vue liste & orbites': 'List & orbits',
  'Ajouter une planète': 'Add a planet',
  'Créer la planète': 'Create planet',
  'Importer': 'Import',
  'Compte à rebours': 'Countdown',
  'Pré-enregistrement musical': 'Music Pre-save',
  'Galerie swipeable': 'Swipeable gallery',
  'Signal Pulsar': 'Pulsar Signal',
  'Formulaire Booking / Contact': 'Booking / Contact form',
  'Code Secret Éclipse': 'Eclipse Secret Code',
  'Modèles prêts à l’emploi': 'Ready-made templates',
  'Importer depuis Linktree / Beacons': 'Import from Linktree / Beacons',
  'Effet: Auto': 'Effect: Auto',
  'Icône: Auto': 'Icon: Auto',
  'Ronde': 'Circle',
  'Ovale': 'Oval',
  'Électron': 'Electron',
  'Comète': 'Comet',
  'Orbite Auto': 'Auto Orbit',
  'Cyan': 'Cyan',
  'Émeraude': 'Emerald',
  'Éclipse': 'Eclipse',
  'Ambre': 'Amber',
  'Violet': 'Violet',
  'Rouge': 'Crimson',
  'Vinyle': 'Vinyl',
  'Prisme': 'Prism',
  'Cercle Classique': 'Classic Circle',
  'Double Anneau': 'Double Ring',
  'Losange Néon': 'Neon Diamond',
  'Pulsar Rayonnant': 'Radiant Pulsar',
  'Éclipse Solaire': 'Solar Eclipse',
  'Supernova (Rayons)': 'Supernova (Rays)',
  'Anneau Saturne': 'Saturn Ring',
  'Trou Noir': 'Black Hole',
  'Gyroscope 3D': '3D Gyroscope',
  'Portail Vortex': 'Vortex Portal',
  'Partager': 'Share',
  'Ouvrir le lien': 'Open link',
  'Boutique': 'Shop',
  'Musique': 'Music',
  'Vidéo': 'Video',
  'Réseaux': 'Socials',
  'Liens': 'Links',
  'Galerie': 'Gallery',
  'Planète Éclipse Verrouillée': 'Locked Eclipse Planet',
  'Déverrouiller': 'Unlock',
  'Envoyer la demande': 'Send request',
  'Me prévenir': 'Notify me',
  'Rappel activé ✓': 'Reminder set ✓',
  'Envoyer de la force': 'Send energy',
  'Code QR': 'QR Code',
  'Contact (.vcf)': 'Contact (.vcf)',
  'Installer': 'Install',
  'Installé ✓': 'Installed ✓',
  'Déconnexion': 'Sign out',
  'Supprimer mon compte': 'Delete my account',
  'Statistiques & Analytics': 'Statistics & Analytics',
  'Vues': 'Views',
  'Clics': 'Clicks',
  'Abonnés': 'Followers',
  'Exporter CSV': 'Export CSV',
  'Passer à ORB PRO': 'Upgrade to ORB PRO',
  'Passe à ORB PRO': 'Upgrade to ORB PRO',
  'Essayer 30 jours gratuitement': 'Try 30 days free',
  'Essaie ORB PRO gratuitement pendant 1 mois': 'Try ORB PRO free for 1 month',
  'Mensuel': 'Monthly',
  'Annuel': 'Yearly',
  'Mentions légales · Confidentialité (RGPD) · CGU': 'Legal · Privacy (GDPR) · Terms',
};

const LANG_OVERRIDES: Partial<Record<SupportedLang, Record<string, string>>> = {
  es: {
    'Éditer': 'Editar',
    'Liste': 'Lista',
    'Orbite': 'Órbita',
    'Connexion': 'Entrar',
    'Créer ma page': 'Crear mi página',
    'Partager': 'Compartir',
    'Boutique': 'Tienda',
    'Musique': 'Música',
    'Vidéo': 'Vídeo',
    'Réseaux': 'Redes',
    'Liens': 'Enlaces',
    'Galerie': 'Galería',
    'Fermer': 'Cerrar',
    'Installer': 'Instalar',
    'Déconnexion': 'Salir',
    'Copier mon lien ORB': 'Copiar mi enlace ORB',
    'Aperçu fan': 'Vista fan',
    'Ordre des planètes': 'Orden de planetas',
    'Forme de l’étoile': 'Forma de la estrella',
    'Ambiance spatiale': 'Tema espacial',
  },
  de: {
    'Éditer': 'Bearbeiten',
    'Liste': 'Liste',
    'Orbite': 'Orbit',
    'Connexion': 'Anmelden',
    'Créer ma page': 'Seite erstellen',
    'Partager': 'Teilen',
    'Boutique': 'Shop',
    'Musique': 'Musik',
    'Vidéo': 'Video',
    'Réseaux': 'Socials',
    'Liens': 'Links',
    'Galerie': 'Galerie',
    'Fermer': 'Schließen',
    'Installer': 'Installieren',
    'Déconnexion': 'Abmelden',
    'Copier mon lien ORB': 'ORB-Link kopieren',
    'Aperçu fan': 'Fan-Ansicht',
    'Ordre des planètes': 'Planeten-Reihenfolge',
    'Forme de l’étoile': 'Sternform',
    'Ambiance spatiale': 'Weltraum-Thema',
  },
  it: {
    'Éditer': 'Modifica',
    'Liste': 'Lista',
    'Orbite': 'Orbita',
    'Connexion': 'Accedi',
    'Créer ma page': 'Crea pagina',
    'Partager': 'Condividi',
    'Boutique': 'Negozio',
    'Musique': 'Musica',
    'Vidéo': 'Video',
    'Réseaux': 'Social',
    'Liens': 'Link',
    'Galerie': 'Galleria',
    'Fermer': 'Chiudi',
    'Installer': 'Installa',
    'Déconnexion': 'Esci',
    'Copier mon lien ORB': 'Copia link ORB',
    'Aperçu fan': 'Vista fan',
    'Ordre des planètes': 'Ordine pianeti',
    'Forme de l’étoile': 'Forma stella',
    'Ambiance spatiale': 'Tema spaziale',
  },
  nl: {
    'Éditer': 'Bewerken',
    'Liste': 'Lijst',
    'Orbite': 'Baan',
    'Connexion': 'Inloggen',
    'Créer ma page': 'Pagina maken',
    'Partager': 'Delen',
    'Boutique': 'Winkel',
    'Musique': 'Muziek',
    'Vidéo': 'Video',
    'Réseaux': 'Socials',
    'Liens': 'Links',
    'Galerie': 'Galerij',
    'Fermer': 'Sluiten',
    'Installer': 'Installeren',
    'Déconnexion': 'Uitloggen',
    'Copier mon lien ORB': 'ORB-link kopiëren',
    'Aperçu fan': 'Fanweergave',
    'Ordre des planètes': 'Planeetvolgorde',
    'Forme de l’étoile': 'Stervorm',
    'Ambiance spatiale': 'Ruimtethema',
  },
  pt: {
    'Éditer': 'Editar',
    'Liste': 'Lista',
    'Orbite': 'Órbita',
    'Connexion': 'Entrar',
    'Créer ma page': 'Criar página',
    'Partager': 'Partilhar',
    'Boutique': 'Loja',
    'Musique': 'Música',
    'Vidéo': 'Vídeo',
    'Réseaux': 'Redes',
    'Liens': 'Links',
    'Galerie': 'Galeria',
    'Fermer': 'Fechar',
    'Installer': 'Instalar',
    'Déconnexion': 'Sair',
    'Copier mon lien ORB': 'Copiar link ORB',
    'Aperçu fan': 'Vista fã',
    'Ordre des planètes': 'Ordem dos planetas',
    'Forme de l’étoile': 'Forma da estrela',
    'Ambiance spatiale': 'Tema espacial',
  },
};

function translateText(raw: string, lang: SupportedLang): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const localMap = LANG_OVERRIDES[lang];
  const direct = localMap?.[trimmed] ?? FR_TO_EN[trimmed];
  if (direct) return raw.replace(trimmed, direct);
  let out = raw;
  if (out.includes('Ouvrir ')) out = out.replace('Ouvrir ', 'Open ');
  if (out.includes('Galerie swipeable (')) out = out.replace('Galerie swipeable (', 'Swipeable gallery (');
  if (out.includes('Galerie · ')) out = out.replace('Galerie · ', 'Gallery · ').replace('visuels', 'images').replace('visuel', 'image');
  if (out.includes('Importé depuis ')) out = out.replace('Importé depuis ', 'Imported from ');
  return out;
}

export function AutoTranslateProvider() {
  const [expandedText, setExpandedText] = useState<string | null>(null);

  useEffect(() => {
    const lang = detectBrowserLang();
    document.documentElement.lang = lang;

    // Clic sur un texte tronqué (...) non-interactif -> affiche le texte complet sans bloquer aucun bouton/lien
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, input, textarea, select, label')) return;
      const truncEl = target.closest('.truncate') as HTMLElement | null;
      if (truncEl && truncEl.scrollWidth > truncEl.clientWidth + 2) {
        const fullText = (truncEl.textContent || '').trim();
        if (fullText) setExpandedText(fullText);
      }
    };
    document.addEventListener('click', onDocClick);

    if (lang === 'fr') {
      return () => document.removeEventListener('click', onDocClick);
    }

    const translateNode = (root: Node) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue) continue;
        const parentTag = node.parentElement?.tagName;
        if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'INPUT' || parentTag === 'TEXTAREA') {
          continue;
        }
        const nextVal = translateText(node.nodeValue, lang);
        if (nextVal !== node.nodeValue) {
          node.nodeValue = nextVal;
        }
      }
      if (root instanceof Element) {
        root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]').forEach((el) => {
          const ph = el.getAttribute('placeholder');
          if (!ph) return;
          const nextPh = translateText(ph, lang);
          if (nextPh !== ph) el.setAttribute('placeholder', nextPh);
        });
      }
    };

    translateNode(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === Node.TEXT_NODE && n.nodeValue) {
              const nextVal = translateText(n.nodeValue, lang);
              if (nextVal !== n.nodeValue) n.nodeValue = nextVal;
            } else if (n.nodeType === Node.ELEMENT_NODE) {
              translateNode(n);
            }
          });
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  if (!expandedText) return null;

  return (
    <div
      onClick={() => setExpandedText(null)}
      className="fixed inset-0 z-[80] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-slate-950/95 border border-cyan-400/50 p-4 shadow-[0_0_40px_rgba(34,211,238,0.22)] space-y-3"
      >
        <p className="text-sm text-white leading-relaxed break-words">{expandedText}</p>
        <button
          type="button"
          onClick={() => setExpandedText(null)}
          className="w-full py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 text-xs font-bold cursor-pointer"
        >
          Fermer ✕
        </button>
      </div>
    </div>
  );
}
