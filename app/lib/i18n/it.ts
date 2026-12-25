import { en } from './en';

export const it: typeof en = {
  ...en,
  list: 'Lista',
  orbit: 'Orbita',
  edit: 'Modifica',
  stats: 'Stats',
  login: 'Accedi',
  share: 'Condividi',
  contactVcf: '+ Contatto (.vcf)',
  vipPass: 'Codice QR',
  epkPro: 'EPK / Pro',
  sendForce: '⚡ Invia energia',
  forceSent: '✓ Energia inviata',
  constellations: 'Costellazioni & Creator',
  searchPlaceholder: 'Cerca un creator, @handle o settore...',
  hyperspaceJump: 'Salto iperspazio',
  chat: 'Chat',
  editorTitle: 'Editor Sistema Solare',

  // Navigation
  close: 'Chiudi',

  // Contenu des pages
  shop: 'Negozio',
  music: 'Musica',
  video: 'Video',
  socials: 'Social',
  links: 'Link',
  gallery: 'Galleria',
  install: 'Installa',

  // Éditeur
  copyOrbLink: 'Copia link ORB',
  fanPreview: 'Vista fan',
  spaceTheme: 'Tema spaziale',
  starShape: 'Forma stella',
  planetOrder: 'Ordine pianeti',

  planetIcons: {
    ...en.planetIcons,
    music: 'Musica',
    shop: 'Negozio',
  },
};
