'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { detectBrowserLang, getUiStrings, type SupportedLang } from './lib/i18n';
import { CosmicSelect } from './components/CosmicSelect';
import { VipQrModal } from './components/VipQrModal';
import { OnboardingTour } from './components/OnboardingTour';
import { PlanetIcon } from './components/PlanetIcon';
import { EditorDrawer } from './components/EditorDrawer';
import { AnalyticsDrawer } from './components/AnalyticsDrawer';
import { AuthAndExplorerModals } from './components/AuthAndExplorerModals';
import { ProTourOverlay } from './components/ProTourOverlay';
import {
  getSafeOrbitGeometry,
  computeOrbitOffset,
  ensureSafeUrl,
  getDomainFromUrl,
  resolveMediaEmbed,
  formatCountdown,
  harmonizeOrbits,
  detectMusicPlatform,
  isBoutiquePlanet,
} from './lib/mediaEmbed';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import {
  supabase,
  type OrbPlan,
  loadOrbPage,
  getUserOwnedSlug,
  saveOrbPage,
  loadPlanetClicks,
  recordPlanetClick,
  recordPageEnergy,
  listPublicOrbPages,
  recordPageView,
  trackCreatorLogin,
  activateProTrial,
  dismissProBanner,
  loadDetailedClickAnalytics,
  type DetailedClickAnalytics,
  loadFollowedSlugs,
  toggleFollowSlug,
  loadFollowerCount,
  loadFollowersOfSlug,
  type OrbFollowerEntry,
  joinCreatorMission,
  loadMissionSubscribers,
  uploadOrbMedia,
  loadRemoteChatMessages,
  postRemoteChatMessage,
  loadRemoteBookings,
  postRemoteBooking,
  deleteRemoteBooking,
  isSlugAvailable,
  deleteRemoteChatMessage,
  deleteMyOrbAccount,
  downgradeMyOrbPlan,
} from './lib/supabase';
import {
  PlanetTheme,
  OrbitShape,
  SpaceTheme,
  StarShape,
  BookingChannel,
  PlanetIconType,
  Planet,
  PlanetLink,
  CreatorProfile,
  ChatMessage,
  BookingRequest,
  CREATOR,
  CREATORS_DB,
  INITIAL_PLANETS,
  THEME_STYLES,
  SPACE_THEMES,
  STAR_SHAPE_OPTIONS,
  ACCENT_COLOR_PRESETS,
  MAX_PLANET_LINKS,
  MAX_ORBIT_EMOJIS,
  PLANET_ICON_OPTIONS,
  ORBIT_EMOJI_OPTIONS,
  getPlanetLinks,
  getPlanetOrbitEmojis,
} from './orbitData';

interface OrbitBioPageProps {
  pageSlug?: string;
  initialCreator?: CreatorProfile;
  initialPlanets?: Planet[];
}

const THEME_ENTRIES = Object.entries(THEME_STYLES) as [
  PlanetTheme,
  (typeof THEME_STYLES)[PlanetTheme]
][];

const SPACE_THEME_ENTRIES = Object.entries(SPACE_THEMES) as [
  SpaceTheme,
  (typeof SPACE_THEMES)[SpaceTheme]
][];

