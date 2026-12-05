# InteractUp — Civic Agora Redesign: Project Documentation

## 1. Executive Summary & Concept
**InteractUp — Civic Agora** reimagines [www.interactup.in](https://www.interactup.in) from a fragmented multi-page SPA + iframe sub-site into a cohesive, 3D-spatial, editorial leadership ecosystem built for all four core audiences:
1. **Students & Young Professionals** (30-Second Speak Booth 2.0, Circle Matchmaker, Streak XP Ladder, Verified Certificates)
2. **Colleges, Deans, IQAC & Placement Cells** (Native Delhi University Immersion Lab, transparent ₹3,000/student/day budget estimator, 10 Mind-Game Arenas, Day 1–7 itinerary, 360° behavioral radar)
3. **Companies, Brands & Potential Partners** (Dedicated Brand & Talent Studio, interactive sponsorship ROI configurator, STRAT-X / Nexus / Signal co-branding formats)
4. **Campus Chapters, Communities & Aspiring Entrepreneurs** (Interactive 45-chapter 3D Indian Resonance Observatory, National Core Committee Tenure 2026–2027, Startup Launch pods, Mind Nutrients peer teaching batches, and direct WhatsApp community bridges)

## 2. Live Audit of Original `interactup.in` & Key Problems Solved
A live browser audit of `https://www.interactup.in` revealed specific UX, technical, and visual gaps our redesign resolves directly:
- **Broken Dark Mode & Visual Collisions:** Original *Midnight Neon* left hero cards white under light text; a cream horizontal band occluded mid-page cards; literal icon strings (`mic`, `handshake`, `briefcase`, `heart`) rendered unstyled in the Impact modal; sidebar labels truncated (`NATIONAL CORE COMMIT...`); `/immersion.html` sections stayed stuck at `opacity: 0` on scroll jumps; and `app.js` threw `ReferenceError: coEdPeers is not defined`.
- **Iframe Fragmentation:** The refined editorial `/immersion.html` clashed visually inside an iframe inside the neo-brutalist SPA. We unified the entire platform under one **Civic Agora** editorial design language with zero iframes.
- **Off-Platform Friction:** Replaced 7 external Google Forms with an in-app **Unified Cohort & Partner Desk** supporting live slot selection, persistent local bookings, `.ics` calendar export, and direct WhatsApp connections.
- **Hidden Proof & Missing Brand Journey:** Elevated `5,000+` builders, `98%` anxiety reduction, `120+` showcases, `15,000+` connections, testimonials, and a **working Public Certificate Verification Ledger** (`IU-2026-8412`, etc.) directly onto the core experience, and created a dedicated **Brand Studio (`/partners`)**.

## 3. Design System & Figma Source of Truth
- **Figma Design System:** [InteractUp — Civic Agora Redesign](https://www.figma.com/design/oBbBRYz2TfarvO3gmxlpl2) (Light/Dark Variables, reusable `Button`, `AudiencePill`, `MetricTile`, `InitiativeCard` component sets, and `1440px` Light + `390px` Dark frames).
- **Color Palette (Mathematically Verified WCAG 2.1 AA):**
  - **Light Mode:** Ivory Paper `#FAF7F1`, Elevated Surface `#FFFFFF`, Sand Muted `#F1ECE2`, 1px Hairline Border `#DED7C8`, Sumi Ink `#111216` (`17.5:1` contrast), Slate Muted `#52555E` (`6.96:1`), Burnt Vermilion `#C43E26` (`5.17:1` with `#FFFFFF`), Forest Jade `#176851`.
  - **Dark Mode:** Studio Charcoal `#0C0E12`, Lifted Slate `#14171E`, Interactive Muted `#1C2029`, Dark Border `#2A303D`, Warm Bone `#F4F1EA` (`17.12:1` contrast), Mist Ash `#A3A9B6` (`8.19:1`), Vermilion Ember `#D4442A` (`4.51:1` with `#FFFFFF`), Mint Jade `#34B88F`.
- **Typography:** Self-hosted `Instrument Serif` (display authority), `Plus Jakarta Sans` (modern UI clarity), and `JetBrains Mono` (`font-variant-numeric: tabular-nums` on every live counter, currency figure, timer, and certificate ID).

## 4. Architecture & Interactive Highlights
- **Zero-Re-Render 3D WebGL Observatory (`src/scene/ResonanceObservatory.tsx` & `src/shaders/agoraField.ts`):** Custom GLSL domain-warped background shader (`uLightMix` smooth Light↔Dark transitions), procedural `<Environment><Lightformer>` studio lighting (zero brittle external HDRIs), sculpted icosahedral acoustic core + vermilion/jade rings + 45 interactive campus chapter nodes reacting at 60fps to Web Audio / simulator energy, audience lens switching, pointer parallax, and scroll progress, with an `Inspect 3D` OrbitControls toggle and `prefers-reduced-motion` + SVG WebGL fallback.
- **State-Connected Speak Booth 2.0 → Streak Ladder → Certificate Verifier:** Completing a 30-second Speak Booth session computes WPM, filler words, and vocal energy, banks XP onto the Bronze 2 → Gold 1 ladder, and mints a live `IU-2026-XXXX` certificate verifiable immediately inside `/arena`.
- **Deployment Ready:** Static Vite production build with `vercel.json` and `public/_redirects` for one-click deployment to Vercel, Cloudflare Pages, or Netlify.

## 5. Verification & QA Score
- **TypeScript & Build:** `npx tsc --noEmit` (0 errors) and `npm run build` (clean production bundle).
- **Live Browser Audit (Round 1 → Self-Healing Fixes → Round 2 PASS):** Verified across Desktop (`1440×900`) and Mobile (`390×844`) in Light & Dark modes across all 5 routes with `0` console errors, `0` failed network requests, `0px` horizontal overflow, and all interactive workflows verified end-to-end.
