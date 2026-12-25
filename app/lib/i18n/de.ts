import { en } from './en';

export const de: typeof en = {
  ...en,
  list: 'Liste',
  orbit: 'Orbit',
  edit: 'Bearbeiten',
  stats: 'Stats',
  login: 'Anmelden',
  share: 'Teilen',
  contactVcf: '+ Kontakt (.vcf)',
  vipPass: 'QR-Code',
  epkPro: 'EPK / Pro',
  sendForce: '⚡ Energie senden',
  forceSent: '✓ Energie gesendet',
  constellations: 'Konstellationen & Creator',
  searchPlaceholder: 'Creator, @Handle oder Bereich suchen...',
  hyperspaceJump: 'Hyperraumsprung',
  chat: 'Chat',
  editorTitle: 'Sonnensystem-Editor',

  // Navigation
  close: 'Schließen',

  // Contenu des pages
  shop: 'Shop',
  music: 'Musik',
  video: 'Video',
  socials: 'Socials',
  links: 'Links',
  gallery: 'Galerie',
  install: 'Installieren',

  // Éditeur
  copyOrbLink: 'ORB-Link kopieren',
  fanPreview: 'Fan-Ansicht',
  spaceTheme: 'Weltraum-Thema',
  starShape: 'Sternform',
  planetOrder: 'Planeten-Reihenfolge',

  planetIcons: {
    ...en.planetIcons,
    music: 'Musik',
    shop: 'Shop',
  },
};
