# Tools, Technologies & AI Disclosure — InteractUp Redesign

## 1. Frontend & 3D Engineering Stack
- **Core Framework:** React 19, TypeScript 5.8, Vite 6
- **Styling & Design Tokens:** Tailwind CSS v4 (`@tailwindcss/vite`) with semantic Light/Dark CSS custom properties validated mathematically for WCAG 2.1 AA contrast (`>= 4.5:1`)
- **Typography (Self-Hosted):** `@fontsource/instrument-serif`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono` (`tabular-nums`)
- **3D & Shaders:** Three.js (`three`), React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei` procedural `<Environment>` + `<Lightformer>` + `<OrbitControls>`), and custom GLSL vertex/fragment shaders (`src/shaders/agoraField.ts`)
- **Motion & Smooth Scrolling:** Framer Motion (`framer-motion` with `layoutId` spring indicators & `MotionConfig reducedMotion="user"`) and Lenis (`lenis`)
- **Icons & Visualizations:** Lucide React (`lucide-react`) and custom native SVG visualizations (`SpeakWaveform`, `CohortSkillRadar`)
- **Deployment Configuration:** Static SPA build with `vercel.json` and `public/_redirects` (compatible with Vercel, Cloudflare Pages, and Netlify)

## 2. Design & Prototyping Tools
- **Figma & Figma MCP:** Used to create the live **InteractUp — Civic Agora Redesign** design system file (`https://www.figma.com/design/oBbBRYz2TfarvO3gmxlpl2`), including Light & Dark Variable collections, reusable Auto-Layout components (`Button`, `AudiencePill`, `MetricTile`, `InitiativeCard`), and `1440px` Light Desktop / `390px` Dark Mobile reference frames.
- **WCAG Contrast Validator:** Automated Node.js script verifying all Light and Dark color contrast ratios mathematically prior to implementation.

## 3. AI Tools & Agentic Workflow Disclosure
- **Open-Source Voice AI Narration (Pipecat + Kokoro-82M):** Used the open-source [Pipecat](https://github.com/pipecat-ai/pipecat) framework (`pipecat-ai==1.18.0`) with its local `KokoroTTSService` (`kokoro-onnx` / Kokoro-82M `af_heart` voice @ 24 kHz) to synthesize the 7-scene walkthrough voiceover offline, paired with master-clock-synchronized Playwright Chromium recording (`1440×810`) and FFmpeg H.264/AAC broadcast loudness compositing (`InteractUp_Civic_Agora_Walkthrough.mp4`).
- **Antigravity IDE & UI Forge Autonomous Design-Engineering Workflow:** Used for structured live-site UX auditing of `www.interactup.in`, divergent 3-concept ideation (`concepts-matrix.md`), Figma MCP variable/frame authoring, modular TypeScript/React/Three.js implementation, and automated live browser QA verification across `1440×900` desktop and `390×844` mobile viewports.
- **Human Review & Oversight:** All design direction choices (Stage 1 Design Checkpoint selecting Concept A — Civic Agora), 3D visual refinements, feature priorities, visual inspection, final deployment, and submission packaging were directed and verified by the participant.
