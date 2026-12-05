import type { AudienceLens, StudioRoute } from '../state/motionStore';

export const WHATSAPP_HACKATHON_URL = 'https://chat.whatsapp.com/LVXuFXetdjK0S8jAUXOZgh';
export const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0';
export const WHATSAPP_PARTNER_URL = 'https://wa.me/918383848516';

export interface AudienceConfig {
  id: AudienceLens;
  shortLabel: string;
  label: string;
  eyebrow: string;
  headline: string;
  headlineEmphasis: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaRoute: StudioRoute;
  secondaryCtaLabel: string;
  secondaryCtaRoute: StudioRoute;
  proofBadge: string;
  bullets: readonly [string, string, string];
  focusMetricLabel: string;
  focusMetricValue: string;
}

export const AUDIENCE_CONFIGS: Record<AudienceLens, AudienceConfig> = {
  students: {
    id: 'students',
    shortLabel: 'Students',
    label: 'Students & Young Builders',
    eyebrow: 'AUDIENCE 01 · SPEAK BOOTH & FLUENCY CIRCLES',
    headline: 'Speak Fearlessly,',
    headlineEmphasis: 'Lead Beyond Limits.',
    subheadline:
      'Practice 30-second impromptu defense inside live audio rooms, join 4–8 peer speaking circles across 45+ campuses, and climb the verified Bronze-to-Gold leadership ladder.',
    primaryCtaLabel: 'Launch 30s Speak Booth',
    primaryCtaRoute: '/speak-booth',
    secondaryCtaLabel: 'Match Your Circle',
    secondaryCtaRoute: '/arena',
    proofBadge: '98% Anxiety Reduction · 5,000+ Student Builders',
    bullets: [
      '30-second Speak Booth with live acoustic pacing, WPM & filler-word telemetry',
      'Small-cohort Fluency Batches & Connect Circle Mixers (max 4–8 peers)',
      'Mint verified InteractUp credentials linked directly to Streak XP & LinkedIn',
    ],
    focusMetricLabel: 'Weekly Active Orators',
    focusMetricValue: '5,000+',
  },
  colleges: {
    id: 'colleges',
    shortLabel: 'Colleges',
    label: 'Colleges, Deans & IQAC Cells',
    eyebrow: 'AUDIENCE 02 · UNIVERSITY IMMERSION LAB',
    headline: 'Applied Leadership',
    headlineEmphasis: 'Inside Delhi University.',
    subheadline:
      'Transform academic cohorts across Management, Engineering, Law, and Liberal Arts through 2–7 day high-stakes Mind-Game simulations hosted with DU faculty & industry mentors.',
    primaryCtaLabel: 'Configure Immersion',
    primaryCtaRoute: '/immersion',
    secondaryCtaLabel: 'Inspect 10 Mind Arenas',
    secondaryCtaRoute: '/immersion',
    proofBadge: '₹3,000 / Student / Day · NAAC & NEP-Aligned Outcomes',
    bullets: [
      'Transparent ₹3,000/student/day cohort estimator for 20–200 students (2–7 days)',
      '10 experiential Mind-Game Arenas from The Sealed Brief to Blind Commander',
      '360° behavioral observation rubric & placement-cell readiness dossiers',
    ],
    focusMetricLabel: 'Placement Readiness Lift',
    focusMetricValue: '+41%',
  },
  brands: {
    id: 'brands',
    shortLabel: 'Brands',
    label: 'Brands, Startups & Talent Teams',
    eyebrow: 'AUDIENCE 03 · NATIONAL CHALLENGES & TALENT STUDIO',
    headline: 'Co-Create National',
    headlineEmphasis: 'Campus Case Arenas.',
    subheadline:
      'Sponsor flagship hackathons, case championships, and live Mock Press showcases across Tier-1 Indian institutions while scouting pre-vetted, high-agency builders.',
    primaryCtaLabel: 'Explore Brand Tiers',
    primaryCtaRoute: '/partners',
    secondaryCtaLabel: 'Inspect Cohort Skills',
    secondaryCtaRoute: '/partners',
    proofBadge: '120+ National Showcases · 45+ Campus Chapters',
    bullets: [
      'Flagship formats: STRAT-X, Nexus National Hackathon, Signal & Network to Net Worth',
      'Direct hiring access to verified Gold & Silver cohort leaders across India',
      'Turnkey campus activations with live telemetry, case dossiers & brand briefs',
    ],
    focusMetricLabel: 'National Campus Reach',
    focusMetricValue: '15,000+',
  },
  community: {
    id: 'community',
    shortLabel: 'Community',
    label: 'Chapter Leads & Peer Mentors',
    eyebrow: 'AUDIENCE 04 · CIVIC AGORA CHAPTER NETWORK',
    headline: 'Anchor a Chapter,',
    headlineEmphasis: 'Shape Campus Culture.',
    subheadline:
      'Lead city mixers, moderate Mock Press debates, teach peer-led Mind Nutrients labs, and govern InteractUp’s 45+ campus guild alongside the 2026–2027 National Core Committee.',
    primaryCtaLabel: 'Open Arena & Chapters',
    primaryCtaRoute: '/arena',
    secondaryCtaLabel: 'Verify Certificate ID',
    secondaryCtaRoute: '/arena',
    proofBadge: '45+ Active Campus Hubs · 15,000+ Peer Connections',
    bullets: [
      'Chapter Playbooks for Debate Labs, Mock Press Showcases & Founder Demo Days',
      'Executive Volunteer & National Core Committee (Tenure 2026–2027) governance',
      'Instant certificate verification lookup & peer-teaching Mind Nutrients circles',
    ],
    focusMetricLabel: 'Verified Peer Bonds',
    focusMetricValue: '15,000+',
  },
};

export interface CampusChapter {
  id: string;
  name: string;
  city: string;
  members: number;
  program: string;
  highlightFor: AudienceLens;
  lead: string;
  foundedYear: number;
  state: string;
  nextMeetup: string;
}

