'use client';

import { useEffect } from 'react';
import { detectBrowserLang } from '../../lib/i18n';

const FR_TO_EN: Record<string, string> = {
  // Header & Navigation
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

  // Editor Drawer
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

  // Planet Themes & Star Shapes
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

  // Planet Modal & Default Planet Content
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

  // Star Modal & Creator Tools
  'Envoyer de la force': 'Send energy',
  'Code QR': 'QR Code',
  'Contact (.vcf)': 'Contact (.vcf)',
  'Installer': 'Install',
  'Installé ✓': 'Installed ✓',
  'Déconnexion': 'Sign out',
  'Supprimer mon compte': 'Delete my account',

  // Stats Drawer
  'Statistiques & Analytics': 'Statistics & Analytics',
  'Vues': 'Views',
  'Clics': 'Clicks',
  'Abonnés': 'Followers',
  'Exporter CSV': 'Export CSV',

  // PRO & Legal
  'Passer à ORB PRO': 'Upgrade to ORB PRO',
  'Passe à ORB PRO': 'Upgrade to ORB PRO',
  'Essayer 30 jours gratuitement': 'Try 30 days free',
  'Essaie ORB PRO gratuitement pendant 1 mois': 'Try ORB PRO free for 1 month',
  'Mensuel': 'Monthly',
  'Annuel': 'Yearly',
  'Mentions légales · Confidentialité (RGPD) · CGU': 'Legal · Privacy (GDPR) · Terms',
};

function translateText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const direct = FR_TO_EN[trimmed];
  if (direct) return raw.replace(trimmed, direct);
  let out = raw;
  if (out.includes('Ouvrir ')) out = out.replace('Ouvrir ', 'Open ');
  if (out.includes('Galerie swipeable (')) out = out.replace('Galerie swipeable (', 'Swipeable gallery (');
  if (out.includes('Galerie · ')) out = out.replace('Galerie · ', 'Gallery · ').replace('visuels', 'images').replace('visuel', 'image');
  if (out.includes('Importé depuis ')) out = out.replace('Importé depuis ', 'Imported from ');
  return out;
}

export function AutoTranslateProvider() {
  useEffect(() => {
    const lang = detectBrowserLang();
    document.documentElement.lang = lang;
    if (lang === 'fr') return;

    const translateNode = (root: Node) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue) continue;
        const parentTag = node.parentElement?.tagName;
        if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'INPUT' || parentTag === 'TEXTAREA') {
          continue;
        }
        const nextVal = translateText(node.nodeValue);
        if (nextVal !== node.nodeValue) {
          node.nodeValue = nextVal;
        }
      }
      if (root instanceof Element) {
        root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]').forEach((el) => {
          const ph = el.getAttribute('placeholder');
          if (!ph) return;
          const nextPh = translateText(ph);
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
              const nextVal = translateText(n.nodeValue);
              if (nextVal !== n.nodeValue) n.nodeValue = nextVal;
            } else if (n.nodeType === Node.ELEMENT_NODE) {
              translateNode(n);
            }
          });
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
