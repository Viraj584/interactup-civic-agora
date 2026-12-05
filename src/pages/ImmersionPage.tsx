import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  MessageCircle,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useAppState } from '../state/useAppState';
import {
  Badge,
  Button,
  Card,
  Drawer,
  Eyebrow,
  MetricTile,
  SegmentTabs,
  cn,
} from '../components/ui/Primitives';
import { CohortSkillRadar } from '../visuals/CohortSkillRadar';
import {
  COHORT_SKILL_METRICS,
  IMMERSION_ARENAS,
  IMMERSION_ITINERARY,
  PEDAGOGY_STAGES,
  WHATSAPP_PARTNER_URL,
  formatInr,
  type ArenaCategory,
} from '../data/interactupData';

const RATE_PER_STUDENT_DAY = 3000;

const ARENA_FILTERS: Array<{ id: ArenaCategory | 'All'; label: string; badge: number }> = [
  { id: 'All', label: 'All Arenas', badge: IMMERSION_ARENAS.length },
  {
    id: 'Strategy & Logic',
    label: 'Strategy & Logic',
    badge: IMMERSION_ARENAS.filter((a) => a.category === 'Strategy & Logic').length,
  },
  {
    id: 'Technical & Market',
    label: 'Technical & Market',
    badge: IMMERSION_ARENAS.filter((a) => a.category === 'Technical & Market').length,
  },
  {
    id: 'Leadership & Ethics',
    label: 'Leadership & Ethics',
    badge: IMMERSION_ARENAS.filter((a) => a.category === 'Leadership & Ethics').length,
  },
];

const COHORT_STREAMS = ['Management / MBA', 'Engineering / Tech', 'Law & Policy', 'Liberal Arts'] as const;