export const CAMPUS_CHAPTERS: CampusChapter[] = [
  {
    id: 'du-north',
    name: 'Delhi University North Campus',
    city: 'New Delhi',
    state: 'Delhi NCR',
    members: 680,
    program: 'Civic Speaking, Mock Press & DU Immersion Host Hub',
    highlightFor: 'students',
    lead: 'Megha Sharma',
    foundedYear: 2023,
    nextMeetup: 'Wed 7:00 PM IST · Arts Faculty Lawns & Studio',
  },
  {
    id: 'srcc-delhi',
    name: 'SRCC · University of Delhi',
    city: 'New Delhi',
    state: 'Delhi NCR',
    members: 520,
    program: 'STRAT-X Case Labs & Market Pulse Simulation',
    highlightFor: 'colleges',
    lead: 'Aarav Sharma',
    foundedYear: 2023,
    nextMeetup: 'Thu 5:30 PM IST · Seminar Room 02',
  },
  {
    id: 'iit-delhi',
    name: 'IIT Delhi',
    city: 'New Delhi',
    state: 'Delhi NCR',
    members: 490,
    program: 'Nexus National Hackathon & Digital Tech Sprint',
    highlightFor: 'brands',
    lead: 'Rohan Kulkarni',
    foundedYear: 2024,
    nextMeetup: 'Sat 4:00 PM IST · LHC Innovation Pod',
  },
  {
    id: 'iim-kozhikode',
    name: 'IIM Kozhikode',
    city: 'Kozhikode',
    state: 'Kerala',
    members: 340,
    program: 'The Sealed Brief & Executive Negotiation Arena',
    highlightFor: 'colleges',
    lead: 'Devika Menon',
    foundedYear: 2024,
    nextMeetup: 'Fri 6:30 PM IST · Management Syndicate Hall',
  },
  {
    id: 'christ-blr',
    name: 'Christ University',
    city: 'Bengaluru',
    state: 'Karnataka',
    members: 460,
    program: 'Fluency Circles & Speak Booth Peer Pods',
    highlightFor: 'students',
    lead: 'Kabir Deshmukh',
    foundedYear: 2024,
    nextMeetup: 'Sat 5:00 PM IST · Central Block Commons',
  },
  {
    id: 'symbiosis-pune',
    name: 'Symbiosis International',
    city: 'Pune',
    state: 'Maharashtra',
    members: 410,
    program: 'AdMack Brand Sprint & Network to Net Worth',
    highlightFor: 'brands',
    lead: 'Ishita Joshi',
    foundedYear: 2024,
    nextMeetup: 'Sun 5:30 PM IST · Viman Nagar Studio',
  },
  {
    id: 'nmims-mumbai',
    name: 'NMIMS Mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    members: 445,
    program: 'Startup Launchpad Demo & Sponsor Pitch Nights',
    highlightFor: 'brands',
    lead: 'Siddharth Rao',
    foundedYear: 2024,
    nextMeetup: 'Sat 6:00 PM IST · Juhu Civic Forum',
  },
  {
    id: 'nit-trichy',
    name: 'NIT Trichy',
    city: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    members: 365,
    program: 'The Final Code & Build Under Pressure Chapter',
    highlightFor: 'community',
    lead: 'Pranav Subramanian',
    foundedYear: 2025,
    nextMeetup: 'Thu 8:00 PM IST · Orion Hall',
  },
  {
    id: 'ashoka-sonipat',
    name: 'Ashoka University',
    city: 'Sonipat',
    state: 'Haryana NCR',
    members: 310,
    program: 'Leadership Ethics & Parliamentary Mock Press',
    highlightFor: 'colleges',
    lead: 'Zoya Siddiqui',
    foundedYear: 2024,
    nextMeetup: 'Wed 6:00 PM IST · AC02 Atrium',
  },
  {
    id: 'st-xaviers-kol',
    name: "St. Xavier's College",
    city: 'Kolkata',
    state: 'West Bengal',
    members: 390,
    program: 'The Spotlight Arena & Eastern Oratory Guild',
    highlightFor: 'community',
    lead: 'Anirban Sen',
    foundedYear: 2024,
    nextMeetup: 'Fri 5:00 PM IST · Park Street Courtyard',
  },
  {
    id: 'bits-pilani',
    name: 'BITS Pilani',
    city: 'Pilani',
    state: 'Rajasthan',
    members: 430,
    program: 'Founder Demo Day & Signal Strategy Sprint',
    highlightFor: 'students',
    lead: 'Nikhil Agrawal',
    foundedYear: 2025,
    nextMeetup: 'Sun 7:00 PM IST · NAB Auditorium Annex',
  },
  {
    id: 'bhu-varanasi',
    name: 'BHU Varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    members: 380,
    program: 'Mind Nutrients Peer Teaching & Civic Fluency',
    highlightFor: 'community',
    lead: 'Priyanshi Tiwari',
    foundedYear: 2025,
    nextMeetup: 'Tue 6:30 PM IST · Malaviya Bhawan Lawn',
  },
];

export interface VerifiedMetric {
  id: string;
  value: string;
  label: string;
  delta: string;
  hint: string;
  accent: 'default' | 'primary' | 'secondary';
}

export const VERIFIED_METRICS: VerifiedMetric[] = [
  {
    id: 'builders',
    value: '5,000+',
    label: 'Active Student Builders',
    delta: '45+ Campuses',
    hint: 'Peer-mentored cohorts across DU, IITs, IIMs, NITs & liberal arts hubs',
    accent: 'default',
  },
  {
    id: 'anxiety',
    value: '98%',
    label: 'Anxiety Reduction',
    delta: 'Verified Survey',
    hint: 'Measured after 4 structured 30-second Speak Booth & Circle sessions',
    accent: 'secondary',
  },
  {
    id: 'showcases',
    value: '120+',
    label: 'National Showcases',
    delta: 'Live Arenas',
    hint: 'Mock Press briefings, STRAT-X case finals & hackathon demo stages',
    accent: 'primary',
  },
  {
    id: 'connections',
    value: '15,000+',
    label: 'Peer Connections',
    delta: 'Cross-Campus',
    hint: 'Collaborative friendships formed in Connect Circle Mixers & guilds',
    accent: 'default',
  },
  {
    id: 'immersion-rate',
    value: '₹3,000',
    label: 'Immersion / Day',
    delta: '2–7 Days · DU',
    hint: 'All-inclusive academic immersion lab rate per student per day',
    accent: 'primary',
  },
];

export type SpeakPromptCategory =
  | 'Strategy & Case'
  | 'Mock Press'
  | 'Founder Pitch'
  | 'Campus & Ethics';

export interface SpeakPromptItem {
  id: string;
  category: SpeakPromptCategory;
  title: string;
  prompt: string;
  contextHint: string;
  targetStructure: string;
}

