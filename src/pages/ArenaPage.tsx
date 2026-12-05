import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Compass,
  Copy,
  Flame,
  PauseCircle,
  Rocket,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppState } from '../state/useAppState';
import {
  Badge,
  Button,
  Card,
  Eyebrow,
  MetricTile,
  SegmentTabs,
  cn,
} from '../components/ui/Primitives';
import {
  ANNOUNCEMENTS,
  CIRCLE_MATCH_QUESTIONS,
  COHORT_SLOTS,
  CORE_COMMITTEE,
  EXECUTIVE_CHARTER,
  MIND_NUTRIENTS_TOPICS,
  STARTUP_LAUNCH_TRACKS,
  STREAK_LADDER,
  getTierForXp,
} from '../data/interactupData';
import { downloadIcsInvite } from '../features/OnboardingModal';

type ArenaTab = 'verify-streak' | 'matchmaker' | 'committee-guilds';

const ARENA_TABS: Array<{ id: ArenaTab; label: string }> = [
  { id: 'verify-streak', label: 'Streak & Verify ID' },
  { id: 'matchmaker', label: 'Circle Matchmaker' },
  { id: 'committee-guilds', label: 'Core Committee & Guilds' },
];

export function ArenaPage(): React.JSX.Element {
  const {
    streakXp,
    addSpeakSession,
    mintedCertificates,
    addBooking,
    openOnboarding,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<ArenaTab>('verify-streak');

  // Certificate verifier state
  const [certQuery, setCertQuery] = useState('IU-2026-8412');
  const [pausedNotice, setPausedNotice] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);

  // Circle Matchmaker quiz state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [bookedSlotIds, setBookedSlotIds] = useState<string[]>([]);

  const tierInfo = useMemo(() => getTierForXp(streakXp), [streakXp]);

  const matchedCert = useMemo(() => {
    const clean = certQuery.trim().toUpperCase();
    if (!clean) return null;
    return mintedCertificates.find((c) => c.id.toUpperCase() === clean) ?? null;
  }, [certQuery, mintedCertificates]);

  const linkedInPost = useMemo(
    () =>
      `Excited to hit ${tierInfo.current.label} (${streakXp} XP) inside InteractUp’s Civic Agora! Through weekly 30-second Speak Booth sprints and non-transactional campus circles, I’ve sharpened impromptu clarity and executive poise. Verify my credential anytime on interactup.in. #InteractUp #PublicSpeaking #StudentLeadership`,
    [tierInfo.current.label, streakXp]
  );

  const handleCopyPost = async () => {
    try {
      await navigator.clipboard.writeText(linkedInPost);
      setCopiedPost(true);
      window.setTimeout(() => setCopiedPost(false), 2000);
    } catch {
      setCopiedPost(true);
    }
  };

  // Matchmaker scoring
  const matchedSlots = useMemo(() => {
    const selectedTags = new Set<string>();
    for (const q of CIRCLE_MATCH_QUESTIONS) {
      const choiceId = answers[q.id];
      const choice = q.options.find((o) => o.id === choiceId);
      if (choice) choice.tags.forEach((t) => selectedTags.add(t));
    }
    if (selectedTags.size === 0) return COHORT_SLOTS;

    const programToTag: Record<string, string> = {
      'Fluency Circle': 'fluency',
      'Connect Mixer': 'connect',
      'Startup Launch': 'startup',
      'Mind Nutrients': 'nutrients',
      'Mock Press': 'mockpress',
      'Chapter Open House': 'chapter',
    };
    return [...COHORT_SLOTS].sort((a, b) => {
      const aHit = selectedTags.has(programToTag[a.program] ?? '') ? 1 : 0;
      const bHit = selectedTags.has(programToTag[b.program] ?? '') ? 1 : 0;
      return bHit - aHit;
    });
  }, [answers]);

  return (
    <div className="container-civic space-y-10 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--color-border)] pb-6">
        <div className="max-w-3xl space-y-2.5">
          <Eyebrow dot="live">Civic Arena · Proof, Circles & Governance</Eyebrow>
          <h1 className="display-hero text-[var(--color-text)]">
            Streak Ladder, Circles &{' '}
            <span className="italic text-[var(--color-accent)]">Open Verifier.</span>
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
            Every Speak Booth take feeds your Bronze 2 → Gold 1 progression. Verify public
            certificate IDs instantaneously, match into live weekly cohorts with .ics calendar
            booking, or explore the 2026–2027 National Core Committee.
          </p>
        </div>

        <SegmentTabs
          items={ARENA_TABS}
          value={activeTab}
          onChange={setActiveTab}
          layoutId="arena-main-tab"
          ariaLabel="Arena sections"
        />
      </div>

      {/* =================================================================
          TAB 1: STREAK LADDER + PUBLIC CERTIFICATE VERIFICATION LEDGER
         ================================================================= */}
      {activeTab === 'verify-streak' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Certificate Verification Lookup */}
          <Card padding="lg" className="space-y-5 lg:col-span-6">
            <div className="space-y-1.5">
              <Eyebrow dot="live">Public Credential Ledger</Eyebrow>
              <h2 className="display-section text-[var(--color-text)]">
                Verify an InteractUp Certificate
              </h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                Enter any InteractUp certificate ID — including IDs you just minted in the 30s Speak
                Booth.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  value={certQuery}
                  onChange={(e) => setCertQuery(e.target.value)}
                  aria-label="Certificate ID"
                  placeholder="Enter ID e.g. IU-2026-8412"
                  className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] py-2.5 pr-4 pl-10 font-mono-tabular text-sm uppercase text-[var(--color-text)]"
                />
              </div>
            </div>

            {/* Quick Sample IDs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                Try live IDs:
              </span>
              {mintedCertificates.slice(0, 5).map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => setCertQuery(cert.id)}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 font-mono-tabular text-[11px] transition-colors',
                    certQuery.trim().toUpperCase() === cert.id
                      ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,var(--color-surface))] text-[var(--color-accent)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  )}
                >
                  {cert.id}
                </button>
              ))}
            </div>

            {/* Lookup Result */}
            {matchedCert ? (
              <div className="space-y-3 rounded-[16px] border border-[var(--color-accent-secondary)] bg-[color-mix(in_srgb,var(--color-accent-secondary)_7%,var(--color-surface))] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-[var(--color-accent-secondary)]">
                    <ShieldCheck className="h-4 w-4" />
                    AUTHENTIC RECORD VERIFIED
                  </span>
                  <Badge variant="verified">{matchedCert.tier}</Badge>
                </div>
                <div>
                  <h3 className="font-display text-3xl text-[var(--color-text)]">
                    {matchedCert.holderName}
                  </h3>
                  <p className="text-sm font-medium text-[var(--color-text)]">
                    {matchedCert.program}
                  </p>
                  <p className="mt-1 font-mono-tabular text-xs text-[var(--color-text-muted)]">
                    {matchedCert.campus} · Issued {matchedCert.issuedAt} · ID {matchedCert.id}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    No matching record for “{certQuery || 'empty'}”
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    Check the ID format (`IU-2026-XXXX`) or tap any verified chip above.
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Streak Ladder & LinkedIn Post Studio */}
          <Card padding="lg" className="space-y-5 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Eyebrow dot="accent">Certificate Streak System</Eyebrow>
                <h2 className="display-section mt-1 text-[var(--color-text)]">
                  {tierInfo.current.label}
                </h2>
              </div>
              <Badge variant="accent">
                <Flame className="h-3.5 w-3.5" />
                {streakXp} XP
              </Badge>
            </div>

            {/* 6-Step Ladder Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono-tabular text-xs text-[var(--color-text-muted)]">
                <span>{tierInfo.current.badgeNote}</span>
                <span>
                  {tierInfo.next
                    ? `${tierInfo.xpToNext} XP to ${tierInfo.next.label}`
                    : 'Maximum Tier Reached'}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-300"
                  style={{ width: `${tierInfo.progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-2 sm:grid-cols-6">
                {STREAK_LADDER.map((step) => {
                  const unlocked = streakXp >= step.minXp;
                  return (
                    <div
                      key={step.id}
                      className={cn(
                        'rounded-[10px] border p-2 text-center',
                        unlocked
                          ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,var(--color-surface))]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface-muted)] opacity-65'
                      )}
                    >
                      <p className="text-[11px] font-semibold text-[var(--color-text)]">
                        {step.label}
                      </p>
                      <p className="font-mono-tabular text-[10px] text-[var(--color-text-muted)]">
                        {step.minXp} XP
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Simulator Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                leftIcon={<Award className="h-4 w-4" />}
                onClick={() => {
                  setPausedNotice(false);
                  addSpeakSession({
                    prompt: 'Arena Debate Match Win',
                    category: 'Strategy & Case',
                    durationSec: 30,
                    wpm: 138,
                    fillerCount: 0,
                    peakEnergy: 0.78,
                    xpEarned: 60,
                    mode: 'simulated',
                  });
                }}
              >
                Simulate Showcase Win (+60 XP)
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<PauseCircle className="h-4 w-4" />}
                onClick={() => setPausedNotice(true)}
              >
                Pause Match (No Rank Reset)
              </Button>
            </div>

            {pausedNotice ? (
              <p className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2 text-xs text-[var(--color-text)]">
                Streak Protection active: missing a round pauses your streak safely without losing
                your {tierInfo.current.label} standing.
              </p>
            ) : null}

            {/* LinkedIn Post Copywriter */}
            <div className="space-y-2.5 border-t border-[var(--color-border)] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  LinkedIn Milestone Generator
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Copy className="h-3.5 w-3.5" />}
                  onClick={handleCopyPost}
                >
                  {copiedPost ? 'Copied!' : 'Copy Post'}
                </Button>
              </div>
              <p className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-relaxed text-[var(--color-text)]">
                {linkedInPost}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {/* =================================================================
          TAB 2: CIRCLE MATCHMAKER & LIVE COHORT BOOKING
         ================================================================= */}
      {activeTab === 'matchmaker' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <Eyebrow dot="accent">3-Step Interactive Matchmaker</Eyebrow>
            <h2 className="display-section text-[var(--color-text)]">
              Find Your Non-Transactional Circle
            </h2>
            {CIRCLE_MATCH_QUESTIONS.map((q, qi) => (
              <Card key={q.id} padding="sm" className="space-y-3">
                <p className="text-sm font-semibold text-[var(--color-text)]">
                  <span className="mr-2 font-mono-tabular text-[var(--color-accent)]">
                    0{qi + 1}.
                  </span>
                  {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                        className={cn(
                          'w-full rounded-[12px] border p-3 text-left transition-colors',
                          selected
                            ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-surface))]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:bg-[var(--color-surface-muted)]'
                        )}
                      >
                        <p className="text-xs font-semibold text-[var(--color-text)]">{opt.label}</p>
                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                          {opt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-end justify-between gap-2">
              <div>
                <Eyebrow dot="live">Live Matched Cohort Slots</Eyebrow>
                <h2 className="display-section mt-1 text-[var(--color-text)]">
                  Reserve Directly & Export .ics
                </h2>
              </div>
              <Badge variant="verified">100% Free Student Access</Badge>
            </div>

            <div className="space-y-3">
              {matchedSlots.map((slot, idx) => {
                const isBooked = bookedSlotIds.includes(slot.id);
                return (
                  <Card
                    key={slot.id}
                    variant={idx === 0 && Object.keys(answers).length > 0 ? 'accent' : 'default'}
                    padding="sm"
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={idx === 0 ? 'accent' : 'default'}>{slot.program}</Badge>
                        {idx === 0 && Object.keys(answers).length > 0 ? (
                          <Badge variant="verified">Top Match</Badge>
                        ) : null}
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--color-accent-secondary)]">
                        {slot.seatsLeft}/{slot.totalSeats} seats left
                      </span>
                    </div>
                    <div>
                      <h3 className="font-sans text-base font-bold text-[var(--color-text)]">
                        {slot.title}
                      </h3>
                      <p className="mt-0.5 font-mono-tabular text-xs text-[var(--color-text-muted)]">
                        {slot.dayTime} · {slot.mode} · Mentor: {slot.mentor}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {isBooked ? (
                        <Badge variant="verified">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Seat Reserved (+{slot.xpReward} XP)
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            addBooking({
                              kind: 'circle-slot',
                              title: slot.title,
                              contactName: 'Matched Student Builder',
                              slotDate: slot.dayTime,
                              xpReward: slot.xpReward,
                            });
                            setBookedSlotIds((prev) => [...prev, slot.id]);
                          }}
                        >
                          Reserve Instant Seat
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<CalendarPlus className="h-3.5 w-3.5" />}
                        onClick={() =>
                          downloadIcsInvite(
                            slot.title,
                            slot.dayTime,
                            `${slot.program} (${slot.mode}) mentored by ${slot.mentor}`
                          )
                        }
                      >
                        Add .ics
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* =================================================================
          TAB 3: NATIONAL CORE COMMITTEE, STARTUP LAUNCH & MIND NUTRIENTS
         ================================================================= */}
      {activeTab === 'committee-guilds' ? (
        <div className="space-y-10">
          {/* National Core Committee */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Eyebrow dot="accent">National Governance · Tenure 2026–2027</Eyebrow>
                <h2 className="display-section mt-1 text-[var(--color-text)]">
                  National Core Committee
                </h2>
              </div>
              <Button
                size="sm"
                leftIcon={<Compass className="h-4 w-4" />}
                onClick={() => openOnboarding('committee-apply')}
              >
                Apply for Chapter Lead
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {CORE_COMMITTEE.map((member) => (
                <Card key={member.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="accent">{member.role}</Badge>
                    <span className="font-mono-tabular shrink-0 whitespace-nowrap text-[11px] text-[var(--color-text-muted)]">
                      {member.tenure}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-2xl text-[var(--color-text)]">
                      {member.name}
                    </h3>
                    <p className="text-xs text-[var(--color-accent-secondary)]">{member.campus}</p>
                  </div>
                  <p className="text-xs font-medium text-[var(--color-text)]">{member.focus}</p>
                  <p className="text-sm italic text-[var(--color-text-muted)]">“{member.quote}”</p>
                </Card>
              ))}
            </div>

            <Card variant="muted" className="space-y-3">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                Executive & Volunteer Privilege Charter
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {EXECUTIVE_CHARTER.map((perk) => (
                  <p key={perk} className="flex items-start gap-2 text-sm text-[var(--color-text)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-secondary)]" />
                    <span>{perk}</span>
                  </p>
                ))}
              </div>
            </Card>
          </section>

          {/* Startup Launch & Mind Nutrients */}
          <section className="grid gap-6 lg:grid-cols-2">
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <Eyebrow dot="live">Entrepreneurship Guild</Eyebrow>
                <Rocket className="h-4 w-4 text-[var(--color-accent)]" />
              </div>
              <h3 className="font-display text-3xl text-[var(--color-text)]">Startup Launch</h3>
              <div className="space-y-3">
                {STARTUP_LAUNCH_TRACKS.map((track) => (
                  <div
                    key={track.title}
                    className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--color-text)]">{track.title}</p>
                      <Badge variant="default">{track.stage}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{track.summary}</p>
                    <p className="mt-1.5 font-mono-tabular text-[11px] text-[var(--color-accent)]">
                      {track.cadence}
                    </p>
                  </div>
                ))}
              </div>
              <Button size="sm" onClick={() => openOnboarding('startup-pitch')}>
                Submit Startup Pitch Slot
              </Button>
            </Card>

            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <Eyebrow dot>Peer Teaching Circles (6–7 Peers)</Eyebrow>
                <BookOpen className="h-4 w-4 text-[var(--color-accent-secondary)]" />
              </div>
              <h3 className="font-display text-3xl text-[var(--color-text)]">Mind Nutrients</h3>
              <div className="space-y-3">
                {MIND_NUTRIENTS_TOPICS.map((item) => (
                  <div
                    key={item.topic}
                    className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--color-text)]">{item.topic}</p>
                      <span className="font-mono-tabular text-xs text-[var(--color-accent-secondary)]">
                        {item.seats}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {item.format} · Hosted by {item.mentor}
                    </p>
                  </div>
                ))}
              </div>
              <Button size="sm" variant="secondary" onClick={() => openOnboarding('mind-nutrients')}>
                Join a Mind Nutrients Batch
              </Button>
            </Card>
          </section>

          {/* Community Announcements */}
          <section className="space-y-4">
            <Eyebrow dot="accent">Live Bulletin</Eyebrow>
            <div className="grid gap-3 md:grid-cols-3">
              {ANNOUNCEMENTS.map((ann) => (
                <MetricTile
                  key={ann.id}
                  label={`${ann.tag} · ${ann.date}`}
                  value={ann.title.split(' ').slice(0, 3).join(' ')}
                  hint={ann.detail}
                  icon={<Sparkles className="h-4 w-4" />}
                />
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* Bottom Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <span className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <Users className="h-4 w-4 text-[var(--color-accent)]" />
          All verified records and cohort bookings persist automatically in your browser session.
        </span>
        <Button size="sm" variant="secondary" onClick={() => openOnboarding('arena-bottom')}>
          Open Unified Booking Desk
        </Button>
      </div>
    </div>
  );
}

export default ArenaPage;
