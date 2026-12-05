import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  MessageCircle,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppState } from '../state/useAppState';
import type { AudienceLens, StudioRoute } from '../state/motionStore';
import {
  Badge,
  Button,
  Card,
  Eyebrow,
  MetricTile,
  Modal,
  SegmentTabs,
  cn,
} from '../components/ui/Primitives';
import { ResonanceObservatory } from '../scene/ResonanceObservatory';
import {
  AUDIENCE_CONFIGS,
  CAMPUS_CHAPTERS,
  COHORT_SLOTS,
  EVENT_GALLERY,
  TESTIMONIALS,
  VERIFIED_METRICS,
  WHATSAPP_HACKATHON_URL,
  type EventGalleryItem,
  type GalleryFilter,
} from '../data/interactupData';
import { downloadIcsInvite } from '../features/OnboardingModal';

const AUDIENCE_CARDS: Array<{
  id: AudienceLens;
  route: StudioRoute;
  tag: string;
  title: string;
  description: string;
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'students',
    route: '/speak-booth',
    tag: '01 · Students & Builders',
    title: '30-Second Speak Booth & Streak',
    description:
      'Conquer stage fear with live audio telemetry, WPM & filler diagnostics, peer fluency cohorts, and verifiable Bronze-to-Gold credentials.',
    cta: 'Launch Speak Booth',
    icon: Mic,
  },
  {
    id: 'colleges',
    route: '/immersion',
    tag: '02 · Colleges, Deans & IQAC',
    title: 'Delhi University Immersion Lab',
    description:
      'Customizable 2–7 day experiential leadership cohorts starting at ₹3,000/student/day across 10 mind-game arenas and 360° debriefs.',
    cta: 'Configure Immersion',
    icon: GraduationCap,
  },
  {
    id: 'brands',
    route: '/partners',
    tag: '03 · Companies & Brands',
    title: 'National Challenges & Talent Studio',
    description:
      'Co-host STRAT-X, Nexus National Hackathon, or live brand case sprints while scouting pre-vetted student leaders across 45+ campuses.',
    cta: 'Open Brand Studio',
    icon: Briefcase,
  },
  {
    id: 'community',
    route: '/arena',
    tag: '04 · Chapters & Entrepreneurs',
    title: 'Circle Matchmaker & Core Guilds',
    description:
      'Match into Startup Launch pods, Mind Nutrients peer teaching batches, or verify credentials inside our open national ledger.',
    cta: 'Explore Arena & Verify',
    icon: Compass,
  },
];

const GALLERY_FILTERS: Array<{ id: GalleryFilter; label: string }> = [
  { id: 'All', label: 'All Archive' },
  { id: 'Debates & Mock Press', label: 'Debates & Mock Press' },
  { id: 'Hackathons', label: 'Hackathons' },
  { id: 'Workshops & Mixers', label: 'Workshops & Mixers' },
];