export const SPEAK_PROMPTS: SpeakPromptItem[] = [
  {
    id: 'sp-1',
    category: 'Strategy & Case',
    title: 'Zero-Budget Campus Launch',
    prompt:
      'Your college fest just lost its title sponsor 48 hours before opening day. How do you restructure the experience and protect student turnout without cutting flagship competitions?',
    contextHint: 'Anchor on one immediate partner pivot, one student incentive, and one transparent comms decision.',
    targetStructure: 'Triage → Pivot → Proof in 30s',
  },
  {
    id: 'sp-2',
    category: 'Strategy & Case',
    title: 'Tier-2 EdTech Retention Fix',
    prompt:
      'A skills platform sees 70% drop-off after Day 3 of onboarding among first-year engineering students. Propose one behavioral loop that replaces passive video watching.',
    contextHint: 'Contrast passive lectures against small peer accountability cohorts.',
    targetStructure: 'Diagnosis → Loop → Metric',
  },
  {
    id: 'sp-3',
    category: 'Strategy & Case',
    title: 'Metro EV Last-Mile Pricing',
    prompt:
      'You are advising a campus shuttle startup outside Delhi University North Campus. Should you charge ₹15 per ride or ₹299 per month? Defend your unit economics.',
    contextHint: 'Cite daily round-trip frequency and peak-hour predictability.',
    targetStructure: 'Thesis → Unit Math → Risk',
  },
  {
    id: 'sp-4',
    category: 'Mock Press',
    title: 'AI Placement Screening Backlash',
    prompt:
      'You represent the Dean of Placements after students protested an automated AI video-interview screener. Deliver a 30-second press statement restoring trust.',
    contextHint: 'Acknowledge concern first, introduce human audit rights, and commit to a firm timeline.',
    targetStructure: 'Empathy → Action → Deadline',
  },
  {
    id: 'sp-5',
    category: 'Mock Press',
    title: 'Fintech Outage on Fee Deadline',
    prompt:
      'A UPI payment gateway used by 18,000 university applicants stalled for 90 minutes before midnight deadline. Address anxious parents and reporters live.',
    contextHint: 'Lead with deadline extension confirmation before explaining technical root cause.',
    targetStructure: 'Relief → Facts → Next Update',
  },
  {
    id: 'sp-6',
    category: 'Mock Press',
    title: 'Hostel Curfew Policy Townhall',
    prompt:
      'As Student Union President, answer a pointed reporter question on why safety protocols should modernize without restricting late-evening library and lab access.',
    contextHint: 'Frame safety infrastructure around shuttle lighting and digital check-in rather than lockouts.',
    targetStructure: 'Reframe → Proposal → Consensus',
  },
  {
    id: 'sp-7',
    category: 'Founder Pitch',
    title: 'Peer Micro-Tutoring Network',
    prompt:
      'Pitch a peer-led micro-cohort platform where senior students monetize 4-person exam and interview prep sprints for ₹199 per session.',
    contextHint: 'State the painful status quo, the 4-person magic ratio, and early campus traction.',
    targetStructure: 'Hook → Wedge → Traction',
  },
  {
    id: 'sp-8',
    category: 'Founder Pitch',
    title: 'Campus Surplus Food Logistics',
    prompt:
      'You built a real-time mess & canteen surplus router connecting 12 hostel kitchens to local shelters within 40 minutes. Win over an impact angel investor in 30 seconds.',
    contextHint: 'Highlight cold-chain simplicity, zero food waste mandate, and cost per meal rescued.',
    targetStructure: 'Problem → Logistics → Scale',
  },
  {
    id: 'sp-9',
    category: 'Founder Pitch',
    title: 'Vernacular Voice Notes for Legal Aid',
    prompt:
      'Convince a seed judge why voice-first vernacular legal summaries will unlock first-time consumer rights claims across Tier-3 district courts.',
    contextHint: 'Emphasize trust, audio comprehension over dense PDFs, and partner NGO distribution.',
    targetStructure: 'Insight → Product → Moat',
  },
  {
    id: 'sp-10',
    category: 'Campus & Ethics',
    title: 'AI Co-Authorship Disclosure',
    prompt:
      'Should national case competitions mandate full AI prompt-log disclosure, or judge purely on final business defensibility in live Q&A?',
    contextHint: 'Separate synthesis speed from live oral cross-examination accountability.',
    targetStructure: 'Principle → Guardrail → Verdict',
  },
  {
    id: 'sp-11',
    category: 'Campus & Ethics',
    title: 'Silent Majority in Classrooms',
    prompt:
      'Why do brilliant students from non-metro schools stay silent during English-first corporate group discussions, and how should campus clubs redesign the floor?',
    contextHint: 'Show how structured 30-second turn rituals beat loud interruptions.',
    targetStructure: 'Observation → Fix → Outcome',
  },
  {
    id: 'sp-12',
    category: 'Campus & Ethics',
    title: 'Merit vs. Sponsorship Access',
    prompt:
      'When a prestigious student summit runs out of travel grants, do you reduce speaker perks or raise corporate tier pricing? State your ethical boundary.',
    contextHint: 'Protect first-generation delegate seats without compromising event credibility.',
    targetStructure: 'Stance → Tradeoff → Principle',
  },
];

export type ArenaCategory =
  | 'Strategy & Logic'
  | 'Technical & Market'
  | 'Leadership & Ethics';

export interface ImmersionArena {
  id: string;
  arenaNumber: string;
  name: string;
  category: ArenaCategory;
  duration: string;
  cohortSize: string;
  summary: string;
  outcome: string;
  deliverable: string;
}

export const IMMERSION_ARENAS: ImmersionArena[] = [
  {
    id: 'sealed-brief',
    arenaNumber: '01',
    name: 'The Sealed Brief',
    category: 'Strategy & Logic',
    duration: '120 mins',
    cohortSize: '6 per syndicate',
    summary:
      'Teams unseal an ambiguous policy or turnaround dossier under strict time pressure with mid-round data shocks.',
    outcome: 'Rapid hypothesis framing without complete information',
    deliverable: '3-slide executive decision memo & oral defense',
  },
  {
    id: 'blind-commander',
    arenaNumber: '02',
    name: 'Blind Commander',
    category: 'Leadership & Ethics',
    duration: '90 mins',
    cohortSize: '5 per unit',
    summary:
      'One blindfolded strategist directs an execution squad using purely structured verbal commands across shifting constraints.',
    outcome: 'Zero-ambiguity delegation, active listening & calm under friction',
    deliverable: '360° communication clarity scorecard',
  },
  {
    id: 'survival-simulation',
    arenaNumber: '03',
    name: 'Survival Simulation',
    category: 'Leadership & Ethics',
    duration: '110 mins',
    cohortSize: '8–10 per council',
    summary:
      'Resource allocation under scarcity where competing student factions must preserve collective survival before individual score.',
    outcome: 'Coalition building, ethical triage & conflict de-escalation',
    deliverable: 'Facilitated values & behavioral debrief log',
  },
  {
    id: 'build-under-pressure',
    arenaNumber: '04',
    name: 'Build Under Pressure',
    category: 'Technical & Market',
    duration: '150 mins',
    cohortSize: '4 per squad',
    summary:
      'Convert raw civic or consumer problem prompts into a working low-fidelity service prototype before the clock strikes zero.',
    outcome: 'Bias for shipping, scope discipline & rapid iteration',
    deliverable: 'Interactive prototype + 90-second founder walkthrough',
  },
  {
    id: 'great-negotiation',
    arenaNumber: '05',
    name: 'The Great Negotiation',
    category: 'Strategy & Logic',
    duration: '105 mins',
    cohortSize: 'Paired teams',
    summary:
      'Multi-issue bilateral deal simulation balancing pricing, IP rights, labor guarantees, and hidden BATNA ceilings.',
    outcome: 'Principled bargaining, value creation & concession sequencing',
    deliverable: 'Signed term sheet & margin audit',
  },
  {
    id: 'final-code',
    arenaNumber: '06',
    name: 'The Final Code',
    category: 'Strategy & Logic',
    duration: '90 mins',
    cohortSize: '5 per team',
    summary:
      'Cryptic multi-clue logic relay where fragmented quantitative clues sit across rival teams who must trade intelligence.',
    outcome: 'Pattern synthesis & high-trust cross-team information brokerage',
    deliverable: 'Verified cipher solution & strategy reflection',
  },
  {
    id: 'market-pulse',
    arenaNumber: '07',
    name: 'The Market Pulse',
    category: 'Technical & Market',
    duration: '120 mins',
    cohortSize: '6 per desk',
    summary:
      'Live macro & consumer sentiment trading floor where news flashes shift demand elasticity every 12 minutes.',
    outcome: 'Capital allocation intuition & composure during volatility',
    deliverable: 'Portfolio balance sheet & risk rationale',
  },
  {
    id: 'digital-tech-sprint',
    arenaNumber: '08',
    name: 'Digital & Tech Sprint',
    category: 'Technical & Market',
    duration: '140 mins',
    cohortSize: '4–5 per pod',
    summary:
      'Cross-disciplinary product & AI workflow sprint bridging engineering constraints with legal, UX, and go-to-market viability.',
    outcome: 'Cross-functional fluency across technical & non-technical majors',
    deliverable: 'System blueprint & live usability verdict',
  },
  {
    id: 'admack',
    arenaNumber: '09',
    name: 'AdMack',
    category: 'Technical & Market',
    duration: '95 mins',
    cohortSize: '5 per agency pod',
    summary:
      'Reverse-engineer a stalled D2C brand and script a culturally sharp 45-second campaign with live mock audience feedback.',
    outcome: 'Persuasive storytelling, positioning clarity & creative poise',
    deliverable: 'Live campaign pitch & brand recall critique',
  },
  {
    id: 'spotlight-arena',
    arenaNumber: '10',
    name: 'The Spotlight Arena',
    category: 'Leadership & Ethics',
    duration: '120 mins',
    cohortSize: 'Full cohort jury',
    summary:
      'Closing Mock Press & high-intensity keynote defense before DU faculty, corporate practitioners, and peer jury.',
    outcome: 'Executive presence under unscripted cross-questioning',
    deliverable: 'Verified Immersion Transcript & Competency Radar',
  },
];

