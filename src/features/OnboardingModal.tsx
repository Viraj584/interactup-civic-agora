import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppState, type BookingRecord } from '../state/useAppState';
import {
  Badge,
  Button,
  Card,
  Modal,
  SegmentTabs,
  cn,
} from '../components/ui/Primitives';
import {
  COHORT_SLOTS,
  WHATSAPP_HACKATHON_URL,
  WHATSAPP_PARTNER_URL,
} from '../data/interactupData';

type OnboardingTab = 'circle-slot' | 'immersion-proposal' | 'brand-partner' | 'campus-chapter';

export function downloadIcsInvite(title: string, dateLabel: string, description: string): void {
  const now = new Date();
  const start = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  start.setHours(19, 0, 0, 0);
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const safeText = (s: string) => s.replace(/[\r\n]+/g, '\\n').replace(/,/g, '\\,');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InteractUp//Civic Agora//EN',
    'BEGIN:VEVENT',
    `UID:interactup-${Date.now()}@interactup.in`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${safeText(`InteractUp: ${title}`)}`,
    `DESCRIPTION:${safeText(`${description} (Scheduled slot: ${dateLabel})`)}`,
    'LOCATION:InteractUp Live Studio / New Delhi',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `interactup-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const TAB_ITEMS: Array<{ id: OnboardingTab; label: string }> = [
  { id: 'circle-slot', label: 'Student Circle' },
  { id: 'immersion-proposal', label: 'College Immersion' },
  { id: 'brand-partner', label: 'Brand Partner' },
  { id: 'campus-chapter', label: 'Chapter Lead' },
];

export function OnboardingModal(): React.JSX.Element {
  const {
    onboardingOpen,
    onboardingContext,
    closeOnboarding,
    addBooking,
    bookings,
    audience,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<OnboardingTab>('circle-slot');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(COHORT_SLOTS[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (!onboardingOpen) return;
    setSubmittedRecord(null);
    const ctx = (onboardingContext ?? '').toLowerCase();
    if (ctx.includes('immersion') || audience === 'colleges') {
      setActiveTab('immersion-proposal');
    } else if (ctx.includes('brand') || ctx.includes('partner') || audience === 'brands') {
      setActiveTab('brand-partner');
    } else if (ctx.includes('chapter') || ctx.includes('committee') || audience === 'community') {
      setActiveTab('campus-chapter');
    } else {
      setActiveTab('circle-slot');
    }
  }, [onboardingOpen, onboardingContext, audience]);

  const selectedSlot =
    COHORT_SLOTS.find((slot) => slot.id === selectedSlotId) ?? COHORT_SLOTS[0];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim() || 'Guest Builder';
    const titleMap: Record<OnboardingTab, string> = {
      'circle-slot': selectedSlot.title,
      'immersion-proposal': `DU Immersion Brief (${org.trim() || 'University Cohort'})`,
      'brand-partner': `Brand Arena Collaboration (${org.trim() || 'Partner Team'})`,
      'campus-chapter': `Campus Chapter Nomination (${org.trim() || 'Campus Hub'})`,
    };

    const record = addBooking({
      kind: activeTab,
      title: titleMap[activeTab],
      contactName: cleanName,
      contactEmail: email.trim() || undefined,
      organization: org.trim() || undefined,
      slotDate: activeTab === 'circle-slot' ? selectedSlot.dayTime : '48h Coordinator Callback',
      details: notes.trim() || undefined,
      xpReward: activeTab === 'circle-slot' ? selectedSlot.xpReward : 35,
    });
    setSubmittedRecord(record);
  };

  return (
    <Modal
      open={onboardingOpen}
      onClose={closeOnboarding}
      title="Unified Cohort & Partner Desk"
      subtitle="Reserve a live speaking circle, request a Delhi Immersion brief, or launch a campus partnership — no external Google Forms required."
      maxWidth="lg"
    >
      <div className="space-y-5">
        <SegmentTabs
          items={TAB_ITEMS}
          value={activeTab}
          onChange={(next) => {
            setActiveTab(next);
            setSubmittedRecord(null);
          }}
          layoutId="onboarding-tab"
          size="sm"
          ariaLabel="Booking track"
          className="w-full"
        />

        {submittedRecord ? (
          <Card variant="muted" className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-secondary)]" />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[var(--color-text)]">
                    Reservation Logged · {submittedRecord.title}
                  </p>
                  <Badge variant="verified">+{submittedRecord.xpReward ?? 25} XP</Badge>
                </div>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Saved for <strong className="text-[var(--color-text)]">{submittedRecord.contactName}</strong>
                  {submittedRecord.organization ? ` (${submittedRecord.organization})` : ''}.{' '}
                  {submittedRecord.slotDate ? `Schedule: ${submittedRecord.slotDate}.` : ''}
                </p>
                <p className="font-mono-tabular text-xs text-[var(--color-text-muted)]">
                  Confirmation ID: {submittedRecord.id.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                leftIcon={<CalendarPlus className="h-4 w-4" />}
                onClick={() =>
                  downloadIcsInvite(
                    submittedRecord.title,
                    submittedRecord.slotDate ?? 'Upcoming Session',
                    `InteractUp Civic Agora booking for ${submittedRecord.contactName}. Ref: ${submittedRecord.id}`
                  )
                }
              >
                Download .ics Calendar Invite
              </Button>
              <a
                href={
                  activeTab === 'circle-slot' ? WHATSAPP_HACKATHON_URL : WHATSAPP_PARTNER_URL
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-muted)]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[var(--color-accent-secondary)]" />
                Connect on WhatsApp
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSubmittedRecord(null);
                  setNotes('');
                }}
              >
                Book Another
              </Button>
            </div>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'circle-slot' ? (
              <div className="space-y-2">
                <label className="block font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Select an upcoming live cohort slot
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {COHORT_SLOTS.slice(0, 4).map((slot) => {
                    const active = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={cn(
                          'rounded-[12px] border p-3 text-left transition-colors',
                          active
                            ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-surface))]'
                            : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--color-text)]">
                            {slot.program}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[var(--color-accent-secondary)]">
                            {slot.seatsLeft}/{slot.totalSeats} seats
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{slot.title}</p>
                        <p className="mt-1 font-mono-tabular text-[11px] text-[var(--color-text-muted)]">
                          {slot.dayTime}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--color-text)]">Full Name *</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Viraj Bhagat"
                  className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--color-text)]">Email / Contact</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campus.edu.in"
                  className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">
                {activeTab === 'brand-partner'
                  ? 'Company / Brand Name'
                  : 'College, University or Chapter'}
              </span>
              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder={
                  activeTab === 'brand-partner'
                    ? 'e.g. Razorpay Campus / Zerodha'
                    : 'e.g. SRCC / IIT Delhi / Christ Bengaluru'
                }
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">
                Goal or Cohort Context
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share target batch size, speaking goals, or preferred dates..."
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                Instant local confirmation + .ics calendar export
              </span>
              <Button type="submit" leftIcon={<Users className="h-4 w-4" />}>
                Confirm Reservation
              </Button>
            </div>
          </form>
        )}

        {bookings.length > 0 ? (
          <div className="border-t border-[var(--color-border)] pt-3">
            <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              Your Saved Civic Agora Reservations ({bookings.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {bookings.slice(0, 3).map((b) => (
                <Badge key={b.id} variant="muted">
                  {b.title}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

export default OnboardingModal;
