'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnalyticsDrawer } from './components/drawers/AnalyticsDrawer';
import { EditorDrawer } from './components/drawers/EditorDrawer';
import { AuthAndExplorerModals } from './components/modals/AuthAndExplorerModals';
import { CreatorModals } from './components/modals/CreatorModals';
import { ProTourOverlay } from './components/onboarding/ProTourOverlay';
import { PlanetModal } from './components/solar/PlanetModal';
import { SolarCanvasView } from './components/solar/SolarCanvasView';
import { copyToClipboard, downloadFile } from './lib/browser';
import { buildReminderIcs, buildVCard } from './lib/contact';
import { deleteMyOrbAccount } from './lib/data/account';
import { deleteRemoteBooking, loadRemoteBookings, postRemoteBooking } from './lib/data/bookings';
import { deleteRemoteChatMessage, loadRemoteChatMessages, postRemoteChatMessage } from './lib/data/chat';
import {
  type DetailedClickAnalytics,
  loadDetailedClickAnalytics,
  loadPlanetClicks,
  recordPlanetClick,
} from './lib/data/clicks';
import { supabase } from './lib/data/client';
import {
  type OrbFollowerEntry,
  loadFollowedSlugs,
  loadFollowerCount,
  loadFollowersOfSlug,
  toggleFollowSlug,
} from './lib/data/follows';
import { joinCreatorMission, loadMissionSubscribers } from './lib/data/mission';
import {
  getUserOwnedSlug,
  isSlugAvailable,
  listPublicOrbPages,
  loadOrbPage,
  recordPageEnergy,
  recordPageView,
  saveOrbPage,
} from './lib/data/pages';
import { activateProTrial, downgradeMyOrbPlan, trackCreatorLogin } from './lib/data/plan';
import { uploadOrbMedia } from './lib/data/uploads';
import { CREATOR, INITIAL_PLANETS } from './lib/defaults';
import { buildDemoStats } from './lib/demoStats';
import { buildExplorerEntries, type ExplorerDomain, filterExplorerEntries, SUBDOMAINS_BY_DOMAIN } from './lib/explorer';
import { detectBrowserLang, getUiStrings, type SupportedLang } from './lib/i18n';
import { ensureSafeUrl, resolveMediaEmbed, parseAudioTracks, parseAvatarUrls } from './lib/media';
import { computeOrbitOffset, harmonizeOrbits } from './lib/orbits';
import {
  addLink,
  addPlanet,
  addTourDate,
  FREE_LINK_LIMIT,
  FREE_PLANET_LIMIT,
  removeLink,
  removeTourDate,
  updateLink,
  updateTourDate,
} from './lib/planetEditing';
import { MAX_PLANET_LINKS, getPlanetLinks, isBoutiquePlanet } from './lib/planets';
import { buildCrewCsv, buildStatsCsv } from './lib/reports';
import { slugify } from './lib/slug';
import { localStore, sessionStore, storageKeys } from './lib/storage';
import { drawStoryCard } from './lib/storyCard';
import { SPACE_THEMES, THEME_STYLES } from './lib/themes';
import type {
  BookingChannel,
  BookingRequest,
  ChatMessage,
  CreatorProfile,
  OrbPlan,
  OrbitShape,
  Planet,
  PlanetTheme,
  SpaceTheme,
  TourDate,
} from './lib/types';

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

/** Page ouverte depuis la vitrine /about : lecture seule, avec des statistiques fictives. */
const isAboutPreview = () =>
  new URLSearchParams(window.location.search).get('from') === 'about' || document.referrer.includes('/about');