export interface PedagogyStage {
  step: string;
  title: string;
  subtitle: string;
  description: string;
}

export const PEDAGOGY_STAGES: PedagogyStage[] = [
  {
    step: '01',
    title: 'Applied Simulation',
    subtitle: 'High-stakes scenarios',
    description:
      'Every module opens inside a live constraint — never passive slides — forcing teams to decide, allocate, and speak within real timeboxes.',
  },
  {
    step: '02',
    title: 'Facilitated Debrief',
    subtitle: 'Structured reflection',
    description:
      'Moderators unpack cognitive biases, interruption patterns, and logic leaps immediately after each arena while stakes remain vivid.',
  },
  {
    step: '03',
    title: '360° Observation',
    subtitle: 'Behavioral telemetry',
    description:
      'Trained observers score poise, empathy, analytical structure, and crisis recovery so quiet thinkers receive actionable feedback.',
  },
  {
    step: '04',
    title: 'Faculty Insights',
    subtitle: 'Academic synthesis',
    description:
      'Delhi University faculty and practitioners bridge field takeaways into NAAC-aligned frameworks across Management, Engineering, Law & Arts.',
  },
];

export interface ImmersionDaySchedule {
  day: number;
  label: string;
  title: string;
  theme: string;
  campusSite: string;
  morningSession: string;
  afternoonArena: string;
  eveningDebrief: string;
  keyDeliverable: string;
}

export const IMMERSION_ITINERARY: ImmersionDaySchedule[] = [
  {
    day: 1,
    label: 'Day 1',
    title: 'Orientation, Baseline & Blind Trust',
    theme: 'Breaking Stage Anxiety & Forming Cross-Major Pods',
    campusSite: 'Delhi University North Campus · Seminar Complex',
    morningSession: 'Cohort induction, Speak Booth 30s baseline diagnostic & team chartering',
    afternoonArena: 'Arena 02: Blind Commander + Arena 01: The Sealed Brief (Round 1)',
    eveningDebrief: '360° baseline scorecard calibration & faculty keynote on civic leadership',
    keyDeliverable: 'Baseline Voice & Executive Presence Dossier',
  },
  {
    day: 2,
    label: 'Day 2',
    title: 'Strategic Logic & Asymmetric Trade',
    theme: 'Decision Hygiene Under Time Scarcity',
    campusSite: 'SRCC / North Campus Case Amphitheatre',
    morningSession: 'Faculty masterclass on structured synthesis & hypothesis-driven problem solving',
    afternoonArena: 'Arena 05: The Great Negotiation + Arena 06: The Final Code',
    eveningDebrief: 'Term-sheet autopsy & cross-syndicate peer critique circle',
    keyDeliverable: 'Signed Bilateral Term Sheet & Negotiation Matrix',
  },
  {
    day: 3,
    label: 'Day 3',
    title: 'Market Volatility & Brand Persuasion',
    theme: 'Connecting Quantitative Instinct with Audience Narrative',
    campusSite: 'DU South Campus · Management & Media Wing',
    morningSession: 'Consumer pulse analytics workshop with visiting brand strategists',
    afternoonArena: 'Arena 07: The Market Pulse + Arena 09: AdMack Campaign Sprint',
    eveningDebrief: 'Live creative & financial defense before brand practitioner jury',
    keyDeliverable: '45s Campaign Pitch & Simulated Market Balance Sheet',
  },
  {
    day: 4,
    label: 'Day 4',
    title: 'Tech Sprint & Rapid Prototyping',
    theme: 'Building Real Solutions Across Engineering, Law & Arts',
    campusSite: 'IIT Delhi / DU Innovation Incubator Partner Hub',
    morningSession: 'Zero-to-one product scoping & regulatory ethics clinic',
    afternoonArena: 'Arena 08: Digital & Tech Sprint + Arena 04: Build Under Pressure',
    eveningDebrief: '90-second speed demos & mentor stress-testing',
    keyDeliverable: 'Working Service Prototype & Architecture Spec',
  },
  {
    day: 5,
    label: 'Day 5',
    title: 'Scarcity, Ethics & Crisis Press',
    theme: 'Leading When Values and Incentives Collide',
    campusSite: 'North Campus · Civic Debate Hall',
    morningSession: 'Legal & public-policy workshop on crisis communication and governance',
    afternoonArena: 'Arena 03: Survival Simulation + Mock Press Rapid-Fire Lab',
    eveningDebrief: 'Unscripted Q&A video review & resilience coaching',
    keyDeliverable: 'Crisis Comms Statement & Ethics Audit Log',
  },
  {
    day: 6,
    label: 'Day 6',
    title: 'Capstone Field Immersion & Rehearsal',
    theme: 'Synthesizing 5 Days of Fieldwork into Boardroom Ready Theses',
    campusSite: 'Connaught Place & DU Research Field Sites',
    morningSession: 'Field interviews, real merchant/civic observation & capstone refinement',
    afternoonArena: 'Jury dress rehearsal with DU faculty & alumni founders',
    eveningDebrief: '1-on-1 placement & executive presence coaching clinics',
    keyDeliverable: 'Final Capstone Board Deck & Peer Endorsements',
  },
  {
    day: 7,
    label: 'Day 7',
    title: 'The Spotlight Arena & Convocation',
    theme: 'Final Defense, Pre/Post Skill Radar & Verified Credentials',
    campusSite: 'University Auditorium · Closing Symposium',
    morningSession: 'Arena 10: The Spotlight Arena — full-cohort keynote & jury interrogation',
    afternoonArena: 'Post-immersion 30s Speak Booth benchmark vs. Day 1 baseline',
    eveningDebrief: 'Verified Certificate issuance, IQAC summary handoff & closing mixer',
    keyDeliverable: 'Institutional Competency Report & Verified Cohort Certificates',
  },
];

