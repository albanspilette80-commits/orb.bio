import { en } from './en';

export const nl: typeof en = {
  ...en,
  list: 'Lijst',
  orbit: 'Baan',
  edit: 'Bewerken',
  stats: 'Stats',
  login: 'Inloggen',
  share: 'Delen',
  contactVcf: '+ Contact (.vcf)',
  vipPass: 'QR-code',
  epkPro: 'EPK / Pro',
  sendForce: '⚡ Stuur energie',
  forceSent: '✓ Energie gestuurd',
  constellations: 'Constellaties & Makers',
  searchPlaceholder: 'Zoek een maker, @naam of domein...',
  hyperspaceJump: 'Hyperspace-sprong',
  chat: 'Chat',
  editorTitle: 'Zonnestelsel-editor',

  // Navigation
  close: 'Sluiten',

  // Contenu des pages
  shop: 'Winkel',
  music: 'Muziek',
  video: 'Video',
  socials: 'Socials',
  links: 'Links',
  gallery: 'Galerij',
  install: 'Installeren',

  // Éditeur
  copyOrbLink: 'ORB-link kopiëren',
  fanPreview: 'Fanweergave',
  spaceTheme: 'Ruimtethema',
  starShape: 'Stervorm',
  planetOrder: 'Planeetvolgorde',

  planetIcons: {
    ...en.planetIcons,
    music: 'Muziek',
    shop: 'Winkel',
  },
};