export default function OrbitBioPage({
  pageSlug = 'home',
  initialCreator = CREATOR,
  initialPlanets = INITIAL_PLANETS,
}: OrbitBioPageProps) {
  const [creator, setCreator] = useState<CreatorProfile>(() => {
    if (initialCreator) return initialCreator;
    if (typeof window !== 'undefined') {
      try {
        const cached = window.sessionStorage.getItem(`orb-page-cache-${pageSlug}`);
        if (cached) {
          const parsed = JSON.parse(cached) as { creator?: CreatorProfile };
          if (parsed.creator) return parsed.creator;
        }
      } catch {
        // ignore
      }
    }
    return CREATOR;
  });
  const [avatarError, setAvatarError] = useState(false);
  const [planets, setPlanets] = useState<Planet[]>(() => {
    if (initialPlanets) return initialPlanets;
    if (typeof window !== 'undefined') {
      try {
        const cached = window.sessionStorage.getItem(`orb-page-cache-${pageSlug}`);
        if (cached) {
          const parsed = JSON.parse(cached) as { planets?: Planet[] };
          if (Array.isArray(parsed.planets) && parsed.planets.length > 0) return parsed.planets;
        }
      } catch {
        // ignore
      }
    }
    return INITIAL_PLANETS;
  });
  const patchCreator = (patch: Partial<CreatorProfile>): void => setCreator((prev) => ({ ...prev, ...patch }));
  const patchPlanet = (idx: number, patch: Partial<Planet> | ((item: Planet) => Partial<Planet>)): void =>
    setPlanets((prev) => prev.map((item, i) => (i === idx ? { ...item, ...(typeof patch === 'function' ? patch(item) : patch) } : item)));
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [pageOwnerId, setPageOwnerId] = useState<string | null>(null);
  const [userOwnedSlug, setUserOwnedSlug] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPasswordConfirm, setAuthPasswordConfirm] = useState('');
  const [authAccountName, setAuthAccountName] = useState('');
  const [authInitials, setAuthInitials] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | 'reset' | 'verify-email'>('login');
  const [emailJustConfirmed, setEmailJustConfirmed] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<number | null>(null);
  const [proTourStep, setProTourStep] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const cloudLoadedRef = useRef<boolean>(false);
  const saveTimerRef = useRef<number>(0);
  const router = useRouter();
  const [showConstellationModal, setShowConstellationModal] = useState(false);
  const [constellationQuery, setConstellationQuery] = useState('');
  const [constellationDomain, setConstellationDomain] = useState<
    'all' | 'following' | 'constellation' | 'music' | 'stage' | 'visual' | 'video' | 'business' | 'shop'
  >('all');
  const [followedSlugs, setFollowedSlugs] = useState<string[]>([]);
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [followersList, setFollowersList] = useState<OrbFollowerEntry[]>([]);
  const [constellationTab, setConstellationTab] = useState<'explore' | 'galaxy' | 'logbook'>('explore');
  const [galaxyZoom, setGalaxyZoom] = useState(1);
  const [galaxyPan, setGalaxyPan] = useState({ x: 0, y: 0 });
  const galaxyDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [storyCardBusy, setStoryCardBusy] = useState(false);
  const [storyCardMsg, setStoryCardMsg] = useState<string | null>(null);
  const [importBioUrl, setImportBioUrl] = useState('');
  const [importBioLoading, setImportBioLoading] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<{
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  } | null>(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [dismissedHomeWelcome, setDismissedHomeWelcome] = useState(false);
  const [isFromAbout, setIsFromAbout] = useState(false);
  useEffect(() => {
    if (!userOwnedSlug) return;
    router.prefetch(userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`);
  }, [userOwnedSlug, router]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      new URLSearchParams(window.location.search).get('from') === 'about' ||
      document.referrer.includes('/about')
    ) {
      setIsFromAbout(true);
    } else {
      setIsFromAbout(false);
    }
  }, [pageSlug]);
  const [isPageReady, setIsPageReady] = useState(() => {
    if (initialCreator) return true;
    if (typeof window !== 'undefined') {
      try {
        return Boolean(window.sessionStorage.getItem(`orb-page-cache-${pageSlug}`));
      } catch {
        return false;
      }
    }
    return false;
  });
  const [missionEmail, setMissionEmail] = useState('');
  const [missionJoined, setMissionJoined] = useState(false);
  const [missionLoading, setMissionLoading] = useState(false);
  const [missionSubscribers, setMissionSubscribers] = useState<
    Array<{ email: string; created_at: string }>
  >([]);
  const [constellationSubdomain, setConstellationSubdomain] = useState<string | null>(null);
  const [remoteCreators, setRemoteCreators] = useState<
    Array<{ slug: string; creator: CreatorProfile; planets: Planet[] }>
  >([]);
  const remoteCreatorsLoadedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isListView, setIsListView] = useState(false);
  const [isFanPreview, setIsFanPreview] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'none' | 'editor' | 'analytics'>('none');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);
  const [showCreatorModal, setShowCreatorModal] = useState(false);
  const [isEditingEpk, setIsEditingEpk] = useState(false);
  const [showVCardModal, setShowVCardModal] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [isProMode, setIsProMode] = useState(false);
  const [pagePlan, setPagePlan] = useState<OrbPlan>('free');
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(null);
  const [proModalMode, setProModalMode] = useState<'none' | 'trial-offer' | 'upgrade'>('none');
  const [proModalReason, setProModalReason] = useState<string>('');
  const [proBillingCycle, setProBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [proActionLoading, setProActionLoading] = useState(false);
  const [pageViews, setPageViews] = useState<number>(0);
  const [uiLang, setUiLang] = useState<SupportedLang>('fr');
  const ui = useMemo(() => getUiStrings(uiLang), [uiLang]);
  const [detailedAnalytics, setDetailedAnalytics] = useState<DetailedClickAnalytics | null>(null);
  const clickHistory7d = detailedAnalytics?.days7 || [];
  const [newLabel, setNewLabel] = useState('');
  const [newTheme, setNewTheme] = useState<PlanetTheme>('amber');
  const [newOrbitChoice, setNewOrbitChoice] = useState<'auto' | OrbitShape>('auto');
  const [toast, setToast] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [expandedLinksId, setExpandedLinksId] = useState<string | null>(null);
  const [expandedDatesId, setExpandedDatesId] = useState<string | null>(null);
  const [isAvatarListOpen, setIsAvatarListOpen] = useState(false);
  const [isAudioListOpen, setIsAudioListOpen] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [trackIdx, setTrackIdx] = useState(0);
  const [nowMs, setNowMs] = useState<number>(0);
  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const avatarBlobUrlRef = useRef<string | null>(null);
  const audioBlobUrlRef = useRef<string | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const [bookingSender, setBookingSender] = useState('');
  const [bookingContact, setBookingContact] = useState('');
  const [bookingType, setBookingType] = useState('Concert / Live');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingSent, setBookingSent] = useState(false);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [secretInput, setSecretInput] = useState('');
  const [showEpkModal, setShowEpkModal] = useState(false);
  const [showVipQrPass, setShowVipQrPass] = useState(false);
  const [isWarping, setIsWarping] = useState(true);
  const [hoveredHud, setHoveredHud] = useState<string | null>(null);
  const [energyCount, setEnergyCount] = useState<number>(0);
  const [hasSentEnergy, setHasSentEnergy] = useState<boolean>(false);
  const [botHoneypot, setBotHoneypot] = useState<string>('');
  const energySendingRef = useRef<boolean>(false);
  const pageLoadedAtRef = useRef<number>(0);
  const [avatarAuraColor, setAvatarAuraColor] = useState<string | null>(null);
  const [noteIndex, setNoteIndex] = useState<number>(0);
  const [notePhase, setNotePhase] = useState<'visible' | 'leaving'>('visible');
  const [starFlash, setStarFlash] = useState<boolean>(false);
  const lastAlignFlashRef = useRef<number>(0);
  const warpRef = useRef<number>(1.35);
  const introStartRef = useRef<number | null>(null);
  const echoLineRef = useRef<SVGLineElement | null>(null);
  const slowMoActiveRef = useRef<boolean>(false);
  const slowMoFactorRef = useRef<number>(1);
  const hoveredPlanetIdRef = useRef<string | null>(null);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);
  const gravityLineRef = useRef<SVGLineElement | null>(null);
  const particlesRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number; color: string; alpha: number; r: number }>
  >([]);
  const constellationRef = useRef<
    Array<{ x: number; y: number; alpha: number; color: string; r: number; linkPrev: boolean }>
  >([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastDrawPosRef = useRef<{ x: number; y: number } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const toastTimerRef = useRef<number>(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatAuthor, setChatAuthor] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      author: initialCreator.handle,
      text: initialCreator.chatWelcome || 'Bienvenue dans mon univers ! Laisse un message ici ✨',
      time: 'En direct',
      isCreator: true,
    },
  ]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const lastChatSentRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(`orbit-chat-${creator.handle}`);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setChatMessages(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [creator.handle]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  const sendChatText = (rawText: string) => {
    const cleanText = rawText.trim();
    if (!cleanText) return;
    const nowMsVal = Date.now();
    if (!isAdmin && nowMsVal - lastChatSentRef.current < 2000) {
      triggerToast('Attends 2 secondes avant le prochain message');
      return;
    }
    lastChatSentRef.current = nowMsVal;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const authorName =
      chatAuthor.trim() || (isAdmin ? creator.handle : 'Visiteur');
    const nextMsg: ChatMessage = {
      id: `msg-${nowMsVal}`,
      author: authorName,
      text: cleanText,
      time,
      isCreator: isAdmin && !chatAuthor.trim(),
    };
    setChatMessages((prev) => {
      const updated = [...prev.slice(-39), nextMsg];
      try {
        window.localStorage.setItem(`orbit-chat-${creator.handle}`, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    setChatInput('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFromAbout) return;
    const trimmed = chatInput.trim();
    if (trimmed) {
      const author = canEdit ? creator.handle : chatAuthor.trim() || 'Visiteur';
      postRemoteChatMessage(pageSlug, author, trimmed, canEdit).catch(() => {});
    }
    sendChatText(chatInput);
  };

  const handleDeleteChatMessage = (msgId: string) => {
    deleteRemoteChatMessage(msgId).catch(() => {});
    setChatMessages((prev) => {
      const updated = prev.filter((m) => m.id !== msgId);
      try {
        window.localStorage.setItem(`orbit-chat-${creator.handle}`, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const handleClearChat = () => {
    const welcome: ChatMessage = {
      id: 'welcome-1',
      author: creator.handle,
      text: creator.chatWelcome || 'Bienvenue dans mon univers ! Laisse un message ici ✨',
      time: 'En direct',
      isCreator: true,
    };
    setChatMessages([welcome]);
    try {
      window.localStorage.setItem(`orbit-chat-${creator.handle}`, JSON.stringify([welcome]));
    } catch {
      // Ignore storage errors
    }
    triggerToast('Chat réinitialisé');
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const solarSystemRef = useRef<HTMLDivElement | null>(null);
  const solarSizeRef = useRef<{ w: number; h: number }>({ w: 320, h: 320 });
  const [orbitsReady, setOrbitsReady] = useState(false);
  const speedMultiplierRef = useRef<number>(speedMultiplier);
  speedMultiplierRef.current = speedMultiplier;
  const echoVisibleRef = useRef<boolean>(false);
  const gravityVisibleRef = useRef<boolean>(false);
  const planetRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const anglesRef = useRef<Record<string, number>>({});
  const planetsRef = useRef<Planet[]>(planets);
  planetsRef.current = planets;

  useEffect(() => {
    for (const p of planets) {
      if (anglesRef.current[p.id] === undefined) {
        anglesRef.current[p.id] = p.angle;
      }
    }
  }, [planets]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsAdmin(params.get('admin') === '1');
      setIsFocusMode(params.get('focus') === '1');
    }
  }, []);

  useEffect(() => {
    warpRef.current = 1;
    setIsWarping(true);
    introStartRef.current = performance.now();
    const timer = window.setTimeout(() => setIsWarping(false), 540);
    return () => window.clearTimeout(timer);
  }, [pageSlug]);

  const triggerToast = (message: string) => {
    setToast(message);
    if (typeof window !== 'undefined') {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
    }
  };

  const copyToClipboard = (text: string): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).catch(() => {});
        return true;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showVipQrPass) setShowVipQrPass(false);
      else if (showVCardModal) setShowVCardModal(false);
      else if (showEpkModal) {
        setShowEpkModal(false);
        setIsEditingEpk(false);
      } else if (showAuthModal) setShowAuthModal(false);
      else if (showConstellationModal) setShowConstellationModal(false);
      else if (selectedPlanetId) setSelectedPlanetId(null);
      else if (showCreatorModal) setShowCreatorModal(false);
      else if (isChatOpen) setIsChatOpen(false);
      else if (drawerMode !== 'none') setDrawerMode('none');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showVipQrPass,
    showVCardModal,
    showEpkModal,
    showAuthModal,
    showConstellationModal,
    selectedPlanetId,
    showCreatorModal,
    isChatOpen,
    drawerMode,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let resizeTimer = 0;

    const isMobile = width < 640;
    const starCount = isMobile ? 50 : 90;
    const stars = Array.from({ length: starCount }, (_, idx) => {
      const isNear = idx % 3 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isNear ? Math.random() * 1.3 + 0.7 : Math.random() * 0.9 + 0.25,
        a: Math.random() * Math.PI * 2,
        s: Math.random() * 0.012 + 0.004,
        vx: isNear ? 0.075 : 0.015,
        vy: isNear ? 0.025 : 0.005,
        color: Math.random() > 0.35 ? '#00f0ff' : '#ffffff',
      };
    });

    const setupCanvasSize = () => {
      if (!canvas) return;
      const prevW = width || 1;
      const prevH = height || 1;
      const isMob = window.innerWidth < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, isMob ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prevW > 0 && prevH > 0) {
        const sx = width / prevW;
        const sy = height / prevH;
        for (let i = 0; i < stars.length; i++) {
          stars[i].x = ((stars[i].x * sx) % width + width) % width;
          stars[i].y = ((stars[i].y * sy) % height + height) % height;
        }
      }
    };
    setupCanvasSize();

    const handleResize = () => {
      // Ignore minor pinch-zoom viewport jitters on mobile to prevent 0.5s GPU stall
      if (Math.abs(window.innerWidth - width) < 48 && Math.abs(window.innerHeight - height) < 90) {
        return;
      }
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setupCanvasSize();
      }, 200);
    };
    window.addEventListener('resize', handleResize);

    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number } | null = null;
    let nextShootAt = performance.now() + 5000 + Math.random() * 5000;

    const renderStars = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        const now = performance.now();
        const warp = warpRef.current;
        if (warp > 0.01) {
          warpRef.current = warp * 0.89;
        } else {
          warpRef.current = 0;
        }
        const cx = width / 2;
        const cy = height / 2;
        for (const st of stars) {
          st.a += st.s;
          st.x = (st.x + st.vx) % width;
          st.y = (st.y + st.vy) % height;
          ctx.globalAlpha = ((Math.sin(st.a) + 1) / 2) * 0.78 + 0.14;
          if (warp > 0.02) {
            const dx = st.x - cx;
            const dy = st.y - cy;
            const stretch = 1 + warp * 0.42;
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(cx + dx * stretch, cy + dy * stretch);
            ctx.strokeStyle = st.color;
            ctx.lineWidth = Math.max(1, st.r * (1 + warp * 0.8));
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
            ctx.fillStyle = st.color;
            ctx.fill();
          }
        }

        // Étoile filante discrète toutes les 8 à 12 secondes
        if (!shootingStar && now >= nextShootAt) {
          shootingStar = {
            x: Math.random() * width * 0.75,
            y: Math.random() * height * 0.35,
            vx: 9 + Math.random() * 5,
            vy: 4 + Math.random() * 3,
            life: 0,
            maxLife: 34,
          };
          nextShootAt = now + 8000 + Math.random() * 4000;
        }
        if (shootingStar) {
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life += 1;
          const progress = shootingStar.life / shootingStar.maxLife;
          ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.85;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - shootingStar.vx * 5, shootingStar.y - shootingStar.vy * 5);
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (shootingStar.life >= shootingStar.maxLife) {
            shootingStar = null;
          }
        }

        // Particules Supernova / Coup de cœur
        const pts = particlesRef.current;
        if (pts.length > 0) {
          for (let i = pts.length - 1; i >= 0; i--) {
            const pt = pts[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.vx *= 0.94;
            pt.vy *= 0.94;
            pt.alpha -= 0.032;
            if (pt.alpha <= 0) {
              pts.splice(i, 1);
            } else {
              ctx.globalAlpha = pt.alpha;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
              ctx.fillStyle = pt.color;
              ctx.fill();
            }
          }
        }
        // Empreinte / Constellation des visiteurs (traces lumineuses éphémères 3s)
        const cPts = constellationRef.current;
        if (cPts.length > 0) {
          for (let i = cPts.length - 1; i >= 0; i--) {
            const cp = cPts[i];
            cp.alpha -= 0.0055;
            if (cp.alpha <= 0) {
              cPts.splice(i, 1);
            }
          }
          for (let i = 0; i < cPts.length; i++) {
            const cp = cPts[i];
            if (cp.linkPrev && i > 0) {
              const prev = cPts[i - 1];
              ctx.globalAlpha = Math.min(cp.alpha, prev.alpha) * 0.45;
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(cp.x, cp.y);
              ctx.strokeStyle = cp.color;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            ctx.globalAlpha = cp.alpha;
            ctx.beginPath();
            ctx.arc(cp.x, cp.y, cp.r, 0, Math.PI * 2);
            ctx.fillStyle = cp.color;
            ctx.fill();
          }
        }
      }
      animId = requestAnimationFrame(renderStars);
    };
    renderStars();

    return () => {
      cancelAnimationFrame(animId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (isListView) return;

    const applyPositions = (dtFactor: number, advance: boolean, nowTs?: number) => {
      const container = solarSystemRef.current;
      if (!container) return;
      const cw = solarSizeRef.current.w;
      const ch = solarSizeRef.current.h;
      const mult = speedMultiplierRef.current;

      // Déploiement ultra-fluide des planètes depuis derrière l'étoile lors d'un Warp
      const nowForWarp = nowTs ?? performance.now();
      let introEase = 1;
      let introOpacity = 1;
      let behindStar = false;
      if (introStartRef.current !== null) {
        const rawT = Math.min(1, (nowForWarp - introStartRef.current) / 860);
        introEase = 1 - Math.pow(1 - rawT, 4);
        introOpacity = Math.min(1, rawT * 2.4);
        behindStar = rawT < 0.24;
        if (rawT >= 1) introStartRef.current = null;
      }

      const svgCoords: Array<{ id: string; x: number; y: number; color: string }> = [];

      for (const p of planetsRef.current) {
        if (!p.active) continue;
        let angle = anglesRef.current[p.id] ?? p.angle;
        if (advance) {
          const keplerFactor = p.orbitShape === 'comet' ? 1 - 0.45 * Math.cos(angle) : 1;
          angle = (angle + p.speed * mult * dtFactor * keplerFactor) % (Math.PI * 2);
          anglesRef.current[p.id] = angle;
        }
        const el = planetRefs.current[p.id];
        if (el) {
          const { x, y, scale, zIndex } = computeOrbitOffset(p, angle, cw, ch);
          const dx = x * introEase;
          const dy = y * introEase;
          const launchScale = introEase < 1 ? scale * (0.22 + 0.78 * introEase) : scale;
          el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${launchScale.toFixed(3)})`;
          el.style.opacity = introOpacity < 1 ? introOpacity.toFixed(3) : '';
          el.style.zIndex = behindStar ? '5' : String(zIndex);

          const svgX = 200 + (dx / cw) * 400;
          const svgY = 200 + (dy / ch) * 400;
          svgCoords.push({ id: p.id, x: svgX, y: svgY, color: p.badgeColor });

          if (hoveredPlanetIdRef.current === p.id && gravityLineRef.current) {
            gravityLineRef.current.setAttribute('x2', svgX.toFixed(1));
            gravityLineRef.current.setAttribute('y2', svgY.toFixed(1));
            gravityLineRef.current.setAttribute('stroke', p.badgeColor);
            if (!gravityVisibleRef.current) {
              gravityLineRef.current.style.opacity = '0.75';
              gravityVisibleRef.current = true;
            }
          }
        }
      }

      if (!hoveredPlanetIdRef.current && gravityVisibleRef.current && gravityLineRef.current) {
        gravityLineRef.current.style.opacity = '0';
        gravityVisibleRef.current = false;
      }
    };

    // Measure container once & update only on ResizeObserver (zero per-frame layout thrashing)
    const container = solarSystemRef.current;
    const syncSize = () => {
      if (!container) return;
      solarSizeRef.current = {
        w: container.clientWidth || 320,
        h: container.clientHeight || 320,
      };
      applyPositions(0, false);
      setOrbitsReady(true);
      applyPositions(0, false);
    };
    syncSize();

    const resizeObs =
      typeof ResizeObserver !== 'undefined' && container
        ? new ResizeObserver(syncSize)
        : null;
    if (resizeObs && container) {
      resizeObs.observe(container);
    }

    if (isPaused || selectedPlanetId || showCreatorModal) {
      window.addEventListener('resize', syncSize);
      return () => {
        resizeObs?.disconnect();
        window.removeEventListener('resize', syncSize);
      };
    }

    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;
      const targetSlow = slowMoActiveRef.current ? 0.25 : 1;
      slowMoFactorRef.current += (targetSlow - slowMoFactorRef.current) * 0.14;
      const dtFactor = (dt / 16.6667) * slowMoFactorRef.current;
      applyPositions(dtFactor, true, now);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      resizeObs?.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [isPaused, isListView, selectedPlanetId, showCreatorModal, planets, isPageReady]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedBookings = window.localStorage.getItem(`orbit-bookings-${creator.handle}`);
      if (savedBookings) {
        const parsed = JSON.parse(savedBookings) as BookingRequest[];
        if (Array.isArray(parsed)) setBookings(parsed);
      }
      const savedEnergy = window.localStorage.getItem(`orbit-energy-${creator.handle}`);
      if (savedEnergy) {
        const num = parseInt(savedEnergy, 10);
        if (!Number.isNaN(num) && num > 0) setEnergyCount(num);
      }
    } catch {
      // Ignore storage errors
    }
  }, [creator.handle]);

  // EFFET GRAVITÉ / GYROSCOPE (MOBILE iOS + ANDROID) + PARALLAXE 3D (PC) — 0 RE-RENDER REACT
  const handleToggleGyro = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translate3d(0px, 0px, 0)';
      }
      triggerToast('Hologramme 3D désactivé');
      return;
    }

    if (typeof window !== 'undefined' && typeof DeviceOrientationEvent !== 'undefined') {
      const maybeReq = (
        DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<'granted' | 'denied'> }
      ).requestPermission;
      if (typeof maybeReq === 'function') {
        try {
          const res = await maybeReq();
          if (res !== 'granted') {
            triggerToast('Autorisation gyroscope refusée par le téléphone');
            return;
          }
        } catch {
          triggerToast('Impossible d’activer le gyroscope');
          return;
        }
      }
    }
    setGyroEnabled(true);
    triggerToast('Hologramme 3D activé — incline ton téléphone 🧭');
  };

  useEffect(() => {
    if (isListView) return;
    const applyTilt = (nx: number, ny: number) => {
      const el = parallaxRef.current;
      if (!el) return;
      const clampedX = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));
      el.style.transform = `perspective(900px) rotateY(${(clampedX * 12).toFixed(2)}deg) rotateX(${(-clampedY * 12).toFixed(2)}deg) translate3d(${(clampedX * 14).toFixed(1)}px, ${(clampedY * 14).toFixed(1)}px, 0)`;
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = e.gamma / 25;
      const ny = (e.beta - 45) / 25;
      applyTilt(nx, ny);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      applyTilt(nx * 0.75, ny * 0.75);
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [isListView, gyroEnabled]);

  const handleSubmitBooking = (e: React.FormEvent, planet: Planet) => {
    e.preventDefault();
    const senderName = bookingSender.trim();
    const contactInfo = bookingContact.trim();
    const msg = bookingMessage.trim();
    if (!senderName || !contactInfo || !msg) {
      triggerToast('Renseigne ton nom, ton moyen de contact et ton message');
      return;
    }
    const sender = `${senderName} · ${contactInfo}`;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry: BookingRequest = {
      id: `bk-${Date.now()}`,
      planetLabel: planet.label,
      sender,
      type: bookingType,
      message: msg,
      time,
    };
    if (isFromAbout) {
      triggerToast('Mode aperçu — formulaire Booking désactivé.');
      return;
    }
    postRemoteBooking(pageSlug, planet.label, sender, bookingType, msg).catch(() => {});
    setBookings((prev) => {
      const updated = [entry, ...prev].slice(0, 20);
      try {
        window.localStorage.setItem(`orbit-bookings-${creator.handle}`, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    setBookingSender('');
    setBookingContact('');
    setBookingMessage('');
    setBookingSent(true);

    // Envoi automatique vers le canal configuré par l'administrateur (Email, Instagram DM, WhatsApp, ou lien)
    const channel: BookingChannel = creator.bookingChannel || 'email';
    const rawTarget = (creator.bookingTarget || creator.epk?.bookingEmail || '').trim();
    const formattedBody = `[${bookingType} • ${planet.label}]\nDe : ${sender}\nMessage : ${msg}\n— Envoyé via ${creator.profileUrl}`;

    if (rawTarget) {
      if (channel === 'email') {
        const subject = encodeURIComponent(`[ORB] ${bookingType} — ${sender}`);
        const body = encodeURIComponent(formattedBody);
        window.location.href = `mailto:${rawTarget}?subject=${subject}&body=${body}`;
        triggerToast(`Ouverture de l'e-mail vers ${rawTarget} !`);
      } else if (channel === 'whatsapp') {
        const digits = rawTarget.replace(/[^0-9]/g, '');
        if (digits) {
          window.open(
            `https://wa.me/${digits}?text=${encodeURIComponent(formattedBody)}`,
            '_blank',
            'noopener,noreferrer'
          );
          triggerToast('Redirection vers WhatsApp avec ton message prêt !');
        }
      } else if (channel === 'instagram') {
        const igHandle = rawTarget
          .replace(/^@/, '')
          .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
          .replace(/\/.*$/, '')
          .trim();
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(formattedBody);
        }
        if (igHandle) {
          window.open(`https://ig.me/m/${encodeURIComponent(igHandle)}`, '_blank', 'noopener,noreferrer');
          triggerToast(`Message copié — colle-le dans le DM @${igHandle} !`);
        }
      } else {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(formattedBody);
        }
        const safeUrl = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
        window.open(safeUrl, '_blank', 'noopener,noreferrer');
        triggerToast('Message copié & messagerie ouverte !');
      }
    } else {
      triggerToast(`Demande enregistrée pour ${creator.handle} !`);
    }
  };

  const playSpaceSound = (kind: 'planet' | 'star' | 'unlock') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const tone = creator.soundTone || 'crystalline';
      const pitchMult = tone === 'deep' ? 0.55 : tone === 'warm' ? 0.8 : 1;

      if (kind === 'planet') {
        osc.type = tone === 'warm' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(220 * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(440 * pitchMult, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      } else if (kind === 'star') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330 * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(660 * pitchMult, now + 0.2);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      } else {
        osc.type = tone === 'deep' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(523.25 * pitchMult, now);
        osc.frequency.setValueAtTime(659.25 * pitchMult, now + 0.09);
        osc.frequency.setValueAtTime(783.99 * pitchMult, now + 0.18);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    } catch {
      // Ignore audio errors
    }
  };

  const handleUnlockPlanet = (e: React.FormEvent, planet: Planet) => {
    e.preventDefault();
    const expected = (planet.secretCode || '').trim().toLowerCase();
    const entered = secretInput.trim().toLowerCase();
    if (entered && entered === expected) {
      setUnlockedIds((prev) => ({ ...prev, [planet.id]: true }));
      setSecretInput('');
      playSpaceSound('unlock');
      triggerToast(`Planète "${planet.label}" déverrouillée !`);
    } else {
      triggerToast('Code secret incorrect');
    }
  };

  const handleWarpToUrl = (e: React.MouseEvent<HTMLAnchorElement>, rawUrl: string) => {
    e.preventDefault();
    const safeUrl = ensureSafeUrl(rawUrl);
    warpRef.current = 1;
    setIsWarping(true);
    playSpaceSound('unlock');
    window.setTimeout(() => {
      setIsWarping(false);
      const opened = window.open(safeUrl, '_blank', 'noopener,noreferrer');
      // Fallback infaillible si Safari iOS / navigateur in-app bloque window.open après délai
      if (!opened) {
        window.location.assign(safeUrl);
      }
    }, 320);
  };

  const spawnBurst = (x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 2.2 + Math.random() * 3.8;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        alpha: 1,
        r: 1.8 + Math.random() * 1.8,
      });
    }
  };

  // 1. Suivre la session Supabase Auth (connexion créateur)
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setAuthUser(data.session.user);
      }
      setAuthChecked(true);
    });
    supabase.auth.getUser().then(({ data }) => {
      setAuthUser(data.user ?? null);
      setAuthChecked(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setAuthPassword('');
        setShowAuthModal(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authUser) {
      setUserOwnedSlug(null);
      return;
    }
    getUserOwnedSlug(authUser.id).then(async (owned) => {
      if (owned) {
        setUserOwnedSlug(owned);
        if (emailJustConfirmed && pageSlug !== owned) {
          setShowAuthModal(false);
          router.replace(owned === 'home' ? '/' : `/${owned}`);
        }
        return;
      }
      const meta = authUser.user_metadata as
        | { account_name?: string; initials?: string; slug?: string }
        | undefined;
      if (meta?.slug && meta?.account_name) {
        const cleanInitials = (meta.initials || meta.account_name.slice(0, 3))
          .toUpperCase()
          .slice(0, 4);
        const newCreator: CreatorProfile = {
          ...CREATOR,
          shortName: cleanInitials,
          handle: meta.account_name.startsWith('@')
            ? meta.account_name
            : `@${meta.account_name.replace(/\s+/g, '')}`,
          bio: `Univers créatif de ${meta.account_name}`,
          profileUrl: `https://orb.bio/${meta.slug}`,
        };
        const res = await saveOrbPage(meta.slug, authUser.id, newCreator, INITIAL_PLANETS, 0);
        if (res.ok) {
          setUserOwnedSlug(meta.slug);
          setShowAuthModal(false);
          try {
            window.localStorage.setItem('orb-show-onboarding', '1');
          } catch {
            // Ignore storage errors
          }
          if (pageSlug !== meta.slug) {
            router.replace(`/${meta.slug}`);
          } else {
            setOnboardingStep(0);
          }
        }
      }
    });
  }, [authUser, pageSlug, router, emailJustConfirmed]);

  // 2. Charger la config sauvegardée + les vrais compteurs de clics depuis Supabase
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [remotePage, remoteClicks] = await Promise.all([
        loadOrbPage(pageSlug),
        loadPlanetClicks(pageSlug),
      ]);
      if (cancelled) return;
      if (remotePage) {
        setPageOwnerId(remotePage.owner_id ?? null);
        setCreator(remotePage.creator);
        setPlanets(
          remotePage.planets.map((p) => ({
            ...p,
            clicks: remoteClicks[p.id] ?? p.clicks ?? 0,
          }))
        );
        if (typeof remotePage.energy_count === 'number') {
          setEnergyCount(remotePage.energy_count);
        }
        if (typeof remotePage.page_views === 'number') {
          setPageViews(remotePage.page_views);
        }
        if (remotePage.plan) {
          setPagePlan(remotePage.plan);
        }
        if (remotePage.trial_ends_at !== undefined) {
          setTrialEndsAt(remotePage.trial_ends_at ?? null);
        }
      } else if (Object.keys(remoteClicks).length > 0) {
        setPlanets((prev) =>
          prev.map((p) => ({
            ...p,
            clicks: remoteClicks[p.id] ?? p.clicks ?? 0,
          }))
        );
      }
      cloudLoadedRef.current = true;
      setIsPageReady(true);
      try {
        if (remotePage?.creator && Array.isArray(remotePage?.planets)) {
          window.sessionStorage.setItem(
            `orb-page-cache-${pageSlug}`,
            JSON.stringify({ creator: remotePage.creator, planets: remotePage.planets })
          );
        }
      } catch {
        // Ignore storage errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pageSlug]);

  const isPageOwner = Boolean(
    authUser &&
      pageSlug !== 'home' &&
      (pageOwnerId === authUser.id ||
        (pageOwnerId === null && (!userOwnedSlug || userOwnedSlug === pageSlug)))
  );

  const SUPER_ADMIN_EMAILS = new Set(['binos.spilette@gmail.com']);
  const isSuperAdmin = Boolean(
    authUser?.email && SUPER_ADMIN_EMAILS.has(authUser.email.toLowerCase())
  );

  // 3. Sauvegarde automatique (Auto-Save 900ms) dès que le propriétaire connecté ou le Super-Admin modifie la page
  useEffect(() => {
    if ((pageSlug === 'home' || isFromAbout) && !isSuperAdmin) return;
    if (!authUser || (!isPageOwner && !isSuperAdmin) || !cloudLoadedRef.current) return;
    setSaveStatus('saving');
    window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      const cleanCreator: CreatorProfile = {
        ...creator,
        avatarUrl:
          creator.avatarUrl?.startsWith('data:') || creator.avatarUrl?.startsWith('blob:')
            ? ''
            : creator.avatarUrl,
        audioPreviewUrl:
          creator.audioPreviewUrl?.startsWith('data:') || creator.audioPreviewUrl?.startsWith('blob:')
            ? ''
            : creator.audioPreviewUrl,
      };
      const targetOwnerId = isPageOwner ? authUser.id : pageOwnerId;
      const res = await saveOrbPage(pageSlug, targetOwnerId, cleanCreator, planets, energyCount);
      if (res.ok) {
        if (isPageOwner) {
          setPageOwnerId(authUser.id);
          setUserOwnedSlug(pageSlug);
        }
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
        if (res.error && /orb_pages_one_per_owner_idx|duplicate key/i.test(res.error)) {
          triggerToast('Limite atteinte : 1 page maximum par compte créateur.');
        }
      }
    }, 900);
    return () => window.clearTimeout(saveTimerRef.current);
  }, [authUser, isPageOwner, isSuperAdmin, pageOwnerId, creator, planets, energyCount, pageSlug]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      triggerToast('Supabase non configuré');
      return;
    }
    const email = authEmail.trim();
    const password = authPassword;

    if (authMode === 'forgot') {
      if (!email) {
        triggerToast('Entre ton adresse email');
        return;
      }
      setAuthLoading(true);
      try {
        const redirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}${window.location.pathname}`
            : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) {
          triggerToast(error.message);
        } else {
          triggerToast('Email de réinitialisation envoyé ! Vérifie ta boîte mail.');
          setAuthMode('login');
        }
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (authMode === 'reset') {
      if (password.length < 6) {
        triggerToast('Nouveau mot de passe (6+ car.) requis');
        return;
      }
      setAuthLoading(true);
      try {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          triggerToast(error.message);
        } else {
          triggerToast('Mot de passe mis à jour !');
          setAuthMode('login');
          setAuthPassword('');
          setShowAuthModal(false);
        }
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!email || password.length < 6) {
      triggerToast('Email valide et mot de passe (6+ car.) requis');
      return;
    }
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        if (password !== authPasswordConfirm) {
          triggerToast('Les mots de passe ne correspondent pas.');
          return;
        }
        const cleanName = authAccountName.trim();
        const cleanInitials = authInitials.trim().toUpperCase().slice(0, 4);
        if (cleanName.length < 2) {
          triggerToast('Choisis un nom de compte (2+ car.)');
          return;
        }
        if (cleanInitials.length < 1 || cleanInitials.length > 4) {
          triggerToast('Choisis tes initiales (1 à 4 car. max)');
          return;
        }
        const newSlug = cleanName
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 32);
        if (!newSlug || newSlug === 'home' || newSlug === 'about' || newSlug === 'legal' || newSlug === 'me') {
          triggerToast('Nom de compte réservé ou invalide pour une URL');
          return;
        }
        let finalSlug = newSlug;
        let slugAutoDisambiguated = false;
        if (CREATORS_DB[finalSlug] || !(await isSlugAvailable(finalSlug))) {
          slugAutoDisambiguated = true;
          let suffix = 2;
          while (
            suffix <= 99 &&
            (CREATORS_DB[`${newSlug}-${suffix}`] || !(await isSlugAvailable(`${newSlug}-${suffix}`)))
          ) {
            suffix += 1;
          }
          finalSlug = `${newSlug}-${suffix}`;
        }
        try {
          window.localStorage.setItem('orb-show-onboarding', '1');
        } catch {
          // Ignore storage errors
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              typeof window !== 'undefined' ? `${window.location.origin}/?confirmed=1` : undefined,
            data: {
              account_name: cleanName,
              initials: cleanInitials,
              slug: finalSlug,
            },
          },
        });
        if (error) {
          triggerToast(error.message);
        } else {
          let activeUser = data.user;
          let activeSession = data.session;
          if (!activeSession) {
            const signInRes = await supabase.auth.signInWithPassword({ email, password });
            if (!signInRes.error && signInRes.data.session) {
              activeUser = signInRes.data.user;
              activeSession = signInRes.data.session;
            }
          }
          if (activeUser && activeSession) {
            let draftPlanets: Planet[] = INITIAL_PLANETS;
            let draftVisuals: Partial<CreatorProfile> = {};
            try {
              const rawDraft = window.sessionStorage.getItem('orb-demo-draft');
              if (rawDraft) {
                const parsed = JSON.parse(rawDraft) as {
                  planets?: Planet[];
                  visuals?: Partial<CreatorProfile>;
                };
                if (Array.isArray(parsed.planets) && parsed.planets.length > 0) {
                  draftPlanets = parsed.planets;
                }
                if (parsed.visuals && typeof parsed.visuals === 'object') {
                  draftVisuals = parsed.visuals;
                }
                window.sessionStorage.removeItem('orb-demo-draft');
              }
            } catch {
              // Ignore malformed draft
            }
            const newCreator: CreatorProfile = {
              ...CREATOR,
              ...draftVisuals,
              audioTitle: '',
              audioPreviewUrl: '',
              shortName: cleanInitials,
              handle: cleanName.startsWith('@')
                ? cleanName
                : `@${cleanName.replace(/\s+/g, '')}`,
              bio: `Univers créatif de ${cleanName}`,
              profileUrl: `https://orb.bio/${finalSlug}`,
            };
            await saveOrbPage(finalSlug, activeUser.id, newCreator, draftPlanets, 0);
            setUserOwnedSlug(finalSlug);
            triggerToast(
              slugAutoDisambiguated
                ? `Nom « ${cleanName} » accepté ! Pour éviter tout malentendu, ton lien unique est /${finalSlug}.`
                : `Bienvenue ${cleanName} ! Ton système solaire est prêt.`
            );
            setShowAuthModal(false);
            setAuthPasswordConfirm('');
            setIsPageReady(false);
            router.replace(`/${finalSlug}?welcome=1`);
          } else {
            triggerToast('Compte créé ! Connecte-toi pour ouvrir ton univers.');
            setAuthPasswordConfirm('');
            setAuthMode('login');
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          triggerToast(error.message);
        } else {
          triggerToast('Connecté — tes modifications sont sauvegardées auto !');
          setShowAuthModal(false);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setDrawerMode('none');
    triggerToast('Déconnecté');
  };

  const handleDowngradeToFree = async () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        'Revenir en version Gratuite ? Toutes tes planètes, liens et statistiques seront conservés en sécurité.'
      )
    ) {
      return;
    }
    const res = await downgradeMyOrbPlan(pageSlug);
    if (res.ok) {
      setPagePlan('free');
      setTrialEndsAt(null);
      setShowCreatorModal(false);
      triggerToast('Tu es repassé en version Gratuite (tes données sont conservées).');
    } else {
      triggerToast(res.error || 'Impossible de changer de version.');
    }
  };

  const handleDeleteAccount = async () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        'Supprimer définitivement ton compte, ta page et toutes tes statistiques ? Cette action est irréversible.'
      )
    ) {
      return;
    }
    const res = await deleteMyOrbAccount();
    if (res.ok) {
      setShowCreatorModal(false);
      setDrawerMode('none');
      setIsWarping(true);
      setIsPageReady(false);
      try {
        window.sessionStorage.removeItem(`orb-page-cache-${pageSlug}`);
        window.localStorage.setItem('orb-show-onboarding', '1');
      } catch {
        // Ignore storage errors
      }
      if (supabase) await supabase.auth.signOut();
      triggerToast('Ton compte a bien été supprimé. Retour sur ORB…');
      window.setTimeout(() => {
        window.location.replace('/');
      }, 380);
    } else {
      triggerToast(res.error || 'Impossible de supprimer le compte.');
    }
  };

  const canEdit = pageSlug === 'home' || ((isPageOwner || isSuperAdmin) && !isFromAbout);
  const canViewStats = canEdit || isFromAbout;

  const LIFETIME_PRO_SLUGS = new Set(['home', '2ken', 'el', 'loupbellem', 'yume']);
  const isLifetimePro = LIFETIME_PRO_SLUGS.has(pageSlug.toLowerCase());

  const hasProAccess =
    isProMode ||
    isLifetimePro ||
    pagePlan === 'pro' ||
    (pagePlan === 'trial' && (!trialEndsAt || nowMs === 0 || nowMs < new Date(trialEndsAt).getTime()));

  const trialDaysLeft =
    pagePlan === 'trial' && trialEndsAt && nowMs > 0
      ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - nowMs) / 86_400_000))
      : 0;

  const openProUpgrade = (reason = '') => {
    setProModalReason(reason);
    setProModalMode('upgrade');
  };

  useEffect(() => {
    const now = Date.now();
    pageLoadedAtRef.current = now;
    setNowMs(now);
    setUiLang(detectBrowserLang());
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('confirmed') === '1') {
        setEmailJustConfirmed(true);
        setAuthMode('login');
        setShowAuthModal(true);
        params.delete('confirmed');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
      } else if (params.get('signup') === '1') {
        setAuthMode('signup');
        setShowAuthModal(true);
        params.delete('signup');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
      } else if (params.get('pro_success') === '1') {
        setPagePlan('pro');
        setProModalMode('none');
        setProTourStep(0);
        triggerToast('Bienvenue dans ORB PRO ! Toutes les options sont débloquées.');
        params.delete('pro_success');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
      } else if (params.get('welcome') === '1') {
        setOnboardingStep(0);
        window.localStorage.removeItem('orb-show-onboarding');
        params.delete('welcome');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
      }
      if (pageSlug !== 'home' && window.localStorage.getItem('orb-show-onboarding') === '1') {
        setOnboardingStep(0);
      }
      const viewKey = `orb-viewed-${pageSlug}`;
      const fromAboutNow =
        isFromAbout ||
        new URLSearchParams(window.location.search).get('from') === 'about' ||
        document.referrer.includes('/about');
      if (!fromAboutNow && !window.sessionStorage.getItem(viewKey)) {
        window.sessionStorage.setItem(viewKey, '1');
        recordPageView(pageSlug).then((v) => {
          if (typeof v === 'number' && v > 0) setPageViews(v);
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, [pageSlug]);

  // Suivi du statut PRO / expiration à la connexion
  useEffect(() => {
    if (!authUser || !isPageOwner) return;
    const trackKey = `orb-login-tracked-${pageSlug}-${authUser.id}`;
    try {
      if (window.sessionStorage.getItem(trackKey)) return;
      window.sessionStorage.setItem(trackKey, '1');
    } catch {
      // Ignore storage errors
    }
    trackCreatorLogin(pageSlug).then((res) => {
      if (!res || !res.found) return;
      if (res.plan) setPagePlan(res.plan);
      if (res.trial_ends_at !== undefined) setTrialEndsAt(res.trial_ends_at ?? null);
      if (
        res.expired_now ||
        (res.plan === 'free' && Boolean(res.trial_started_at) && !res.trial_expired_shown)
      ) {
        setProModalReason(
          'Ton mois PRO gratuit est arrivé à son terme. Toutes tes données, planètes et statistiques sont conservées en sécurité.'
        );
        setProModalMode('upgrade');
      }
    });
  }, [authUser, isPageOwner, pageSlug]);

  // Proposition automatique du mois PRO gratuit après 10 minutes (600s) passées sur le site
  useEffect(() => {
    if (!authUser || !isPageOwner || hasProAccess || pagePlan !== 'free') return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      try {
        if (window.localStorage.getItem(`orb-trial-offered-${pageSlug}`) === '1') return;
        const prevSec = parseInt(window.localStorage.getItem('orb-site-seconds') || '0', 10) || 0;
        const nextSec = prevSec + 15;
        window.localStorage.setItem('orb-site-seconds', String(nextSec));
        if (nextSec >= 600) {
          window.localStorage.setItem(`orb-trial-offered-${pageSlug}`, '1');
          setProModalMode('trial-offer');
        }
      } catch {
        // Ignore storage errors
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [authUser, isPageOwner, hasProAccess, pagePlan, pageSlug]);

  // Chargement des messages Chat depuis Supabase (partagés entre tous les visiteurs)
  useEffect(() => {
    let cancelled = false;
    loadRemoteChatMessages(pageSlug).then((remoteMsgs) => {
      if (cancelled || remoteMsgs.length === 0) return;
      setChatMessages((prev) => {
        const welcome = prev.find((m) => m.id === 'welcome-1');
        return welcome ? [welcome, ...remoteMsgs] : remoteMsgs;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [pageSlug]);

  // Chargement des demandes Booking depuis Supabase pour le propriétaire
  useEffect(() => {
    if (!authUser || !isPageOwner) return;
    loadRemoteBookings(pageSlug).then((remoteBks) => {
      if (remoteBks.length > 0) {
        setBookings(remoteBks);
      }
    });
  }, [authUser, isPageOwner, pageSlug]);

  useEffect(() => {
    if (drawerMode !== 'analytics') return;
    loadDetailedClickAnalytics(pageSlug).then((res) => setDetailedAnalytics(res));
    if (authUser && isPageOwner) {
      loadMissionSubscribers(pageSlug).then((subs) => setMissionSubscribers(subs));
    }
  }, [drawerMode, pageSlug, authUser, isPageOwner]);

  const handleStartProCheckout = async () => {
    setProActionLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: pageSlug,
          billing: proBillingCycle,
          email: authUser?.email,
        }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        url?: string;
        fallbackEmail?: string;
        error?: string;
      };
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      if (data.fallbackEmail) {
        window.location.assign(data.fallbackEmail);
        return;
      }
      triggerToast(data.error || 'Paiement indisponible pour le moment.');
    } catch {
      triggerToast('Erreur réseau lors du lancement du paiement.');
    } finally {
      setProActionLoading(false);
    }
  };

  const handleActivateTrial = async () => {
    setProActionLoading(true);
    try {
      const res = await activateProTrial(pageSlug);
      if (res.ok) {
        setPagePlan('trial');
        setTrialEndsAt(res.trial_ends_at ?? null);
        setProModalMode('none');
        setProTourStep(0);
        triggerToast('Mois ORB PRO gratuit activé pour 30 jours !');
      } else {
        triggerToast('Impossible d’activer l’essai pour le moment.');
      }
    } finally {
      setProActionLoading(false);
    }
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('orb-following-slugs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setFollowedSlugs(parsed.map((s) => String(s).toLowerCase()));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!authUser) return;
    loadFollowedSlugs(authUser.id).then((remoteList) => {
      if (remoteList.length === 0) return;
      setFollowedSlugs((prev) => {
        const merged = Array.from(new Set([...prev, ...remoteList]));
        try {
          window.localStorage.setItem('orb-following-slugs', JSON.stringify(merged));
        } catch {
          // Ignore storage errors
        }
        return merged;
      });
    });
  }, [authUser]);

  const isFollowingCurrent = followedSlugs.includes(pageSlug.toLowerCase());

  useEffect(() => {
    let active = true;
    loadFollowerCount(pageSlug).then((cnt) => {
      if (active) setFollowerCount(cnt);
    });
    return () => {
      active = false;
    };
  }, [pageSlug]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const standaloneMedia = window.matchMedia('(display-mode: standalone)');
    const navStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standaloneMedia.matches || navStandalone) {
      setIsPwaInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      // If the browser fires beforeinstallprompt, the app is NOT currently installed -> re-enable button!
      setIsPwaInstalled(false);
      setDeferredInstallPrompt(
        e as unknown as {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
        }
      );
    };
    const onAppInstalled = () => {
      setIsPwaInstalled(true);
      setDeferredInstallPrompt(null);
      setShowPwaGuide(false);
      triggerToast('Appli ORB installée ✓');
    };
    const onDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) setIsPwaInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    standaloneMedia.addEventListener?.('change', onDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      standaloneMedia.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  const handleInstallPwaClick = async () => {
    if (isPwaInstalled) return;
    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setIsPwaInstalled(true);
          setDeferredInstallPrompt(null);
        }
      } catch {
        setShowPwaGuide((v) => !v);
      }
    } else {
      setShowPwaGuide((v) => !v);
    }
  };

  useEffect(() => {
    if (!authUser || !isPageOwner || pageSlug === 'home' || isFromAbout) return;
    try {
      const doneKey = `orb-onboarding-completed-${authUser.id}`;
      if (window.localStorage.getItem(doneKey) !== '1') {
        setOnboardingStep((prev) => (prev === null ? 0 : prev));
      }
    } catch {
      // Ignore storage errors
    }
  }, [authUser, isPageOwner, pageSlug, isFromAbout]);

  useEffect(() => {
    if (drawerMode !== 'analytics' || !canViewStats) return;
    if (isFromAbout) {
      // Données de démonstration plausibles par système solaire (aucun accès à la base privée)
      const seed = pageSlug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const rand = (min: number, max: number, offset = 0) =>
        min + (((seed * 31 + offset * 17) % (max - min + 1)) + (max - min + 1)) % (max - min + 1);

      const d0 = rand(24, 52, 1);
      const d1 = rand(28, 58, 2);
      const d2 = rand(22, 49, 3);
      const d3 = rand(35, 66, 4);
      const d4 = rand(30, 60, 5);
      const d5 = rand(38, 72, 6);
      const d6 = rand(48, 88, 7);
      const curr7 = d0 + d1 + d2 + d3 + d4 + d5 + d6;
      const prev7 = Math.max(80, Math.round(curr7 * (0.72 + (seed % 15) / 100)));
      const trend = Math.round(((curr7 - prev7) / prev7) * 100);
      const views = curr7 * rand(3, 4, 8) + rand(40, 180, 9);

      setPageViews(views);
      setEnergyCount(rand(42, 165, 10));
      setFollowerCount(rand(14, 58, 11));
      setFollowersList([
        { followerId: 'demo-1', slug: null, handle: '@nova.studio' },
        { followerId: 'demo-2', slug: null, handle: '@kairo.beats' },
        { followerId: 'demo-3', slug: null, handle: '@lune.visuals' },
      ]);
      setMissionSubscribers(
        Array.from({ length: rand(8, 22, 12) }, (_, i) => ({
          email: `fan${i + 1}@exemple.orb`,
          created_at: new Date(Date.now() - i * 86_400_000).toISOString(),
        }))
      );
      setBookings([
        {
          id: 'demo-bk-1',
          planetLabel: 'Booking / Collab',
          sender: 'contact@festival-nebula.fr',
          type: 'Date / Concert',
          message: 'Intéressés pour une date en juin — dispo pour en discuter ?',
          time: 'Hier',
        },
        {
          id: 'demo-bk-2',
          planetLabel: 'Booking / Collab',
          sender: '@studio.eclipse',
          type: 'Collaboration',
          message: 'Super univers visuel, partant pour un projet commun ?',
          time: 'Il y a 3j',
        },
      ]);
      setPlanets((prev) =>
        prev.map((p, idx) => ({
          ...p,
          clicks: rand(18, 125, 20 + idx * 5),
        }))
      );
      setDetailedAnalytics({
        curr7Total: curr7,
        prev7Total: prev7,
        trendPct: trend,
        avgPerDay: Number((curr7 / 7).toFixed(1)),
        bestDayLabel: 'Sam',
        days7: [
          { dayKey: '2026-12-13', label: 'Dim', count: d0 },
          { dayKey: '2026-12-14', label: 'Lun', count: d1 },
          { dayKey: '2026-12-15', label: 'Mar', count: d2 },
          { dayKey: '2026-12-16', label: 'Mer', count: d3 },
          { dayKey: '2026-12-17', label: 'Jeu', count: d4 },
          { dayKey: '2026-12-18', label: 'Ven', count: d5 },
          { dayKey: '2026-12-19', label: 'Sam', count: d6 },
        ],
        timeSlots: [
          { id: 'night', label: 'Nuit (00h-06h)', count: Math.round(curr7 * 0.08) },
          { id: 'morning', label: 'Matin (06h-12h)', count: Math.round(curr7 * 0.17) },
          { id: 'afternoon', label: 'Après-midi (12h-18h)', count: Math.round(curr7 * 0.34) },
          { id: 'evening', label: 'Soir (18h-00h)', count: Math.round(curr7 * 0.41) },
        ],
      });
      return;
    }
    let active = true;
    loadFollowersOfSlug(pageSlug).then((rows) => {
      if (active) {
        setFollowersList(rows);
        setFollowerCount(rows.length);
      }
    });
    return () => {
      active = false;
    };
  }, [drawerMode, canViewStats, isFromAbout, pageSlug]);

  const handleToggleFollowSlugTarget = (targetSlug: string) => {
    const slug = targetSlug.toLowerCase();
    const willFollow = !followedSlugs.includes(slug);
    setFollowedSlugs((prev) => {
      const next = willFollow
        ? Array.from(new Set([...prev, slug]))
        : prev.filter((s) => s !== slug);
      try {
        window.localStorage.setItem('orb-following-slugs', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    if (authUser) {
      toggleFollowSlug(authUser.id, slug, willFollow).catch(() => {});
    }
    triggerToast(
      willFollow
        ? `Tu gravites maintenant en retour autour de @${slug} !`
        : `Tu ne gravites plus autour de @${slug}.`
    );
  };

  const handleToggleFollow = () => {
    if (!authUser) return;
    const slug = pageSlug.toLowerCase();
    const willFollow = !isFollowingCurrent;
    setFollowerCount((c) => Math.max(0, c + (willFollow ? 1 : -1)));
    setFollowedSlugs((prev) => {
      const next = willFollow
        ? Array.from(new Set([...prev, slug]))
        : prev.filter((s) => s !== slug);
      try {
        window.localStorage.setItem('orb-following-slugs', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    if (authUser) {
      toggleFollowSlug(authUser.id, slug, willFollow).catch(() => {});
    }
    triggerToast(
      willFollow
        ? `Tu gravites maintenant autour de ${creator.handle} !`
        : `Tu as quitté l’orbite de ${creator.handle}.`
    );
  };

  const handleJoinMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPageOwner || isFromAbout) return;
    const clean = missionEmail.trim();
    if (!clean || !clean.includes('@')) {
      triggerToast('Entre une adresse email valide');
      return;
    }
    setMissionLoading(true);
    try {
      const res = await joinCreatorMission(pageSlug, clean);
      if (res.ok) {
        setMissionJoined(true);
        setMissionEmail('');
        triggerToast(`Bienvenue dans l’équipage de ${creator.handle} !`);
      } else {
        triggerToast(res.error || 'Inscription impossible');
      }
    } finally {
      setMissionLoading(false);
    }
  };

  const handleExportMissionCsv = () => {
    const header = ['Email', 'Date inscription'];
    const rows = missionSubscribers.map((s) => `"${s.email}","${s.created_at}"`);
    const csv = [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orb-equipage-${pageSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    triggerToast('Liste d’équipage exportée en CSV !');
  };

  const handleDeleteBooking = (bookingId: string) => {
    deleteRemoteBooking(bookingId).catch(() => {});
    setBookings((prev) => {
      const updated = prev.filter((b) => b.id !== bookingId);
      try {
        window.localStorage.setItem(`orbit-bookings-${creator.handle}`, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    triggerToast('Demande supprimée');
  };

  const handleExportStatsCsv = () => {
    const header = ['Planete', 'Categorie', 'Clics', 'Part (%)', 'Statut'];
    const rows = planets.map((p) => {
      const pct = totalClicks > 0 ? Math.round((p.clicks / totalClicks) * 100) : 0;
      return [
        `"${p.label.replace(/"/g, '""')}"`,
        `"${(p.category || '').replace(/"/g, '""')}"`,
        String(p.clicks),
        `${pct}%`,
        p.active ? 'Active' : 'Inactive',
      ].join(',');
    });
    const summary = [
      '',
      `"Total Vues",${pageViews}`,
      `"Total Clics",${totalClicks}`,
      `"Energie recue",${energyCount}`,
      `"Taux de clic (CTR)","${pageViews > 0 ? ((totalClicks / pageViews) * 100).toFixed(1) : '0.0'}%"`,
    ];
    const csv = [header.join(','), ...rows, ...summary].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orb-stats-${pageSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    triggerToast('Statistiques exportées en CSV !');
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const storageKey = `orb-energy-sent-${pageSlug}-${authUser ? authUser.id : 'anon'}`;
      setHasSentEnergy(window.localStorage.getItem(storageKey) === '1');
    } catch {
      setHasSentEnergy(false);
    }
  }, [pageSlug, authUser]);

  const handleSendForce = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isFromAbout) {
      triggerToast('Mode aperçu — interaction désactivée.');
      return;
    }
    if (hasSentEnergy || energySendingRef.current) {
      triggerToast(`Tu as déjà envoyé de la force à ${creator.handle}.`);
      return;
    }

    // Couche anti-bot : événement humain réel + délai minimal + détection webdriver + honeypot
    if (
      !e.isTrusted ||
      botHoneypot.trim().length > 0 ||
      (typeof navigator !== 'undefined' && navigator.webdriver) ||
      (pageLoadedAtRef.current > 0 && Date.now() - pageLoadedAtRef.current < 1200)
    ) {
      triggerToast('Action bloquée par la protection anti-bot.');
      return;
    }

    energySendingRef.current = true;
    try {
      let voterKey = '';
      if (authUser) {
        voterKey = `user:${authUser.id}`;
      } else if (typeof window !== 'undefined') {
        try {
          let anonId = window.localStorage.getItem('orb-voter-id');
          if (!anonId || anonId.length < 12) {
            anonId =
              typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
            window.localStorage.setItem('orb-voter-id', anonId);
          }
          voterKey = `anon:${anonId}`;
        } catch {
          voterKey = `anon:session-${pageLoadedAtRef.current}`;
        }
      }

      const storageKey = `orb-energy-sent-${pageSlug}-${authUser ? authUser.id : 'anon'}`;
      const res = await recordPageEnergy(pageSlug, voterKey);

      if (res.alreadyVoted) {
        setHasSentEnergy(true);
        try {
          window.localStorage.setItem(storageKey, '1');
        } catch {
          // Ignore storage errors
        }
        if (typeof res.energyCount === 'number') {
          setEnergyCount(res.energyCount);
        }
        triggerToast(`Tu as déjà envoyé de la force à ${creator.handle}.`);
        return;
      }

      setHasSentEnergy(true);
      try {
        window.localStorage.setItem(storageKey, '1');
      } catch {
        // Ignore storage errors
      }
      if (typeof res.energyCount === 'number') {
        setEnergyCount(res.energyCount);
      } else {
        setEnergyCount((prev) => prev + 1);
      }
      if (typeof window !== 'undefined') {
        spawnBurst(window.innerWidth / 2, window.innerHeight / 2, spaceStyle.starAccent, 14);
      }
      playSpaceSound('unlock');
      triggerToast(`⚡ Force envoyée à ${creator.handle} !`);
    } finally {
      energySendingRef.current = false;
    }
  };

  const handleOpenPlanet = (planetId: string, e?: React.MouseEvent) => {
    const target = planets.find((p) => p.id === planetId);
    if (target && e) {
      spawnBurst(e.clientX, e.clientY, target.badgeColor, 12);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(6); } catch { /* ignore */ }
    }
    const fromAboutNow =
      isFromAbout ||
      (typeof window !== 'undefined' &&
        (new URLSearchParams(window.location.search).get('from') === 'about' ||
          document.referrer.includes('/about')));
    if (!fromAboutNow) {
      setPlanets((prev) =>
        prev.map((p) => (p.id === planetId ? { ...p, clicks: p.clicks + 1 } : p))
      );
      recordPlanetClick(pageSlug, planetId).then((realClicks) => {
        if (typeof realClicks === 'number') {
          setPlanets((prev) =>
            prev.map((p) => (p.id === planetId ? { ...p, clicks: realClicks } : p))
          );
        }
      });
    }
    playSpaceSound('planet');
    setBookingSent(false);
    setSecretInput('');
    setSelectedPlanetId(planetId);
  };

  // AURA CAMÉLÉON : EXTRAIT LA COULEUR DOMINANTE DE L'AVATAR SUR UN MINI-CANVAS 16x16
  useEffect(() => {
    if (!creator.avatarUrl || avatarError) {
      setAvatarAuraColor(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 16;
        c.height = 16;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count += 1;
        }
        if (count > 0) {
          setAvatarAuraColor(`rgba(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)}, 0.42)`);
        }
      } catch {
        setAvatarAuraColor(null);
      }
    };
    img.onerror = () => setAvatarAuraColor(null);
    img.src = creator.avatarUrl;
  }, [creator.avatarUrl, avatarError]);

  const notesList =
    creator.rotatingNotes && creator.rotatingNotes.length > 0
      ? creator.rotatingNotes
      : creator.dailyNote
      ? [creator.dailyNote]
      : [];

  useEffect(() => {
    if (notesList.length <= 1) {
      setNotePhase('visible');
      return;
    }
    let swapTimer = 0;
    const id = window.setInterval(() => {
      setNotePhase('leaving');
      swapTimer = window.setTimeout(() => {
        setNoteIndex((prev) => (prev + 1) % notesList.length);
        setNotePhase('visible');
      }, 460);
    }, 5200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(swapTimer);
    };
  }, [notesList.length]);

  const hasCountdownPlanet = planets.some((p) => p.active && Boolean(p.releaseDate));

  useEffect(() => {
    if (!hasCountdownPlanet) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasCountdownPlanet]);

  const normalizeAudioUrl = (raw?: string): string => {
    if (!raw) return '';
    const trimmed = raw.trim();
    const gdriveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) || trimmed.match(/drive\.google\.com\/open\?id=([^&]+)/i);
    if (gdriveMatch && gdriveMatch[1]) {
      return `https://docs.google.com/uc?export=open&id=${gdriveMatch[1]}`;
    }
    return trimmed
      .replace('www.dropbox.com', 'dl.dropboxusercontent.com')
      .replace('?dl=0', '?raw=1');
  };

  const audioTrackList = (creator.audioPreviewUrl || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const pipeIdx = line.indexOf('|');
      if (pipeIdx > 0) {
        const title = line.slice(0, pipeIdx).trim();
        const rawUrl = line.slice(pipeIdx + 1).trim();
        return { title: title || `Piste ${i + 1}`, url: normalizeAudioUrl(rawUrl) };
      }
      return {
        title:
          i === 0 && creator.audioTitle
            ? creator.audioTitle
            : creator.audioTitle
            ? `${creator.audioTitle} #${i + 1}`
            : `Extrait #${i + 1}`,
        url: normalizeAudioUrl(line),
      };
    });

  const activeTrack =
    audioTrackList.length > 0 ? audioTrackList[trackIdx % audioTrackList.length] : null;
  const normalizedAudioUrl = activeTrack?.url || '';
  const activeAudioMedia = useMemo(() => resolveMediaEmbed(normalizedAudioUrl), [normalizedAudioUrl]);
  const directAudioSrc = activeAudioMedia?.kind === 'audio' ? activeAudioMedia.src : '';
  const activeTrackTitle = activeTrack?.title || creator.audioTitle || 'Extrait exclusif';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const wasPlaying = isPlayingAudio;
    audio.pause();
    if (normalizedAudioUrl) {
      audio.load();
      if (wasPlaying) {
        audio.play().catch(() => setIsPlayingAudio(false));
      }
    } else {
      setIsPlayingAudio(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedAudioUrl]);

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|aac)$/i.test(file.name)) {
      triggerToast('Format non supporté (MP3, WAV, M4A, OGG ou AAC uniquement)');
      return;
    }
    const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 Mo max pour préserver la fluidité mobile
    if (file.size > MAX_AUDIO_BYTES) {
      triggerToast('Fichier audio trop lourd (max 15 Mo)');
      return;
    }
    if (audioBlobUrlRef.current) {
      URL.revokeObjectURL(audioBlobUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    audioBlobUrlRef.current = objUrl;
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    if (authUser) {
      triggerToast('Upload audio vers le cloud…');
      uploadOrbMedia(authUser.id, file, 'audio').then((res) => {
        if (res.url) {
          setCreator((prev) => ({
            ...prev,
            audioPreviewUrl: `${cleanName} | ${res.url}`,
            audioTitle: cleanName,
          }));
          try { window.sessionStorage.removeItem(`orb-page-cache-${pageSlug}`); } catch { /* ignore */ }
          triggerToast('Audio sauvegardé dans le cloud ✓');
        } else {
          triggerToast(res.error || 'Échec de sauvegarde audio (réessaie).');
        }
      });
    }
    setIsPlayingAudio(false);
    setCreator((prev) => ({
      ...prev,
      audioPreviewUrl: objUrl,
      audioTitle: prev.audioTitle || cleanName,
    }));
    triggerToast(`Audio "${cleanName}" prêt à la lecture !`);
  };

  const handleToggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio || !normalizedAudioUrl) return;
    if (isPlayingAudio) {
      audio.pause();
      setIsPlayingAudio(false);
    } else {
      try {
        if (audio.readyState === 0) {
          audio.load();
        }
        await audio.play();
        setIsPlayingAudio(true);
      } catch {
        triggerToast('Lien MP3 non lisible (utilise un lien .mp3 direct ou importe le fichier)');
      }
    }
  };

  const handleManualSave = async () => {
    if (!authUser) {
      setShowAuthModal(true);
      return;
    }
    setSaveStatus('saving');
    const cleanCreator: CreatorProfile = {
      ...creator,
      avatarUrl:
        creator.avatarUrl?.startsWith('data:') || creator.avatarUrl?.startsWith('blob:')
          ? ''
          : creator.avatarUrl,
      audioPreviewUrl:
        creator.audioPreviewUrl?.startsWith('data:') || creator.audioPreviewUrl?.startsWith('blob:')
          ? ''
          : creator.audioPreviewUrl,
    };
    const res = await saveOrbPage(pageSlug, authUser.id, cleanCreator, planets, energyCount);
    setSaveStatus(res.ok ? 'saved' : 'error');
    triggerToast(res.ok ? 'Page sauvegardée sur Supabase !' : 'Erreur de sauvegarde');
  };

  const handleSetReminder = (planet: Planet) => {
    setRemindedIds((prev) => ({ ...prev, [planet.id]: true }));
    if (planet.releaseDate) {
      const start = new Date(planet.releaseDate);
      if (!Number.isNaN(start.getTime())) {
        const end = new Date(start.getTime() + 30 * 60000);
        const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'BEGIN:VEVENT',
          `DTSTART:${fmt(start)}`,
          `DTEND:${fmt(end)}`,
          `SUMMARY:Drop ${planet.label} — ${creator.handle}`,
          `DESCRIPTION:${planet.subtitle} (${creator.profileUrl})`,
          `URL:https://${creator.profileUrl}`,
          'END:VEVENT',
          'END:VCALENDAR',
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `drop-${planet.id}.ics`;
        a.click();
        URL.revokeObjectURL(url);
      }
    }
    triggerToast(`Rappel activé pour "${planet.label}" !`);
  };

  const handleDownloadVCard = () => {
    const esc = (v: string) =>
      v.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
    const slug = creator.handle.replace(/^@/, '').toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'orb';
    const fullName = (creator.vcard?.fullName || creator.handle).trim();
    const email = (creator.vcard?.email || creator.epk?.bookingEmail || 'contact@orb.bio').trim();
    const phone = (creator.vcard?.phone || '').trim();
    const org = (creator.vcard?.organization || 'ORB').trim();
    const city = (creator.vcard?.city || '').trim();
    const note = (creator.vcard?.note || creator.bio || '').replace(/\r?\n/g, ' ').trim();
    const rawUrl = (creator.profileUrl || `orb.bio/${pageSlug}`).trim();
    const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${esc(fullName)}`,
      `N:;${esc(fullName)};;;`,
      org ? `ORG:${esc(org)}` : '',
      phone ? `TEL;TYPE=CELL,VOICE:${phone}` : '',
      email ? `EMAIL;TYPE=INTERNET:${email}` : '',
      city ? `ADR;TYPE=WORK:;;;${esc(city)};;;` : '',
      `URL:${safeUrl}`,
      note ? `NOTE:${esc(note)}` : '',
      'END:VCARD',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    triggerToast(`Fiche contact ${fullName} enregistrée (.vcf) !`);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!e.isPrimary) {
      isDrawingRef.current = false;
      return;
    }
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, aside')) return;
    isDrawingRef.current = true;
    lastDrawPosRef.current = { x: e.clientX, y: e.clientY };
    constellationRef.current.push({
      x: e.clientX,
      y: e.clientY,
      alpha: 0.95,
      color: Math.random() > 0.45 ? '#fde68a' : '#7dd3fc',
      r: 2.2,
      linkPrev: false,
    });
    if (constellationRef.current.length > 60) constellationRef.current.shift();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!e.isPrimary || !isDrawingRef.current) return;
    const last = lastDrawPosRef.current;
    if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 18) return;
    lastDrawPosRef.current = { x: e.clientX, y: e.clientY };
    constellationRef.current.push({
      x: e.clientX,
      y: e.clientY,
      alpha: 0.9,
      color: Math.random() > 0.45 ? '#fde68a' : '#7dd3fc',
      r: 1.7,
      linkPrev: true,
    });
    if (constellationRef.current.length > 60) constellationRef.current.shift();
  };

  const handleCanvasPointerUp = () => {
    isDrawingRef.current = false;
    lastDrawPosRef.current = null;
  };

  const handleShareProfile = async () => {
    const shareUrl = getCleanPublicUrl();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${creator.handle} — ORB`,
          text: creator.bio,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    handleCopyUrl();
  };

  const getCleanPublicUrl = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('admin');
      return url.toString();
    }
    return `https://${creator.profileUrl}`;
  };

  const handleCopyUrl = () => {
    const cleanUrl = getCleanPublicUrl();
    copyToClipboard(cleanUrl);
    triggerToast(`Lien copié : ${cleanUrl.replace(/^https?:\/\//, '')}`);
  };

  const handleAddPlanet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasProAccess && planets.length >= 4) {
      openProUpgrade('La version gratuite est limitée à 4 planètes. Passe à ORB PRO pour des planètes illimitées.');
      return;
    }
    const cleanLabel = newLabel.trim() || 'Nouveau Lien';
    const nextOrbit = Math.min(96, 56 + (planets.length % 5) * 9);
    const isShop = /boutique|merch|shop|store|vinyle|billetterie/i.test(cleanLabel);

    const shapeCycle: OrbitShape[] = ['oval', 'electron', 'circle'];
    const chosenShape: OrbitShape =
      newOrbitChoice === 'auto'
        ? shapeCycle[planets.length % shapeCycle.length]
        : newOrbitChoice;

    const tiltAngles = [-26, 34, 0, -34, 24];
    const chosenTilt =
      chosenShape === 'circle' ? 0 : tiltAngles[planets.length % tiltAngles.length];

    const created: Planet = {
      id: `custom-${Date.now()}`,
      label: cleanLabel,
      category: isShop ? 'Boutique / Merch' : 'Lien Créateur',
      subtitle: 'Ajouté en direct depuis l’éditeur ORB',
      orbitPercent: nextOrbit,
      orbitShape: chosenShape,
      orbitTilt: chosenTilt,
      angle: Math.random() * Math.PI * 2,
      speed: chosenShape === 'electron' ? 0.0024 : 0.0019,
      theme: newTheme,
      url: 'https://orb.bio',
      ctaText: 'Ouvrir le lien',
      links: [{ id: `link-${Date.now()}`, label: 'Ouvrir le lien', url: 'https://orb.bio' }],
      clicks: 1,
      active: true,
      previewTitle: `${cleanLabel} — Destination active`,
      previewStats: 'Créé à l’instant • Prêt à partager',
      badgeColor: THEME_STYLES[newTheme].badgeColor,
    };
    setPlanets((prev) => harmonizeOrbits([...prev, created]));
    setNewLabel('');
    triggerToast(`Planète "${cleanLabel}" mise en orbite !`);
  };

  const handleDeletePlanet = (planetId: string, planetLabel: string) => {
    setPlanets((prev) => prev.filter((item) => item.id !== planetId));
    if (selectedPlanetId === planetId) {
      setSelectedPlanetId(null);
    }
    if (expandedLinksId === planetId) {
      setExpandedLinksId(null);
    }
    triggerToast(`Planète "${planetLabel}" supprimée`);
  };

  const handleUpdatePlanetLink = (
    planetId: string,
    linkId: string,
    field: 'label' | 'url',
    value: string
  ) => {
    setPlanets((prev) =>
      prev.map((item) => {
        if (item.id !== planetId) return item;
        const currentLinks = getPlanetLinks(item);
        const updatedLinks: PlanetLink[] = currentLinks.map((lnk) =>
          lnk.id === linkId ? { ...lnk, [field]: value } : lnk
        );
        return {
          ...item,
          links: updatedLinks,
          url: updatedLinks[0]?.url || item.url,
          ctaText: updatedLinks[0]?.label || item.ctaText,
        };
      })
    );
  };

  const handleAddPlanetLink = (planetId: string) => {
    const target = planets.find((p) => p.id === planetId);
    const limit = hasProAccess ? MAX_PLANET_LINKS : 3;
    if (target && getPlanetLinks(target).length >= limit) {
      if (!hasProAccess) {
        openProUpgrade('La version gratuite est limitée à 3 liens par planète. Passe à ORB PRO pour aller jusqu’à 6 liens.');
      }
      return;
    }
    setPlanets((prev) =>
      prev.map((item) => {
        if (item.id !== planetId) return item;
        const currentLinks = getPlanetLinks(item);
        if (currentLinks.length >= limit) return item;
        const nextNum = currentLinks.length + 1;
        return {
          ...item,
          links: [
            ...currentLinks,
            { id: `link-${Date.now()}-${nextNum}`, label: `Lien ${nextNum}`, url: 'https://' },
          ],
        };
      })
    );
  };

  const handleRemovePlanetLink = (planetId: string, linkId: string) => {
    setPlanets((prev) =>
      prev.map((item) => {
        if (item.id !== planetId) return item;
        const currentLinks = getPlanetLinks(item);
        if (currentLinks.length <= 1) return item;
        const updatedLinks = currentLinks.filter((lnk) => lnk.id !== linkId);
        return {
          ...item,
          links: updatedLinks,
          url: updatedLinks[0]?.url || item.url,
          ctaText: updatedLinks[0]?.label || item.ctaText,
        };
      })
    );
  };

  const handleAddTourDate = (planetId: string) => {
    setPlanets((prev) =>
      prev.map((item) => {
        if (item.id !== planetId) return item;
        const list = item.tourDates || [];
        return {
          ...item,
          tourDates: [
            ...list,
            {
              id: `td-${Date.now()}`,
              date: '15 Mai',
              city: 'Bruxelles',
              venue: 'Salle / Lieu',
              ticketUrl: item.url || 'https://orb.bio',
              soldOut: false,
            },
          ],
        };
      })
    );
  };

  const handleUpdateTourDate = (
    planetId: string,
    dateId: string,
    patch: Partial<{ date: string; city: string; venue: string; ticketUrl: string; soldOut: boolean }>
  ) => {
    setPlanets((prev) =>
      prev.map((item) => {
        if (item.id !== planetId) return item;
        return {
          ...item,
          tourDates: (item.tourDates || []).map((td) =>
            td.id === dateId ? { ...td, ...patch } : td
          ),
        };
      })
    );
  };

  const handleRemoveTourDate = (planetId: string, dateId: string) => {
    setPlanets((prev) =>
      prev.map((item) => {
        if (item.id !== planetId) return item;
        return {
          ...item,
          tourDates: (item.tourDates || []).filter((td) => td.id !== dateId),
        };
      })
    );
  };

  useEffect(() => {
    return () => {
      if (avatarBlobUrlRef.current) {
        URL.revokeObjectURL(avatarBlobUrlRef.current);
        avatarBlobUrlRef.current = null;
      }
      if (audioBlobUrlRef.current) {
        URL.revokeObjectURL(audioBlobUrlRef.current);
        audioBlobUrlRef.current = null;
      }
    };
  }, []);

  const avatarUploadSeqRef = useRef(0);
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      triggerToast('Format non supporté (PNG, JPG, WebP ou GIF uniquement)');
      return;
    }
    const MAX_AVATAR_BYTES = 8 * 1024 * 1024; // 8 Mo max pour préserver la fluidité mobile
    if (file.size > MAX_AVATAR_BYTES) {
      triggerToast('Image/GIF trop lourd (max 8 Mo)');
      return;
    }
    const uploadSeq = ++avatarUploadSeqRef.current;
    if (avatarBlobUrlRef.current) {
      URL.revokeObjectURL(avatarBlobUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    avatarBlobUrlRef.current = objUrl;
    setAvatarError(false);
    setCreator((prev) => ({ ...prev, avatarUrl: objUrl }));
    if (authUser) {
      triggerToast('Upload image vers le cloud…');
      uploadOrbMedia(authUser.id, file, 'avatars').then((res) => {
        if (uploadSeq !== avatarUploadSeqRef.current) return;
        if (res.url) {
          setAvatarError(false);
          setCreator((prev) => ({ ...prev, avatarUrl: res.url }));
          try { window.sessionStorage.removeItem(`orb-page-cache-${pageSlug}`); } catch { /* ignore */ }
          triggerToast('Avatar sauvegardé dans le cloud ✓');
        } else {
          triggerToast(res.error || 'Échec de sauvegarde image (réessaie).');
        }
      });
    }
    triggerToast(file.type === 'image/gif' ? 'GIF animé chargé sur l’étoile !' : 'Avatar de l’étoile mis à jour !');
  };

  const normalizeAvatarUrl = (raw?: string): string => {
    if (!raw) return '';
    const trimmed = raw.trim();
    const gdriveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) || trimmed.match(/drive\.google\.com\/open\?id=([^&]+)/i);
    if (gdriveMatch && gdriveMatch[1]) {
      return `https://drive.google.com/thumbnail?id=${gdriveMatch[1]}&sz=w400`;
    }
    return trimmed
      .replace('www.dropbox.com', 'dl.dropboxusercontent.com')
      .replace('?dl=0', '?raw=1');
  };

  const avatarUrlList = (creator.avatarUrl || '')
    .split(/\r?\n/)
    .map((line) => normalizeAvatarUrl(line))
    .filter(Boolean);

  useEffect(() => {
    if (avatarUrlList.length <= 1) {
      setAvatarIdx(0);
      return;
    }
    const id = window.setInterval(() => {
      setAvatarIdx((prev) => (prev + 1) % avatarUrlList.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [avatarUrlList.length]);

  const normalizedAvatarUrl =
    avatarUrlList.length > 0 ? avatarUrlList[avatarIdx % avatarUrlList.length] : '';

  useEffect(() => {
    setAvatarError(false);
  }, [normalizedAvatarUrl]);

  // Ouverture directe d'une planète via lien partagé (?planet=<id>)
  const deepLinkHandledRef = useRef(false);
  useEffect(() => {
    if (!isPageReady || deepLinkHandledRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const targetPlanetId = params.get('planet');
    if (targetPlanetId && planets.some((p) => p.id === targetPlanetId && p.active)) {
      deepLinkHandledRef.current = true;
      setSelectedPlanetId(targetPlanetId);
    }
  }, [isPageReady, planets]);

  const hasValidAvatar = Boolean(normalizedAvatarUrl && !avatarError);
  const spaceStyle = SPACE_THEMES[creator.spaceTheme || 'cyber'];
  const accentColor = creator.accentColor || spaceStyle.starAccent;
  const activeNote = notesList.length > 0 ? notesList[noteIndex % notesList.length] : null;
  const bpmSeconds = (60 / Math.max(50, Math.min(180, creator.bpm || 90))).toFixed(3);

  const activePlanets = useMemo(
    () =>
      planets.filter((p) => {
        if (!p.active) return false;
        if (p.isMeteor && p.releaseDate && nowMs > 0) {
          const endTs = new Date(p.releaseDate).getTime();
          if (!Number.isNaN(endTs) && nowMs >= endTs) return false;
        }
        return true;
      }),
    [planets, nowMs]
  );

  const handleExportStoryCard = async () => {
    if (storyCardBusy) return;
    setStoryCardBusy(true);
    setStoryCardMsg(null);
    try {
      const W = 1080;
      const H = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas indisponible');

      // Deep space background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#020617');
      bg.addColorStop(0.5, '#070b24');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Nebula tinted with creator accentColor
      const neb = ctx.createRadialGradient(W / 2, H * 0.46, 40, W / 2, H * 0.46, 620);
      neb.addColorStop(0, `${accentColor}55`);
      neb.addColorStop(0.45, `${accentColor}22`);
      neb.addColorStop(1, 'rgba(2,6,23,0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, W, H);

      // Starfield
      for (let i = 0; i < 140; i++) {
        const sx = ((i * 7919) % W);
        const sy = ((i * 6271) % H);
        const sr = (i % 3) * 0.9 + 0.8;
        ctx.fillStyle = i % 5 === 0 ? accentColor : 'rgba(255,255,255,0.8)';
        ctx.globalAlpha = 0.25 + ((i * 17) % 75) / 100;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Top brand badge
      ctx.font = '800 32px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText('✦  ORB  ✦', W / 2, 160);

      // Solar system center
      const cx = W / 2;
      const cy = H * 0.46;
      const rings = [180, 290, 400];
      rings.forEach((r, idx) => {
        ctx.save();
        ctx.strokeStyle = idx === 0 ? `${accentColor}66` : 'rgba(148,163,184,0.28)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([10, 14]);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Central star glow
      const starGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 145);
      starGlow.addColorStop(0, '#ffffff');
      starGlow.addColorStop(0.35, accentColor);
      starGlow.addColorStop(1, 'rgba(2,6,23,0)');
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 145, 0, Math.PI * 2);
      ctx.fill();

      // Central star core
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 42px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((creator.shortName || creator.handle.slice(0, 3)).toUpperCase(), cx, cy);

      // Active planets on orbits
      const STORY_THEME_HEX: Record<string, string> = {
        emerald: '#34d399',
        rose: '#fb7185',
        amber: '#fbbf24',
        violet: '#a78bfa',
        cyan: '#22d3ee',
        indigo: '#818cf8',
        fuchsia: '#e879f9',
        sky: '#38bdf8',
      };
      const displayPlanets = activePlanets.slice(0, 9);
      displayPlanets.forEach((p, i) => {
        const ringR = rings[i % rings.length];
        const angle = (i / Math.max(1, displayPlanets.length)) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(angle) * ringR;
        const py = cy + Math.sin(angle) * ringR;
        const pCol = STORY_THEME_HEX[p.theme] || '#38bdf8';

        // Planet glow
        const pg = ctx.createRadialGradient(px, py, 6, px, py, 56);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.45, pCol);
        pg.addColorStop(1, 'rgba(2,6,23,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, 56, 0, Math.PI * 2);
        ctx.fill();

        // Planet sphere
        ctx.fillStyle = pCol;
        ctx.beginPath();
        ctx.arc(px, py, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Planet label
        ctx.font = '700 24px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(p.label.slice(0, 14), px, py + 34);
      });

      // Creator Name & Bio
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 68px system-ui, -apple-system, sans-serif';
      ctx.fillText(creator.handle.slice(0, 22), W / 2, H * 0.77);

      if (creator.bio) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 32px system-ui, -apple-system, sans-serif';
        const bioShort = creator.bio.length > 48 ? `${creator.bio.slice(0, 48)}…` : creator.bio;
        ctx.fillText(bioShort, W / 2, H * 0.815);
      }

      // Bottom URL Pill (safe rounded rect for all mobile browsers / WebViews)
      const urlText = `orb.bio/${pageSlug === 'home' ? '' : pageSlug}`;
      const pillW = 680;
      const pillH = 104;
      const pillX = (W - pillW) / 2;
      const pillY = H * 0.855;
      const pillR = 52;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pillX + pillR, pillY);
      ctx.lineTo(pillX + pillW - pillR, pillY);
      ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + pillR);
      ctx.lineTo(pillX + pillW, pillY + pillH - pillR);
      ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - pillR, pillY + pillH);
      ctx.lineTo(pillX + pillR, pillY + pillH);
      ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + pillH - pillR);
      ctx.lineTo(pillX, pillY + pillR);
      ctx.quadraticCurveTo(pillX, pillY, pillX + pillR, pillY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 38px ui-monospace, SFMono-Regular, monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(urlText, W / 2, pillY + pillH / 2);

      const fileName = `orb-bio-carte-story-${pageSlug}.png`;
      const downloadDataUrl = (href: string, revokeAfter = false) => {
        const a = document.createElement('a');
        a.href = href;
        a.download = fileName;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (revokeAfter) setTimeout(() => URL.revokeObjectURL(href), 2000);
      };

      const blob = await new Promise<Blob | null>((resolve) => {
        try {
          canvas.toBlob((b) => resolve(b), 'image/png', 0.96);
        } catch {
          resolve(null);
        }
      });

      if (!blob) {
        downloadDataUrl(canvas.toDataURL('image/png'));
        setStoryCardMsg('Carte Story téléchargée ✓');
        setTimeout(() => setStoryCardMsg(null), 3500);
        return;
      }

      const file = new File([blob], fileName, { type: 'image/png' });
      const canNativeShare =
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if (canNativeShare) {
        try {
          await navigator.share({
            title: `${creator.handle} · ORB`,
            text: `Explore mon système solaire sur ${urlText}`,
            files: [file],
          });
          setStoryCardMsg('Carte Story partagée ✓');
        } catch (shareErr) {
          const errName = shareErr instanceof Error ? shareErr.name : '';
          // Si l'utilisateur ferme ou annule la feuille de partage, on ne force pas un téléchargement
          if (errName === 'AbortError' || errName === 'NotAllowedError') {
            setStoryCardMsg(null);
          } else {
            downloadDataUrl(URL.createObjectURL(blob), true);
            setStoryCardMsg('Carte Story prête ✓');
          }
        }
      } else {
        downloadDataUrl(URL.createObjectURL(blob), true);
        setStoryCardMsg('Carte Story téléchargée ✓');
      }
      setTimeout(() => setStoryCardMsg(null), 3500);
    } catch {
      setStoryCardMsg('Réessaie dans un instant');
      setTimeout(() => setStoryCardMsg(null), 2500);
    } finally {
      setStoryCardBusy(false);
    }
  };
  const hasFeaturedPlanet = useMemo(() => activePlanets.some((p) => p.isFeatured), [activePlanets]);
  const standardPlanets = useMemo(
    () => activePlanets.filter((p) => !isBoutiquePlanet(p)),
    [activePlanets]
  );
  const boutiquePlanets = useMemo(
    () => activePlanets.filter((p) => isBoutiquePlanet(p)),
    [activePlanets]
  );
  const selectedPlanet = useMemo(
    () => planets.find((p) => p.id === selectedPlanetId) || null,
    [planets, selectedPlanetId]
  );
  const totalClicks = useMemo(() => planets.reduce((sum, p) => sum + p.clicks, 0), [planets]);
  const sortedAnalyticsPlanets = useMemo(
    () => [...planets].sort((a, b) => b.clicks - a.clicks),
    [planets]
  );
  const clicksLast7dTotal = useMemo(
    () => clickHistory7d.reduce((s, d) => s + d.count, 0),
    [clickHistory7d]
  );

  // Raccourci clavier Ctrl+K / Cmd+K pour ouvrir la recherche de constellations
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowConstellationModal((prev) => !prev);
      } else if (e.key === 'Escape' && showConstellationModal) {
        setShowConstellationModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConstellationModal]);

  // Charger les pages publiques depuis Supabase à l'ouverture de la recherche
  useEffect(() => {
    if (!showConstellationModal || remoteCreatorsLoadedRef.current) return;
    remoteCreatorsLoadedRef.current = true;
    listPublicOrbPages().then((rows) => {
      if (rows.length > 0) setRemoteCreators(rows);
    });
  }, [showConstellationModal]);

  type MainDomain = 'music' | 'stage' | 'visual' | 'video' | 'business' | 'shop';

  const SUBDOMAINS_BY_DOMAIN: Record<
    MainDomain,
    Array<{ id: string; label: string; pattern: RegExp }>
  > = {
    music: [
      { id: 'rap', label: 'Rap / Hip-Hop', pattern: /rap|hip-?hop|trap|drill|mixtape|freestyle|2k/i },
      { id: 'pop', label: 'Pop / Chanson', pattern: /pop|chanteu|vocal|voix|soul|r&b|rnb|variété/i },
      { id: 'electro', label: 'Électro / DJ', pattern: /dj|électro|electro|techno|house|synth|club/i },
      { id: 'rock', label: 'Indie / Rock', pattern: /rock|indie|post-?punk|dream|guitare|band/i },
      { id: 'beat', label: 'Beatmaker / Prod', pattern: /beat|prod|instru|studio|mix|master/i },
    ],
    stage: [
      { id: 'live', label: 'Concerts / Live', pattern: /concert|live|tournée|tournee|scène|scene|festival/i },
      { id: 'clip', label: 'Clips / Vidéo', pattern: /clip|youtube|youtu\.be|vimeo|vidéo|video|réalisat/i },
      { id: 'cinema', label: 'Théâtre / Cinéma', pattern: /actr|théâtre|theatre|ciné|cine|film|comédien/i },
      { id: 'perf', label: 'Performance', pattern: /performance|spectacle|danse|show/i },
    ],
    visual: [
      { id: 'graff', label: 'Graffiti / Mural', pattern: /graff|mural|street|fresque|tag|urbain/i },
      { id: 'illus', label: 'Illustration', pattern: /illustr|dessin|bd|croquis|peint|art/i },
      { id: 'photo', label: 'Photo / DA', pattern: /photo|direction art|shoot|portrait|visuel/i },
      { id: 'design', label: 'Design / 3D', pattern: /design|graphis|3d|motion|typo|logo|behance|dribbble/i },
    ],
    video: [
      { id: 'youtube', label: 'YouTube / Vlog', pattern: /youtube\.com|youtu\.be|vlog|chaîne|chaine|vidéaste/i },
      { id: 'stream', label: 'Twitch / Gaming', pattern: /twitch\.tv|stream|gaming|esport|kick\.com|discord/i },
      { id: 'short', label: 'TikTok / Reels', pattern: /tiktok\.com|reels|shorts|créateur de contenu/i },
      { id: 'podcast', label: 'Podcast / Radio', pattern: /podcast|radio|interview|émission/i },
    ],
    business: [
      { id: 'tech', label: 'Dev / Tech / SaaS', pattern: /github\.com|dev|code|tech|saas|app|ia\b|ai\b|web/i },
      { id: 'agency', label: 'Agence / Studio', pattern: /agence|studio|collectif|label|production|management/i },
      { id: 'coach', label: 'Coach / Conseil', pattern: /coach|consult|formation|mentor|freelance|linkedin\.com/i },
    ],
    shop: [
      { id: 'merch', label: 'Merch / Streetwear', pattern: /merch|streetwear|t-?shirt|hoodie|mode|vêtement/i },
      { id: 'craft', label: 'Artisanal / Prints', pattern: /etsy\.com|print|tirage|vinyle|vinyl|création|boutique/i },
      { id: 'tickets', label: 'Billetterie', pattern: /billet|ticket|shotgun\.live|dice\.fm|eventbrite/i },
    ],
  };

  const constellationEntries = useMemo(() => {
    const satSlugs = new Set((creator.satellites || []).map((s) => s.slug.toLowerCase()));
    const bySlug = new Map<
      string,
      {
        slug: string;
        name: string;
        shortName: string;
        handle: string;
        bio: string;
        accent: string;
        spaceColor: string;
        avatarUrl?: string;
        isSatellite: boolean;
        isCurrent: boolean;
        domains: Array<MainDomain>;
        searchCorpus: string;
      }
    >();

    const buildCorpus = (text: string, entryPlanets: Planet[] = []) => {
      const planetCorpus = entryPlanets
        .map((p) => {
          const linksText = getPlanetLinks(p)
            .map((l) => `${l.label} ${l.url}`)
            .join(' ');
          return `${p.label} ${p.category || ''} ${p.subtitle || ''} ${p.previewTitle || ''} ${p.url || ''} ${linksText}`;
        })
        .join(' ');
      return `${text} ${planetCorpus}`.toLowerCase();
    };

    const classifyDomains = (corpus: string): Array<MainDomain> => {
      const d: Array<MainDomain> = [];
      if (
        /spotify\.com|soundcloud\.com|music\.apple|deezer\.com|bandcamp\.com|tidal\.com|rap|musi|son|chanteu|dj|beat|mixtape|album|audio|single|ep\b|discograph/.test(
          corpus
        )
      ) {
        d.push('music');
      }
      if (
        /scène|scene|actr|théâtre|theatre|clip|ciné|cine|spectacle|concert|live|tournée|tournee|performance|film/.test(
          corpus
        )
      ) {
        d.push('stage');
      }
      if (
        /behance\.net|dribbble\.com|artstation\.com|deviantart\.com|pinterest\.|graff|mural|illustr|visuel|design|photo|street|dessin|peint|galerie|expo|art\b|tatoo|tattoo|3d|graphis/.test(
          corpus
        )
      ) {
        d.push('visual');
      }
      if (
        /youtube\.com|youtu\.be|vimeo\.com|twitch\.tv|tiktok\.com|stream|podcast|vlog|vidéo|video|gaming|reels/.test(
          corpus
        )
      ) {
        d.push('video');
      }
      if (
        /linkedin\.com|github\.com|portfolio|agence|freelance|coach|consult|saas|startup|tech|dev|studio|management/.test(
          corpus
        )
      ) {
        d.push('business');
      }
      if (
        /\b(boutique|merch|shop|store|billetterie|vente|acheter|commande)\b|shopify\.com|etsy\.com|gumroad\.com|vinted\.|depop\.com|bigcartel\.com|shotgun\.live|dice\.fm/.test(
          corpus
        )
      ) {
        d.push('shop');
      }
      return d;
    };

    Object.entries(CREATORS_DB).forEach(([slug, entry]) => {
      const c = entry.creator;
      const displayName = c.handle.replace(/^@/, '') || c.shortName;
      const activePlanetsList =
        slug.toLowerCase() === pageSlug.toLowerCase() ? planets : entry.planets;
      const corpus = buildCorpus(`${displayName} ${c.handle} ${c.bio}`, activePlanetsList);
      const spaceColor =
        SPACE_THEMES[c.spaceTheme || 'cyber']?.starAccent || c.accentColor || '#38bdf8';
      bySlug.set(slug.toLowerCase(), {
        slug,
        name: displayName,
        shortName: c.shortName,
        handle: c.handle,
        bio: c.bio,
        accent: c.accentColor || '#38bdf8',
        spaceColor,
        avatarUrl: c.avatarUrl,
        isSatellite: satSlugs.has(slug.toLowerCase()),
        isCurrent: slug.toLowerCase() === pageSlug.toLowerCase(),
        domains: classifyDomains(corpus),
        searchCorpus: corpus,
      });
    });

    remoteCreators.forEach(({ slug, creator: c, planets: remotePlanets }) => {
      const key = slug.toLowerCase();
      if (key === 'home') return;
      const activePlanetsList = key === pageSlug.toLowerCase() ? planets : remotePlanets;
      const displayName = (c.handle || '').replace(/^@/, '') || c.shortName || slug;
      const corpus = buildCorpus(`${displayName} ${c.handle} ${c.bio}`, activePlanetsList);
      const spaceColor =
        SPACE_THEMES[c.spaceTheme || 'cyber']?.starAccent || c.accentColor || '#38bdf8';
      bySlug.set(key, {
        slug,
        name: displayName,
        shortName: c.shortName || slug.slice(0, 3).toUpperCase(),
        handle: c.handle || `@${slug}`,
        bio: c.bio || 'Créateur ORB',
        accent: c.accentColor || '#38bdf8',
        spaceColor,
        avatarUrl: c.avatarUrl,
        isSatellite: satSlugs.has(key),
        isCurrent: key === pageSlug.toLowerCase(),
        domains: classifyDomains(corpus),
        searchCorpus: corpus,
      });
    });

    (creator.satellites || []).forEach((sat) => {
      const key = sat.slug.toLowerCase();
      if (!bySlug.has(key)) {
        bySlug.set(key, {
          slug: sat.slug,
          name: sat.label,
          shortName: sat.shortName,
          handle: sat.label.startsWith('@') ? sat.label : `@${sat.slug}`,
          bio: 'Membre de la constellation',
          accent: sat.color || '#38bdf8',
          spaceColor: sat.color || '#38bdf8',
          isSatellite: true,
          isCurrent: key === pageSlug.toLowerCase(),
          domains: [],
          searchCorpus: `${sat.label} ${sat.slug}`.toLowerCase(),
        });
      }
    });

    const activeSubdef =
      constellationSubdomain &&
      constellationDomain !== 'all' &&
      constellationDomain !== 'following' &&
      constellationDomain !== 'constellation'
        ? SUBDOMAINS_BY_DOMAIN[constellationDomain].find((s) => s.id === constellationSubdomain)
        : null;

    const q = constellationQuery.trim().toLowerCase();
    return Array.from(bySlug.values())
      .filter((item) => {
        if (constellationDomain === 'following' && !followedSlugs.includes(item.slug.toLowerCase())) {
          return false;
        }
        if (constellationDomain === 'constellation' && !item.isSatellite) return false;
        if (
          constellationDomain !== 'all' &&
          constellationDomain !== 'following' &&
          constellationDomain !== 'constellation' &&
          !item.domains.includes(constellationDomain)
        ) {
          return false;
        }
        if (activeSubdef && !activeSubdef.pattern.test(item.searchCorpus)) {
          return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.handle.toLowerCase().includes(q) ||
          item.bio.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(b.isSatellite) - Number(a.isSatellite));
  }, [
    creator.satellites,
    remoteCreators,
    planets,
    pageSlug,
    followedSlugs,
    constellationDomain,
    constellationSubdomain,
    constellationQuery,
  ]);

  const handleRandomCreator = () => {
    const candidates = constellationEntries.filter((e) => !e.isCurrent);
    if (candidates.length === 0) {
      triggerToast('Aucun autre créateur trouvé');
      return;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setShowConstellationModal(false);
    router.push(`/${pick.slug}`);
  };

  const sharedDrawerCtx = {
    pageSlug, THEME_ENTRIES, SPACE_THEME_ENTRIES, creator, setCreator, setAvatarError, planets, setPlanets, patchPlanet, authUser, setShowAuthModal, setAuthMode, saveStatus, importBioUrl, setImportBioUrl, importBioLoading, setImportBioLoading, isFanPreview, setIsFanPreview, drawerMode, setDrawerMode, speedMultiplier, setSpeedMultiplier, ui, newLabel, setNewLabel, newTheme, setNewTheme, newOrbitChoice, setNewOrbitChoice, expandedLinksId, setExpandedLinksId, expandedDatesId, setExpandedDatesId, isAvatarListOpen, setIsAvatarListOpen, isAudioListOpen, setIsAudioListOpen, setIsPlayingAudio, setIsAudioOpen, setAvatarIdx, setTrackIdx, nowMs, audioBlobUrlRef, setChatMessages, triggerToast, canEdit, hasProAccess, openProUpgrade, handleAudioFileChange, handleAddPlanet, handleDeletePlanet, handleUpdatePlanetLink, handleAddPlanetLink, handleRemovePlanetLink, handleAddTourDate, handleUpdateTourDate, handleRemoveTourDate, handleAvatarFileChange, normalizedAvatarUrl, hasValidAvatar, accentColor, bpmSeconds, isFromAbout, userOwnedSlug, followedSlugs, followerCount, followersList, missionEmail, setMissionEmail, missionJoined, missionLoading, missionSubscribers, pagePlan, pageViews, detailedAnalytics, clickHistory7d, isAdmin, isFocusMode, isPlayingAudio, isAudioOpen, trackIdx, bookings, energyCount, isChatOpen, setIsChatOpen, chatAuthor, setChatAuthor, chatInput, setChatInput, chatMessages, chatEndRef, sendChatText, handleSendChat, handleDeleteChatMessage, handleClearChat, isPageOwner, canViewStats, isLifetimePro, trialDaysLeft, handleToggleFollowSlugTarget, handleJoinMission, handleExportMissionCsv, handleDeleteBooking, handleExportStatsCsv, audioTrackList, normalizedAudioUrl, activeAudioMedia, activeTrackTitle, handleToggleAudio, totalClicks, sortedAnalyticsPlanets, clicksLast7dTotal, showAuthModal, authEmail, setAuthEmail, authPassword, setAuthPassword, authPasswordConfirm, setAuthPasswordConfirm, authAccountName, setAuthAccountName, authInitials, setAuthInitials, authMode, emailJustConfirmed, authLoading, onboardingStep, setOnboardingStep, showConstellationModal, setShowConstellationModal, constellationQuery, setConstellationQuery, constellationDomain, setConstellationDomain, constellationTab, setConstellationTab, galaxyZoom, setGalaxyZoom, galaxyPan, setGalaxyPan, galaxyDragRef, constellationSubdomain, setConstellationSubdomain, proModalMode, setProModalMode, proModalReason, proBillingCycle, setProBillingCycle, proActionLoading, uiLang, handleAuthSubmit, handleSignOut, handleStartProCheckout, handleActivateTrial, SUBDOMAINS_BY_DOMAIN, constellationEntries, handleRandomCreator,
  };

  return (
    <main
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      className="font-sans min-h-dvh sm:h-dvh sm:overflow-hidden w-full text-slate-100 flex flex-col justify-between relative overflow-x-hidden select-none"
      style={{
        background: spaceStyle.pageBg,
      }}
    >
      {/* Animations statiques déplacées dans globals.css pour alléger le rendu React */}

      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
      {isWarping && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
          {/* Rayons hyperespace radiaux */}
          <div
            style={{
              background: `repeating-conic-gradient(from 0deg, ${accentColor}55 0deg 1.8deg, transparent 1.8deg 11deg)`,
              animation: 'warpRays 540ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
            className="absolute w-[150vmax] h-[150vmax] rounded-full blur-[1px]"
          />
          {/* Double onde de choc lumineuse en expansion */}
          <div
            style={{
              borderColor: accentColor,
              boxShadow: `0 0 55px ${accentColor}, inset 0 0 45px ${accentColor}99`,
              animation: 'warpShockwave 540ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
            className="absolute w-56 h-56 rounded-full border-2"
          />
          <div
            style={{
              borderColor: '#ffffff',
              boxShadow: `0 0 32px #ffffff, 0 0 60px ${accentColor}`,
              animation: 'warpShockwave 440ms cubic-bezier(0.16, 1, 0.3, 1) 70ms forwards',
            }}
            className="absolute w-40 h-40 rounded-full border opacity-80"
          />
          {/* Flash stellaire central */}
          <div
            style={{
              background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.85) 0%, ${accentColor}66 22%, transparent 64%)`,
              animation: 'warpShockwave 480ms ease-out forwards',
            }}
            className="absolute inset-0"
          />
        </div>
      )}
      {directAudioSrc && (
        <audio
          ref={audioRef}
          src={directAudioSrc}
          preload="metadata"
          playsInline
          onEnded={() => {
            if (audioTrackList.length > 1) {
              setTrackIdx((prev) => (prev + 1) % audioTrackList.length);
            } else {
              setIsPlayingAudio(false);
            }
          }}
        />
      )}

      {/* BARRE SUPÉRIEURE (MASQUÉE EN MODE NFC ?focus=1) */}
      {!isFocusMode && (
      <header className="relative z-30 w-full px-3 sm:px-6 pt-3">
        <div className="max-w-4xl mx-auto rounded-2xl bg-slate-950/85 backdrop-blur-md border border-cyan-400/25 px-2.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-3 shadow-lg overflow-hidden">
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 min-w-0 overflow-hidden">
            {/* MARQUE ORB (SYMBOLE HAUTE DÉFINITION + NOM) */}
            <Link
              href={pageSlug === 'home' ? '/about' : '/'}
              className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0 group"
              title="ORB"
            >
              <span className="w-7 h-7 rounded-xl overflow-hidden border border-cyan-400/50 shadow-[0_0_14px_rgba(34,211,238,0.4)] bg-slate-950 flex items-center justify-center shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/orb-icon.jpg"
                  alt="ORB"
                  className="w-full h-full object-cover scale-125 brightness-110 contrast-110 group-hover:scale-135 transition duration-200"
                />
              </span>
              <span
                className={`${
                  pageSlug !== 'home' ? 'hidden sm:inline' : 'inline'
                } font-black tracking-[0.14em] text-xs sm:text-sm bg-clip-text text-transparent bg-linear-to-r from-white via-cyan-200 to-blue-400`}
              >
                ORB
              </span>
            </Link>

            <span className="w-px h-4 bg-white/15 shrink-0" aria-hidden="true" />

            {/* PILULE CRÉATEUR UNIFIÉE (AVATAR + NOM DU COMPTE) */}
            <button
              type="button"
              onClick={() => setShowCreatorModal(true)}
              title="Ouvrir la fiche de l’étoile"
              className={`inline-flex items-center gap-1.5 pl-1 pr-2 sm:pr-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-semibold min-w-0 max-w-full sm:max-w-[210px] border transition cursor-pointer hover:brightness-110 active:scale-95 ${
                proTourStep === 0
                  ? 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold border-white ring-2 ring-amber-300 shadow-[0_0_24px_#f59e0b] scale-105'
                  : hasProAccess
                  ? 'bg-linear-to-r from-amber-500/20 via-slate-900/95 to-orange-500/20 border-amber-400/60 text-amber-100 shadow-[0_0_14px_rgba(245,158,11,0.28)]'
                  : 'bg-slate-900/90 border-cyan-400/35 text-cyan-200'
              }`}
            >
              {hasValidAvatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={normalizedAvatarUrl}
                  alt={creator.handle}
                  onError={() => setAvatarError(true)}
                  className="w-5 h-5 rounded-full object-cover border border-white/30 shrink-0"
                />
              ) : (
                <span className="w-5 h-5 rounded-full bg-linear-to-br from-cyan-400 to-blue-600 text-[9px] font-black text-slate-950 flex items-center justify-center shrink-0">
                  {(creator.shortName || creator.handle.slice(0, 2)).slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="truncate">{creator.handle}</span>
            </button>
            {isProMode && (
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/40 shrink-0">
                PRO
              </span>
            )}
          </div>

          <div className={`flex items-center gap-1.5 sm:gap-2 shrink-0 transition-opacity duration-150 ${authChecked ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <button
              type="button"
              onClick={() => setIsListView((v) => !v)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                onboardingStep === 7
                  ? 'bg-cyan-400 text-slate-950 font-bold border-white ring-2 ring-cyan-300 shadow-[0_0_22px_#22d3ee] scale-105'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-400/40'
              }`}
            >
              {isListView ? ui.orbit : ui.list}
            </button>

            {canEdit && !isFanPreview && (
                <button
                  type="button"
                  onClick={() => setDrawerMode((m) => (m === 'editor' ? 'none' : 'editor'))}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    onboardingStep === 3
                      ? 'bg-cyan-400 text-slate-950 font-bold border-white ring-2 ring-cyan-300 shadow-[0_0_22px_#22d3ee] scale-105'
                      : proTourStep === 1 || proTourStep === 3
                      ? 'bg-amber-400 text-slate-950 font-bold border-white ring-2 ring-amber-300 shadow-[0_0_22px_#f59e0b] scale-105'
                      : drawerMode === 'editor'
                      ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300'
                      : 'bg-slate-900/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
                  }`}
                >
                  {ui.edit}
                </button>
            )}
            {canViewStats && !isFanPreview && (
                <button
                  type="button"
                  onClick={() => setDrawerMode((m) => (m === 'analytics' ? 'none' : 'analytics'))}
                  className={`${pageSlug === 'home' ? 'hidden sm:inline-flex' : 'inline-flex'} px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    onboardingStep === 4
                      ? 'bg-cyan-400 text-slate-950 font-bold border-white ring-2 ring-cyan-300 shadow-[0_0_22px_#22d3ee] scale-105'
                      : proTourStep === 5
                      ? 'bg-amber-400 text-slate-950 font-bold border-white ring-2 ring-amber-300 shadow-[0_0_22px_#f59e0b] scale-105'
                      : drawerMode === 'analytics'
                      ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300'
                      : 'bg-slate-900/80 text-cyan-200 border-cyan-500/30 hover:border-cyan-400'
                  }`}
                >
                  {ui.stats}
                </button>
            )}

            {authUser && !isPageOwner && pageSlug !== 'home' && !isFromAbout && (
              <button
                type="button"
                onClick={handleToggleFollow}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                  isFollowingCurrent
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                    : 'bg-slate-900/80 text-cyan-200 border-cyan-500/35 hover:border-emerald-400/60 hover:text-emerald-200'
                }`}
                title={
                  isFollowingCurrent
                    ? 'Tu gravites autour de ce créateur (cliquer pour quitter)'
                    : 'Graviter autour de ce créateur pour le retrouver dans ta recherche'
                }
              >
                {isFollowingCurrent ? '✦ ✓' : '+ Graviter'}
              </button>
            )}

            {authUser && !isPageOwner && userOwnedSlug && userOwnedSlug.toLowerCase() !== pageSlug.toLowerCase() && !isFromAbout && (
              <Link
                href={userOwnedSlug === 'home' ? '/' : `/${userOwnedSlug}`}
                prefetch={true}
                title={`Retourner sur mon système solaire (/${userOwnedSlug})`}
                aria-label="Retourner sur mon système solaire"
                className="relative w-8 h-8 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/55 text-emerald-200 flex items-center justify-center transition shadow-[0_0_10px_rgba(16,185,129,0.28)] shrink-0"
              >
                <span
                  style={{ width: '24px', height: '24px', animationDuration: '3.6s' }}
                  className="emoji-orbit"
                  aria-hidden="true"
                >
                  <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_6px_#34d399]" />
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5 relative z-10"
                  aria-hidden="true"
                >
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5.5 9.5V20h13V9.5" />
                </svg>
              </Link>
            )}

            {authChecked && !authUser && (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer bg-slate-900/80 text-cyan-200/90 border-cyan-500/30 hover:border-cyan-400"
                title="Connexion créateur"
              >
                {ui.login}
              </button>
            )}
          </div>
        </div>

        {/* SOUS-BARRE DE CONTRÔLES (PAUSE / SON / HOLOGRAMME 3D / RECHERCHE) */}
        <div
          className={`max-w-4xl mx-auto mt-2 flex items-center justify-center gap-2 transition ${
            onboardingStep === 5 || onboardingStep === 6
              ? 'px-3 py-1.5 rounded-full bg-cyan-500/15 ring-2 ring-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.5)] w-fit'
              : ''
          }`}
        >
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className={`flex px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer items-center justify-center ${
              isPaused
                ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400'
                : 'bg-slate-950/80 text-cyan-200/85 border-cyan-500/25 hover:border-cyan-400'
            }`}
            title={isPaused ? 'Reprendre la rotation' : 'Mettre en pause la rotation'}
            aria-label={isPaused ? 'Reprendre' : 'Pause'}
          >
            <span>{isPaused ? '▶' : '⏸'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              triggerToast(next ? 'Son spatial activé' : 'Son spatial coupé');
            }}
            className={`flex px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer items-center justify-center ${
              soundEnabled
                ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400'
                : 'bg-slate-950/80 text-cyan-200/80 border-cyan-500/25 hover:border-cyan-400'
            }`}
            title={soundEnabled ? 'Couper le son spatial' : 'Activer le son spatial'}
            aria-label="Son spatial"
          >
            <span>{soundEnabled ? '🔊' : '🔇'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleGyro}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer flex items-center justify-center ${
              gyroEnabled
                ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400'
                : 'bg-slate-950/80 text-cyan-200/80 border-cyan-500/25 hover:border-cyan-400'
            }`}
            title="Activer l'effet hologramme au gyroscope sur téléphone"
          >
            <span>3D</span>
          </button>

          {authUser && !isFromAbout && (
          <button
            type="button"
            onClick={() => setShowConstellationModal(true)}
            className="flex px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer items-center justify-center bg-slate-950/80 text-cyan-200/80 border-cyan-500/25 hover:border-cyan-400"
            title="Explorer la constellation et chercher un créateur (Ctrl+K)"
            aria-label="Rechercher dans la constellation"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
          )}
        </div>
      </header>
      )}

      {/* ZONE CENTRALE : SYSTÈME SOLAIRE CENTRÉ SUR MOBILE & PC */}
      <section
        onClick={() => {
          if (isListView) setIsListView(false);
        }}
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-1 gap-3 sm:gap-2 min-h-0"
      >
        {!isPageReady ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/70 animate-spin" />
              <span className="w-10 h-10 rounded-full overflow-hidden shadow-[0_0_24px_#22d3ee] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/orb-icon.jpg"
                  alt="ORB"
                  className="w-full h-full object-cover scale-125 brightness-110 contrast-110"
                />
              </span>
            </div>
          </div>
        ) : !isListView ? (
          <>
            {(activeNote || (pageSlug === 'home' && !authUser && !dismissedHomeWelcome && onboardingStep === null && !showAuthModal)) && (
              <div className="absolute top-4 sm:top-8 inset-x-0 z-20 pointer-events-none flex flex-col items-center justify-center gap-1.5 px-3">
                {activeNote ? (
                  <div
                    style={{
                      borderColor: `${accentColor}45`,
                      ...(notesList.length > 1
                        ? {
                            opacity: notePhase === 'leaving' ? 0 : 1,
                            transform: notePhase === 'leaving' ? 'scale(0.92)' : 'scale(1)',
                            filter: notePhase === 'leaving' ? 'blur(4px)' : 'blur(0px)',
                            transition:
                              'opacity 460ms ease, transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 460ms ease',
                          }
                        : {}),
                    }}
                    className={`${
                      notesList.length === 1 ? 'capsule-breath' : ''
                    } ${pageSlug === 'home' ? 'hidden sm:flex' : 'flex'} pointer-events-auto max-w-xs sm:max-w-sm px-3 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border text-[11px] text-cyan-100/90 shadow-sm items-center gap-1.5`}
                  >
                    <span className="shrink-0">💭</span>
                    <span className="truncate">{activeNote}</span>
                  </div>
                ) : null}

                {pageSlug === 'home' && authChecked && !authUser && !dismissedHomeWelcome && onboardingStep === null && !showAuthModal && (
                  <div className="pointer-events-auto flex items-center gap-2 max-w-xs sm:max-w-md rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-cyan-400/45 px-3 py-1.5 shadow-[0_0_24px_rgba(34,211,238,0.2)]">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-extrabold text-white">✦ Bienvenue sur ORB</span>
                      <span className="text-[10px] text-cyan-200/85 ml-1.5 hidden sm:inline">
                        Crée ton système solaire gratuitement.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(true)}
                      className="px-2.5 py-1 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-[10px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
                    >
                      Se connecter
                    </button>
                    <button
                      type="button"
                      onClick={() => setDismissedHomeWelcome(true)}
                      aria-label="Fermer le message de bienvenue"
                      className="text-slate-400 hover:text-white text-[11px] px-0.5 cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            <div
              ref={parallaxRef}
              style={{ transition: 'transform 120ms ease-out' }}
              className="flex items-center justify-center shrink-0 my-1"
            >
            <div
              ref={solarSystemRef}
              className={`relative flex items-center justify-center w-[20rem] h-[20rem] sm:w-[clamp(24rem,62vw,38rem)] sm:h-[clamp(17.5rem,48dvh,26.5rem)] shrink-0 transition-opacity duration-200 ${
                orbitsReady ? 'opacity-100' : 'opacity-0'
              } ${
                onboardingStep === 1 || onboardingStep === 2 || onboardingStep === 8
                  ? 'rounded-full ring-2 ring-cyan-300/80 shadow-[0_0_45px_rgba(34,211,238,0.35)]'
                  : proTourStep === 4
                  ? 'rounded-full ring-2 ring-amber-300/85 shadow-[0_0_45px_rgba(245,158,11,0.4)]'
                  : ''
              }`}
            >
              <div
                style={{
                  background: `radial-gradient(circle, ${avatarAuraColor || `${spaceStyle.starAccent}2e`} 0%, transparent 70%)`,
                }}
                className="nebula-breath absolute w-4/5 h-4/5 rounded-full pointer-events-none"
              />

              {hoveredHud && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-cyan-400/45 font-mono text-[10px] font-bold text-cyan-200 whitespace-nowrap shadow-md pointer-events-none">
                  {hoveredHud}
                </div>
              )}

              {/* ANNEAUX D'ORBITES SVG HAUTE PRÉCISION */}
              <svg
                viewBox="0 0 400 400"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  {/* #1 Dégradé 3D avant/arrière : haut discret (0.14), bas lumineux (0.55) */}
                  <linearGradient id="orbit-depth-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.14" />
                    <stop offset="50%" stopColor="#e2e8f0" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.58" />
                  </linearGradient>
                  <linearGradient id="orbit-depth-grad-active" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                <line
                  ref={gravityLineRef}
                  x1="200"
                  y1="200"
                  x2="200"
                  y2="200"
                  stroke="#00f0ff"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  style={{ opacity: 0, transition: 'opacity 180ms ease' }}
                />
                {activePlanets.map((planet) => {
                  const { rx, ry, cometShift } = getSafeOrbitGeometry(planet);
                  const cx = 200 + cometShift;
                  const isHoveredOrbit = hoveredPlanetId === planet.id;
                  const isDimmedOrbit = Boolean(hoveredPlanetId && !isHoveredOrbit);

                  return (
                    <g
                      key={`ring-${planet.id}`}
                      transform={`rotate(${planet.orbitTilt} 200 200)`}
                      style={{
                        opacity: isDimmedOrbit ? 0.35 : 1,
                        transition: 'opacity 200ms ease',
                      }}
                    >
                      {/* Fil de lumière continu 3D (ultra-léger, 0 tirets/points) */}
                      <ellipse
                        cx={cx}
                        cy="200"
                        rx={rx}
                        ry={ry}
                        fill="none"
                        stroke={isHoveredOrbit ? 'url(#orbit-depth-grad-active)' : 'url(#orbit-depth-grad)'}
                        strokeWidth={isHoveredOrbit ? '1.75' : '1.1'}
                        vectorEffect="non-scaling-stroke"
                      />
                      {isHoveredOrbit && (
                        <ellipse
                          cx={cx}
                          cy="200"
                          rx={rx}
                          ry={ry}
                          fill="none"
                          stroke="#e0f2fe"
                          strokeOpacity="0.28"
                          strokeWidth="5"
                          vectorEffect="non-scaling-stroke"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* PLANÈTES EN MOUVEMENT GPU (translate3d) */}
              {activePlanets.map((planet, pIdx) => {
                const style = THEME_STYLES[planet.theme];
                const isLocked = Boolean(planet.secretCode && !unlockedIds[planet.id]);
                const hudText = `ORB-0${pIdx + 1} • ${planet.orbitPercent} UA`;

                return (
                  <button
                    key={planet.id}
                    ref={(el) => {
                      planetRefs.current[planet.id] = el;
                    }}
                    type="button"
                    onClick={(e) => handleOpenPlanet(planet.id, e)}
                    onPointerEnter={() => {
                      slowMoActiveRef.current = true;
                      hoveredPlanetIdRef.current = planet.id;
                      setHoveredPlanetId(planet.id);
                      setHoveredHud(hudText);
                    }}
                    onPointerLeave={() => {
                      slowMoActiveRef.current = false;
                      hoveredPlanetIdRef.current = null;
                      setHoveredPlanetId(null);
                      setHoveredHud(null);
                    }}
                    onTouchStart={() => {
                      slowMoActiveRef.current = true;
                      hoveredPlanetIdRef.current = planet.id;
                      setHoveredPlanetId(planet.id);
                      setHoveredHud(hudText);
                    }}
                    onTouchEnd={() => {
                      slowMoActiveRef.current = false;
                      hoveredPlanetIdRef.current = null;
                      setHoveredPlanetId(null);
                      setHoveredHud(null);
                    }}
                    aria-label={isLocked ? 'Planète secrète' : planet.label}
                    style={{
                      left: '50%',
                      top: '50%',
                      willChange: 'transform',
                    }}
                    className="planet-orb-btn absolute w-9 h-9 sm:w-10 sm:h-10 z-20 group cursor-pointer focus:outline-none touch-manipulation opacity-100"
                  >
                    <div
                      style={
                        isLocked
                          ? {
                              background:
                                'radial-gradient(circle at 35% 35%, #27272a 0%, #09090b 75%, #000000 100%)',
                              boxShadow: '0 0 18px rgba(168, 85, 247, 0.75), inset 0 0 8px rgba(255,255,255,0.18)',
                            }
                          : {
                              background: style.sphereBg,
                              boxShadow: style.glow,
                            }
                      }
                      className="relative w-full h-full rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-115 group-active:scale-95"
                    >
                      {/* Contour atmosphérique Fresnel 3D épuré */}
                      {!isLocked && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/25"
                        />
                      )}
                      {/* Double anneau Saturne bleuté sur les planètes avec signal pulsar */}
                      {!isLocked && planet.isFeatured ? (
                        <>
                          <span
                            aria-hidden="true"
                            style={{
                              transform: 'rotate(-22deg) scaleY(0.32)',
                              borderColor: 'rgba(56, 189, 248, 0.9)',
                              boxShadow: '0 0 12px rgba(56, 189, 248, 0.7), inset 0 0 6px rgba(186, 230, 253, 0.5)',
                            }}
                            className="pointer-events-none absolute -inset-3 rounded-full border-[2.5px]"
                          />
                          <span
                            aria-hidden="true"
                            style={{
                              transform: 'rotate(-22deg) scaleY(0.32)',
                              borderColor: 'rgba(125, 211, 252, 0.65)',
                              boxShadow: '0 0 14px rgba(14, 165, 233, 0.5)',
                            }}
                            className="pointer-events-none absolute -inset-5 rounded-full border-[1.5px]"
                          />
                        </>
                      ) : !isLocked && (isBoutiquePlanet(planet) || planet.theme === 'amber') ? (
                        <span
                          aria-hidden="true"
                          style={{
                            transform: 'rotate(-22deg) scaleY(0.32)',
                            borderColor: planet.theme === 'amber' ? 'rgba(253, 224, 71, 0.78)' : 'rgba(103, 232, 249, 0.75)',
                            boxShadow:
                              planet.theme === 'amber'
                                ? '0 0 10px rgba(251, 191, 36, 0.55)'
                                : '0 0 10px rgba(34, 211, 238, 0.55)',
                          }}
                          className="pointer-events-none absolute -inset-3.5 rounded-full border-[2.5px]"
                        />
                      ) : null}
                      {planet.isFeatured && (
                        <>
                          <span className="featured-sonar w-full h-full" />
                          <span
                            className="featured-sonar w-full h-full"
                            style={{ animationDelay: '0.9s' }}
                          />
                        </>
                      )}
                      {planet.isMeteor && (
                        <>
                          <span
                            aria-hidden="true"
                            className="meteor-shockwave pointer-events-none absolute inset-0 rounded-full border-2 border-orange-400/90 shadow-[0_0_14px_rgba(249,115,22,0.85)]"
                          />
                          <span
                            aria-hidden="true"
                            style={{ animationDelay: '0.75s' }}
                            className="meteor-shockwave pointer-events-none absolute inset-0 rounded-full border border-amber-300/80"
                          />
                          <span
                            aria-hidden="true"
                            className="meteor-corona pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-amber-300/90 shadow-[0_0_12px_rgba(251,146,60,0.65)]"
                          />
                        </>
                      )}
                      {planet.theme === 'emerald' && (
                        <>
                          <span className="wave-ring w-full h-full" />
                          <span className="wave-ring w-full h-full" style={{ animationDelay: '1.2s' }} />
                        </>
                      )}

                      {planet.theme === 'royal' && (
                        <span style={{ width: '154%', height: '154%' }} className="moon-ring">
                          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-200 shadow-sm" />
                        </span>
                      )}

                      {planet.theme === 'cyber' && (
                        <>
                          <span className="absolute -inset-1.5 rounded-full border border-cyan-300/75 animate-pulse pointer-events-none" />
                          <span className="absolute -inset-2.5 rounded-full border border-dotted border-cyan-400/35 pointer-events-none" />
                        </>
                      )}

                      {planet.theme === 'vinyl' && (
                        <span style={{ width: '138%', height: '138%' }} className="vinyl-ring" />
                      )}

                      {planet.theme === 'amber' && (
                        <span className="absolute -inset-1.5 rounded-full border-2 border-dashed border-amber-300/70 animate-spin pointer-events-none" />
                      )}

                      {planet.theme === 'eclipse' && (
                        <span className="absolute -inset-1 rounded-full border-2 border-orange-400/85 shadow-[0_0_12px_rgba(251,146,60,0.8)] pointer-events-none" />
                      )}

                      {planet.theme === 'crimson' && (
                        <span style={{ width: '162%', height: '162%' }} className="moon-ring-fast">
                          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-red-200 shadow-sm" />
                          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-rose-400 shadow-sm" />
                        </span>
                      )}

                      {planet.theme === 'prism' && (
                        <>
                          <span
                            style={{ width: '164%', height: '46%' }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-indigo-200/80 rotate-35 pointer-events-none"
                          />
                          <span
                            style={{ width: '164%', height: '46%' }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-pink-200/75 -rotate-35 pointer-events-none"
                          />
                        </>
                      )}

                      {(() => {
                        const emojis = getPlanetOrbitEmojis(planet);
                        if (emojis.length === 0) return null;
                        return (
                          <span
                            style={{ width: '172%', height: '172%' }}
                            className="emoji-orbit pointer-events-none"
                          >
                            {emojis.map((em, eIdx) => (
                              <span
                                key={`${planet.id}-em-${eIdx}`}
                                style={{
                                  transform: `rotate(${(360 / emojis.length) * eIdx}deg)`,
                                }}
                                className="absolute inset-0 pointer-events-none"
                              >
                                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] leading-none drop-shadow-[0_0_4px_rgba(0,0,0,0.85)]">
                                  {em}
                                </span>
                              </span>
                            ))}
                          </span>
                        );
                      })()}

                      <span className="relative z-10 w-5 h-5 rounded-full bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center border border-white/25">
                        {isLocked ? (
                          <span className="text-[10px] leading-none">🔒</span>
                        ) : (
                          <PlanetIcon theme={planet.theme} icon={planet.icon} />
                        )}
                      </span>
                    </div>

                    <span
                      className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded-full bg-slate-950/90 border ${
                        isLocked ? 'border-purple-400/60' : style.borderClass
                      } text-[10px] sm:text-[11px] font-semibold text-white whitespace-nowrap max-w-[96px] truncate shadow-md flex items-center gap-1 pointer-events-none`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: isLocked ? '#a855f7' : planet.badgeColor }}
                      />
                      <span className="truncate">{isLocked ? '???' : planet.label}</span>
                    </span>

                    {(() => {
                      if (!planet.releaseDate) return null;
                      const cd = formatCountdown(planet.releaseDate, nowMs);
                      if (!cd) return null;
                      return (
                        <span
                          className={`absolute top-full left-1/2 -translate-x-1/2 mt-7 px-1.5 py-0.5 rounded-full font-mono text-[9px] font-bold whitespace-nowrap pointer-events-none shadow-md border ${
                            cd.isLive
                              ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
                              : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          }`}
                        >
                          {cd.isLive ? '● LIVE' : `⏱ ${cd.label}`}
                        </span>
                      );
                    })()}
                  </button>
                );
              })}

              {/* ÉTOILE CENTRALE (RENDU 3D + 12 FORMES & EFFETS STELLAIRES + PILULE NOM HORIZONTALE) */}
              <button
                type="button"
                onClick={() => {
                  playSpaceSound('star');
                  setShowCreatorModal(true);
                }}
                aria-label={`Profil de ${creator.handle}`}
                className="relative z-30 w-[70px] h-[70px] sm:w-[88px] sm:h-[88px] flex items-center justify-center cursor-pointer group focus:outline-none"
              >
                {/* HALO CORONAL AMBIANT (COMMUN À TOUTES LES FORMES) */}
                <span
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle, ${accentColor}66 0%, ${accentColor}1f 46%, transparent 74%)`,
                  }}
                  className="absolute -inset-6 rounded-full blur-md opacity-80 group-hover:opacity-100 group-hover:scale-115 transition-all duration-500 pointer-events-none"
                />

                {/* EFFET PULSAR : DOUBLE ONDE CONCENTRIQUE */}
                {creator.starShape === 'pulsar' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{ borderColor: `${accentColor}99` }}
                      className="star-pulsar-ring absolute inset-0 rounded-full border-2 pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      style={{ borderColor: `${accentColor}66` }}
                      className="star-pulsar-ring-delayed absolute inset-0 rounded-full border pointer-events-none"
                    />
                  </>
                )}

                {/* EFFET SUPERNOVA : CROIX DE RAYONS LUMINEUX */}
                {creator.starShape === 'supernova' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${accentColor}, #ffffff, ${accentColor}, transparent)`,
                      }}
                      className="star-flare-beam absolute w-[215%] h-[2px] rounded-full blur-[0.5px] pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(180deg, transparent, ${accentColor}, #ffffff, ${accentColor}, transparent)`,
                      }}
                      className="star-flare-beam absolute h-[215%] w-[2px] rounded-full blur-[0.5px] pointer-events-none"
                    />
                  </>
                )}

                {/* EFFET ÉCLIPSE SOLAIRE : CROISSANT LUMINEUX EN ROTATION LENTE */}
                {creator.starShape === 'eclipse' && (
                  <span
                    aria-hidden="true"
                    style={{
                      boxShadow: `inset 6px 0 11px -2px #ffffff, -5px 0 20px ${accentColor}, 0 0 26px ${accentColor}66`,
                      animationDuration: '14s',
                    }}
                    className="absolute -inset-2 rounded-full border border-white/30 animate-spin pointer-events-none"
                  />
                )}

                {/* EFFET ANNEAU SATURNE : ANNEAU 3D INCLINÉ */}
                {creator.starShape === 'saturn' && (
                  <span
                    aria-hidden="true"
                    style={{
                      borderColor: `${accentColor}bb`,
                      boxShadow: `0 0 16px ${accentColor}77, inset 0 0 8px ${accentColor}44`,
                      transform: 'rotate(-20deg) scaleY(0.32)',
                    }}
                    className="absolute -inset-6 rounded-full border-2 pointer-events-none z-20"
                  />
                )}

                {/* EFFET TROU NOIR : DISQUE D'ACCRÉTION LUMINEUX EN ROTATION */}
                {creator.starShape === 'blackhole' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        background: `conic-gradient(from 0deg, transparent 0%, ${accentColor}cc 22%, #ffffff 32%, ${accentColor}88 48%, transparent 65%, ${accentColor}aa 88%, transparent 100%)`,
                      }}
                      className="star-accretion-spin absolute -inset-3 rounded-full blur-[2px] opacity-90 pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      style={{ boxShadow: `0 0 18px ${accentColor}, inset 0 0 10px #ffffff` }}
                      className="absolute -inset-1 rounded-full border border-white/70 pointer-events-none z-20"
                    />
                  </>
                )}

                {/* EFFET GYROSCOPE 3D : DOUBLE ANNEAU CROISÉ EN PERSPECTIVE */}
                {creator.starShape === 'gyroscope' && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        borderColor: `${accentColor}aa`,
                        boxShadow: `0 0 12px ${accentColor}55`,
                        transform: 'rotate(35deg) scaleY(0.42)',
                      }}
                      className="absolute -inset-5 rounded-full border-[1.5px] pointer-events-none z-20"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        borderColor: 'rgba(255,255,255,0.75)',
                        boxShadow: `0 0 10px ${accentColor}66`,
                        transform: 'rotate(-35deg) scaleY(0.42)',
                      }}
                      className="absolute -inset-5 rounded-full border-[1.5px] pointer-events-none z-20"
                    />
                  </>
                )}

                {/* EFFET PORTAIL VORTEX : HALO CONIQUE TOURBILLONNANT */}
                {creator.starShape === 'portal' && (
                  <span
                    aria-hidden="true"
                    style={{
                      background: `conic-gradient(from 0deg, ${accentColor}00, ${accentColor}cc, #ffffff, ${accentColor}00, ${accentColor}99, ${accentColor}00)`,
                    }}
                    className="star-vortex-ring absolute -inset-3.5 rounded-full blur-[3px] opacity-85 pointer-events-none"
                  />
                )}

                {/* CORPS PRINCIPAL DE L'ÉTOILE (BPM + FORME GÉOMÉTRIQUE + ÉCLAIRAGE 3D) */}
                <div
                  style={{
                    background:
                      creator.starShape === 'blackhole'
                        ? 'radial-gradient(circle, #020617 55%, #0f172a 85%, #ffffff 100%)'
                        : spaceStyle.starBg,
                    boxShadow: starFlash
                      ? `0 0 42px #fde047, 0 0 75px ${accentColor}, inset 0 0 18px #ffffff`
                      : spaceStyle.starGlow,
                    animationDuration: `${bpmSeconds}s`,
                  }}
                  className={`bpm-star relative z-10 w-full h-full ${
                    creator.starShape === 'diamond' ? 'rounded-2xl rotate-45 scale-[0.88]' : 'rounded-full'
                  } ring-1 ring-white/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}
                >
                  {/* COURONNE SOLAIRE POINTILLÉE + MICRO-ÉTOILE COMPAGNE */}
                  {creator.starShape !== 'eclipse' && creator.starShape !== 'blackhole' && (
                    <span
                      style={{ borderColor: `${accentColor}70` }}
                      className={`absolute -inset-2 ${
                        creator.starShape === 'diamond' ? 'rounded-2xl' : 'rounded-full'
                      } border border-dashed animate-spin pointer-events-none`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: '#ffffff', boxShadow: `0 0 6px ${accentColor}` }}
                        className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                      />
                    </span>
                  )}
                  {creator.starShape === 'double-ring' && (
                    <span
                      style={{
                        width: '138%',
                        height: '138%',
                        borderColor: `${accentColor}88`,
                      }}
                      className="moon-ring-reverse pointer-events-none"
                    />
                  )}

                  {/* CŒUR DE L'ÉTOILE (AVATAR / INITIALES + REFLET 3D FRESNEL) */}
                  <div
                    style={{
                      width: '86%',
                      height: '86%',
                      borderColor: accentColor,
                    }}
                    className={`relative ${
                      creator.starShape === 'diamond' ? 'rounded-xl -rotate-45' : 'rounded-full'
                    } bg-slate-950 border flex items-center justify-center overflow-hidden`}
                  >
                    {hasValidAvatar ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          key={normalizedAvatarUrl}
                          src={normalizedAvatarUrl}
                          alt={creator.handle}
                          decoding="async"
                          onError={() => setAvatarError(true)}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.24) 0%, transparent 55%)',
                            boxShadow: `inset 0 0 12px ${spaceStyle.starAccent}66`,
                          }}
                        />
                      </>
                    ) : (
                      <>
                        <span
                          aria-hidden="true"
                          style={{
                            background:
                              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.22) 0%, transparent 60%)',
                          }}
                          className="absolute inset-0 pointer-events-none"
                        />
                        <span className={`relative z-10 text-xs sm:text-sm leading-none font-black tracking-wider ${spaceStyle.starText}`}>
                          {creator.shortName}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* PILULE NOM DU CRÉATEUR (TOUJOURS BIEN DROITE ET CENTRÉE) */}
                <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/92 backdrop-blur-md border ${spaceStyle.starBorder} group-hover:border-white/60 text-[10px] sm:text-xs font-bold text-white whitespace-nowrap shadow-[0_4px_16px_rgba(0,0,0,0.65)] max-w-[160px] sm:max-w-[210px] flex items-center gap-1.5 transition-colors pointer-events-none`}>
                  <span className="truncate">{creator.handle}</span>
                </span>
              </button>
            </div>
            </div>

            {/* BOUTIQUE XXL UNIQUEMENT (SI DÉTECTÉE + ACCÈS PRO) */}
            {hasProAccess && boutiquePlanets.length > 0 && (
              <div className="w-full max-w-4xl mx-auto mt-5 sm:mt-8 flex flex-wrap justify-center gap-2 sm:gap-2.5">
                {boutiquePlanets.map((planet) => {
                  const style = THEME_STYLES[planet.theme];
                  const boutiqueWidth =
                    boutiquePlanets.length > 1 ? 'w-[47%] sm:w-80' : 'w-[82%] sm:w-96';

                  return (
                    <button
                      key={`pill-${planet.id}`}
                      type="button"
                      onClick={() => handleOpenPlanet(planet.id)}
                      style={{ borderColor: accentColor }}
                      className={`${boutiqueWidth} relative overflow-hidden text-base sm:text-base lg:text-lg tracking-wide font-extrabold px-4 sm:px-5 py-2.5 sm:py-2.5 rounded-2xl bg-slate-900/95 hover:bg-cyan-950 text-white border-2 border-solid ring-1 ring-white/15 hover:border-white shadow-lg transition cursor-pointer flex items-center justify-center gap-2 sm:gap-2.5`}
                    >
                      <span
                        className="holo-shimmer absolute inset-y-0 w-16 bg-linear-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                        aria-hidden="true"
                      />
                      <span
                        style={{ background: style.sphereBg, boxShadow: style.glow }}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0"
                      >
                        <PlanetIcon theme={planet.theme} icon={planet.icon} />
                      </span>
                      <span className="truncate">{planet.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* VUE LISTE MOBILE & PC (PARFAITEMENT DROITE, CENTRÉE ET SCROLLABLE) */
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ transform: 'none' }}
            className="orb-editor-drawer relative z-20 self-center w-full max-w-md mx-auto my-auto max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-3xl bg-slate-950/92 backdrop-blur-md border border-cyan-400/35 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-cyan-500/20">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-cyan-300 to-blue-600 p-0.5 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.35)]">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-black text-xs text-cyan-300 overflow-hidden">
                  {hasValidAvatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={normalizedAvatarUrl}
                      alt={creator.handle}
                      onError={() => setAvatarError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    creator.shortName
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-base text-white truncate">{creator.handle}</h1>
                <p className="text-xs text-cyan-200/75 truncate">{creator.bio}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {activePlanets.map((planet) => {
                const style = THEME_STYLES[planet.theme];
                const pColor = style.badgeColor;
                return (
                  <button
                    key={`list-${planet.id}`}
                    type="button"
                    onClick={() => handleOpenPlanet(planet.id)}
                    style={{
                      borderColor: `${pColor}75`,
                      background: `linear-gradient(145deg, ${pColor}24 0%, rgba(15, 23, 42, 0.92) 58%, ${pColor}12 100%)`,
                      boxShadow: `0 0 18px ${pColor}28, inset 0 0 16px ${pColor}14`,
                    }}
                    className="w-full text-left rounded-2xl border hover:brightness-110 p-3 flex items-center justify-between gap-3 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{ background: style.sphereBg, boxShadow: style.glow }}
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      >
                        <PlanetIcon theme={planet.theme} icon={planet.icon} />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">{planet.label}</div>
                        <div className="text-xs text-cyan-200/70 truncate">{planet.subtitle}</div>
                      </div>
                    </div>
                    <span className="text-cyan-300 text-sm shrink-0">→</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* PIED DE PAGE : CHAT (GAUCHE) + INSCRIPTION ORB (MASQUÉ EN MODE NFC ?focus=1) */}
      {!isFocusMode && (
      <footer className="relative z-20 w-full px-3 sm:px-6 pb-3 pt-2">
        <div className="max-w-4xl mx-auto flex items-center justify-between sm:justify-center gap-2 relative">
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="sm:fixed sm:bottom-3 sm:left-3 sm:z-40 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 backdrop-blur-md border border-cyan-400/40 text-xs font-semibold text-cyan-100 shadow-[0_0_14px_rgba(0,240,255,0.18)] transition cursor-pointer shrink-0"
            aria-label="Ouvrir le canal de discussion"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span>Chat</span>
            <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px]">
              {chatMessages.length}
            </span>
          </button>

          {(!hasProAccess || pageSlug === 'home') && (
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-cyan-400/35 text-[10px] sm:text-[11px] font-semibold text-cyan-200/90 hover:text-white transition shadow-md whitespace-nowrap"
            >
              <span className="w-4 h-4 rounded-md overflow-hidden shrink-0 inline-flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/orb-icon.jpg" alt="" aria-hidden="true" className="w-full h-full object-cover scale-125 brightness-110 contrast-110" />
              </span>
              <span>
                Propulsé par <strong className="text-white">ORB</strong> →
              </span>
            </Link>
          )}

        </div>
      </footer>
      )}

      {/* MODALE PLANÈTE */}
      {selectedPlanet && (
        <div
          onClick={() => setSelectedPlanetId(null)}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  style={{
                    background: THEME_STYLES[selectedPlanet.theme].sphereBg,
                    boxShadow: THEME_STYLES[selectedPlanet.theme].glow,
                  }}
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                >
                  <PlanetIcon theme={selectedPlanet.theme} icon={selectedPlanet.icon} />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-white">{selectedPlanet.label}</h2>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    if (typeof window === 'undefined') return;
                    const shareUrl = `${window.location.origin}${window.location.pathname}?planet=${encodeURIComponent(selectedPlanet.id)}`;
                    try {
                      if (navigator.share) {
                        await navigator.share({
                          title: `${creator.handle} — ${selectedPlanet.label}`,
                          url: shareUrl,
                        });
                        return;
                      }
                    } catch {
                      /* utilisateur a annulé le partage natif */
                    }
                    try {
                      await navigator.clipboard.writeText(shareUrl);
                      triggerToast(`Lien direct vers « ${selectedPlanet.label} » copié !`);
                    } catch {
                      triggerToast(shareUrl);
                    }
                  }}
                  title="Partager un lien direct vers cette planète"
                  className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-semibold cursor-pointer"
                >
                  Partager
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlanetId(null)}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            {selectedPlanet.secretCode && !unlockedIds[selectedPlanet.id] ? (
              <div className="rounded-2xl bg-purple-950/35 border border-purple-400/45 p-4 space-y-3 text-center">
                <div className="text-2xl">🔒</div>
                <div>
                  <div className="text-sm font-bold text-white">Planète Éclipse Verrouillée</div>
                  <p className="text-xs text-purple-200/85 mt-1">
                    {selectedPlanet.secretHint || 'Entre le code secret pour débloquer ce contenu exclusif.'}
                  </p>
                </div>
                <form
                  onSubmit={(e) => handleUnlockPlanet(e, selectedPlanet)}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    placeholder="Code secret..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-950 border border-purple-400/40 text-xs text-white focus:outline-none focus:border-purple-300"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-linear-to-r from-purple-500 to-pink-500 text-white font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
                  >
                    Déverrouiller
                  </button>
                </form>
              </div>
            ) : (
              <>
            {canEdit ? (
              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300/75">
                  Description de la planète
                </label>
                <input
                  type="text"
                  value={selectedPlanet.subtitle || ''}
                  onChange={(e) => {
                    const nextSubtitle = e.target.value;
                    setPlanets((prev) =>
                      prev.map((item) =>
                        item.id === selectedPlanet.id ? { ...item, subtitle: nextSubtitle } : item
                      )
                    );
                  }}
                  placeholder="Ajoute une courte description..."
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-500/35 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
                />
              </div>
            ) : (
              <p className="text-xs text-cyan-100/85">{selectedPlanet.subtitle}</p>
            )}
            {selectedPlanet.showPreview !== false ? (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-3.5 space-y-1">
                <div className="flex justify-between text-xs text-cyan-300/80">
                  <span>Aperçu en direct</span>
                  {canEdit && <span className="font-mono">{selectedPlanet.clicks} clics</span>}
                </div>
                <div className="text-xs font-semibold text-white">{selectedPlanet.previewTitle}</div>
                <div className="text-xs text-cyan-200/70">{selectedPlanet.previewStats}</div>
              </div>
            ) : (
              canEdit && (
                <div className="flex justify-end">
                  <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-cyan-500/30 font-mono text-[11px] text-cyan-300">
                    {selectedPlanet.clicks} clics
                  </span>
                </div>
              )
            )}

            {selectedPlanet.tourDates && selectedPlanet.tourDates.length > 0 && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">📅 Prochaines Dates</span>
                  <span className="text-[10px] font-mono text-cyan-300">
                    {selectedPlanet.tourDates.length} dates
                  </span>
                </div>
                <div className="space-y-1.5">
                  {selectedPlanet.tourDates.map((td) => (
                    <div
                      key={td.id}
                      className="rounded-xl bg-slate-950/85 border border-cyan-500/20 px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-mono text-[10px] font-bold shrink-0">
                          {td.date}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{td.city}</div>
                          <div className="text-[11px] text-cyan-200/70 truncate">{td.venue}</div>
                        </div>
                      </div>
                      {td.soldOut ? (
                        <span className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[10px] font-bold shrink-0">
                          Complet
                        </span>
                      ) : (
                        <a
                          href={td.ticketUrl || selectedPlanet.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/50 text-cyan-200 text-[11px] font-bold shrink-0 transition"
                        >
                          Billets →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedPlanet.embedUrl && (() => {
              const media = resolveMediaEmbed(selectedPlanet.embedUrl);
              if (!media) return null;
              return (
                <div className="rounded-2xl overflow-hidden border border-cyan-500/30 bg-slate-900/80">
                  {media.kind === 'audio' ? (
                    <div className="p-2.5">
                      <audio controls preload="metadata" playsInline src={media.src} className="w-full h-9" />
                    </div>
                  ) : (
                    <iframe
                      src={media.src}
                      width="100%"
                      height={media.height}
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      title={`Lecteur ${selectedPlanet.label}`}
                      className="block border-0"
                    />
                  )}
                </div>
              );
            })()}

            {(() => {
              if (!selectedPlanet.releaseDate) return null;
              const cd = formatCountdown(selectedPlanet.releaseDate, nowMs);
              if (!cd) return null;
              const isReminded = Boolean(remindedIds[selectedPlanet.id]);
              return (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-400/40 p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
                      {cd.isLive ? 'Drop disponible maintenant' : 'Drop imminent'}
                    </div>
                    <div className="font-mono text-sm font-black text-white">
                      {cd.isLive ? '● LIVE' : cd.label}
                    </div>
                  </div>
                  {!cd.isLive && (
                    <button
                      type="button"
                      onClick={() => handleSetReminder(selectedPlanet)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                        isReminded
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                          : 'bg-amber-400 text-slate-950 hover:brightness-110'
                      }`}
                    >
                      {isReminded ? '✓ Rappel ajouté' : '🔔 Me rappeler'}
                    </button>
                  )}
                </div>
              );
            })()}
            {selectedPlanet.isBooking && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Booking / Collab directe</span>
                  <span className="text-[10px] font-mono text-cyan-300">Réponse rapide</span>
                </div>
                {bookingSent ? (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-2.5 text-xs text-emerald-200 font-semibold text-center">
                    ✓ Demande envoyée à {creator.handle} !
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => handleSubmitBooking(e, selectedPlanet)}
                    className="space-y-1.5"
                  >
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        required
                        value={bookingSender}
                        onChange={(e) => setBookingSender(e.target.value)}
                        placeholder="Ton nom"
                        maxLength={32}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <select
                        value={bookingType}
                        onChange={(e) => setBookingType(e.target.value)}
                        aria-label="Type de demande"
                        className="w-32 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-200 shrink-0"
                      >
                        <option value="Concert / Live">Concert / Live</option>
                        <option value="Collab / Feat">Collab / Feat</option>
                        <option value="Devis / Commande">Devis / Commande</option>
                        <option value="Autre">Autre</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      value={bookingContact}
                      onChange={(e) => setBookingContact(e.target.value)}
                      placeholder="Ton email, @Instagram ou téléphone"
                      maxLength={64}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
                    />
                    <textarea
                      value={bookingMessage}
                      onChange={(e) => setBookingMessage(e.target.value)}
                      rows={2}
                      maxLength={240}
                      placeholder="Décris ta date, ton projet ou ta demande..."
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition"
                    >
                      Envoyer la demande →
                    </button>
                  </form>
                )}
              </div>
            )}

            {selectedPlanet.preSaveUrl && (
              <a
                href={ensureSafeUrl(selectedPlanet.preSaveUrl)}
                onClick={(e) => handleWarpToUrl(e, selectedPlanet.preSaveUrl!)}
                className="flex items-center justify-between gap-2 w-full py-2.5 px-4 rounded-2xl bg-linear-to-r from-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-xs shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:brightness-110 transition"
              >
                <span>Pré-enregistrer la sortie</span>
                <span>↗</span>
              </a>
            )}
            {selectedPlanet.galleryImages && selectedPlanet.galleryImages.filter(Boolean).length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-cyan-300/80 font-mono uppercase">
                  <span>Galerie</span>
                  <span>{selectedPlanet.galleryImages.filter(Boolean).length} visuels · glisser →</span>
                </div>
                <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 no-scrollbar">
                  {selectedPlanet.galleryImages.filter(Boolean).map((imgUrl, gIdx) => (
                    <div
                      key={`gal-img-${gIdx}`}
                      className="snap-center shrink-0 w-44 h-36 rounded-2xl overflow-hidden border border-white/15 bg-slate-900"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ensureSafeUrl(imgUrl)}
                        alt={`${selectedPlanet.label} ${gIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              {getPlanetLinks(selectedPlanet).map((lnk, linkIdx) => {
                const domain = getDomainFromUrl(lnk.url);
                const platform = detectMusicPlatform(lnk.url);
                return (
                  <a
                    key={lnk.id}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleWarpToUrl(e, lnk.url)}
                    className={
                      linkIdx === 0
                        ? 'w-full py-2.5 px-3.5 rounded-xl bg-linear-to-r from-blue-600 via-cyan-500 to-cyan-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-between gap-2 hover:brightness-110 transition'
                        : 'w-full py-2.5 px-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-cyan-500/30 hover:border-cyan-400/70 text-cyan-100 font-semibold text-xs sm:text-sm flex items-center justify-between gap-2 transition'
                    }
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {platform ? (
                        <span
                          style={{ backgroundColor: platform.color }}
                          className="px-1.5 py-0.5 rounded-md text-[9px] font-black text-slate-950 shrink-0"
                        >
                          {platform.name}
                        </span>
                      ) : domain ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
                          alt=""
                          width={16}
                          height={16}
                          loading="lazy"
                          className="w-4 h-4 rounded-sm shrink-0 bg-white/90 p-0.5"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <div className="truncate leading-tight">{lnk.label || 'Ouvrir le lien'}</div>
                        {domain && (
                          <div
                            className={`text-[10px] font-mono truncate ${
                              linkIdx === 0 ? 'text-slate-900/75' : 'text-cyan-300/65'
                            }`}
                          >
                            {domain}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0">→</span>
                  </a>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedPlanetId(null)}
                className="w-full py-2 px-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/20 text-cyan-300/80 text-xs font-semibold cursor-pointer transition"
              >
                Fermer
              </button>
            </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODALE CRÉATEUR */}
      {showCreatorModal && (
        <div
          onClick={() => setShowCreatorModal(false)}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/40 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {hasValidAvatar && (
                  <div className="w-11 h-11 rounded-full p-0.5 bg-linear-to-br from-cyan-300 to-blue-600 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.4)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={normalizedAvatarUrl}
                      alt={creator.handle}
                      onError={() => setAvatarError(true)}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-bold text-lg text-white truncate">{creator.handle}</h2>
                  <p className="text-xs text-cyan-300 truncate">{creator.bio}</p>
                  {followerCount > 0 && (
                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                      ✦ {followerCount} en orbite
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreatorModal(false)}
                className="px-2.5 py-1 rounded-xl bg-white/5 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-cyan-100/85 leading-relaxed">
              Explore chaque planète en orbite pour accéder directement à mes dernières sorties musicales, vidéos studio et éditions limitées.
            </p>

            {/* JAUGE D'ÉNERGIE & RÉACTION COUP DE CŒUR */}
            <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/30 p-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                  Énergie du système
                </div>
                <div className="font-mono text-sm font-black text-white">
                  ⚡ {energyCount}
                </div>
              </div>
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={botHoneypot}
                onChange={(e) => setBotHoneypot(e.target.value)}
                className="sr-only"
              />
              <button
                type="button"
                disabled={hasSentEnergy}
                onClick={handleSendForce}
                className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition shrink-0 ${
                  hasSentEnergy
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                    : 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 cursor-pointer hover:brightness-110 active:scale-95'
                }`}
              >
                {hasSentEnergy ? ui.forceSent : ui.sendForce}
              </button>
            </div>

            {/* RACCOURCI APPLI TÉLÉPHONE (PWA) */}
            <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                    Appli raccourci téléphone
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">
                    {isPwaInstalled
                      ? 'Installée sur ton écran d’accueil'
                      : 'Ouvre ton système solaire en 1 clic'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleInstallPwaClick}
                  disabled={isPwaInstalled}
                  className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition shrink-0 ${
                    isPwaInstalled
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 cursor-default'
                      : 'bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-100 border border-cyan-400/50 cursor-pointer'
                  }`}
                >
                  {isPwaInstalled ? '✓ Installée' : 'Installer'}
                </button>
              </div>
              {showPwaGuide && !isPwaInstalled && (
                <div className="rounded-xl bg-slate-950/90 border border-cyan-400/25 p-2.5 text-[11px] text-slate-200 space-y-1 leading-snug">
                  <p>
                    <strong className="text-cyan-200">iPhone (Safari) :</strong> appuie sur{' '}
                    <span className="font-mono text-white">Partager (□↑)</span> →{' '}
                    <em>« Sur l’écran d’accueil »</em> → <strong>Ajouter</strong>.
                  </p>
                  <p>
                    <strong className="text-emerald-300">Android (Chrome) :</strong> appuie sur{' '}
                    <span className="font-mono text-white">⋮</span> en haut à droite →{' '}
                    <em>« Installer l’application »</em>.
                  </p>
                  <p>
                    <strong className="text-sky-300">PC (Chrome / Edge) :</strong> clique sur l’icône{' '}
                    <span className="font-mono text-white">⊕ / ⬇</span> à droite de la barre d’adresse →{' '}
                    <strong>Installer</strong>.
                  </p>
                </div>
              )}
            </div>

            {creator.audioPreviewUrl && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                    Extrait audio en direct
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {creator.audioTitle || 'Dernière sortie — Aperçu'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
                >
                  {isPlayingAudio ? '⏸ Pause' : '▶ Écouter'}
                </button>
              </div>
            )}

            {showQrCode && (
              <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/45 p-3.5 flex flex-col items-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.18)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=00f0ff&bgcolor=020617&margin=8&data=${encodeURIComponent(
                    `https://${creator.profileUrl}`
                  )}`}
                  alt={`QR Code ${creator.profileUrl}`}
                  width={160}
                  height={160}
                  className="rounded-xl border border-cyan-400/40"
                />
                <span className="text-[11px] font-mono text-cyan-200">
                  https://{creator.profileUrl}
                </span>
              </div>
            )}

            {!(isPageOwner || (authUser && userOwnedSlug?.toLowerCase() === pageSlug.toLowerCase())) ? (
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-200">Alertes Orbitales</span>
                <span className="text-[10px] text-slate-400">Sorties &amp; dates par e-mail</span>
              </div>
              {missionJoined ? (
                <div className="text-xs font-semibold text-emerald-300">
                  ✓ Tu es inscrit aux alertes de {creator.handle} !
                </div>
              ) : (
                <form onSubmit={handleJoinMission} className="flex gap-1.5">
                  <input
                    type="email"
                    required
                    value={missionEmail}
                    onChange={(e) => setMissionEmail(e.target.value)}
                    placeholder="ton@email.com"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={missionLoading}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-100 font-bold text-xs cursor-pointer transition shrink-0 disabled:opacity-50"
                  >
                    {missionLoading ? '...' : 'S’inscrire'}
                  </button>
                </form>
              )}
            </div>
            ) : (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-cyan-100 truncate">
                  Carte Story
                </div>
                <p className="text-[10px] text-slate-400 truncate">
                  {storyCardMsg || 'Partage ton système solaire sur tous tes réseaux et applis.'}
                </p>
              </div>
              <button
                type="button"
                disabled={storyCardBusy}
                onClick={handleExportStoryCard}
                className="px-3 py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-indigo-500 text-slate-950 font-extrabold text-[11px] whitespace-nowrap cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0 disabled:opacity-50"
              >
                {storyCardBusy ? 'Création...' : '✦ Carte Story'}
              </button>
            </div>
            )}

            {!isPageOwner && !authUser && (
              <div className="text-center">
                <Link
                  href="/about"
                  onClick={() => setShowCreatorModal(false)}
                  className="text-[11px] font-semibold text-cyan-300/85 hover:text-cyan-200 transition"
                >
                  Crée ton propre système solaire <strong className="text-white">ORB</strong> en 30 sec →
                </Link>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleShareProfile();
                  setShowCreatorModal(false);
                }}
                className="py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {ui.share}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (canEdit) {
                    setShowCreatorModal(false);
                    setShowVCardModal(true);
                  } else {
                    handleDownloadVCard();
                  }
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-emerald-400/45 hover:border-emerald-300 text-emerald-200 text-xs font-bold cursor-pointer transition"
              >
                {ui.contactVcf}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreatorModal(false);
                  setShowVipQrPass(true);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-400/50 hover:border-cyan-300 text-cyan-200 text-xs font-bold cursor-pointer transition"
              >
                {ui.vipPass}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreatorModal(false);
                  setShowEpkModal(true);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-200 text-xs font-semibold cursor-pointer transition"
              >
                {ui.epkPro}
              </button>
            </div>

            {authUser && isPageOwner && (
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] text-emerald-300/90 font-semibold truncate">
                      ● {authUser.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-bold text-[11px] cursor-pointer transition shrink-0"
                  >
                    Copier mon lien
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col items-start gap-1">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="text-[10px] text-slate-400 hover:text-rose-300 hover:underline cursor-pointer transition"
                    >
                      Supprimer mon compte
                    </button>
                    {!isLifetimePro && (pagePlan === 'pro' || pagePlan === 'trial') ? (
                      <button
                        type="button"
                        onClick={handleDowngradeToFree}
                        className="text-[10px] text-amber-300/85 hover:text-amber-200 hover:underline cursor-pointer transition"
                      >
                        Revenir en version Gratuite
                      </button>
                    ) : isLifetimePro ? (
                      <span className="text-[10px] text-amber-300/80 font-semibold">
                        ✦ Abonnement PRO à vie
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleSignOut();
                      setShowCreatorModal(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 font-bold text-[11px] cursor-pointer transition shrink-0"
                  >
                    Se déconnecter
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODALE MEDIA KIT / EPK PRESS */}
      {showEpkModal && (
        <div
          onClick={() => {
            setShowEpkModal(false);
            setIsEditingEpk(false);
          }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-5 space-y-4 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                  Dossier Presse / EPK
                </span>
                <h2 className="font-bold text-lg text-white mt-1">{creator.handle}</h2>
              </div>
              <div className="flex items-center gap-1.5">
                {canEdit && !isFanPreview && (
                  <button
                    type="button"
                    onClick={() => setIsEditingEpk((v) => !v)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                      isEditingEpk
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                        : 'bg-cyan-500/15 text-cyan-200 border-cyan-400/40 hover:bg-cyan-500/25'
                    }`}
                  >
                    {isEditingEpk ? '✓ Terminer' : '✏️ Éditer'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowEpkModal(false);
                    setIsEditingEpk(false);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {isEditingEpk && canEdit ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Bio officielle (dossier presse)
                  </label>
                  <textarea
                    rows={4}
                    value={creator.epk?.pressBio ?? creator.bio}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: e.target.value,
                          bookingEmail: prev.epk?.bookingEmail || 'contact@orb.bio',
                          pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
                          keyStats: prev.epk?.keyStats || [],
                        },
                      }))
                    }
                    placeholder="Présentation officielle prête à copier par les médias et programmateurs..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Chiffres clés / Badges (séparés par des virgules)
                  </label>
                  <input
                    type="text"
                    value={(creator.epk?.keyStats || []).join(', ')}
                    onChange={(e) => {
                      const stats = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: prev.epk?.pressBio || prev.bio,
                          bookingEmail: prev.epk?.bookingEmail || 'contact@orb.bio',
                          pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
                          keyStats: stats,
                        },
                      }));
                    }}
                    placeholder="Ex : 120K+ streams, Belgique, Booking ouvert"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Email Pro / Booking
                  </label>
                  <input
                    type="email"
                    value={creator.epk?.bookingEmail || ''}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: prev.epk?.pressBio || prev.bio,
                          bookingEmail: e.target.value,
                          pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
                          keyStats: prev.epk?.keyStats || [],
                        },
                      }))
                    }
                    placeholder="booking@exemple.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-cyan-200">
                    Lien Photos HD &amp; Logo (Drive, Dropbox...)
                  </label>
                  <input
                    type="url"
                    value={creator.epk?.pressPhotosUrl || ''}
                    onChange={(e) =>
                      setCreator((prev) => ({
                        ...prev,
                        epk: {
                          pressBio: prev.epk?.pressBio || prev.bio,
                          bookingEmail: prev.epk?.bookingEmail || 'contact@orb.bio',
                          pressPhotosUrl: e.target.value,
                          keyStats: prev.epk?.keyStats || [],
                        },
                      }))
                    }
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <p className="text-[10px] text-emerald-300/80">
                  ✓ Sauvegarde automatique activée sur ton compte.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-cyan-300">
                      Bio officielle (Prête à copier)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const bioText = creator.epk?.pressBio || creator.bio;
                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          navigator.clipboard.writeText(bioText).catch(() => {});
                        }
                        triggerToast('Bio officielle copiée !');
                      }}
                      className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-[11px] font-semibold cursor-pointer"
                    >
                      📋 Copier
                    </button>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {creator.epk?.pressBio || creator.bio}
                  </p>
                </div>

                {creator.epk?.keyStats && creator.epk.keyStats.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {creator.epk.keyStats.map((stat, sIdx) => (
                      <span
                        key={`epk-stat-${sIdx}`}
                        className="px-2.5 py-1 rounded-full bg-slate-900 border border-cyan-400/30 text-[11px] font-semibold text-cyan-100"
                      >
                        ✦ {stat}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  {creator.epk?.pressPhotosUrl && (
                    <a
                      href={creator.epk.pressPhotosUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs text-center hover:brightness-110 transition"
                    >
                      Photos HD &amp; Logo →
                    </a>
                  )}
                  <a
                    href={`mailto:${creator.epk?.bookingEmail || 'contact@orb.bio'}?subject=Booking%20${encodeURIComponent(creator.handle)}`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 font-bold text-xs text-center transition"
                  >
                    Contact Pro / Booking
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODALE FICHE CONTACT (.VCF) — ÉDITION & TÉLÉCHARGEMENT */}
      {showVCardModal && (
        <div
          onClick={() => setShowVCardModal(false)}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-emerald-400/45 p-5 space-y-3.5 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  Fiche Contact (.vcf)
                </span>
                <h2 className="font-bold text-base text-white mt-1">
                  Informations personnelles
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowVCardModal(false)}
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              Renseigne uniquement les infos que tu souhaites partager quand un visiteur enregistre ta fiche contact sur son téléphone.
            </p>

            <div className="space-y-2.5">
              <input
                type="text"
                value={creator.vcard?.fullName ?? creator.handle}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, fullName: e.target.value },
                  }))
                }
                placeholder="Nom complet ou nom de scène"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              {!(isPageOwner || (authUser && userOwnedSlug?.toLowerCase() === pageSlug.toLowerCase())) ? (
            <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-200">Alertes Orbitales</span>
                <span className="text-[10px] text-slate-400">Sorties &amp; dates par e-mail</span>
              </div>
              {missionJoined ? (
                <div className="text-xs font-semibold text-emerald-300">
                  ✓ Tu es inscrit aux alertes de {creator.handle} !
                </div>
              ) : (
                <form onSubmit={handleJoinMission} className="flex gap-1.5">
                  <input
                    type="email"
                    required
                    value={missionEmail}
                    onChange={(e) => setMissionEmail(e.target.value)}
                    placeholder="ton@email.com"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={missionLoading}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-100 font-bold text-xs cursor-pointer transition shrink-0 disabled:opacity-50"
                  >
                    {missionLoading ? '...' : 'S’inscrire'}
                  </button>
                </form>
              )}
            </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  value={creator.vcard?.phone || ''}
                  onChange={(e) =>
                    setCreator((prev) => ({
                      ...prev,
                      vcard: { ...prev.vcard, phone: e.target.value },
                    }))
                  }
                  placeholder="Téléphone (optionnel)"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
                <input
                  type="text"
                  value={creator.vcard?.city || ''}
                  onChange={(e) =>
                    setCreator((prev) => ({
                      ...prev,
                      vcard: { ...prev.vcard, city: e.target.value },
                    }))
                  }
                  placeholder="Ville (optionnel)"
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
              <input
                type="email"
                value={creator.vcard?.email ?? creator.epk?.bookingEmail ?? ''}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, email: e.target.value },
                  }))
                }
                placeholder="Email de contact"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <input
                type="text"
                value={creator.vcard?.organization ?? ''}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, organization: e.target.value },
                  }))
                }
                placeholder="Collectif / Label / Entreprise (optionnel)"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <textarea
                rows={2}
                value={creator.vcard?.note ?? creator.bio}
                onChange={(e) =>
                  setCreator((prev) => ({
                    ...prev,
                    vcard: { ...prev.vcard, note: e.target.value },
                  }))
                }
                placeholder="Note courte dans la fiche contact"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadVCard}
              className="w-full py-2.5 rounded-xl bg-linear-to-r from-emerald-500 to-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 active:scale-95 transition"
            >
              📥 Télécharger &amp; tester ma fiche (.vcf)
            </button>
          </div>
        </div>
      )}

      {/* PASSE VIP QR CODE PLEIN ÉCRAN (MODE NUIT / CONCERT) */}
      {showVipQrPass && (
        <VipQrModal
          handle={creator.handle}
          profileUrl={creator.profileUrl}
          onClose={() => setShowVipQrPass(false)}
        />
      )}

      {/* BANDEAU FLOTTANT POUR QUITTER L'APERÇU VISITEUR (BAS CENTRÉ, ZÉRO CHEVAUCHEMENT) */}
      {isFanPreview && (
        <button
          type="button"
          onClick={() => setIsFanPreview(false)}
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-xs shadow-[0_0_24px_rgba(34,211,238,0.65)] border border-white/60 cursor-pointer whitespace-nowrap"
        >
          ← Quitter l’aperçu fan
        </button>
      )}

      <EditorDrawer ctx={sharedDrawerCtx} />
      <AnalyticsDrawer ctx={sharedDrawerCtx} />
      <AuthAndExplorerModals ctx={sharedDrawerCtx} />
      <ProTourOverlay proTourStep={proTourStep} setProTourStep={setProTourStep} />

      {toast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 border border-cyan-400/50 text-xs font-medium text-white shadow-lg">
          ✓ {toast}
        </div>
      )}
    </main>
  );
}