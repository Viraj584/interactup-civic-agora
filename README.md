# InteractUp — Civic Agora Redesign

**Live Site:** https://interactup-civic-agora.vercel.app · **Figma Design System:** https://www.figma.com/design/oBbBRYz2TfarvO3gmxlpl2

An editorial, 3D-spatial reimagining of [interactup.in](https://www.interactup.in) built for the InteractUp Website Innovation Challenge (Round 1) — serving **Students & Young Professionals**, **Colleges & Universities (Deans / IQAC / Placement Cells)**, **Companies & Brand Partners**, and **Campus Chapters & Entrepreneurs**.

## Highlights
- **4-Audience Lens Switcher & Floating Studio Dock:** Dual-navigation architecture that adapts the hero narrative, metrics, and 3D focus live across Students, Colleges, Brands, and Community.
- **Interactive 3D Civic Resonance Observatory (`Three.js` + `React Three Fiber` + Custom GLSL):** Smooth harmonic acoustic core, seamless 360° sky-sphere Light/Dark shader, machined 60-tick astrolabe rings, 45 Indian campus chapter nodes, direct drag-to-orbit controls, acoustic `Pulse` trigger, and `Prev / Next` chapter stepper.
- **Speak Booth 2.0 (`/speak-booth`):** 30-second impromptu speaking studio with Live Microphone (Web Audio API) & Simulator modes, 36-band SVG waveform, WPM + filler-word diagnostics, Streak XP banking, and live verifiable `IU-2026-XXXX` certificate minting.
- **Native Delhi University Immersion Lab (`/immersion`):** Interactive `20–200` students & `2–7` days budget estimator (`₹3,000/student/day`), 360° Cohort Skill Radar SVG, 10 filterable Mind-Game Arenas, Day 1–7 itinerary, and Institutional Proposal Drawer.
- **Brands & Talent Studio (`/partners`):** Interactive sponsorship ROI configurator (`5–45` campuses), STRAT-X / Nexus / Signal co-branding showcase, and Brand Collaboration Brief Drawer.
- **Open Arena & Certificate Verifier (`/arena`):** Public Certificate ID Lookup (`IU-2026-8412` + newly minted Booth IDs), Bronze 2 → Gold 1 Streak simulator + LinkedIn post generator, 3-step Circle Matchmaker with `.ics` calendar export, and 2026–2027 National Core Committee.
- **Figma Design System:** [InteractUp — Civic Agora Redesign](https://www.figma.com/design/oBbBRYz2TfarvO3gmxlpl2)

## Tech Stack
- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4
- **3D & Motion:** Three.js, React Three Fiber, Drei, Custom GLSL Shaders, Framer Motion, Lenis
- **Typography & Icons:** Self-hosted Fontsource (`Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono` with `tabular-nums`), Lucide React, Native SVG charts
- **Walkthrough Voiceover Pipeline:** Open-source [Pipecat](https://github.com/pipecat-ai/pipecat) (`pipecat-ai[kokoro]` local Kokoro-82M TTS) + 60 fps Hardware-GPU Playwright Chromium + FFmpeg

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Static Deploy
```bash
npm run typecheck
npm run build
```
Pre-configured with `vercel.json` and `public/_redirects` for instant static SPA deployment on Vercel, Cloudflare Pages, or Netlify.