export interface BrandTier {
  id: string;
  name: string;
  tagline: string;
  basePriceInr: number;
  idealFor: string;
  campusMinimum: number;
  estimatedImpressionsPerCampus: number;
  preVettedLeadsPerCampus: number;
  deliverables: readonly string[];
  flagshipHook: string;
}

export const BRAND_TIERS: BrandTier[] = [
  {
    id: 'title-innovation',
    name: 'Title Innovation Partner',
    tagline: 'Co-brand a flagship national challenge across top Indian campuses',
    basePriceInr: 150000,
    idealFor: 'Consumer brands, fintechs & enterprise tech seeking pan-India campus dominance',
    campusMinimum: 5,
    estimatedImpressionsPerCampus: 2400,
    preVettedLeadsPerCampus: 45,
    deliverables: [
      'Exclusive naming rights across STRAT-X / Nexus National Hackathon editions',
      'Custom Brand Case Prompt integrated into The Sealed Brief & AdMack arenas',
      'Dedicated keynote & Mock Press panel seat for your leadership team',
      'Full opt-in talent dossier of top Gold & Silver finalists across campuses',
    ],
    flagshipHook: 'Includes 120+ stage mentions & live WhatsApp cohort funnel',
  },
  {
    id: 'case-track',
    name: 'Case Track Partner',
    tagline: 'Test real product, GTM or policy hypotheses with sharp student teams',
    basePriceInr: 75000,
    idealFor: 'Growth-stage startups & D2C brands needing authentic youth strategy & sprints',
    campusMinimum: 3,
    estimatedImpressionsPerCampus: 1400,
    preVettedLeadsPerCampus: 24,
    deliverables: [
      'Single-track challenge inside Signal, AdMack or Digital & Tech Sprint',
      '20+ structured team submissions with mentor-filtered Top 6 live pitches',
      '30-day post-event user testing & campus ambassador trial activation',
      'Verified co-branded finalist certificates issued through InteractUp',
    ],
    flagshipHook: 'Fastest 14-day deployment from brief sign-off to finale',
  },
  {
    id: 'talent-hiring',
    name: 'Campus Talent & Hiring Partner',
    tagline: 'Scout high-agency communicators verified through live simulations',
    basePriceInr: 95000,
    idealFor: 'Consulting firms, founder offices & management-trainee hiring teams',
    campusMinimum: 4,
    estimatedImpressionsPerCampus: 1800,
    preVettedLeadsPerCampus: 60,
    deliverables: [
      'Direct access to Cohort Skill Radar scores (Poise, Synthesis, Negotiation)',
      'Fast-track interview rooms inside Network to Net Worth & DU Immersion Day 7',
      'Custom Speak Booth 30s prompt screening for shortlisted internship applicants',
      'Zero resume fluff — watch real behavioral telemetry before Day-1 interviews',
    ],
    flagshipHook: '3.2x higher interview-to-offer conversion vs. cold campus drives',
  },
];

export interface NationalCompetition {
  id: string;
  name: string;
  format: string;
  cadence: string;
  participants: string;
  summary: string;
  sponsorOpportunity: string;
}

export const NATIONAL_COMPETITIONS: NationalCompetition[] = [
  {
    id: 'strat-x',
    name: 'InteractUp STRAT-X',
    format: 'National Business & Policy Case Arena',
    cadence: 'Quarterly · Hybrid + DU Finale',
    participants: '1,400+ teams / season',
    summary:
      'High-intensity strategy tournament combining blind mid-round shocks with live boardroom interrogation.',
    sponsorOpportunity: 'Custom industry turnaround brief + shortlist internship rights',
  },
  {
    id: 'nexus-hackathon',
    name: 'Nexus National Hackathon',
    format: '48-Hour Product, AI & Civic Tech Sprint',
    cadence: 'Bi-Annual · IIT Delhi & Partner Hubs',
    participants: '900+ builders',
    summary:
      'Cross-campus engineering and design teams build functional civic & consumer tools judged on live pitch clarity.',
    sponsorOpportunity: 'API / product track ownership + developer relations showcase',
  },
  {
    id: 'signal',
    name: 'Signal',
    format: 'Market Sense, Media & Consumer Pulse Challenge',
    cadence: 'Bi-Monthly · Multi-City',
    participants: '650+ analysts',
    summary:
      'Tests macro reading, brand positioning, and rapid AdMack creative execution in a 4-hour live pressure cooker.',
    sponsorOpportunity: 'Real brand positioning crisis challenge with youth consumer panel',
  },
  {
    id: 'network-to-net-worth',
    name: 'Network to Net Worth',
    format: 'Curated Founder, Alumni & Peer Dealroom',
    cadence: 'Monthly · Delhi NCR, Mumbai & Bengaluru',
    participants: '180 curated builders / edition',
    summary:
      'Structured high-signal networking mixers replacing awkward small talk with guided 30-second founder introductions.',
    sponsorOpportunity: 'Fireside host slot & direct recruiting table with vetted builders',
  },
  {
    id: 'mock-press-showcase',
    name: 'Mock Press Showcase',
    format: 'Live Media Interrogation & Crisis Defense',
    cadence: 'Monthly · Chapter & National Editions',
    participants: '120+ showcases delivered',
    summary:
      'Speakers take on real-world executive or public-figure personas under rapid cross-questioning from peer journalists.',
    sponsorOpportunity: 'PR / corporate communications jury seat & excellence award naming',
  },
];

export interface CohortSkillAxisMetric {
  axis: string;
  baseline: number;
  postImmersion: number;
  unit?: string;
}

