/** Accès au stockage du navigateur : absent (SSR), bloqué ou plein, il est simplement ignoré. */
function safeStorage(getStorage: () => Storage) {
  const attempt = <T>(action: (storage: Storage) => T): T | null => {
    if (typeof window === 'undefined') return null;
    try {
      return action(getStorage());
    } catch {
      return null;
    }
  };
  return {
    get: (key: string) => attempt((storage) => storage.getItem(key)),
    set: (key: string, value: string) => void attempt((storage) => storage.setItem(key, value)),
    remove: (key: string) => void attempt((storage) => storage.removeItem(key)),
    getJson: <T>(key: string) => attempt((storage) => JSON.parse(storage.getItem(key) ?? 'null') as T | null),
    setJson: (key: string, value: unknown) =>
      void attempt((storage) => storage.setItem(key, JSON.stringify(value))),
  };
}

export const localStore = safeStorage(() => window.localStorage);
export const sessionStore = safeStorage(() => window.sessionStorage);

/** Clés déjà présentes chez les visiteurs : ne pas les renommer. */
export const storageKeys = {
  bookings: (handle: string) => `orbit-bookings-${handle}`,
  chat: (handle: string) => `orbit-chat-${handle}`,
  demoDraft: 'orb-demo-draft',
  deviceTrialUsed: 'orb-device-trial-used',
  energy: (handle: string) => `orbit-energy-${handle}`,
  energySent: (slug: string, userId?: string) => `orb-energy-sent-${slug}-${userId ?? 'anon'}`,
  followedSlugs: 'orb-following-slugs',
  loginTracked: (slug: string, userId: string) => `orb-login-tracked-${slug}-${userId}`,
  onboardingDone: (userId: string) => `orb-onboarding-completed-${userId}`,
  pageCache: (slug: string) => `orb-page-cache-${slug}`,
  pageViewed: (slug: string) => `orb-viewed-${slug}`,
  pwaInstalled: 'orb-pwa-installed',
  showOnboarding: 'orb-show-onboarding',
  siteSeconds: (slug: string) => `orb-site-seconds-${slug}`,
  trialOffered: (slug: string) => `orb-trial-offered-${slug}`,
  voterId: 'orb-voter-id',
};