export default function OrbitBioPage({
  pageSlug = 'home',
  initialCreator = CREATOR,
  initialPlanets = INITIAL_PLANETS,
}: OrbitBioPageProps) {
  const [creator, setCreator] = useState<CreatorProfile>(initialCreator);
  const [avatarError, setAvatarError] = useState(false);
  const [planets, setPlanets] = useState<Planet[]>(initialPlanets);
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
  const [constellationDomain, setConstellationDomain] = useState<ExplorerDomain>('all');
  const [followedSlugs, setFollowedSlugs] = useState<string[]>([]);
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [followersList, setFollowersList] = useState<OrbFollowerEntry[]>([]);
  const [constellationTab, setConstellationTab] = useState<'explore' | 'galaxy'>('explore');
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
    setIsFromAbout(isAboutPreview());
  }, [pageSlug]);
  const [isPageReady, setIsPageReady] = useState(true);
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
  const warpRef = useRef<number>(1.35);
  const introStartRef = useRef<number | null>(null);
  const slowMoActiveRef = useRef<boolean>(false);
  const slowMoFactorRef = useRef<number>(1);
  const hoveredPlanetIdRef = useRef<string | null>(null);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);
  const gravityLineRef = useRef<SVGLineElement | null>(null);
  const constellationRef = useRef<
    Array<{ x: number; y: number; alpha: number; color: string; r: number; linkPrev: boolean }>
  >([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastDrawPosRef = useRef<{ x: number; y: number } | null>(null);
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
    const saved = localStore.getJson<ChatMessage[]>(storageKeys.chat(creator.handle));
    if (Array.isArray(saved) && saved.length > 0) setChatMessages(saved);
  }, [creator.handle]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  const sendChatText = (rawText: string) => {
    const cleanText = rawText.trim();
    if (!cleanText || isFromAbout) return;
    const isCreator = canEdit && (isPageOwner || isSuperAdmin);
    const nowMsVal = Date.now();
    if (!isCreator && nowMsVal - lastChatSentRef.current < 2000) {
      triggerToast('Attends 2 secondes avant le prochain message');
      return;
    }
    lastChatSentRef.current = nowMsVal;
    const author = isCreator ? creator.handle : chatAuthor.trim() || 'Visiteur';
    postRemoteChatMessage(pageSlug, author, cleanText, isCreator).catch(() => {});
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const nextMsg: ChatMessage = { id: `msg-${nowMsVal}`, author, text: cleanText, time, isCreator };
    setChatMessages((prev) => {
      const updated = [...prev.slice(-39), nextMsg];
      localStore.setJson(storageKeys.chat(creator.handle), updated);
      return updated;
    });
    setChatInput('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    sendChatText(chatInput);
  };

  const handleDeleteChatMessage = (msgId: string) => {
    deleteRemoteChatMessage(msgId).catch(() => {});
    setChatMessages((prev) => {
      const updated = prev.filter((m) => m.id !== msgId);
      localStore.setJson(storageKeys.chat(creator.handle), updated);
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
    localStore.setJson(storageKeys.chat(creator.handle), [welcome]);
    triggerToast('Chat réinitialisé');
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const solarSystemRef = useRef<HTMLDivElement | null>(null);
  const solarSizeRef = useRef<{ w: number; h: number }>({ w: 320, h: 320 });
  const [orbitsReady, setOrbitsReady] = useState(false);
  const speedMultiplierRef = useRef<number>(speedMultiplier);
  speedMultiplierRef.current = speedMultiplier;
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
    const starCount = isMobile ? 28 : 80;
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
      const dpr = isMob ? 1 : Math.min(window.devicePixelRatio || 1, 2);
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
      if (typeof document !== 'undefined' && document.hidden) {
        animId = requestAnimationFrame(renderStars);
        return;
      }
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
            ctx.fillStyle = st.color;
            const d = st.r * 1.8;
            ctx.fillRect(st.x - st.r, st.y - st.r, d, d);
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
          angle = (angle + Math.abs(p.speed) * mult * dtFactor * keplerFactor) % (Math.PI * 2);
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
    const savedBookings = localStore.getJson<BookingRequest[]>(storageKeys.bookings(creator.handle));
    if (Array.isArray(savedBookings)) setBookings(savedBookings);
    const savedEnergy = parseInt(localStore.get(storageKeys.energy(creator.handle)) || '0', 10);
    if (savedEnergy > 0) setEnergyCount(savedEnergy);
  }, [creator.handle]);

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
      localStore.setJson(storageKeys.bookings(creator.handle), updated);
      return updated;
    });
    setBookingSender('');
    setBookingContact('');
    setBookingMessage('');
    setBookingSent(true);
    window.setTimeout(() => setBookingSent(false), 4500);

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
        let digits = rawTarget.replace(/[^0-9]/g, '');
        if (digits.length === 10 && digits.startsWith('0')) {
          digits = `33${digits.slice(1)}`;
        }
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
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(formattedBody).catch(() => {});
          }
          const igUrl = `https://ig.me/m/${encodeURIComponent(igHandle)}`;
          const opened = window.open(igUrl, '_blank', 'noopener,noreferrer');
          if (!opened) window.location.assign(igUrl);
          triggerToast(`Message copié — colle-le dans le DM @${igHandle} !`);
        }
      } else {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(formattedBody).catch(() => {});
        }
        const safeUrl = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
        const opened = window.open(safeUrl, '_blank', 'noopener,noreferrer');
        if (!opened) window.location.assign(safeUrl);
        triggerToast('Message copié & messagerie ouverte !');
      }
    } else {
      triggerToast(`Demande enregistrée pour ${creator.handle} !`);
    }
  };

  const handleUnlockPlanet = (e: React.FormEvent, planet: Planet) => {
    e.preventDefault();
    const expected = (planet.secretCode || '').trim().toLowerCase();
    const entered = secretInput.trim().toLowerCase();
    if (entered && entered === expected) {
      setUnlockedIds((prev) => ({ ...prev, [planet.id]: true }));
      setSecretInput('');
      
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
    
    window.setTimeout(() => {
      setIsWarping(false);
      const opened = window.open(safeUrl, '_blank', 'noopener,noreferrer');
      // Fallback infaillible si Safari iOS / navigateur in-app bloque window.open après délai
      if (!opened) {
        window.location.assign(safeUrl);
      }
    }, 320);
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
        const res = await saveOrbPage(meta.slug, authUser.id, newCreator, INITIAL_PLANETS);
        if (res.ok) {
          setUserOwnedSlug(meta.slug);
          setShowAuthModal(false);
          localStore.set(storageKeys.showOnboarding, '1');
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
    cloudLoadedRef.current = false;
    (async () => {
      let loadFailed = false;
      const [remotePage, remoteClicks] = await Promise.all([
        loadOrbPage(pageSlug).catch(() => {
          loadFailed = true;
          return null;
        }),
        loadPlanetClicks(pageSlug),
      ]);
      if (cancelled) return;
      if (loadFailed) {
        // Sans la version en ligne, une sauvegarde écraserait la vraie page
        setSaveStatus('error');
        triggerToast('Chargement incomplet — recharge la page avant de la modifier.');
      }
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
      cloudLoadedRef.current = !loadFailed;
      setIsPageReady(true);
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
    if (isFromAbout || (pageSlug === 'home' && !isSuperAdmin)) return;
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
      const res = await saveOrbPage(pageSlug, targetOwnerId, cleanCreator, planets);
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
  }, [authUser, isPageOwner, isSuperAdmin, pageOwnerId, creator, planets, pageSlug, isFromAbout]);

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
        const newSlug = slugify(cleanName);
        if (!newSlug) {
          triggerToast('Nom de compte réservé ou invalide pour une URL');
          return;
        }
        let finalSlug = newSlug;
        let slugAutoDisambiguated = false;
        if (!(await isSlugAvailable(finalSlug))) {
          slugAutoDisambiguated = true;
          let suffix = 2;
          while (suffix <= 99 && !(await isSlugAvailable(`${newSlug}-${suffix}`))) {
            suffix += 1;
          }
          finalSlug = `${newSlug}-${suffix}`;
        }
        localStore.set(storageKeys.showOnboarding, '1');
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
            const draft = sessionStore.getJson<{ planets?: Planet[]; visuals?: Partial<CreatorProfile> }>(
              storageKeys.demoDraft
            );
            sessionStore.remove(storageKeys.demoDraft);
            const draftPlanets =
              Array.isArray(draft?.planets) && draft.planets.length > 0 ? draft.planets : INITIAL_PLANETS;
            const newCreator: CreatorProfile = {
              ...CREATOR,
              ...draft?.visuals,
              audioTitle: '',
              audioPreviewUrl: '',
              shortName: cleanInitials,
              handle: cleanName.startsWith('@')
                ? cleanName
                : `@${cleanName.replace(/\s+/g, '')}`,
              bio: `Univers créatif de ${cleanName}`,
              profileUrl: `https://orb.bio/${finalSlug}`,
            };
            await saveOrbPage(finalSlug, activeUser.id, newCreator, draftPlanets);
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
      localStore.remove(storageKeys.followedSlugs);
      localStore.set(storageKeys.showOnboarding, '1');
      if (supabase) {
        try {
          await supabase.auth.signOut({ scope: 'local' });
        } catch {
          // Session déjà invalidée côté serveur après suppression
        }
      }
      triggerToast('Ton compte a bien été supprimé. Retour sur ORB…');
      window.setTimeout(() => {
        window.location.replace('/');
      }, 360);
    } else {
      triggerToast(res.error || 'Impossible de supprimer le compte.');
    }
  };

  const canEdit = !isFanPreview && (pageSlug === 'home' || ((isPageOwner || isSuperAdmin) && !isFromAbout));
  const canViewStats = !isFanPreview && (canEdit || isFromAbout);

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

  const deviceTrialUsed = localStore.get(storageKeys.deviceTrialUsed) === '1';
  const hasUsedTrial = Boolean(trialEndsAt) || deviceTrialUsed;

  const openProUpgrade = (reason = '') => {
    setProModalReason(reason);
    if (!hasUsedTrial && pagePlan === 'free') {
      setProModalMode('trial-offer');
    } else {
      setProModalMode('upgrade');
    }
  };

  useEffect(() => {
    const now = Date.now();
    pageLoadedAtRef.current = now;
    setNowMs(now);
    setUiLang(detectBrowserLang());
    const params = new URLSearchParams(window.location.search);
    /** Lit un paramètre à usage unique et le retire de l'adresse. */
    const consume = (name: string) => {
      if (params.get(name) !== '1') return false;
      params.delete(name);
      const query = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
      return true;
    };
    if (consume('confirmed')) {
      setEmailJustConfirmed(true);
      setAuthMode('login');
      setShowAuthModal(true);
    } else if (consume('signup')) {
      setAuthMode('signup');
      setShowAuthModal(true);
    } else if (consume('start_trial')) {
      setProModalMode('trial-offer');
    } else if (consume('upgrade')) {
      setProModalMode('upgrade');
    } else if (consume('pro_success')) {
      setPagePlan('pro');
      setProModalMode('none');
      setProTourStep(0);
      triggerToast('Bienvenue dans ORB PRO ! Toutes les options sont débloquées.');
    } else if (consume('welcome')) {
      setOnboardingStep(0);
      localStore.remove(storageKeys.showOnboarding);
    }
    if (pageSlug !== 'home' && localStore.get(storageKeys.showOnboarding) === '1') {
      setOnboardingStep(0);
    }
    const viewKey = storageKeys.pageViewed(pageSlug);
    if (!isFromAbout && !isAboutPreview() && !sessionStore.get(viewKey)) {
      sessionStore.set(viewKey, '1');
      recordPageView(pageSlug).then((v) => {
        if (typeof v === 'number' && v > 0) setPageViews(v);
      });
    }
  }, [pageSlug]);

  // Suivi du statut PRO / expiration à la connexion
  useEffect(() => {
    if (!authUser || !isPageOwner) return;
    const trackKey = storageKeys.loginTracked(pageSlug, authUser.id);
    if (sessionStore.get(trackKey)) return;
    sessionStore.set(trackKey, '1');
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

  // Proposition automatique du mois PRO gratuit après 30 minutes (1800s) d'utilisation depuis la connexion
  useEffect(() => {
    if (!authUser || !isPageOwner || hasProAccess || pagePlan !== 'free') return;
    const secondsKey = storageKeys.siteSeconds(pageSlug);
    const offeredKey = storageKeys.trialOffered(pageSlug);
    const timer = window.setInterval(() => {
      if (document.hidden || localStore.get(offeredKey) === '1') return;
      const seconds = (parseInt(localStore.get(secondsKey) || '0', 10) || 0) + 15;
      localStore.set(secondsKey, String(seconds));
      if (seconds >= 1800) {
        localStore.set(offeredKey, '1');
        setProModalMode('trial-offer');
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
        localStore.set(storageKeys.deviceTrialUsed, '1');
        setPagePlan('trial');
        setTrialEndsAt(res.trial_ends_at ?? null);
        setProModalMode('none');
        setProTourStep(0);
        triggerToast('Mois ORB PRO gratuit activé pour 30 jours !');
      } else {
        localStore.set(storageKeys.deviceTrialUsed, '1');
        setProModalReason(
          'Tu as déjà bénéficié de ton essai gratuit de 30 jours. Passe à ORB PRO dès 49 € / an (2 mois offerts).'
        );
        setProModalMode('upgrade');
      }
    } finally {
      setProActionLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStore.getJson<unknown[]>(storageKeys.followedSlugs);
    if (Array.isArray(saved)) setFollowedSlugs(saved.map((slug) => String(slug).toLowerCase()));
  }, []);

  useEffect(() => {
    if (!authUser) return;
    loadFollowedSlugs(authUser.id).then((remoteList) => {
      if (remoteList.length === 0) return;
      setFollowedSlugs((prev) => {
        const merged = Array.from(new Set([...prev, ...remoteList]));
        localStore.setJson(storageKeys.followedSlugs, merged);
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
    const savedInstalled = localStore.get(storageKeys.pwaInstalled) === '1';
    if (standaloneMedia.matches || navStandalone || savedInstalled) {
      setIsPwaInstalled(true);
      if (standaloneMedia.matches || navStandalone) {
        localStore.set(storageKeys.pwaInstalled, '1');
      }
    }
    const navRelated = navigator as Navigator & { getInstalledRelatedApps?: () => Promise<unknown[]> };
    if (typeof navRelated.getInstalledRelatedApps === 'function') {
      navRelated.getInstalledRelatedApps().then((apps) => {
        if (Array.isArray(apps) && apps.length > 0) {
          setIsPwaInstalled(true);
          localStore.set(storageKeys.pwaInstalled, '1');
        }
      }).catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setIsPwaInstalled(false);
      localStore.remove(storageKeys.pwaInstalled);
      setDeferredInstallPrompt(
        e as unknown as {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
        }
      );
    };
    const onAppInstalled = () => {
      setIsPwaInstalled(true);
      localStore.set(storageKeys.pwaInstalled, '1');
      setDeferredInstallPrompt(null);
      setShowPwaGuide(false);
      triggerToast('Appli ORB installée ✓');
    };
    const onDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        setIsPwaInstalled(true);
        localStore.set(storageKeys.pwaInstalled, '1');
      }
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
    if (localStore.get(storageKeys.onboardingDone(authUser.id)) !== '1') {
      setOnboardingStep((prev) => (prev === null ? 0 : prev));
    }
  }, [authUser, isPageOwner, pageSlug, isFromAbout]);

  useEffect(() => {
    if (drawerMode !== 'analytics' || !canViewStats) return;
    if (isFromAbout) {
      const demo = buildDemoStats(pageSlug, planets.length);
      setPageViews(demo.pageViews);
      setEnergyCount(demo.energyCount);
      setFollowerCount(demo.followerCount);
      setFollowersList(demo.followers);
      setMissionSubscribers(demo.subscribers);
      setBookings(demo.bookings);
      setPlanets((prev) => prev.map((p, idx) => ({ ...p, clicks: demo.planetClicks[idx] })));
      setDetailedAnalytics(demo.analytics);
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
      localStore.setJson(storageKeys.followedSlugs, next);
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
      localStore.setJson(storageKeys.followedSlugs, next);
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
    downloadFile(buildCrewCsv(missionSubscribers), `orb-equipage-${pageSlug}.csv`, 'text/csv;charset=utf-8;');
    triggerToast('Liste d’équipage exportée en CSV !');
  };

  const handleDeleteBooking = (bookingId: string) => {
    deleteRemoteBooking(bookingId).catch(() => {});
    setBookings((prev) => {
      const updated = prev.filter((b) => b.id !== bookingId);
      localStore.setJson(storageKeys.bookings(creator.handle), updated);
      return updated;
    });
    triggerToast('Demande supprimée');
  };

  const handleExportStatsCsv = () => {
    const now = new Date();
    const csv = buildStatsCsv({
      slug: pageSlug,
      handle: creator.handle,
      planets,
      pageViews,
      followerCount,
      energyCount,
      bookingCount: bookings.length,
      days: clickHistory7d,
      now,
    });
    downloadFile(csv, `ORB-Rapport-${pageSlug}-${now.toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    triggerToast('Rapport CSV Excel exporté ✓');
  };

  useEffect(() => {
    setHasSentEnergy(localStore.get(storageKeys.energySent(pageSlug, authUser?.id)) === '1');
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
      } else {
        let anonId = localStore.get(storageKeys.voterId);
        if (!anonId || anonId.length < 12) {
          anonId = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
          localStore.set(storageKeys.voterId, anonId);
        }
        voterKey = `anon:${anonId}`;
      }

      const storageKey = storageKeys.energySent(pageSlug, authUser?.id);
      const res = await recordPageEnergy(pageSlug, voterKey);

      if (res.alreadyVoted) {
        setHasSentEnergy(true);
        localStore.set(storageKey, '1');
        if (typeof res.energyCount === 'number') {
          setEnergyCount(res.energyCount);
        }
        triggerToast(`Tu as déjà envoyé de la force à ${creator.handle}.`);
        return;
      }

      if (!res.ok) {
        triggerToast('Envoi impossible — réessaie dans un instant.');
        return;
      }

      setHasSentEnergy(true);
      localStore.set(storageKey, '1');
      if (typeof res.energyCount === 'number') {
        setEnergyCount(res.energyCount);
      } else {
        setEnergyCount((prev) => prev + 1);
      }
      triggerToast(`⚡ Force envoyée à ${creator.handle} !`);
    } finally {
      energySendingRef.current = false;
    }
  };

  const handleOpenPlanet = (planetId: string) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(6); } catch { /* ignore */ }
    }
    if (!isFromAbout && !isAboutPreview()) {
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

  const audioTrackList = parseAudioTracks(creator.audioPreviewUrl, creator.audioTitle);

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

  const handleSetReminder = (planet: Planet) => {
    setRemindedIds((prev) => ({ ...prev, [planet.id]: true }));
    const ics = buildReminderIcs(planet, creator);
    if (ics) downloadFile(ics, `drop-${planet.id}.ics`, 'text/calendar;charset=utf-8');
    triggerToast(`Rappel activé pour "${planet.label}" !`);
  };

  const handleDownloadVCard = () => {
    const { fileName, fullName, content } = buildVCard(creator, pageSlug);
    downloadFile(content, fileName, 'text/vcard;charset=utf-8');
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
    if (!hasProAccess && planets.length >= FREE_PLANET_LIMIT) {
      openProUpgrade('La version gratuite est limitée à 4 planètes. Passe à ORB PRO pour des planètes illimitées.');
      return;
    }
    const { planets: nextPlanets, label } = addPlanet(planets, newLabel, newTheme, newOrbitChoice);
    setPlanets(nextPlanets);
    setNewLabel('');
    triggerToast(`Planète "${label}" mise en orbite !`);
  };

  const handleDeletePlanet = (planetId: string, planetLabel: string) => {
    setPlanets((prev) => harmonizeOrbits(prev.filter((item) => item.id !== planetId)));
    if (selectedPlanetId === planetId) {
      setSelectedPlanetId(null);
    }
    if (expandedLinksId === planetId) {
      setExpandedLinksId(null);
    }
    triggerToast(`Planète "${planetLabel}" supprimée`);
  };

  const editPlanet = (planetId: string, edit: (planet: Planet) => Planet) =>
    setPlanets((prev) => prev.map((planet) => (planet.id === planetId ? edit(planet) : planet)));

  const handleUpdatePlanetLink = (planetId: string, linkId: string, field: 'label' | 'url', value: string) =>
    editPlanet(planetId, (planet) => updateLink(planet, linkId, field, value));

  const handleAddPlanetLink = (planetId: string) => {
    const target = planets.find((p) => p.id === planetId);
    if (!hasProAccess && target && getPlanetLinks(target).length >= FREE_LINK_LIMIT) {
      openProUpgrade('La version gratuite est limitée à 3 liens par planète. Passe à ORB PRO pour aller jusqu’à 6 liens.');
      return;
    }
    editPlanet(planetId, (planet) => addLink(planet, hasProAccess ? MAX_PLANET_LINKS : FREE_LINK_LIMIT));
  };

  const handleRemovePlanetLink = (planetId: string, linkId: string) =>
    editPlanet(planetId, (planet) => removeLink(planet, linkId));

  const handleAddTourDate = (planetId: string) => editPlanet(planetId, addTourDate);

  const handleUpdateTourDate = (planetId: string, dateId: string, patch: Partial<TourDate>) =>
    editPlanet(planetId, (planet) => updateTourDate(planet, dateId, patch));

  const handleRemoveTourDate = (planetId: string, dateId: string) =>
    editPlanet(planetId, (planet) => removeTourDate(planet, dateId));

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
          triggerToast('Avatar sauvegardé dans le cloud ✓');
        } else {
          triggerToast(res.error || 'Échec de sauvegarde image (réessaie).');
        }
      });
    }
    triggerToast(file.type === 'image/gif' ? 'GIF animé chargé sur l’étoile !' : 'Avatar de l’étoile mis à jour !');
  };

  const avatarUrlList = parseAvatarUrls(creator.avatarUrl);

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
    () => planets.filter((p) => p.active),
    [planets]
  );

  const handleExportStoryCard = async () => {
    if (storyCardBusy) return;
    setStoryCardBusy(true);
    setStoryCardMsg(null);
    try {
      const urlText = `orb.bio/${pageSlug === 'home' ? '' : pageSlug}`;
      const canvas = drawStoryCard({ creator, planets: activePlanets, accentColor, urlText });
      const fileName = `orb-bio-carte-story-${pageSlug}.png`;
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Canvas indisponible');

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
            downloadFile(blob, fileName, 'image/png');
            setStoryCardMsg('Carte Story prête ✓');
          }
        }
      } else {
        downloadFile(blob, fileName, 'image/png');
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

  const allExplorerEntries = useMemo(
    () => buildExplorerEntries({ pageSlug, planets, satellites: creator.satellites || [], pages: remoteCreators }),
    [pageSlug, planets, creator.satellites, remoteCreators]
  );
  const constellationEntries = useMemo(
    () =>
      filterExplorerEntries(allExplorerEntries, {
        domain: constellationDomain,
        subdomain: constellationSubdomain,
        query: constellationQuery,
        followedSlugs,
      }),
    [allExplorerEntries, constellationDomain, constellationSubdomain, constellationQuery, followedSlugs]
  );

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

  const sharedUiCtx = {
    pageSlug, creator, setAvatarError, authUser, authChecked, showAuthModal, setShowAuthModal, onboardingStep, proTourStep, dismissedHomeWelcome, setDismissedHomeWelcome, isPageReady, isListView, setIsListView, setShowCreatorModal, nowMs, parallaxRef, unlockedIds, hoveredHud, setHoveredHud, avatarAuraColor, notePhase, starFlash, slowMoActiveRef, hoveredPlanetIdRef, hoveredPlanetId, setHoveredPlanetId, gravityLineRef, solarSystemRef, orbitsReady, planetRefs, hasProAccess, handleOpenPlanet, notesList, normalizedAvatarUrl, hasValidAvatar, spaceStyle, accentColor, activeNote, bpmSeconds, activePlanets, boutiquePlanets, setPlanets, setSelectedPlanetId, remindedIds, bookingSender, setBookingSender, bookingContact, setBookingContact, bookingType, setBookingType, bookingMessage, setBookingMessage, bookingSent, secretInput, setSecretInput, triggerToast, handleSubmitBooking, handleUnlockPlanet, handleWarpToUrl, canEdit, handleSetReminder, selectedPlanet, setCreator, userOwnedSlug, followerCount, storyCardBusy, storyCardMsg, isPwaInstalled, showPwaGuide, missionEmail, setMissionEmail, missionJoined, missionLoading, isFanPreview, setIsFanPreview, showCreatorModal, isEditingEpk, setIsEditingEpk, showVCardModal, setShowVCardModal, pagePlan, ui, showQrCode, isPlayingAudio, showEpkModal, setShowEpkModal, showVipQrPass, setShowVipQrPass, energyCount, hasSentEnergy, botHoneypot, setBotHoneypot, isPageOwner, handleSignOut, handleDowngradeToFree, handleDeleteAccount, isLifetimePro, handleInstallPwaClick, handleJoinMission, handleSendForce, handleToggleAudio, handleDownloadVCard, handleShareProfile, handleCopyUrl, handleExportStoryCard, THEME_ENTRIES, SPACE_THEME_ENTRIES, planets, patchPlanet, setAuthMode, saveStatus, importBioUrl, setImportBioUrl, importBioLoading, setImportBioLoading, drawerMode, setDrawerMode, speedMultiplier, setSpeedMultiplier, newLabel, setNewLabel, newTheme, setNewTheme, newOrbitChoice, setNewOrbitChoice, expandedLinksId, setExpandedLinksId, expandedDatesId, setExpandedDatesId, isAvatarListOpen, setIsAvatarListOpen, isAudioListOpen, setIsAudioListOpen, setIsPlayingAudio, setIsAudioOpen, setAvatarIdx, setTrackIdx, audioBlobUrlRef, setChatMessages, openProUpgrade, handleAudioFileChange, handleAddPlanet, handleDeletePlanet, handleUpdatePlanetLink, handleAddPlanetLink, handleRemovePlanetLink, handleAddTourDate, handleUpdateTourDate, handleRemoveTourDate, handleAvatarFileChange, isFromAbout, followedSlugs, followersList, missionSubscribers, pageViews, detailedAnalytics, clickHistory7d, isAdmin, isFocusMode, isAudioOpen, trackIdx, bookings, isChatOpen, setIsChatOpen, chatAuthor, setChatAuthor, chatInput, setChatInput, chatMessages, chatEndRef, sendChatText, handleSendChat, handleDeleteChatMessage, handleClearChat, canViewStats, trialDaysLeft, hasUsedTrial, handleToggleFollowSlugTarget, handleExportMissionCsv, handleDeleteBooking, handleExportStatsCsv, audioTrackList, normalizedAudioUrl, activeAudioMedia, activeTrackTitle, totalClicks, sortedAnalyticsPlanets, clicksLast7dTotal, authEmail, setAuthEmail, authPassword, setAuthPassword, authPasswordConfirm, setAuthPasswordConfirm, authAccountName, setAuthAccountName, authInitials, setAuthInitials, authMode, emailJustConfirmed, authLoading, setOnboardingStep, showConstellationModal, setShowConstellationModal, constellationQuery, setConstellationQuery, constellationDomain, setConstellationDomain, constellationTab, setConstellationTab, galaxyZoom, setGalaxyZoom, galaxyPan, setGalaxyPan, galaxyDragRef, constellationSubdomain, setConstellationSubdomain, proModalMode, setProModalMode, proModalReason, proBillingCycle, setProBillingCycle, proActionLoading, uiLang, handleAuthSubmit, handleStartProCheckout, handleActivateTrial, SUBDOMAINS_BY_DOMAIN, constellationEntries, handleRandomCreator,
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

      <SolarCanvasView ctx={sharedUiCtx} />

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

      <PlanetModal ctx={sharedUiCtx} />
      <CreatorModals ctx={sharedUiCtx} />
      <EditorDrawer ctx={sharedUiCtx} />
      <AnalyticsDrawer ctx={sharedUiCtx} />
      <AuthAndExplorerModals ctx={sharedUiCtx} />
      <ProTourOverlay proTourStep={proTourStep} setProTourStep={setProTourStep} />

      {toast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 border border-cyan-400/50 text-xs font-medium text-white shadow-lg">
          ✓ {toast}
        </div>
      )}
    </main>
  );
}