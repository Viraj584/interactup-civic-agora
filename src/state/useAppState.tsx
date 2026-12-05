import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import {
  motionStore,
  type AudienceLens,
  type StudioRoute,
  type ThemeMode,
} from './motionStore';

export const APP_STORAGE_KEY = 'interactup-civic-agora-v1';

export const VALID_ROUTES: readonly StudioRoute[] = [
  '/',
  '/speak-booth',
  '/immersion',
  '/partners',
  '/arena',
] as const;

export const VALID_AUDIENCES: readonly AudienceLens[] = [
  'students',
  'colleges',
  'brands',
  'community',
] as const;

export interface SpeakSessionRecord {
  id: string;
  prompt: string;
  category: string;
  durationSec: number;
  wpm: number;
  fillerCount: number;
  peakEnergy: number;
  xpEarned: number;
  mode: 'microphone' | 'simulated';
  createdAt: string;
}

export type NewSpeakSessionInput = Omit<SpeakSessionRecord, 'id' | 'createdAt' | 'xpEarned'> & {
  id?: string;
  createdAt?: string;
  xpEarned?: number;
};

export interface CertificateRecord {
  id: string;
  holderName: string;
  program: string;
  campus: string;
  tier: string;
  issuedAt: string;
  verified: boolean;
}

export type NewCertificateInput = Omit<CertificateRecord, 'id' | 'issuedAt' | 'verified'> & {
  id?: string;
  issuedAt?: string;
  verified?: boolean;
};

export interface BookingRecord {
  id: string;
  kind: 'circle-slot' | 'immersion-proposal' | 'brand-partner' | 'campus-chapter';
  title: string;
  contactName: string;
  contactEmail?: string;
  organization?: string;
  slotDate?: string;
  details?: string;
  xpReward?: number;
  createdAt: string;
}

export type NewBookingInput = Omit<BookingRecord, 'id' | 'createdAt'> & {
  id?: string;
  createdAt?: string;
};

interface PersistedState {
  theme: ThemeMode;
  audience: AudienceLens;
  streakXp: number;
  speakSessions: SpeakSessionRecord[];
  mintedCertificates: CertificateRecord[];
  bookings: BookingRecord[];
  selectedCampusId: string | null;
}

const DEFAULT_CERTIFICATES: CertificateRecord[] = [
  {
    id: 'IU-2026-8412',
    holderName: 'Aarav Sharma',
    program: 'Speak Booth & Civic Leadership Cohort',
    campus: 'SRCC · University of Delhi',
    tier: 'Gold 1 Fellow',
    issuedAt: '2026-02-18',
    verified: true,
  },
  {
    id: 'IU-2026-7904',
    holderName: 'Meera Nair',
    program: 'Delhi University Immersion Lab (5-Day)',
    campus: 'Hindu College · North Campus',
    tier: 'Silver 2 Strategist',
    issuedAt: '2026-01-29',
    verified: true,
  },
  {
    id: 'IU-2026-6150',
    holderName: 'Rohan Kulkarni',
    program: 'National Campus Chapter Lead',
    campus: 'IIT Delhi · Chapter Hub',
    tier: 'Gold 1 Mentor',
    issuedAt: '2026-03-04',
    verified: true,
  },
  {
    id: 'IU-2025-9301',
    holderName: 'Ananya Verma',
    program: 'Hackathon Pitch & Mind Games Arena',
    campus: 'LSR · South Campus',
    tier: 'Silver 1 Orator',
    issuedAt: '2025-11-14',
    verified: true,
  },
];

const DEFAULT_PERSISTED_STATE: PersistedState = {
  theme: 'light',
  audience: 'students',
  streakXp: 180,
  speakSessions: [],
  mintedCertificates: DEFAULT_CERTIFICATES,
  bookings: [],
  selectedCampusId: 'du-north',
};