export const COHORT_SKILL_METRICS: CohortSkillAxisMetric[] = [
  { axis: 'Executive Presence', baseline: 46, postImmersion: 89, unit: '/100' },
  { axis: 'Structured Synthesis', baseline: 52, postImmersion: 87, unit: '/100' },
  { axis: 'Ambiguity Triage', baseline: 41, postImmersion: 84, unit: '/100' },
  { axis: 'Stakeholder Persuasion', baseline: 49, postImmersion: 91, unit: '/100' },
  { axis: 'Rapid Prototyping', baseline: 44, postImmersion: 82, unit: '/100' },
  { axis: 'Crisis Composure', baseline: 38, postImmersion: 88, unit: '/100' },
];

export interface StreakTier {
  id: string;
  label: string;
  minXp: number;
  badgeNote: string;
  privilege: string;
}

export const STREAK_LADDER: StreakTier[] = [
  {
    id: 'bronze-2',
    label: 'Bronze 2',
    minXp: 0,
    badgeNote: 'First Arena Entry',
    privilege: 'Access to open 30s Speak Booth & public WhatsApp circle prompts',
  },
  {
    id: 'bronze-1',
    label: 'Bronze 1',
    minXp: 100,
    badgeNote: 'Consistent Voice',
    privilege: 'Priority seating in weekly 4-person Fluency Batches',
  },
  {
    id: 'silver-2',
    label: 'Silver 2',
    minXp: 220,
    badgeNote: 'Circle Contributor',
    privilege: 'Unlock Mind Nutrients peer-teaching eligibility & case warmups',
  },
  {
    id: 'silver-1',
    label: 'Silver 1',
    minXp: 360,
    badgeNote: 'Debate & Case Finalist',
    privilege: 'Eligible for Verified Silver Certificate & Mock Press jury seat',
  },
  {
    id: 'gold-2',
    label: 'Gold 2',
    minXp: 520,
    badgeNote: 'Campus Strategist',
    privilege: 'Direct invite to Network to Net Worth & Chapter Lead nomination',
  },
  {
    id: 'gold-1',
    label: 'Gold 1',
    minXp: 700,
    badgeNote: 'Civic Agora Fellow',
    privilege: 'Gold Fellow credential, hiring dossier fast-track & Core Committee track',
  },
];

export interface CohortSlot {
  id: string;
  title: string;
  program: 'Fluency Circle' | 'Connect Mixer' | 'Startup Launch' | 'Mind Nutrients' | 'Mock Press' | 'Chapter Open House';
  dayTime: string;
  mode: string;
  seatsLeft: number;
  totalSeats: number;
  mentor: string;
  audienceFit: AudienceLens;
  xpReward: number;
}

export const COHORT_SLOTS: CohortSlot[] = [
  {
    id: 'slot-fluency-wed',
    title: 'Fluency Batch · Impromptu Precision',
    program: 'Fluency Circle',
    dayTime: 'Wed · 7:00 PM IST',
    mode: 'Live Audio + 30s Booth',
    seatsLeft: 2,
    totalSeats: 4,
    mentor: 'Megha Sharma (President)',
    audienceFit: 'students',
    xpReward: 40,
  },
  {
    id: 'slot-connect-sat',
    title: 'Connect Circle Mixer · Cross-Campus Founders',
    program: 'Connect Mixer',
    dayTime: 'Sat · 5:00 PM IST',
    mode: 'Curated 8-Peer Room',
    seatsLeft: 3,
    totalSeats: 8,
    mentor: 'Farahan (Core Member)',
    audienceFit: 'students',
    xpReward: 35,
  },
  {
    id: 'slot-startup-sun',
    title: 'Startup Launch Demo & Pitch Critique',
    program: 'Startup Launch',
    dayTime: 'Sun · 6:00 PM IST',
    mode: 'Live Pitch Deck + Q&A',
    seatsLeft: 4,
    totalSeats: 10,
    mentor: 'Vedika (Core Member)',
    audienceFit: 'brands',
    xpReward: 50,
  },
  {
    id: 'slot-nutrients-thu',
    title: 'Mind Nutrients Teaching Batch · Systems & Logic',
    program: 'Mind Nutrients',
    dayTime: 'Thu · 8:00 PM IST',
    mode: 'Peer-to-Peer Micro-Class',
    seatsLeft: 3,
    totalSeats: 6,
    mentor: 'Priyanshi Tiwari (BHU Lead)',
    audienceFit: 'community',
    xpReward: 45,
  },
  {
    id: 'slot-mockpress-fri',
    title: 'Mock Press Warmup Room · Crisis Comms',
    program: 'Mock Press',
    dayTime: 'Fri · 7:30 PM IST',
    mode: 'Hot-Seat Interrogation',
    seatsLeft: 2,
    totalSeats: 6,
    mentor: 'Aarav Sharma (SRCC Lead)',
    audienceFit: 'colleges',
    xpReward: 45,
  },
  {
    id: 'slot-chapter-tue',
    title: 'Campus Chapter Lead Briefing & Open House',
    program: 'Chapter Open House',
    dayTime: 'Tue · 6:30 PM IST',
    mode: 'National Core Desk',
    seatsLeft: 5,
    totalSeats: 12,
    mentor: 'National Core Committee',
    audienceFit: 'community',
    xpReward: 30,
  },
];

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  tenure: string;
  campus: string;
  focus: string;
  quote: string;
}

export const CORE_COMMITTEE: CommitteeMember[] = [
  {
    id: 'megha',
    name: 'Megha',
    role: 'President · National Core Committee',
    tenure: 'Tenure 2026–2027',
    campus: 'University of Delhi',
    focus: 'Civic Agora governance, university partnerships & Fluency curriculum',
    quote:
      'Confidence is not a personality trait reserved for loud rooms; it is a repeatable civic skill built 30 seconds at a time.',
  },
  {
    id: 'farahan',
    name: 'Farahan',
    role: 'Core Member · Operations & Arenas',
    tenure: 'Tenure 2026–2027',
    campus: 'Delhi NCR Chapter Network',
    focus: 'National Mock Press showcases, Mind-Game simulation ops & chapter scaling',
    quote:
      'When students survive Blind Commander or a Mock Press shock together, stage fear evaporates permanently.',
  },
  {
    id: 'vedika',
    name: 'Vedika',
    role: 'Core Member · Community & Guilds',
    tenure: 'Tenure 2026–2027',
    campus: 'Pan-India Student Chapters',
    focus: 'Startup Launch cohorts, Mind Nutrients peer batches & member onboarding',
    quote:
      'Every shy first-year deserves a 4-person table where their half-formed idea is heard with rigor and respect.',
  },
];