export function ImmersionPage(): React.JSX.Element {
  const { addBooking } = useAppState();

  const [students, setStudents] = useState(40);
  const [days, setDays] = useState(4);
  const [stream, setStream] = useState<(typeof COHORT_STREAMS)[number]>('Management / MBA');
  const [arenaFilter, setArenaFilter] = useState<ArenaCategory | 'All'>('All');
  const [activeDay, setActiveDay] = useState<string>('1');
  const [proposalOpen, setProposalOpen] = useState(false);

  const [deanName, setDeanName] = useState('');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const perStudentCost = days * RATE_PER_STUDENT_DAY;
  const totalBudget = students * perStudentCost;

  const filteredArenas = useMemo(
    () =>
      arenaFilter === 'All'
        ? IMMERSION_ARENAS
        : IMMERSION_ARENAS.filter((a) => a.category === arenaFilter),
    [arenaFilter]
  );

  const dayTabs = useMemo(
    () =>
      IMMERSION_ITINERARY.map((d) => ({
        id: String(d.day),
        label: `Day ${d.day}`,
      })),
    []
  );

  const selectedDay =
    IMMERSION_ITINERARY.find((d) => String(d.day) === activeDay) ?? IMMERSION_ITINERARY[0];

  const downloadBrief = () => {
    const text = [
      'INTERACTUP — UNIVERSITY IMMERSION LAB (NEW DELHI EDITION)',
      '=========================================================',
      `Institution: ${institution || 'Partner University'}`,
      `Coordinator / Dean: ${deanName || 'Academic Lead'}`,
      `Stream Focus: ${stream}`,
      `Cohort Size: ${students} students`,
      `Duration: ${days} days`,
      `Rate: ₹3,000 / student / day (accommodation, meals, workshops, arenas & Delhi immersion)`,
      `Per-Student Estimate: ${formatInr(perStudentCost)}`,
      `Total Cohort Investment: ${formatInr(totalBudget)}`,
      '',
      '4-STAGE PEDAGOGY:',
      ...PEDAGOGY_STAGES.map((p) => `- ${p.step} ${p.title}: ${p.description}`),
      '',
      `Notes: ${notes || 'Requesting tailored IQAC / Placement Cell briefing.'}`,
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interactup-immersion-proposal-${students}x${days}d.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record = addBooking({
      kind: 'immersion-proposal',
      title: `DU Immersion · ${students} students × ${days} days (${stream})`,
      contactName: deanName.trim() || 'Academic Coordinator',
      contactEmail: email.trim() || undefined,
      organization: institution.trim() || 'Partner Institution',
      slotDate: `${days}-Day New Delhi Cohort · ${formatInr(totalBudget)}`,
      details: notes.trim() || undefined,
      xpReward: 40,
    });
    setSubmittedRef(record.id.toUpperCase());
  };

  return (
    <div className="container-civic space-y-14 py-8 sm:py-12">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--color-border)] pb-8">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow dot="live">University Immersion Lab · New Delhi Edition</Eyebrow>
            <Badge variant="verified">Designed for Deans, IQAC & Placement Cells</Badge>
          </div>
          <h1 className="display-hero text-[var(--color-text)]">
            Experiential Cohorts Inside{' '}
            <span className="italic text-[var(--color-accent)]">New Delhi.</span>
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
            A unified, natively integrated B2B academic studio — zero nested iframes, zero hidden
            pricing. Calibrate 2–7 day high-accountability leadership sprints across Management,
            Engineering, Law, and Liberal Arts cohorts.
          </p>
        </div>
        <Button
          size="lg"
          leftIcon={<FileText className="h-4 w-4" />}
          onClick={() => {
            setSubmittedRef(null);
            setProposalOpen(true);
          }}
        >
          Request Tailored Proposal
        </Button>
      </div>

      {/* Cohort Budget Estimator + 360° Skill Radar */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Card padding="lg" className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[var(--color-accent)]" />
              <Eyebrow>Live Cohort Budget Estimator</Eyebrow>
            </div>
            <h2 className="display-section text-[var(--color-text)]">
              Transparent ₹3,000 / student / day
            </h2>
            <p className="text-sm text-[var(--color-text-muted)]">
              All-inclusive institutional pricing covering curated Delhi stays, meals, external
              facilitators, 10 mind-game arenas, 360° faculty insights report, and city immersion.
            </p>
          </div>

          {/* Stream selector */}
          <div className="space-y-2">
            <span className="block font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
              Cohort Discipline Calibration
            </span>
            <div className="flex flex-wrap gap-2">
              {COHORT_STREAMS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStream(item)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                    stream === item
                      ? 'border-[var(--color-text)] bg-[var(--color-text)] text-[var(--color-surface)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="immersion-students" className="font-medium text-[var(--color-text)]">
                  Cohort Size (20–200 students)
                </label>
                <span className="font-mono-tabular font-semibold text-[var(--color-accent)]">
                  {students} students
                </span>
              </div>
              <input
                id="immersion-students"
                type="range"
                min={20}
                max={200}
                step={5}
                value={students}
                onChange={(e) => setStudents(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--color-accent)]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="immersion-days" className="font-medium text-[var(--color-text)]">
                  Immersion Duration (2–7 days)
                </label>
                <span className="font-mono-tabular font-semibold text-[var(--color-accent)]">
                  {days} days
                </span>
              </div>
              <input
                id="immersion-days"
                type="range"
                min={2}
                max={7}
                step={1}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--color-accent)]"
              />
            </div>
          </div>

          {/* Live Calculated Output */}
          <div className="grid gap-3 sm:grid-cols-3">
            <MetricTile
              label="Per Student"
              value={formatInr(perStudentCost)}
              hint={`${days} days × ₹3,000`}
            />
            <MetricTile
              label="Total Cohort"
              value={formatInr(totalBudget)}
              hint={`${students} students · ${stream}`}
              accent="primary"
            />
            <MetricTile
              label="Arenas Included"
              value={`${Math.min(10, days + 3)}/10`}
              hint="360° behavioral report"
              accent="secondary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
            <Button
              leftIcon={<FileText className="h-4 w-4" />}
              onClick={() => {
                setSubmittedRef(null);
                setProposalOpen(true);
              }}
            >
              Lock Proposal for {students} Students
            </Button>
            <Button
              variant="secondary"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={downloadBrief}
            >
              Download Budget Brief (.txt)
            </Button>
          </div>
        </Card>

        <div className="lg:col-span-5">
          <CohortSkillRadar
            metrics={COHORT_SKILL_METRICS}
            title="360° Cohort Readiness Shift"
            className="h-full"
          />
        </div>
      </section>

      {/* 4-Stage Pedagogy */}
      <section className="space-y-5">
        <div>
          <Eyebrow dot="accent">Pedagogical Architecture</Eyebrow>
          <h2 className="display-section mt-1 text-[var(--color-text)]">
            Four Stages From Classroom Theory to Executive Action
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PEDAGOGY_STAGES.map((stage) => (
            <Card key={stage.step} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tabular text-xs font-bold text-[var(--color-accent)]">
                  STAGE {stage.step}
                </span>
                <GraduationCap className="h-4 w-4 text-[var(--color-text-muted)]" />
              </div>
              <h3 className="font-sans text-lg font-bold text-[var(--color-text)]">{stage.title}</h3>
              <p className="font-mono-tabular text-[11px] text-[var(--color-accent-secondary)]">
                {stage.subtitle}
              </p>
              <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
                {stage.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 10 Curated Mind-Game Arenas */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow dot="live">10 Applied Performance Arenas</Eyebrow>
            <h2 className="display-section mt-1 text-[var(--color-text)]">
              Curated Mind Games & Simulation Labs
            </h2>
          </div>
          <SegmentTabs
            items={ARENA_FILTERS}
            value={arenaFilter}
            onChange={setArenaFilter}
            layoutId="immersion-arena-filter"
            size="sm"
            ariaLabel="Filter mind game arenas"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredArenas.map((arena) => (
            <Card key={arena.id} interactive className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--color-accent)]">
                    ARENA {arena.arenaNumber}
                  </span>
                  <Badge variant="muted">{arena.category}</Badge>
                </div>
                <h3 className="font-sans text-lg font-bold text-[var(--color-text)]">
                  {arena.name}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {arena.summary}
                </p>
              </div>
              <div className="space-y-1.5 border-t border-[var(--color-border)] pt-3 text-xs">
                <p className="text-[var(--color-text)]">
                  <strong>Outcome:</strong> {arena.outcome}
                </p>
                <div className="flex items-center justify-between font-mono-tabular text-[11px] text-[var(--color-text-muted)]">
                  <span>{arena.duration}</span>
                  <span>{arena.cohortSize}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Day 1–7 Tabbed Itinerary */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow dot>Modular 2–7 Day Progression</Eyebrow>
            <h2 className="display-section mt-1 text-[var(--color-text)]">
              Day-by-Day New Delhi Itinerary
            </h2>
          </div>
          <SegmentTabs
            items={dayTabs}
            value={activeDay}
            onChange={setActiveDay}
            layoutId="immersion-day-tab"
            size="sm"
            ariaLabel="Select immersion day"
          />
        </div>

        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <div>
              <span className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[var(--color-accent)]">
                {selectedDay.label} · {selectedDay.theme}
              </span>
              <h3 className="mt-1 font-display text-3xl text-[var(--color-text)]">
                {selectedDay.title}
              </h3>
            </div>
            <Badge variant="verified">
              <MapPin className="h-3 w-3" />
              {selectedDay.campusSite}
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                Morning Briefing
              </p>
              <p className="mt-2 text-sm text-[var(--color-text)]">{selectedDay.morningSession}</p>
            </div>
            <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                Afternoon Live Arena
              </p>
              <p className="mt-2 text-sm text-[var(--color-text)]">{selectedDay.afternoonArena}</p>
            </div>
            <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                Evening 360° Debrief
              </p>
              <p className="mt-2 text-sm text-[var(--color-text)]">{selectedDay.eveningDebrief}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--color-text-muted)]">
              <strong className="text-[var(--color-text)]">Key Deliverable:</strong>{' '}
              {selectedDay.keyDeliverable}
            </p>
            <Button
              size="sm"
              leftIcon={<Building2 className="h-4 w-4" />}
              onClick={() => {
                setSubmittedRef(null);
                setProposalOpen(true);
              }}
            >
              Customize for Your Campus
            </Button>
          </div>
        </Card>
      </section>

      {/* Institutional Proposal Drawer */}
      <Drawer
        open={proposalOpen}
        onClose={() => setProposalOpen(false)}
        title="Institutional Immersion Proposal"
        subtitle={`${students} students · ${days} days · ${formatInr(totalBudget)} estimated (${stream})`}
      >
        {submittedRef ? (
          <div className="space-y-4">
            <Card variant="muted" className="space-y-3">
              <div className="flex items-center gap-2 font-semibold text-[var(--color-accent-secondary)]">
                <CheckCircle2 className="h-5 w-5" />
                Proposal Dossier Logged ({submittedRef})
              </div>
              <p className="text-sm text-[var(--color-text)]">
                Prepared for <strong>{institution || 'your university'}</strong> ({students}{' '}
                students × {days} days = <strong>{formatInr(totalBudget)}</strong>).
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={downloadBrief}>
                  Download Brief (.txt)
                </Button>
                <a
                  href={WHATSAPP_PARTNER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text)]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[var(--color-accent-secondary)]" />
                  WhatsApp Academic Desk
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </Card>
          </div>
        ) : (
          <form onSubmit={handleProposalSubmit} className="space-y-4">
            <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-xs text-[var(--color-text)]">
              <p className="font-mono-tabular uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                Locked Estimator Summary
              </p>
              <p className="mt-1 font-mono-tabular text-sm font-semibold">
                {students} students · {days} days · {formatInr(totalBudget)} ({formatInr(perStudentCost)}/student)
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">
                Dean / Placement Officer Name *
              </span>
              <input
                required
                type="text"
                value={deanName}
                onChange={(e) => setDeanName(e.target.value)}
                placeholder="Dr. Kavita Rao"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">
                University / College Name *
              </span>
              <input
                required
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. Symbiosis Institute / Christ University"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">Institutional Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="iqac@university.edu.in"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">
                Preferred Dates & Learning Objectives
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share NAAC/NEP alignment requirements or preferred travel months..."
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <Button type="submit" fullWidth leftIcon={<Users className="h-4 w-4" />}>
              Generate Institutional Proposal
            </Button>
          </form>
        )}
      </Drawer>
    </div>
  );
}

export default ImmersionPage;