function parseRouteFromLocation(): StudioRoute {
  if (typeof window === 'undefined') return '/';
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if ((VALID_ROUTES as readonly string[]).includes(rawPath)) {
    return rawPath as StudioRoute;
  }
  return '/';
}

function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_PERSISTED_STATE;
  try {
    const raw = window.localStorage.getItem(APP_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    const theme: ThemeMode = parsed.theme === 'dark' ? 'dark' : 'light';
    const audience: AudienceLens =
      parsed.audience && (VALID_AUDIENCES as readonly string[]).includes(parsed.audience)
        ? parsed.audience
        : 'students';
    const streakXp =
      typeof parsed.streakXp === 'number' && Number.isFinite(parsed.streakXp)
        ? Math.max(0, Math.round(parsed.streakXp))
        : DEFAULT_PERSISTED_STATE.streakXp;

    const speakSessions = Array.isArray(parsed.speakSessions)
      ? parsed.speakSessions
      : DEFAULT_PERSISTED_STATE.speakSessions;

    const storedCerts = Array.isArray(parsed.mintedCertificates)
      ? parsed.mintedCertificates
      : [];
    const seenIds = new Set<string>();
    const mergedCerts: CertificateRecord[] = [];
    for (const cert of [...storedCerts, ...DEFAULT_CERTIFICATES]) {
      if (cert && typeof cert.id === 'string' && !seenIds.has(cert.id)) {
        seenIds.add(cert.id);
        mergedCerts.push(cert);
      }
    }

    const bookings = Array.isArray(parsed.bookings)
      ? parsed.bookings
      : DEFAULT_PERSISTED_STATE.bookings;

    const selectedCampusId =
      typeof parsed.selectedCampusId === 'string' || parsed.selectedCampusId === null
        ? parsed.selectedCampusId
        : DEFAULT_PERSISTED_STATE.selectedCampusId;

    return {
      theme,
      audience,
      streakXp,
      speakSessions,
      mintedCertificates: mergedCerts,
      bookings,
      selectedCampusId,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0C0E12' : '#FAF7F1');
  }
}

export interface AppStateContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  audience: AudienceLens;
  setAudience: (lens: AudienceLens) => void;
  route: StudioRoute;
  navigate: (route: StudioRoute) => void;
  streakXp: number;
  speakSessions: SpeakSessionRecord[];
  addSpeakSession: (session: NewSpeakSessionInput) => SpeakSessionRecord;
  mintedCertificates: CertificateRecord[];
  mintCertificate: (cert: NewCertificateInput) => CertificateRecord;
  bookings: BookingRecord[];
  addBooking: (booking: NewBookingInput) => BookingRecord;
  inspect3d: boolean;
  setInspect3d: (value: boolean) => void;
  selectedCampusId: string | null;
  setSelectedCampusId: (id: string | null) => void;
  onboardingOpen: boolean;
  onboardingContext: string | null;
  openOnboarding: (context?: string) => void;
  closeOnboarding: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const initialRef = useRef<PersistedState | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadPersistedState();
  }

  const [theme, setThemeState] = useState<ThemeMode>(initialRef.current.theme);
  const [audience, setAudienceState] = useState<AudienceLens>(initialRef.current.audience);
  const [route, setRoute] = useState<StudioRoute>(() => parseRouteFromLocation());
  const [streakXp, setStreakXp] = useState<number>(initialRef.current.streakXp);
  const [speakSessions, setSpeakSessions] = useState<SpeakSessionRecord[]>(
    initialRef.current.speakSessions
  );
  const [mintedCertificates, setMintedCertificates] = useState<CertificateRecord[]>(
    initialRef.current.mintedCertificates
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(initialRef.current.bookings);
  const [inspect3d, setInspect3dState] = useState<boolean>(false);
  const [selectedCampusId, setSelectedCampusIdState] = useState<string | null>(
    initialRef.current.selectedCampusId
  );
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(false);
  const [onboardingContext, setOnboardingContext] = useState<string | null>(null);

  const lenisRef = useRef<Lenis | null>(null);

  // Sync DOM theme attributes & motionStore on theme change
  useEffect(() => {
    applyThemeToDocument(theme);
    motionStore.theme = theme;
  }, [theme]);

  // Keep motionStore synced with React route/audience/inspect3d/campus state
  useEffect(() => {
    motionStore.activeRoute = route;
  }, [route]);

  useEffect(() => {
    motionStore.activeAudience = audience;
  }, [audience]);

  useEffect(() => {
    motionStore.inspect3d = inspect3d;
  }, [inspect3d]);

  useEffect(() => {
    motionStore.selectedNodeId = selectedCampusId;
  }, [selectedCampusId]);

  // Persist core user progress & preferences to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const payload: PersistedState = {
        theme,
        audience,
        streakXp,
        speakSessions,
        mintedCertificates,
        bookings,
        selectedCampusId,
      };
      window.localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or private-mode restriction errors cleanly
    }
  }, [theme, audience, streakXp, speakSessions, mintedCertificates, bookings, selectedCampusId]);

  // Browser popstate history listener
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const next = parseRouteFromLocation();
      setRoute(next);
      motionStore.activeRoute = next;
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Global pointer NDC tracking & prefers-reduced-motion synchronization
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReducedMotion = () => {
      motionStore.reducedMotion = mediaQuery.matches;
    };
    syncReducedMotion();

    const handlePointerMove = (event: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      motionStore.pointerNdcX = (event.clientX / w) * 2 - 1;
      motionStore.pointerNdcY = -((event.clientY / h) * 2 - 1);
    };

    mediaQuery.addEventListener('change', syncReducedMotion);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      mediaQuery.removeEventListener('change', syncReducedMotion);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  // Initialize Lenis smooth scrolling when reduced motion is NOT active
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const updateNativeScrollProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      motionStore.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    if (mediaQuery.matches) {
      window.addEventListener('scroll', updateNativeScrollProgress, { passive: true });
      updateNativeScrollProgress();
      return () => {
        window.removeEventListener('scroll', updateNativeScrollProgress);
      };
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ progress, velocity }) => {
      motionStore.scrollProgress = Number.isFinite(progress) ? progress : 0;
      motionStore.scrollVelocity = Number.isFinite(velocity) ? velocity : 0;
    });

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
    motionStore.theme = nextTheme;
    applyThemeToDocument(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      motionStore.theme = next;
      applyThemeToDocument(next);
      return next;
    });
  }, []);

  const setAudience = useCallback((lens: AudienceLens) => {
    setAudienceState(lens);
    motionStore.activeAudience = lens;
    motionStore.pulseImpulse = 1;
  }, []);

  const navigate = useCallback((nextRoute: StudioRoute) => {
    const resolved: StudioRoute = (VALID_ROUTES as readonly string[]).includes(nextRoute)
      ? nextRoute
      : '/';
    setRoute(resolved);
    motionStore.activeRoute = resolved;
    motionStore.pulseImpulse = 0.85;

    if (typeof window !== 'undefined') {
      try {
        if (window.location.pathname !== resolved) {
          window.history.pushState({ route: resolved }, '', resolved);
        }
      } catch {
        // Fallback when running under restricted URL schemes
      }

      if (lenisRef.current && !motionStore.reducedMotion) {
        lenisRef.current.scrollTo(0, { duration: 0.6 });
      } else {
        window.scrollTo({
          top: 0,
          behavior: motionStore.reducedMotion ? 'auto' : 'smooth',
        });
      }
    }
  }, []);

  const addSpeakSession = useCallback((input: NewSpeakSessionInput): SpeakSessionRecord => {
    const computedXp =
      typeof input.xpEarned === 'number' && Number.isFinite(input.xpEarned)
        ? Math.max(0, Math.round(input.xpEarned))
        : Math.max(
            30,
            Math.round(
              input.durationSec * 2 +
                (input.wpm >= 105 && input.wpm <= 165 ? 25 : 12) -
                input.fillerCount * 3
            )
          );

    const record: SpeakSessionRecord = {
      id: input.id ?? `spk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      prompt: input.prompt,
      category: input.category,
      durationSec: input.durationSec,
      wpm: input.wpm,
      fillerCount: input.fillerCount,
      peakEnergy: input.peakEnergy,
      xpEarned: computedXp,
      mode: input.mode,
      createdAt: input.createdAt ?? new Date().toISOString(),
    };

    setSpeakSessions((prev) => [record, ...prev]);
    setStreakXp((prev) => prev + record.xpEarned);
    motionStore.pulseImpulse = 1;
    return record;
  }, []);

  const mintCertificate = useCallback((input: NewCertificateInput): CertificateRecord => {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const cert: CertificateRecord = {
      id: (input.id ?? `IU-2026-${randomCode}`).trim().toUpperCase(),
      holderName: input.holderName,
      program: input.program,
      campus: input.campus,
      tier: input.tier,
      issuedAt: input.issuedAt ?? new Date().toISOString().slice(0, 10),
      verified: input.verified ?? true,
    };

    setMintedCertificates((prev) => {
      const exists = prev.some((c) => c.id.toUpperCase() === cert.id);
      if (exists) {
        return prev.map((c) => (c.id.toUpperCase() === cert.id ? cert : c));
      }
      return [cert, ...prev];
    });
    setStreakXp((prev) => prev + 50);
    motionStore.pulseImpulse = 1;
    return cert;
  }, []);

  const addBooking = useCallback((input: NewBookingInput): BookingRecord => {
    const xpReward =
      typeof input.xpReward === 'number' && Number.isFinite(input.xpReward)
        ? Math.max(0, Math.round(input.xpReward))
        : 25;

    const record: BookingRecord = {
      id: input.id ?? `bkg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: input.kind,
      title: input.title,
      contactName: input.contactName,
      contactEmail: input.contactEmail,
      organization: input.organization,
      slotDate: input.slotDate,
      details: input.details,
      xpReward,
      createdAt: input.createdAt ?? new Date().toISOString(),
    };

    setBookings((prev) => [record, ...prev]);
    if (xpReward > 0) {
      setStreakXp((prev) => prev + xpReward);
    }
    motionStore.pulseImpulse = 0.9;
    return record;
  }, []);

  const setInspect3d = useCallback((value: boolean) => {
    setInspect3dState(value);
    motionStore.inspect3d = value;
  }, []);

  const setSelectedCampusId = useCallback((id: string | null) => {
    setSelectedCampusIdState(id);
    motionStore.selectedNodeId = id;
    motionStore.pulseImpulse = 0.75;
  }, []);

  const openOnboarding = useCallback((context?: string) => {
    setOnboardingContext(context ?? null);
    setOnboardingOpen(true);
  }, []);

  const closeOnboarding = useCallback(() => {
    setOnboardingOpen(false);
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      audience,
      setAudience,
      route,
      navigate,
      streakXp,
      speakSessions,
      addSpeakSession,
      mintedCertificates,
      mintCertificate,
      bookings,
      addBooking,
      inspect3d,
      setInspect3d,
      selectedCampusId,
      setSelectedCampusId,
      onboardingOpen,
      onboardingContext,
      openOnboarding,
      closeOnboarding,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      audience,
      setAudience,
      route,
      navigate,
      streakXp,
      speakSessions,
      addSpeakSession,
      mintedCertificates,
      mintCertificate,
      bookings,
      addBooking,
      inspect3d,
      setInspect3d,
      selectedCampusId,
      setSelectedCampusId,
      onboardingOpen,
      onboardingContext,
      openOnboarding,
      closeOnboarding,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
    </MotionConfig>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within an <AppStateProvider>.');
  }
  return ctx;
}
