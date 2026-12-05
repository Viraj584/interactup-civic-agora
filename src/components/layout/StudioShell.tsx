import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  Compass,
  Flame,
  MessageCircle,
  Mic,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { AudienceLens, StudioRoute } from '../../state/motionStore';
import { useAppState } from '../../state/useAppState';
import { cn } from '../ui/Primitives';

const AUDIENCE_ITEMS: ReadonlyArray<{ id: AudienceLens; label: string }> = [
  { id: 'students', label: 'Students' },
  { id: 'colleges', label: 'Colleges' },
  { id: 'brands', label: 'Brands' },
  { id: 'community', label: 'Community' },
];

const DOCK_ROUTES: ReadonlyArray<{
  route: StudioRoute;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { route: '/', label: 'Overview', mobileLabel: 'Overview', icon: Compass },
  { route: '/speak-booth', label: 'Speak Booth', mobileLabel: 'Speak', icon: Mic },
  { route: '/immersion', label: 'Immersion Lab', mobileLabel: 'Immersion', icon: Building2 },
  { route: '/partners', label: 'Brand Studio', mobileLabel: 'Brands', icon: Briefcase },
  { route: '/arena', label: 'Verify & Arena', mobileLabel: 'Arena', icon: ShieldCheck },
];

const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/LVXuFXetdjK0S8jAUXOZgh';
const WHATSAPP_DESK_URL = 'https://wa.me/918383848516';

function CivicAgoraMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="var(--color-surface)"
        stroke="var(--color-border)"
        strokeWidth="1.25"
      />
      <circle cx="16" cy="16" r="9.5" stroke="var(--color-text)" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="4.5" stroke="var(--color-accent)" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="1.75" fill="var(--color-accent)" />
      <path
        d="M16 3.5V7M16 25V28.5M3.5 16H7M25 16H28.5"
        stroke="var(--color-text)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface StudioShellProps {
  children: React.ReactNode;
}

