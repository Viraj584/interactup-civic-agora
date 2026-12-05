import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Megaphone,
  MessageCircle,
  Sparkles,
  Trophy,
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
  cn,
} from '../components/ui/Primitives';
import { CohortSkillRadar } from '../visuals/CohortSkillRadar';
import {
  BRAND_TIERS,
  COHORT_SKILL_METRICS,
  NATIONAL_COMPETITIONS,
  WHATSAPP_PARTNER_URL,
  formatInr,
} from '../data/interactupData';

export function PartnersPage(): React.JSX.Element {
  const { addBooking } = useAppState();

  const [selectedTierId, setSelectedTierId] = useState<string>(BRAND_TIERS[0].id);
  const [campusCount, setCampusCount] = useState<number>(10);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [brandName, setBrandName] = useState('');
  const [contactName, setContactName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [objective, setObjective] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const tier = useMemo(
    () => BRAND_TIERS.find((t) => t.id === selectedTierId) ?? BRAND_TIERS[0],
    [selectedTierId]
  );

  const effectiveCampuses = Math.max(tier.campusMinimum, campusCount);
  const scaleFactor = effectiveCampuses / tier.campusMinimum;
  const estimatedBudget = Math.round((tier.basePriceInr * (0.65 + 0.35 * scaleFactor)) / 5000) * 5000;
  const estimatedImpressions = effectiveCampuses * tier.estimatedImpressionsPerCampus;
  const preVettedLeads = effectiveCampuses * tier.preVettedLeadsPerCampus;

  const downloadPartnerBrief = () => {
    const content = [
      'INTERACTUP — BRAND & CAMPUS TALENT PARTNERSHIP BRIEF',
      '====================================================',
      `Brand / Company: ${brandName || 'Partner Organization'}`,
      `Contact: ${contactName || 'Brand Lead'} (${workEmail || 'N/A'})`,
      `Selected Tier: ${tier.name}`,
      `Target Campus Chapters: ${effectiveCampuses} campuses`,
      `Estimated Investment: ${formatInr(estimatedBudget)}`,
      `Projected Student Impressions: ${estimatedImpressions.toLocaleString('en-IN')}`,
      `Pre-Vetted Gold/Silver Talent Dossiers: ${preVettedLeads.toLocaleString('en-IN')}`,
      '',
      'INCLUDED DELIVERABLES:',
      ...tier.deliverables.map((d) => `- ${d}`),
      '',
      `Campaign Notes: ${objective || 'National campus challenge & employer branding.'}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interactup-brand-brief-${tier.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record = addBooking({
      kind: 'brand-partner',
      title: `${tier.name} · ${effectiveCampuses} campuses (${brandName.trim() || 'Partner Brand'})`,
      contactName: contactName.trim() || 'Brand Lead',
      contactEmail: workEmail.trim() || undefined,
      organization: brandName.trim() || 'Partner Brand',
      slotDate: `${formatInr(estimatedBudget)} · ${preVettedLeads} vetted leads`,
      details: objective.trim() || undefined,
      xpReward: 40,
    });
    setSubmittedRef(record.id.toUpperCase());
  };

  return (
    <div className="container-civic space-y-14 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--color-border)] pb-8">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow dot="accent">Brands, Startups & Talent Studio</Eyebrow>
            <Badge variant="verified">45+ Campus Chapters · 5,000+ Vetted Builders</Badge>
          </div>
          <h1 className="display-hero text-[var(--color-text)]">
            Co-Create National{' '}
            <span className="italic text-[var(--color-accent)]">Campus Arenas.</span>
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
            Replace passive banner sponsorships with high-agency case competitions, live product
            sprints, and Mock Press showcases — reaching pre-vetted student leaders across Tier-1
            and rising Indian institutions.
          </p>
        </div>

        <Button
          size="lg"
          leftIcon={<Briefcase className="h-4 w-4" />}
          onClick={() => {
            setSubmittedRef(null);
            setDrawerOpen(true);
          }}
        >
          Launch Partner Brief
        </Button>
      </div>

      {/* Interactive Sponsorship Tier Configurator */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-3">
            {BRAND_TIERS.map((item) => {
              const active = item.id === tier.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedTierId(item.id);
                    if (campusCount < item.campusMinimum) setCampusCount(item.campusMinimum);
                  }}
                  className={cn(
                    'flex flex-col justify-between rounded-[16px] border p-4 text-left transition-colors',
                    active
                      ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-surface))]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]'
                  )}
                >
                  <div className="space-y-1.5">
                    <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-accent-secondary)]">
                      Min {item.campusMinimum} Campuses
                    </span>
                    <p className="font-sans text-base font-bold text-[var(--color-text)]">
                      {item.name}
                    </p>
                  </div>
                  <p className="mt-3 font-mono-tabular text-sm font-semibold text-[var(--color-accent)]">
                    From {formatInr(item.basePriceInr)}
                  </p>
                </button>
              );
            })}
          </div>

          <Card padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-3xl text-[var(--color-text)]">{tier.name}</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">{tier.tagline}</p>
              </div>
              <Badge variant="accent">{tier.flagshipHook}</Badge>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="brand-campuses" className="font-medium text-[var(--color-text)]">
                  Target Campus Footprint ({tier.campusMinimum}–45 chapters)
                </label>
                <span className="font-mono-tabular font-semibold text-[var(--color-accent)]">
                  {effectiveCampuses} campuses
                </span>
              </div>
              <input
                id="brand-campuses"
                type="range"
                min={tier.campusMinimum}
                max={45}
                step={1}
                value={effectiveCampuses}
                onChange={(e) => setCampusCount(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--color-accent)]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <MetricTile
                label="Est. Investment"
                value={formatInr(estimatedBudget)}
                hint="Turnkey national execution"
                accent="primary"
              />
              <MetricTile
                label="Student Reach"
                value={estimatedImpressions.toLocaleString('en-IN')}
                hint={`Across ${effectiveCampuses} campuses`}
              />
              <MetricTile
                label="Vetted Finalists"
                value={preVettedLeads.toLocaleString('en-IN')}
                hint="Opt-in Gold/Silver talent"
                accent="secondary"
              />
            </div>

            <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                Included Activation Deliverables
              </p>
              <ul className="space-y-2 text-sm text-[var(--color-text)]">
                {tier.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-secondary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                leftIcon={<Megaphone className="h-4 w-4" />}
                onClick={() => {
                  setSubmittedRef(null);
                  setDrawerOpen(true);
                }}
              >
                Request Brand Deck ({formatInr(estimatedBudget)})
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={downloadPartnerBrief}
              >
                Download ROI Brief (.txt)
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <CohortSkillRadar
            metrics={COHORT_SKILL_METRICS}
            title="Verified Talent Readiness"
            caption="Pre-hire behavioral benchmark · InteractUp Gold & Silver cohorts"
            className="h-full"
          />
        </div>
      </section>

      {/* Flagship National Competitions */}
      <section className="space-y-5">
        <div>
          <Eyebrow dot="live">Flagship Co-Branding Formats</Eyebrow>
          <h2 className="display-section mt-1 text-[var(--color-text)]">
            National Challenges & Case Sprints
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {NATIONAL_COMPETITIONS.map((comp) => (
            <Card key={comp.id} interactive className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="accent">
                    <Trophy className="h-3 w-3" />
                    {comp.format}
                  </Badge>
                  <span className="font-mono-tabular text-xs text-[var(--color-text-muted)]">
                    {comp.cadence} · {comp.participants}
                  </span>
                </div>
                <h3 className="font-sans text-xl font-bold text-[var(--color-text)]">
                  {comp.name}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {comp.summary}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-accent-secondary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {comp.sponsorOpportunity}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setObjective(`Interested in co-hosting ${comp.name}`);
                    setSubmittedRef(null);
                    setDrawerOpen(true);
                  }}
                >
                  Sponsor Track
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Brand Collaboration Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Brand Collaboration Brief"
        subtitle={`${tier.name} · ${effectiveCampuses} campuses · ${formatInr(estimatedBudget)}`}
      >
        {submittedRef ? (
          <Card variant="muted" className="space-y-4">
            <div className="flex items-center gap-2 font-semibold text-[var(--color-accent-secondary)]">
              <CheckCircle2 className="h-5 w-5" />
              Partner Brief Logged ({submittedRef})
            </div>
            <p className="text-sm text-[var(--color-text)]">
              Our National Partnerships lead will respond within 24 hours with campus calendars for{' '}
              <strong>{brandName || 'your team'}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={downloadPartnerBrief}>
                Download Brief (.txt)
              </Button>
              <a
                href={WHATSAPP_PARTNER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text)]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[var(--color-accent-secondary)]" />
                Chat Partnerships Desk
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </Card>
        ) : (
          <form onSubmit={handlePartnerSubmit} className="space-y-4">
            <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-xs">
              <p className="font-mono-tabular uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                Configured Package
              </p>
              <p className="mt-1 font-mono-tabular text-sm font-semibold text-[var(--color-text)]">
                {tier.name} · {effectiveCampuses} campuses · {formatInr(estimatedBudget)}
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">Company / Brand *</span>
              <input
                required
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. Swiggy Instamart / FinTech Studio"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">Your Name *</span>
              <input
                required
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Riya Kapoor"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">Work Email</span>
              <input
                type="email"
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="riya@company.com"
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--color-text)]">
                Campaign or Hiring Goals
              </span>
              <textarea
                rows={3}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Share product launch brief, campus hiring targets, or timeline..."
                className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
              />
            </label>

            <Button type="submit" fullWidth leftIcon={<Users className="h-4 w-4" />}>
              Submit Brand Collaboration Brief
            </Button>
          </form>
        )}
      </Drawer>
    </div>
  );
}

export default PartnersPage;