export const EXECUTIVE_CHARTER: readonly string[] = [
  'Priority nomination for Executive Volunteer & Campus Chapter Lead seats across 45+ cities',
  'Direct mentorship credits with visiting founders, DU faculty & National Core Committee',
  'Co-hosting authority for STRAT-X, Mock Press Showcases & Network to Net Worth mixers',
  'Verified Gold-tier governance endorsement & placement-ready leadership portfolio',
];

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  campusOrOrg: string;
  perspective: 'Student' | 'Academic Dean' | 'Brand Partner';
  metricBadge: string;
  quote: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-arjun',
    name: 'Arjun S.',
    role: 'Final-Year Economics & Fluency Fellow',
    campusOrOrg: 'Delhi University North Campus',
    perspective: 'Student',
    metricBadge: '4 Speak Booth Batches · Gold 2',
    quote:
      'Before InteractUp, I would freeze during classroom cold calls and skip case interviews. Four weeks of 30-second Speak Booth drills and Connect Circles turned my hesitation into structured poise — I cleared three consulting shortlists back-to-back.',
  },
  {
    id: 't-rhea',
    name: 'Rhea K.',
    role: 'B.Tech Computer Science & Hackathon Lead',
    campusOrOrg: 'IIT Delhi Chapter',
    perspective: 'Student',
    metricBadge: 'Nexus Finalist · Silver 1',
    quote:
      'Our engineering team could ship code fast, but we kept losing hackathons in the 3-minute pitch. Practising Mock Press rebuttals and Build Under Pressure inside InteractUp sharpened our narrative until we took first place.',
  },
  {
    id: 't-tanvi',
    name: 'Tanvi M.',
    role: 'Founder, Campus Micro-Logistics Pilot',
    campusOrOrg: 'NMIMS Mumbai',
    perspective: 'Student',
    metricBadge: 'Startup Launch Cohort',
    quote:
      'Network to Net Worth gave me my first two pilot mentors and three co-builders without awkward LinkedIn cold messages. Everyone in the room shows up ready to build and give candid feedback.',
  },
  {
    id: 't-dean',
    name: 'Dr. Raghavendra Iyer',
    role: 'Dean · IQAC & Experiential Curriculum',
    campusOrOrg: 'Partner Management Institute, Bengaluru',
    perspective: 'Academic Dean',
    metricBadge: '5-Day DU Immersion · 110 Students',
    quote:
      'InteractUp’s Delhi University Immersion replaced passive industrial tours with 360-degree observed simulations. Our placement cell noticed an immediate jump in group-discussion clarity and cross-disciplinary teamwork.',
  },
  {
    id: 't-brand',
    name: 'Anirudh Kapoor',
    role: 'Head of Campus Talent & Brand Strategy',
    campusOrOrg: 'FinStack India (Track Partner)',
    perspective: 'Brand Partner',
    metricBadge: 'STRAT-X Track · 4 Campuses',
    quote:
      'Reading resumes tells us very little about how a graduate reacts when numbers change mid-meeting. Sponsoring The Sealed Brief gave us live observation of 60 high-agency finalists and 7 direct hires.',
  },
];

export type GalleryFilter =
  | 'All'
  | 'Debates & Mock Press'
  | 'Hackathons'
  | 'Workshops & Mixers';

export interface EventGalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryFilter, 'All'>;
  subTag: string;
  city: string;
  dateLabel: string;
  attendees: string;
  highlight: string;
  summary: string;
  takeaways: readonly [string, string, string];
}

export const EVENT_GALLERY: EventGalleryItem[] = [
  {
    id: 'ev-mock-press-du',
    title: 'DU North Campus Mock Press Showcase',
    category: 'Debates & Mock Press',
    subTag: 'Mock Press',
    city: 'New Delhi',
    dateLabel: 'Feb 2026',
    attendees: '240 Delegates',
    highlight: '18 hot-seat briefings under live media clock',
    summary:
      'Student spokespersons defended simulated fintech outages, campus policy reforms, and startup pivots under rapid-fire questioning from a 12-person press gallery.',
    takeaways: [
      'Median response latency dropped from 4.2s to 1.4s by Round 3',
      'Judged live by visiting journalists & DU faculty',
      'Top 6 speakers inducted into Silver 1 Fellow roster',
    ],
  },
  {
    id: 'ev-nexus-iitd',
    title: 'Nexus National Hackathon · Spring Sprint',
    category: 'Hackathons',
    subTag: 'Hackathons',
    city: 'New Delhi · IITD',
    dateLabel: 'Jan 2026',
    attendees: '320 Builders',
    highlight: '42 working prototypes shipped in 48 hours',
    summary:
      'Cross-campus squads blended AI tooling with urban transit, student mental-health routing, and vernacular legal aid prototypes pitched in 90-second live demos.',
    takeaways: [
      '4 teams incubated directly into Startup Launch Sunday cohorts',
      'Live usability scoring with zero slideware bloat',
      '₹1,25,000 in partner seed & API credits awarded',
    ],
  },
  {
    id: 'ev-leader-talk-blr',
    title: 'Leader Talk & Connect Circle Mixer',
    category: 'Workshops & Mixers',
    subTag: 'Leader Talks',
    city: 'Bengaluru · Christ Univ',
    dateLabel: 'Mar 2026',
    attendees: '185 Peers',
    highlight: 'Structured 8-table speed mentorship rounds',
    summary:
      'Practicing product managers and early founders rotated through structured 15-minute civic roundtables focused on crisp storytelling and zero-ego feedback.',
    takeaways: [
      '96% attendees left with 3+ verified peer collaborations',
      'Live Speak Booth kiosk ran 74 uninterrupted 30s sprints',
      'Activated Bengaluru South Chapter sub-circle',
    ],
  },
  {
    id: 'ev-stratx-srcc',
    title: 'STRAT-X & The Sealed Brief Nationals',
    category: 'Debates & Mock Press',
    subTag: 'Debates',
    city: 'New Delhi · SRCC',
    dateLabel: 'Dec 2025',
    attendees: '410 Strategists',
    highlight: '3 mid-round macro shocks tested under clock',
    summary:
      'Teams from 22 colleges solved sealed corporate turnaround dossiers, pivoting financial recommendations live when jury introduced new regulatory constraints.',
    takeaways: [
      'Partner hiring team extended 9 fast-track case interviews',
      'Full 360° observation rubric shared with every finalist',
      'Highest attendance single-day civic arena of 2025',
    ],
  },
  {
    id: 'ev-mind-nutrients-bhu',
    title: 'Mind Nutrients Peer Teaching Workshop',
    category: 'Workshops & Mixers',
    subTag: 'Workshops',
    city: 'Varanasi · BHU',
    dateLabel: 'Feb 2026',
    attendees: '140 Learners',
    highlight: '12 student-taught micro-skills in 3 hours',
    summary:
      'Senior fellows taught financial literacy, parliamentary rebuttal frameworks, and behavioral economics in tight 20-minute peer micro-workshops.',
    takeaways: [
      '100% peer-authored curriculum rated 4.9/5 by attendees',
      'Launched bilingual Hindi-English Speak Booth practice pods',
      'Connected BHU chapter directly to DU Immersion mentors',
    ],
  },
  {
    id: 'ev-build-pressure-pune',
    title: 'AdMack & Build Under Pressure Sprint',
    category: 'Hackathons',
    subTag: 'Hackathons',
    city: 'Pune · Symbiosis',
    dateLabel: 'Jan 2026',
    attendees: '210 Creators',
    highlight: '150-minute zero-to-launch brand & product race',
    summary:
      'Marketing and engineering pairs worked side-by-side to diagnose stalled D2C funnels, build functional landing experiences, and pitch live before consumer panels.',
    takeaways: [
      'Bridged technical and management campuses into mixed squads',
      'Real consumer panel scored recall and positioning clarity',
      'Awarded 6 Case Track finalist certificates',
    ],
  },
];

