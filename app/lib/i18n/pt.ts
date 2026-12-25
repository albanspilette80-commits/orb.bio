import { en } from './en';

export const pt: typeof en = {
  ...en,
  list: 'Lista',
  orbit: 'Órbita',
  edit: 'Editar',
  stats: 'Stats',
  login: 'Entrar',
  share: 'Partilhar',
  contactVcf: '+ Contacto (.vcf)',
  vipPass: 'QR Code',
  epkPro: 'EPK / Pro',
  sendForce: '⚡ Enviar força',
  forceSent: '✓ Força enviada',
  constellations: 'Constelações e Criadores',
  searchPlaceholder: 'Procurar criador, @nome ou área...',
  hyperspaceJump: 'Salto hiperespaço',
  chat: 'Chat',
  editorTitle: 'Editor do Sistema Solar',

  // Navigation
  close: 'Fechar',

  // Contenu des pages
  shop: 'Loja',
  music: 'Música',
  video: 'Vídeo',
  socials: 'Redes',
  links: 'Links',
  gallery: 'Galeria',
  install: 'Instalar',

  // Éditeur
  copyOrbLink: 'Copiar link ORB',
  fanPreview: 'Vista fã',
  spaceTheme: 'Tema espacial',
  starShape: 'Forma da estrela',
  planetOrder: 'Ordem dos planetas',

  planetIcons: {
    ...en.planetIcons,
    music: 'Música',
    shop: 'Loja',
  },
};