export function StudioShell({ children }: StudioShellProps) {
  const { theme, toggleTheme, audience, setAudience, route, navigate, streakXp, openOnboarding } =
    useAppState();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Skip to main content for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--color-accent-fg)]"
      >
        Skip to content
      </a>

      {/* Top Editorial Header & Audience Lens Switcher */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-bg)_90%,transparent)] backdrop-blur-md">
        <div className="container-civic">
          <div className="flex h-15 items-center justify-between gap-2 sm:gap-4">
            {/* Wordmark */}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left shrink-0 rounded-lg py-1"
              aria-label="InteractUp Civic Agora Home"
            >
              <CivicAgoraMark />
              <div className="flex flex-col leading-none">
                <span className="font-sans text-sm font-bold tracking-[0.12em] uppercase text-[var(--color-text)]">
                  INTERACTUP
                </span>
                <span className="hidden sm:inline-block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)] mt-0.5">
                  Civic Agora
                </span>
              </div>
            </button>

            {/* Desktop 4-Audience Lens Switcher */}
            <div
              role="tablist"
              aria-label="Audience lens"
              className="hidden lg:inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1"
            >
              {AUDIENCE_ITEMS.map((item) => {
                const isActive = audience === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setAudience(item.id)}
                    className={cn(
                      'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'text-[var(--color-accent-fg)]'
                        : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="audience-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[var(--color-accent)] shadow-xs"
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/arena')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-muted)] transition-colors"
                title="View Streak XP & Arena"
              >
                <Flame className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                <span className="font-mono-tabular">{streakXp} XP</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-surface-muted)] transition-colors"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <a
                href={WHATSAPP_COMMUNITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3 sm:px-3.5 py-2 text-xs font-semibold text-[var(--color-accent-fg)] hover:brightness-110 transition-[filter,transform] active:scale-[0.98] whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Join Hackathon WA</span>
                <span className="sm:hidden">Join WA</span>
              </a>
            </div>
          </div>

          {/* Mobile & Tablet Audience Lens Strip (Zero Horizontal Overflow) */}
          <div className="lg:hidden pb-2.5">
            <div
              role="tablist"
              aria-label="Audience lens mobile"
              className="flex w-full max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1"
            >
              {AUDIENCE_ITEMS.map((item) => {
                const isActive = audience === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setAudience(item.id)}
                    className={cn(
                      'relative flex-1 min-w-0 rounded-full px-2.5 py-1.5 text-center text-xs font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'text-[var(--color-accent-fg)]'
                        : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="audience-pill-mobile"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[var(--color-accent)] shadow-xs"
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 pb-32 min-h-screen">
        {children}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] pt-12 pb-32 sm:pb-36">
        <div className="container-civic">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Mission Summary */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <CivicAgoraMark />
                <div>
                  <p className="font-sans text-sm font-bold tracking-[0.12em] uppercase">
                    INTERACTUP
                  </p>
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                    Speak Fearlessly, Lead Beyond Limits
                  </p>
                </div>
              </div>
              <p className="max-w-md text-sm text-[var(--color-text-muted)] leading-relaxed">
                India&apos;s civic-editorial public speaking, university immersion, and student
                leadership ecosystem — connecting active cohorts across Delhi University, IITs,
                and 26+ partner campuses.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-1 font-mono-tabular text-xs text-[var(--color-text)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-secondary)]" />
                  Lens: {audience}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-1 font-mono-tabular text-xs text-[var(--color-text)]">
                  Streak: {streakXp} XP
                </span>
              </div>
            </div>

            {/* Studio Routes */}
            <div className="md:col-span-3 space-y-3">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                Studio Routes
              </p>
              <ul className="space-y-2">
                {DOCK_ROUTES.map((item) => {
                  const active = route === item.route;
                  return (
                    <li key={item.route}>
                      <button
                        type="button"
                        onClick={() => navigate(item.route)}
                        className={cn(
                          'inline-flex items-center gap-2 text-sm transition-colors',
                          active
                            ? 'font-semibold text-[var(--color-accent)]'
                            : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                        )}
                      >
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Direct Channels */}
            <div className="md:col-span-4 space-y-3">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                Live Community &amp; Desk
              </p>
              <div className="flex flex-col gap-2.5">
                <a
                  href={WHATSAPP_COMMUNITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-text)] hover:border-[var(--color-accent)] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-[var(--color-accent)]" />
                    <span>Hackathon &amp; Circle WhatsApp</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--color-text-muted)]" />
                </a>

                <a
                  href={WHATSAPP_DESK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm font-medium text-[var(--color-text)] hover:border-[var(--color-accent-secondary)] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-[var(--color-accent-secondary)]" />
                    <span>Direct Advisory Desk (+91 83838 48516)</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--color-text-muted)]" />
                </a>

                <button
                  type="button"
                  onClick={() => openOnboarding('footer-cta')}
                  className="inline-flex items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-text)] hover:border-[var(--color-text-muted)] transition-colors"
                >
                  Book a Live Cohort / Chapter Intro
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)]">
            <p>© 2026 InteractUp Community — Civic Agora Reimagined</p>
            <p className="font-mono-tabular">Delhi University · Pan-India Chapters · interactup.in</p>
          </div>
        </div>
      </footer>

      {/* Bottom Floating Studio Dock with Gradient Fade Mask */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
        <div className="bg-gradient-to-t from-[var(--color-bg)] via-[color-mix(in_srgb,var(--color-bg)_82%,transparent)] to-transparent pt-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-2 sm:px-4 flex justify-center">
          <nav
            aria-label="Studio Dock"
            className="pointer-events-auto relative flex items-center justify-between sm:justify-center gap-0.5 sm:gap-1 rounded-full border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-surface)_92%,transparent)] backdrop-blur-xl p-1 sm:p-1.5 shadow-[var(--shadow-dock)] max-w-full"
          >
            {DOCK_ROUTES.map((item) => {
              const Icon = item.icon;
              const isActive = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 sm:py-2 transition-colors whitespace-nowrap',
                    isActive
                      ? 'text-[var(--color-accent-fg)]'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="dock-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--color-accent)] shadow-xs"
                    />
                  ) : null}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10 text-[10px] leading-tight sm:hidden font-medium">
                    {item.mobileLabel}
                  </span>
                  <span className="relative z-10 hidden sm:inline text-xs font-medium">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