export interface CircleMatchQuestion {
  id: string;
  prompt: string;
  options: ReadonlyArray<{
    id: string;
    label: string;
    detail: string;
    tags: readonly string[];
  }>;
}

export const CIRCLE_MATCH_QUESTIONS: CircleMatchQuestion[] = [
  {
    id: 'q1-goal',
    prompt: 'What is your #1 priority over the next 30 days?',
    options: [
      {
        id: 'stage-fear',
        label: 'Beat speaking anxiety & sound sharp in interviews',
        detail: 'Structured 30s turns + friendly 4-person feedback loops',
        tags: ['fluency', 'mockpress'],
      },
      {
        id: 'founders-network',
        label: 'Meet high-agency builders & co-founders',
        detail: 'Curated campus mixers + Startup Launch pitch rooms',
        tags: ['connect', 'startup'],
      },
      {
        id: 'teach-lead',
        label: 'Lead a campus chapter or teach peer micro-batches',
        detail: 'Mind Nutrients facilitation + National Core track',
        tags: ['nutrients', 'chapter'],
      },
    ],
  },
  {
    id: 'q2-format',
    prompt: 'Which room energy makes you perform at your best?',
    options: [
      {
        id: 'intimate-pod',
        label: 'Intimate 4–6 peer audio & table cohort',
        detail: 'Zero judgment, guaranteed speaking turns every 5 minutes',
        tags: ['fluency', 'nutrients'],
      },
      {
        id: 'high-stakes',
        label: 'High-stakes hot seat & rapid rebuttal arena',
        detail: 'Mock Press drills, case shocks & timer discipline',
        tags: ['mockpress', 'startup'],
      },
      {
        id: 'open-mixer',
        label: 'Cross-campus builder mixer & strategy floor',
        detail: 'Rotating rooms bridging tech, design & commerce majors',
        tags: ['connect', 'chapter'],
      },
    ],
  },
  {
    id: 'q3-cadence',
    prompt: 'When can you commit 45 live minutes each week?',
    options: [
      {
        id: 'weekday-eve',
        label: 'Weekday evenings (Tue–Fri · 6:30–8:30 PM IST)',
        detail: 'Fits cleanly after lectures and internships',
        tags: ['fluency', 'nutrients', 'mockpress', 'chapter'],
      },
      {
        id: 'weekend-sprint',
        label: 'Weekend afternoons & Sundays (Sat–Sun)',
        detail: 'Deep mixers, Founder Demo Days & Hackathon prep',
        tags: ['connect', 'startup'],
      },
    ],
  },
];

export const STARTUP_LAUNCH_TRACKS: ReadonlyArray<{
  title: string;
  stage: string;
  cadence: string;
  summary: string;
}> = [
  {
    title: 'Zero-to-One Validation Pod',
    stage: 'Idea → First 10 Users',
    cadence: 'Sundays · 6:00 PM IST',
    summary: 'Stress-test problem hypotheses with 10 peers before writing heavy code or printing decks.',
  },
  {
    title: 'Campus Distribution & GTM Lab',
    stage: 'MVP → 45+ Campus Chapters',
    cadence: 'Bi-weekly · Hybrid',
    summary: 'Tap InteractUp chapter communities for structured user pilots, campus surveys & launch feedback.',
  },
  {
    title: 'Founder Pitch & Mock Angel Defense',
    stage: 'Demo Ready',
    cadence: 'Monthly Showcase',
    summary: 'Deliver crisp 3-minute pitches followed by sharp unit-economics questioning from alumni operators.',
  },
];

export const MIND_NUTRIENTS_TOPICS: ReadonlyArray<{
  topic: string;
  format: string;
  mentor: string;
  seats: string;
}> = [
  {
    topic: 'Systems Thinking for First-Year Engineers & Designers',
    format: '45-min Peer Batch',
    mentor: 'Pranav Subramanian · NIT Trichy',
    seats: '3/6 seats left',
  },
  {
    topic: 'Financial Statement Storytelling Without Jargon',
    format: '45-min Case Clinic',
    mentor: 'Aarav Sharma · SRCC Delhi',
    seats: '2/6 seats left',
  },
  {
    topic: 'Constructive Dissent & Parliamentary Rebuttal',
    format: '45-min Debate Lab',
    mentor: 'Zoya Siddiqui · Ashoka Univ',
    seats: '4/6 seats left',
  },
];

export const ANNOUNCEMENTS: ReadonlyArray<{
  id: string;
  tag: string;
  date: string;
  title: string;
  detail: string;
}> = [
  {
    id: 'ann-1',
    tag: 'Hackathon Live',
    date: 'Active Cohort',
    title: 'Nexus & National WhatsApp Hackathon Squads Open',
    detail:
      'Form 3–4 member cross-campus squads directly in the official Hackathon WhatsApp channel and claim your team slot.',
  },
  {
    id: 'ann-2',
    tag: 'Tenure 2026–2027',
    date: 'Applications Rolling',
    title: 'Campus Chapter Lead & Executive Volunteer Nominations',
    detail:
      'Represent InteractUp at your university, moderate weekly Speak Booth rooms, and earn Gold Fellow credentials.',
  },
  {
    id: 'ann-3',
    tag: 'DU Immersion',
    date: 'Q2–Q3 Academic Window',
    title: '2–7 Day Delhi University Immersion Slots Open for Colleges',
    detail:
      'Deans and Placement Cells can lock custom 20–200 student academic cohorts at ₹3,000/student/day.',
  },
];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTierForXp(xp: number): {
  current: StreakTier;
  next: StreakTier | null;
  progressPct: number;
  xpToNext: number;
} {
  let current = STREAK_LADDER[0];
  let nextIndex = 1;
  for (let i = 0; i < STREAK_LADDER.length; i += 1) {
    if (xp >= STREAK_LADDER[i].minXp) {
      current = STREAK_LADDER[i];
      nextIndex = i + 1;
    }
  }
  const next = nextIndex < STREAK_LADDER.length ? STREAK_LADDER[nextIndex] : null;
  if (!next) {
    return { current, next: null, progressPct: 100, xpToNext: 0 };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const gained = Math.max(0, xp - current.minXp);
  const progressPct = Math.min(100, Math.round((gained / span) * 100));
  const xpToNext = Math.max(0, next.minXp - xp);
  return { current, next, progressPct, xpToNext };
}
