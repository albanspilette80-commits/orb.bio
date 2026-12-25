import { en } from './en';

export const es: typeof en = {
  ...en,
  list: 'Lista',
  orbit: 'Órbita',
  edit: 'Editar',
  stats: 'Stats',
  login: 'Entrar',
  share: 'Compartir',
  contactVcf: '+ Contacto (.vcf)',
  vipPass: 'Código QR',
  epkPro: 'EPK / Pro',
  sendForce: '⚡ Enviar fuerza',
  forceSent: '✓ Fuerza enviada',
  constellations: 'Constelaciones y Creadores',
  searchPlaceholder: 'Buscar creador, @usuario o área...',
  hyperspaceJump: 'Salto hiperespacio',
  chat: 'Chat',
  editorTitle: 'Editor del Sistema Solar',

  // Navigation
  close: 'Cerrar',

  // Contenu des pages
  shop: 'Tienda',
  music: 'Música',
  video: 'Vídeo',
  socials: 'Redes',
  links: 'Enlaces',
  gallery: 'Galería',
  install: 'Instalar',

  // Éditeur
  copyOrbLink: 'Copiar mi enlace ORB',
  fanPreview: 'Vista fan',
  spaceTheme: 'Tema espacial',
  starShape: 'Forma de la estrella',
  planetOrder: 'Orden de planetas',

  planetIcons: {
    ...en.planetIcons,
    music: 'Música',
    shop: 'Tienda',
  },
};
