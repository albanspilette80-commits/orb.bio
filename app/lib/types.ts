export type PlanetTheme =
  | 'cyber'
  | 'emerald'
  | 'eclipse'
  | 'amber'
  | 'royal'
  | 'crimson'
  | 'vinyl'
  | 'prism';

export type OrbitShape = 'circle' | 'oval' | 'electron' | 'comet';

export type PlanetIconType =
  | 'auto'
  | 'music'
  | 'play'
  | 'camera'
  | 'shop'
  | 'vinyl'
  | 'star'
  | 'bolt'
  | 'fire'
  | 'diamond'
  | 'heart'
  | 'gamepad'
  | 'link';

export interface ChatMessage {
  id: string;
  author: string;
  text: string;
  time: string;
  isCreator?: boolean;
}

export type SpaceTheme = 'cyber' | 'supernova' | 'nebula' | 'blackhole' | 'emerald';

export interface BookingRequest {
  id: string;
  planetLabel: string;
  sender: string;
  type: string;
  message: string;
  time: string;
}

export interface SatelliteLink {
  id: string;
  label: string;
  shortName: string;
  slug: string;
  color: string;
}

export interface TourDate {
  id: string;
  date: string;
  city: string;
  venue: string;
  ticketUrl?: string;
  soldOut?: boolean;
}

export interface CreatorEpk {
  pressBio: string;
  pressPhotosUrl?: string;
  keyStats: string[];
  bookingEmail?: string;
}

export type CreatorStatus = 'none' | 'tour' | 'drop' | 'studio' | 'booking';

export type FontStyle = 'futuristic' | 'editorial' | 'street';

export type StarShape =
  | 'circle'
  | 'double-ring'
  | 'diamond'
  | 'pulsar'
  | 'eclipse'
  | 'supernova'
  | 'saturn'
  | 'blackhole'
  | 'gyroscope'
  | 'portal';

export type SoundTone = 'crystalline' | 'deep' | 'warm';

export type BookingChannel = 'email' | 'instagram' | 'whatsapp' | 'url';

export interface CreatorProfile {
  shortName: string;
  handle: string;
  bio: string;
  profileUrl: string;
  avatarUrl?: string;
  audioPreviewUrl?: string;
  audioTitle?: string;
  spaceTheme?: SpaceTheme;
  status?: CreatorStatus;
  bpm?: number;
  dailyNote?: string;
  rotatingNotes?: string[];
  fontStyle?: FontStyle;
  accentColor?: string;
  starShape?: StarShape;
  soundTone?: SoundTone;
  bookingChannel?: BookingChannel;
  bookingTarget?: string;
  chatWelcome?: string;
  satellites?: SatelliteLink[];
  epk?: CreatorEpk;
  vcard?: {
    fullName?: string;
    phone?: string;
    email?: string;
    organization?: string;
    city?: string;
    note?: string;
  };
}

export interface PlanetLink {
  id: string;
  label: string;
  url: string;
}

export interface Planet {
  id: string;
  label: string;
  category: string;
  subtitle: string;
  orbitPercent: number;
  orbitShape: OrbitShape;
  orbitTilt: number;
  angle: number;
  speed: number;
  theme: PlanetTheme;
  planetEffect?: 'auto' | StarShape;
  icon?: PlanetIconType;
  orbitEmoji?: string;
  orbitEmojis?: string[];
  url: string;
  ctaText: string;
  links?: PlanetLink[];
  embedUrl?: string;
  preSaveUrl?: string;
  galleryImages?: string[];
  releaseDate?: string;
  isMeteor?: boolean;
  isBooking?: boolean;
  secretCode?: string;
  secretHint?: string;
  tourDates?: TourDate[];
  isFeatured?: boolean;
  clicks: number;
  active: boolean;
  previewTitle: string;
  previewStats: string;
  showPreview?: boolean;
  badgeColor: string;
}

export type OrbPlan = 'free' | 'trial' | 'pro';
