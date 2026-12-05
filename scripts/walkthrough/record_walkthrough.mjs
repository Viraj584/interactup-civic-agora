#!/usr/bin/env node
/**
 * Hardware-GPU (Mesa Intel UHD) 60fps CDP Screencast walkthrough recorder.
 * Streams real 60fps frames straight into FFmpeg with wall-clock timestamps
 * locked to Pipecat's timeline.json for zero stutter and zero A/V drift.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/home/chivda/ai-team/tracewise/node_modules/playwright/index.mjs';

const ASSETS_DIR = '/home/chivda/ai-team/interactup/submission/walkthrough_assets';
const TIMELINE_PATH = path.join(ASSETS_DIR, 'timeline.json');
const OUT_RAW_MP4 = path.join(ASSETS_DIR, 'walkthrough_60fps_raw.mp4');
const URL = process.env.WALKTHROUGH_URL || 'http://127.0.0.1:4173/';
const VIEWPORT = { width: 1440, height: 810 };

const timeline = JSON.parse(fs.readFileSync(TIMELINE_PATH, 'utf8'));
const sceneEndMs = (id) => {
  const s = timeline.scenes.find((x) => x.id === id);
  return Math.round(((s?.start_sec ?? 0) + (s?.slot_sec ?? 15)) * 1000);
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, Math.max(0, ms)));
}

async function installCursorOverlay(page) {
  await page.addInitScript(() => {
    window.addEventListener('DOMContentLoaded', () => {
      const dot = document.createElement('div');
      dot.id = '__walkthrough_cursor';
      Object.assign(dot.style, {
        position: 'fixed',
        top: '0px',
        left: '0px',
        width: '18px',
        height: '18px',
        borderRadius: '9999px',
        border: '2px solid #C43E26',
        background: 'rgba(196, 62, 38, 0.24)',
        boxShadow: '0 0 0 4px rgba(196, 62, 38, 0.12)',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: '999999',
        transition: 'width 0.1s ease, height 0.1s ease',
      });
      document.body.appendChild(dot);

      window.addEventListener('pointermove', (e) => {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
      });
      window.addEventListener('pointerdown', () => {
        dot.style.width = '24px';
        dot.style.height = '24px';
      });
      window.addEventListener('pointerup', () => {
        dot.style.width = '18px';
        dot.style.height = '18px';
      });
    });
  });
}

async function smoothScrollTo(page, targetY, durationMs = 750) {
  await page.evaluate(
    ({ y, dur }) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const delta = y - startY;
        const t0 = performance.now();
        function step(now) {
          const p = Math.min(1, (now - t0) / dur);
          const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          window.scrollTo(0, startY + delta * ease);
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      }),
    { y: targetY, dur: durationMs }
  );
}

async function smoothMove(page, fromX, fromY, toX, toY, steps = 22) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.mouse.move(fromX + (toX - fromX) * ease, fromY + (toY - fromY) * ease);
    await sleep(16);
  }
}

async function moveAndClick(page, locator, cursorPos, label = '') {
  try {
    const target = locator.first();
    await target.waitFor({ state: 'visible', timeout: 4000 });
    await target.scrollIntoViewIfNeeded().catch(() => {});
    const box = await target.boundingBox({ timeout: 4000 });
    if (!box) return cursorPos;
    const tx = box.x + box.width / 2;
    const ty = box.y + box.height / 2;
    await smoothMove(page, cursorPos.x, cursorPos.y, tx, ty, 18);
    await page.mouse.click(tx, ty);
    return { x: tx, y: ty };
  } catch (err) {
    console.warn(`click skipped (${label}):`, err.message.split('\n')[0]);
    return cursorPos;
  }
}

async function setRangeSmooth(page, selector, fromVal, toVal, steps = 16) {
  for (let i = 1; i <= steps; i++) {
    const val = Math.round(fromVal + ((toVal - fromVal) * i) / steps);
    await page.evaluate(
      ({ sel, v }) => {
        const el = document.querySelector(sel);
        if (!el) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        setter?.call(el, String(v));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      },
      { sel: selector, v: val }
    );
    await sleep(45);
  }
}

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle',
    '--use-angle=gl',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-sandbox',
  ],
});

const context = await browser.newContext({
  viewport: VIEWPORT,
  deviceScaleFactor: 1,
});

const page = await context.newPage();
await installCursorOverlay(page);
await page.goto(URL, { waitUntil: 'networkidle', timeout: 30000 });
await sleep(700);

// Launch FFmpeg receiving real-time wall-clock MJPEG frames at locked 60fps CFR
const ffmpeg = spawn(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-use_wallclock_as_timestamps',
    '1',
    '-f',
    'image2pipe',
    '-vcodec',
    'mjpeg',
    '-i',
    'pipe:0',
    '-fps_mode',
    'cfr',
    '-r',
    '60',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
    OUT_RAW_MP4,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] }
);

const cdp = await context.newCDPSession(page);
let capturedFrames = 0;
let lastFrameBuf = null;
let writingClosed = false;

cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const buf = Buffer.from(data, 'base64');
  lastFrameBuf = buf;
  capturedFrames += 1;
  if (!writingClosed && ffmpeg.stdin.writable) {
    ffmpeg.stdin.write(buf);
  }
  await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});

await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 92,
  maxWidth: VIEWPORT.width,
  maxHeight: VIEWPORT.height,
  everyNthFrame: 1,
});

const masterStart = Date.now();
const waitUntil = async (targetMs) => {
  const diff = targetMs - (Date.now() - masterStart);
  if (diff > 40) await sleep(diff);
};

let cursor = { x: 720, y: 405 };
await page.mouse.move(cursor.x, cursor.y);

// =========================================================================
// SCENE 1: Hero & 3D Resonance Observatory (0s -> ~26.4s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_01_hero_3d');
  await sleep(2200);

  // Smooth continuous 60fps orbit drag on the 3D canvas
  const canvasBox = await page.locator('canvas').first().boundingBox();
  if (canvasBox) {
    const cx = canvasBox.x + canvasBox.width * 0.42;
    const cy = canvasBox.y + canvasBox.height * 0.5;
    await smoothMove(page, cursor.x, cursor.y, cx, cy, 20);
    await page.mouse.down();
    await smoothMove(page, cx, cy, cx + 220, cy - 35, 55);
    await smoothMove(page, cx + 220, cy - 35, cx + 40, cy + 48, 45);
    await page.mouse.up();
    cursor = { x: cx + 40, y: cy + 48 };
  }
  await sleep(1200);

  // Fire Pulse wave
  cursor = await moveAndClick(page, page.getByRole('button', { name: /^Pulse$/i }), cursor, 'pulse1');
  await sleep(2600);

  // Step through 2 flagship chapters smoothly
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Next campus chapter/i }), cursor, 'next1');
  await sleep(2600);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Next campus chapter/i }), cursor, 'next2');
  await waitUntil(endMs);
}

// =========================================================================
// SCENE 2: Four-Audience Lens, Dark Mode & Open Proof (~26.4s -> ~56.7s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_02_audiences_theme');

  for (const label of ['Colleges', 'Brands', 'Community', 'Students']) {
    cursor = await moveAndClick(
      page,
      page.locator('[aria-label="Audience lens"]').getByRole('tab', { name: label }),
      cursor,
      `lens-${label}`
    );
    await sleep(1700);
  }

  // Toggle Dark Mode -> Pulse in Dark Mode -> Toggle back to Light Mode
  const themeBtn = page.locator('header button[aria-label*="Switch to"]');
  cursor = await moveAndClick(page, themeBtn, cursor, 'dark-on');
  await sleep(1400);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /^Pulse$/i }), cursor, 'pulse-dark');
  await sleep(3200);
  cursor = await moveAndClick(page, themeBtn, cursor, 'dark-off');
  await sleep(1100);

  // Buttery smooth scroll through verified metrics & 4-audience pillars
  await smoothScrollTo(page, 690, 900);
  await sleep(2800);
  await smoothScrollTo(page, 1340, 900);
  await sleep(2400);
  await smoothScrollTo(page, 0, 800);
  await waitUntil(endMs);
}

// =========================================================================
// SCENE 3: Speak Booth 2.0 (~56.7s -> ~81.0s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_03_speak_booth');
  const dock = page.locator('nav[aria-label="Studio Dock"]');

  cursor = await moveAndClick(page, dock.getByRole('button', { name: /Speak/i }), cursor, 'dock-speak');
  await sleep(1200);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /Load sample 30s response/i }), cursor, 'load-sample');
  await sleep(700);
  await smoothScrollTo(page, 175, 600);
  await sleep(500);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /Start 30s Challenge/i }), cursor, 'start-30s');
  await sleep(5400);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /Finish & Analyze/i }), cursor, 'finish-30s');
  await sleep(1800);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /Bank Streak XP & Mint Certificate ID/i }), cursor, 'bank-xp');
  await waitUntil(endMs);
}

// =========================================================================
// SCENE 4: Native Delhi University Immersion Lab (~81.0s -> ~108.1s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_04_immersion');
  const dock = page.locator('nav[aria-label="Studio Dock"]');

  cursor = await moveAndClick(page, dock.getByRole('button', { name: /Immersion/i }), cursor, 'dock-immersion');
  await sleep(1200);
  await smoothScrollTo(page, 210, 650);
  await sleep(600);

  await setRangeSmooth(page, '#immersion-students', 40, 120, 16);
  await sleep(400);
  await setRangeSmooth(page, '#immersion-days', 4, 6, 4);
  await sleep(800);

  await smoothScrollTo(page, 1020, 850);
  await sleep(1200);
  cursor = await moveAndClick(page, page.getByRole('tab', { name: /Technical & Market/i }), cursor, 'arena-filter');
  await sleep(2000);

  await smoothScrollTo(page, 1740, 850);
  await sleep(1000);
  cursor = await moveAndClick(page, page.getByRole('tab', { name: /^Day 4$/i }), cursor, 'day4');
  await sleep(1500);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Customize for Your Campus/i }), cursor, 'open-prop');
  await sleep(2200);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Close drawer/i }), cursor, 'close-prop');
  await waitUntil(endMs);
}

// =========================================================================
// SCENE 5: Brands & Campus Talent Studio (~108.1s -> ~128.6s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_05_partners');
  const dock = page.locator('nav[aria-label="Studio Dock"]');

  cursor = await moveAndClick(page, dock.getByRole('button', { name: /Brand/i }), cursor, 'dock-brand');
  await sleep(1200);
  await smoothScrollTo(page, 210, 650);
  await sleep(600);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /Case Track Partner/i }), cursor, 'tier-case');
  await sleep(1100);
  await setRangeSmooth(page, '#brand-campuses', 10, 35, 16);
  await sleep(800);

  await smoothScrollTo(page, 760, 800);
  await sleep(1400);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Sponsor Track/i }).first(), cursor, 'open-brand-drawer');
  await sleep(2200);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Close drawer/i }), cursor, 'close-brand-drawer');
  await waitUntil(endMs);
}

// =========================================================================
// SCENE 6: Verify & Arena (~128.6s -> ~149.4s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_06_arena_verify');
  const dock = page.locator('nav[aria-label="Studio Dock"]');

  cursor = await moveAndClick(page, dock.getByRole('button', { name: /Arena|Verify/i }), cursor, 'dock-arena');
  await sleep(1400);

  const firstChip = page.locator('button').filter({ hasText: /^IU-2026-/ }).first();
  cursor = await moveAndClick(page, firstChip, cursor, 'verify-minted');
  await sleep(2400);

  cursor = await moveAndClick(page, page.getByRole('tab', { name: /Circle Matchmaker/i }), cursor, 'tab-match');
  await sleep(1200);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Reserve Instant Seat/i }).first(), cursor, 'reserve-seat');
  await sleep(1800);

  await smoothScrollTo(page, 0, 500);
  await sleep(400);
  cursor = await moveAndClick(page, page.getByRole('tab', { name: /Core Committee/i }), cursor, 'tab-core');
  await waitUntil(endMs);
}

// =========================================================================
// SCENE 7: Closing on Overview & Unified Booking Desk (~149.4s -> ~166.4s)
// =========================================================================
{
  const endMs = sceneEndMs('scene_07_closing');
  const dock = page.locator('nav[aria-label="Studio Dock"]');

  cursor = await moveAndClick(page, dock.getByRole('button', { name: /Overview/i }), cursor, 'dock-home');
  await sleep(1200);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /Book Live Slot/i }), cursor, 'open-modal');
  await sleep(2600);
  cursor = await moveAndClick(page, page.getByRole('button', { name: /Close modal/i }), cursor, 'close-modal');
  await sleep(700);

  cursor = await moveAndClick(page, page.getByRole('button', { name: /^Pulse$/i }), cursor, 'final-pulse');
  await waitUntil(endMs);
}

// Emit one final heartbeat frame right at end timestamp so wall-clock CFR finishes cleanly
if (lastFrameBuf && ffmpeg.stdin.writable) {
  ffmpeg.stdin.write(lastFrameBuf);
}
await cdp.send('Page.stopScreencast').catch(() => {});
writingClosed = true;
ffmpeg.stdin.end();

const exitCode = await new Promise((resolve) => ffmpeg.on('close', resolve));
const totalElapsed = ((Date.now() - masterStart) / 1000).toFixed(2);
await context.close();
await browser.close();

if (exitCode !== 0) {
  throw new Error(`FFmpeg exited with code ${exitCode}`);
}
console.log(
  `Recorded 60fps Hardware-GPU walkthrough (${totalElapsed}s, ${capturedFrames} unique CDP frames):`,
  OUT_RAW_MP4,
  fs.statSync(OUT_RAW_MP4).size,
  'bytes'
);
