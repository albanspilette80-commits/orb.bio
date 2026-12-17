export type SupportedLang = 'fr' | 'en' | 'es' | 'de' | 'it' | 'nl' | 'pt';

export interface UiStrings {
  list: string;
  orbit: string;
  edit: string;
  stats: string;
  login: string;
  logout: string;
  share: string;
  contactVcf: string;
  vipPass: string;
  epkPro: string;
  sendForce: string;
  forceSent: string;
  constellations: string;
  searchPlaceholder: string;
  all: string;
  hyperspaceJump: string;
  chat: string;
  upgradePro: string;
  freeEditorBannerTitle: string;
  freeEditorBannerDesc: string;
  editorTitle: string;
}

const DICT: Record<SupportedLang, UiStrings> = {
  fr: {
    list: 'Liste',
    orbit: 'Orbite',
    edit: 'Éditer',
    stats: 'Stats',
    login: 'Connexion',
    logout: 'Se déconnecter',
    share: 'Partager',
    contactVcf: '+ Contact (.vcf)',
    vipPass: 'Passe VIP QR',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Envoyer de la force',
    forceSent: '✓ Force envoyée',
    constellations: 'Constellations & Créateurs',
    searchPlaceholder: 'Chercher un créateur, @pseudo ou domaine...',
    all: 'Tous',
    hyperspaceJump: 'Saut hyperespace',
    chat: 'Chat',
    upgradePro: 'PRO · 6€/mois',
    freeEditorBannerTitle: 'Mode Gratuit (4 planètes · 3 liens)',
    freeEditorBannerDesc: 'Débloque planètes illimitées, 6 liens, Boutique XXL, MP3 & Stats PRO.',
    editorTitle: 'Éditeur Système Solaire',
  },
  en: {
    list: 'List',
    orbit: 'Orbit',
    edit: 'Edit',
    stats: 'Stats',
    login: 'Sign in',
    logout: 'Sign out',
    share: 'Share',
    contactVcf: '+ Contact (.vcf)',
    vipPass: 'VIP QR Pass',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Send energy',
    forceSent: '✓ Energy sent',
    constellations: 'Constellations & Creators',
    searchPlaceholder: 'Search a creator, @handle or domain...',
    all: 'All',
    hyperspaceJump: 'Hyperspace jump',
    chat: 'Chat',
    upgradePro: 'PRO · €6/mo',
    freeEditorBannerTitle: 'Free Plan (4 planets · 3 links)',
    freeEditorBannerDesc: 'Unlock unlimited planets, 6 links, XXL Shop, MP3 & PRO Analytics.',
    editorTitle: 'Solar System Editor',
  },
  es: {
    list: 'Lista',
    orbit: 'Órbita',
    edit: 'Editar',
    stats: 'Stats',
    login: 'Entrar',
    logout: 'Cerrar sesión',
    share: 'Compartir',
    contactVcf: '+ Contacto (.vcf)',
    vipPass: 'Pase VIP QR',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Enviar fuerza',
    forceSent: '✓ Fuerza enviada',
    constellations: 'Constelaciones y Creadores',
    searchPlaceholder: 'Buscar creador, @usuario o área...',
    all: 'Todos',
    hyperspaceJump: 'Salto hiperespacio',
    chat: 'Chat',
    upgradePro: 'PRO · 6€/mes',
    freeEditorBannerTitle: 'Plan Gratis (4 planetas · 3 enlaces)',
    freeEditorBannerDesc: 'Desbloquea planetas ilimitados, 6 enlaces, Tienda XXL, MP3 y Stats PRO.',
    editorTitle: 'Editor del Sistema Solar',
  },
  de: {
    list: 'Liste',
    orbit: 'Orbit',
    edit: 'Bearbeiten',
    stats: 'Stats',
    login: 'Anmelden',
    logout: 'Abmelden',
    share: 'Teilen',
    contactVcf: '+ Kontakt (.vcf)',
    vipPass: 'VIP QR-Pass',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Energie senden',
    forceSent: '✓ Energie gesendet',
    constellations: 'Konstellationen & Creator',
    searchPlaceholder: 'Creator, @Handle oder Bereich suchen...',
    all: 'Alle',
    hyperspaceJump: 'Hyperraumsprung',
    chat: 'Chat',
    upgradePro: 'PRO · 6€/Monat',
    freeEditorBannerTitle: 'Gratis-Plan (4 Planeten · 3 Links)',
    freeEditorBannerDesc: 'Unbegrenzte Planeten, 6 Links, XXL-Shop, MP3 & PRO-Analysen.',
    editorTitle: 'Sonnensystem-Editor',
  },
  it: {
    list: 'Lista',
    orbit: 'Orbita',
    edit: 'Modifica',
    stats: 'Stats',
    login: 'Accedi',
    logout: 'Esci',
    share: 'Condividi',
    contactVcf: '+ Contatto (.vcf)',
    vipPass: 'Pass VIP QR',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Invia energia',
    forceSent: '✓ Energia inviata',
    constellations: 'Costellazioni & Creator',
    searchPlaceholder: 'Cerca un creator, @handle o settore...',
    all: 'Tutti',
    hyperspaceJump: 'Salto iperspazio',
    chat: 'Chat',
    upgradePro: 'PRO · 6€/mese',
    freeEditorBannerTitle: 'Piano Gratis (4 pianeti · 3 link)',
    freeEditorBannerDesc: 'Sblocca pianeti illimitati, 6 link, Shop XXL, MP3 e Stats PRO.',
    editorTitle: 'Editor Sistema Solare',
  },
  nl: {
    list: 'Lijst',
    orbit: 'Baan',
    edit: 'Bewerken',
    stats: 'Stats',
    login: 'Inloggen',
    logout: 'Uitloggen',
    share: 'Delen',
    contactVcf: '+ Contact (.vcf)',
    vipPass: 'VIP QR-pas',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Stuur energie',
    forceSent: '✓ Energie gestuurd',
    constellations: 'Constellaties & Makers',
    searchPlaceholder: 'Zoek een maker, @naam of domein...',
    all: 'Alle',
    hyperspaceJump: 'Hyperspace-sprong',
    chat: 'Chat',
    upgradePro: 'PRO · €6/mnd',
    freeEditorBannerTitle: 'Gratis Plan (4 planeten · 3 links)',
    freeEditorBannerDesc: 'Ontgrendel onbeperkte planeten, 6 links, XXL Shop, MP3 & PRO Stats.',
    editorTitle: 'Zonnestelsel-editor',
  },
  pt: {
    list: 'Lista',
    orbit: 'Órbita',
    edit: 'Editar',
    stats: 'Stats',
    login: 'Entrar',
    logout: 'Sair',
    share: 'Partilhar',
    contactVcf: '+ Contacto (.vcf)',
    vipPass: 'Passe VIP QR',
    epkPro: 'EPK / Pro',
    sendForce: '⚡ Enviar força',
    forceSent: '✓ Força enviada',
    constellations: 'Constelações e Criadores',
    searchPlaceholder: 'Procurar criador, @nome ou área...',
    all: 'Todos',
    hyperspaceJump: 'Salto hiperespaço',
    chat: 'Chat',
    upgradePro: 'PRO · 6€/mês',
    freeEditorBannerTitle: 'Plano Grátis (4 planetas · 3 links)',
    freeEditorBannerDesc: 'Desbloqueia planetas ilimitados, 6 links, Loja XXL, MP3 e Stats PRO.',
    editorTitle: 'Editor do Sistema Solar',
  },
};

export function detectBrowserLang(): SupportedLang {
  if (typeof navigator === 'undefined') return 'fr';
  const raw = (navigator.languages?.[0] || navigator.language || 'fr').toLowerCase();
  const code = raw.slice(0, 2) as SupportedLang;
  return code in DICT ? code : 'en';
}

export function getUiStrings(lang: SupportedLang): UiStrings {
  return DICT[lang] || DICT.fr;
}