export function OverviewPage(): React.JSX.Element {
  const {
    audience,
    setAudience,
    navigate,
    selectedCampusId,
    setSelectedCampusId,
    openOnboarding,
  } = useAppState();

  const [slotIndex, setSlotIndex] = useState(0);
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('All');
  const [activeReel, setActiveReel] = useState<EventGalleryItem | null>(null);

  const activeConfig = AUDIENCE_CONFIGS[audience];

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlotIndex((prev) => (prev + 1) % COHORT_SLOTS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const currentSlot = COHORT_SLOTS[slotIndex];

  const selectedChapter = useMemo(
    () =>
      CAMPUS_CHAPTERS.find((c) => c.id === selectedCampusId) ?? CAMPUS_CHAPTERS[0],
    [selectedCampusId]
  );

  const filteredGallery = useMemo(
    () =>
      galleryFilter === 'All'
        ? EVENT_GALLERY
        : EVENT_GALLERY.filter((item) => item.category === galleryFilter),
    [galleryFilter]
  );

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* =================================================================
          1. ABOVE-THE-FOLD EDITORIAL HERO + 3D RESONANCE OBSERVATORY
         ================================================================= */}
      <section className="border-b border-[var(--color-border)] bg-agora-grid">
        <div className="container-civic py-8 sm:py-12 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left 6 columns: Audience-Aware Editorial Narrative */}
            <motion.div
              key={audience}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0 max-w-full space-y-6 lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <Eyebrow dot="live">{activeConfig.eyebrow}</Eyebrow>
                <Badge variant="verified" className="max-w-full whitespace-normal text-left">
                  {activeConfig.proofBadge}
                </Badge>
              </div>

              <h1 className="display-hero text-[var(--color-text)]">
                {activeConfig.headline}
                <br />
                <span className="italic text-[var(--color-accent)]">
                  {activeConfig.headlineEmphasis}
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--color-text-muted)] sm:text-[1.06rem]">
                {activeConfig.subheadline}
              </p>

              <ul className="space-y-2 text-sm text-[var(--color-text)]">
                {activeConfig.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-secondary)]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate(activeConfig.primaryCtaRoute)}
                >
                  {activeConfig.primaryCtaLabel}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => navigate(activeConfig.secondaryCtaRoute)}
                >
                  {activeConfig.secondaryCtaLabel}
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  leftIcon={<CalendarPlus className="h-4 w-4" />}
                  onClick={() => openOnboarding(`hero-${audience}`)}
                >
                  Book Live Slot
                </Button>
              </div>

              {/* Rotating Live Cohort Ticker */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                <div className="min-w-0">
                  <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-accent-secondary)]">
                    Next Open Cohort · {currentSlot.seatsLeft}/{currentSlot.totalSeats} seats left
                  </p>
                  <p className="truncate text-sm font-medium text-[var(--color-text)]">
                    {currentSlot.title} — {currentSlot.dayTime}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openOnboarding(currentSlot.id)}
                >
                  Reserve
                </Button>
              </div>
            </motion.div>

            {/* Right 6 columns: Live 3D Campus & Acoustic Resonance Observatory */}
            <div className="min-w-0 max-w-full lg:col-span-6">
              <ResonanceObservatory
                nodes={CAMPUS_CHAPTERS}
                heightClassName="h-[310px] sm:h-[370px] lg:h-[400px]"
                onSelectNode={(id) => setSelectedCampusId(id)}
                onJoinChapter={(chapter) => openOnboarding(`chapter-${chapter.id}`)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. VERIFIED SCALE STRIP (MOVED OUT OF HIDDEN MODAL)
         ================================================================= */}
      <section className="container-civic">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow dot="accent">Verified National Scale</Eyebrow>
            <h2 className="display-section mt-1 text-[var(--color-text)]">
              Proof that lives in the open, not behind a modal.
            </h2>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<ShieldCheck className="h-4 w-4" />}
            onClick={() => navigate('/arena')}
          >
            Verify Any Certificate ID
          </Button>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {VERIFIED_METRICS.map((metric) => (
            <MetricTile
              key={metric.id}
              label={metric.label}
              value={metric.value}
              delta={metric.delta}
              hint={metric.hint}
              accent={metric.accent}
            />
          ))}
        </div>
      </section>

      {/* =================================================================
          3. FOUR-AUDIENCE ECOSYSTEM PILLARS
         ================================================================= */}
      <section className="container-civic">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <Eyebrow dot>Four Audiences · One Civic Ecosystem</Eyebrow>
            <h2 className="display-section mt-1 text-[var(--color-text)]">
              Built for students to explore, colleges to trust, and brands to partner.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
            Select any pathway below to focus the 3D observatory or step directly into its
            interactive workspace.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {AUDIENCE_CARDS.map((item) => {
            const Icon = item.icon;
            const isSelected = audience === item.id;
            return (
              <Card
                key={item.id}
                variant={isSelected ? 'accent' : 'default'}
                interactive
                className="flex h-full flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-accent-secondary)]">
                      {item.tag}
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="font-sans text-lg font-bold tracking-tight text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3.5">
                  <button
                    type="button"
                    onClick={() => setAudience(item.id)}
                    className="font-mono-tabular text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  >
                    {isSelected ? 'Active Lens' : 'Focus Lens'}
                  </button>
                  <Button
                    size="sm"
                    variant={isSelected ? 'primary' : 'secondary'}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setAudience(item.id);
                      navigate(item.route);
                    }}
                  >
                    {item.cta}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          4. INTERACTIVE CAMPUS CHAPTERS & VOICES OF TRANSFORMATION
         ================================================================= */}
      <section className="container-civic">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Campus Chapters Interactive List */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <Eyebrow dot="live">45+ Campus Chapters</Eyebrow>
                <h2 className="display-section mt-1 text-[var(--color-text)]">
                  Flagship Indian Chapters
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-[var(--color-text-muted)]">
                Click any chapter to sync 3D node
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {CAMPUS_CHAPTERS.slice(0, 8).map((chapter) => {
                const active = chapter.id === selectedChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => setSelectedCampusId(chapter.id)}
                    className={cn(
                      'rounded-[14px] border p-3.5 text-left transition-colors',
                      active
                        ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-surface))]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--color-text)]">
                        {chapter.name}
                      </p>
                      <span className="font-mono-tabular shrink-0 text-xs font-medium text-[var(--color-accent)]">
                        {chapter.members}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {chapter.city} · {chapter.program}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voices of Transformation (Student, Dean, Brand) */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <Eyebrow dot="accent">Voices Across Audiences</Eyebrow>
              <h2 className="display-section mt-1 text-[var(--color-text)]">
                Real Outcomes
              </h2>
            </div>

            <div className="space-y-3">
              {TESTIMONIALS.slice(0, 3).map((item) => (
                <Card key={item.id} padding="sm" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        item.perspective === 'Academic Dean'
                          ? 'verified'
                          : item.perspective === 'Brand Partner'
                            ? 'accent'
                            : 'default'
                      }
                    >
                      {item.perspective}
                    </Badge>
                    <span className="font-mono-tabular text-[11px] text-[var(--color-accent-secondary)]">
                      {item.metricBadge}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--color-text)]">
                    “{item.quote}”
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    <strong className="text-[var(--color-text)]">{item.name}</strong> ·{' '}
                    {item.role}, {item.campusOrOrg}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          5. FILTERABLE EVENT ARCHIVE & SHOWCASES
         ================================================================= */}
      <section className="container-civic space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow dot>120+ National Showcases</Eyebrow>
            <h2 className="display-section mt-1 text-[var(--color-text)]">
              Mock Press, Debates & National Hackathons
            </h2>
          </div>
          <SegmentTabs
            items={GALLERY_FILTERS}
            value={galleryFilter}
            onChange={setGalleryFilter}
            layoutId="gallery-filter"
            size="sm"
            ariaLabel="Filter event archive"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGallery.map((item) => (
            <Card
              key={item.id}
              interactive
              className="flex h-full flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent">{item.subTag}</Badge>
                  <span className="font-mono-tabular text-xs text-[var(--color-text-muted)]">
                    {item.city} · {item.dateLabel}
                  </span>
                </div>
                <h3 className="font-sans text-lg font-bold leading-snug text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--color-text-muted)]">{item.highlight}</p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[var(--color-text-muted)]">
                  <Users className="h-3.5 w-3.5" />
                  {item.attendees}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Play className="h-3.5 w-3.5" />}
                  onClick={() => setActiveReel(item)}
                >
                  Inspect Dossier
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* =================================================================
          6. HACKATHON CHALLENGE & COMMUNITY CTA BANNER
         ================================================================= */}
      <section className="container-civic">
        <Card variant="muted" padding="lg" className="relative overflow-hidden">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent">
                  <Sparkles className="h-3 w-3" />
                  Three Rounds · ₹50,000 Prize Pool + ₹50,000 Deployment Bonus
                </Badge>
                <Badge variant="verified">
                  <Award className="h-3 w-3" />
                  Internship Opportunity
                </Badge>
              </div>
              <h2 className="display-section text-[var(--color-text)]">
                Join the InteractUp Movement & Official Hackathon Circle.
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
                Connect directly with student builders, campus chapter leads, college placement
                coordinators, and InteractUp mentors across India.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <a
                href={WHATSAPP_HACKATHON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-[var(--color-accent-fg)] transition-all hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                Join Hackathon WhatsApp
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Button
                variant="secondary"
                leftIcon={<Building2 className="h-4 w-4" />}
                onClick={() => openOnboarding('banner-cta')}
              >
                Book Live Cohort
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Event Dossier Modal */}
      <Modal
        open={Boolean(activeReel)}
        onClose={() => setActiveReel(null)}
        title={activeReel?.title ?? ''}
        subtitle={
          activeReel
            ? `${activeReel.subTag} · ${activeReel.city} · ${activeReel.dateLabel} · ${activeReel.attendees}`
            : undefined
        }
      >
        {activeReel ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[var(--color-text)]">
              {activeReel.summary}
            </p>
            <div className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                Measured Showcase Takeaways
              </p>
              <ul className="mt-2.5 space-y-2 text-sm text-[var(--color-text)]">
                {activeReel.takeaways.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-secondary)]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<CalendarPlus className="h-4 w-4" />}
                onClick={() =>
                  downloadIcsInvite(
                    `${activeReel.subTag} Practice Room`,
                    'Next Open Cohort',
                    activeReel.summary
                  )
                }
              >
                Add Practice Reminder (.ics)
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setActiveReel(null);
                  navigate('/speak-booth');
                }}
              >
                Train in Speak Booth
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default OverviewPage;
