import React, { useEffect, useMemo, useRef } from 'react';
import { cn } from '../components/ui/Primitives';

export interface SpeakWaveformProps {
  energy: number; // 0..1
  active: boolean;
  mode: 'microphone' | 'simulated';
  reducedMotion?: boolean;
  className?: string;
}

const BAR_COUNT = 36;
const SVG_WIDTH = 648;
const SVG_HEIGHT = 136;
const CENTER_Y = SVG_HEIGHT / 2;
const MAX_BAR_HEIGHT = 108;
const MIN_BAR_HEIGHT = 8;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function computeBarMetrics(index: number, energy: number, active: boolean, phase: number) {
  const norm = (index - (BAR_COUNT - 1) / 2) / ((BAR_COUNT - 1) / 2);
  const bell = Math.exp(-norm * norm * 2.15);

  if (!active) {
    const restRipple = 0.5 + 0.5 * Math.cos(index * 0.42);
    const height = MIN_BAR_HEIGHT + bell * 8 + restRipple * 4;
    return {
      height,
      y: CENTER_Y - height / 2,
      tier: 'idle' as const,
      opacity: 0.55 + bell * 0.25,
    };
  }

  const waveA = 0.5 + 0.5 * Math.sin(index * 0.48 + phase * 3.6);
  const waveB = 0.5 + 0.5 * Math.cos(index * 0.87 - phase * 2.45 + 1.1);
  const harmonic = 0.34 + 0.42 * waveA + 0.24 * waveB;
  const activeEnvelope = Math.max(0.08, energy) * (0.42 + 0.58 * bell) * harmonic;
  const height = Math.min(MAX_BAR_HEIGHT, MIN_BAR_HEIGHT + activeEnvelope * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT));

  const tier =
    Math.abs(norm) < 0.34 || activeEnvelope > 0.56
      ? ('primary' as const)
      : Math.abs(norm) < 0.72
        ? ('secondary' as const)
        : ('idle' as const);

  return {
    height,
    y: CENTER_Y - height / 2,
    tier,
    opacity: 0.72 + Math.min(0.28, energy * 0.28),
  };
}

function getTierFill(tier: 'primary' | 'secondary' | 'idle'): string {
  if (tier === 'primary') return 'var(--color-accent)';
  if (tier === 'secondary') return 'var(--color-accent-secondary)';
  return 'var(--color-border)';
}

export function SpeakWaveform({
  energy,
  active,
  mode,
  reducedMotion = false,
  className,
}: SpeakWaveformProps): React.JSX.Element {
  const clampedEnergy = clamp01(energy);
  const barRefs = useRef<Array<SVGRectElement | null>>([]);
  const energyRef = useRef<number>(clampedEnergy);
  const activeRef = useRef<boolean>(active);
  const smoothedEnergyRef = useRef<number>(clampedEnergy);

  energyRef.current = clampedEnergy;
  activeRef.current = active;

  const staticBars = useMemo(
    () =>
      Array.from({ length: BAR_COUNT }, (_, i) => {
        const metrics = computeBarMetrics(i, clampedEnergy, active, 0.85);
        return {
          index: i,
          x: i * 18 + 4,
          ...metrics,
        };
      }),
    [clampedEnergy, active]
  );

  useEffect(() => {
    if (!active || reducedMotion) {
      // Snap bars cleanly to deterministic state when idle or reduced-motion is enabled
      for (let i = 0; i < BAR_COUNT; i++) {
        const rect = barRefs.current[i];
        if (!rect) continue;
        const m = computeBarMetrics(i, energyRef.current, active, 0.85);
        rect.setAttribute('y', m.y.toFixed(2));
        rect.setAttribute('height', m.height.toFixed(2));
        rect.setAttribute('fill', getTierFill(m.tier));
        rect.setAttribute('fill-opacity', m.opacity.toFixed(2));
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let phase = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = activeRef.current ? energyRef.current : 0;
      const smoothing = 1 - Math.exp(-dt * 14);
      smoothedEnergyRef.current += (target - smoothedEnergyRef.current) * smoothing;
      phase += dt * (1.25 + smoothedEnergyRef.current * 2.2);

      for (let i = 0; i < BAR_COUNT; i++) {
        const rect = barRefs.current[i];
        if (!rect) continue;
        const m = computeBarMetrics(i, smoothedEnergyRef.current, activeRef.current, phase);
        rect.setAttribute('y', m.y.toFixed(2));
        rect.setAttribute('height', m.height.toFixed(2));
        rect.setAttribute('fill', getTierFill(m.tier));
        rect.setAttribute('fill-opacity', m.opacity.toFixed(2));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  const dbLevel = active ? Math.round(-54 + clampedEnergy * 48) : -60;
  const energyPct = active ? Math.round(clampedEnergy * 100) : 0;

  const statusText = !active
    ? 'Acoustic Standby'
    : mode === 'microphone'
      ? 'Live Microphone'
      : 'Simulated Voice';

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5',
        className
      )}
    >
      {/* Top Telemetry Status Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              'h-2 w-2 rounded-full transition-colors',
              !active && 'bg-[var(--color-text-muted)] opacity-50',
              active && mode === 'microphone' && 'bg-[var(--color-accent)]',
              active && mode === 'simulated' && 'bg-[var(--color-accent-secondary)]'
            )}
          />
          <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            {statusText}
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-0.5 font-mono-tabular text-xs font-medium text-[var(--color-text)]">
          <span>{dbLevel} dBFS</span>
          <span className="text-[var(--color-border)]" aria-hidden="true">
            |
          </span>
          <span className="text-[var(--color-text-muted)]">{energyPct}%</span>
        </div>
      </div>

      {/* 36-Bar Responsive SVG Spectrum */}
      <div className="w-full overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-2.5 sm:px-3">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="block h-auto w-full max-h-[144px]"
          role="img"
          aria-label={`36-bar voice waveform visualizer: ${statusText}, ${dbLevel} decibels, ${energyPct}% energy`}
        >
          {/* Reference dB Horizontal Rules */}
          <line
            x1="0"
            y1={CENTER_Y - 40}
            x2={SVG_WIDTH}
            y2={CENTER_Y - 40}
            stroke="var(--color-border)"
            strokeWidth="1"
            strokeDasharray="3 5"
            opacity="0.7"
          />
          <line
            x1="0"
            y1={CENTER_Y}
            x2={SVG_WIDTH}
            y2={CENTER_Y}
            stroke="var(--color-border)"
            strokeWidth="1"
            opacity="0.9"
          />
          <line
            x1="0"
            y1={CENTER_Y + 40}
            x2={SVG_WIDTH}
            y2={CENTER_Y + 40}
            stroke="var(--color-border)"
            strokeWidth="1"
            strokeDasharray="3 5"
            opacity="0.7"
          />

          {/* 36 Acoustic Energy Bars */}
          {staticBars.map((bar) => (
            <rect
              key={bar.index}
              ref={(el) => {
                barRefs.current[bar.index] = el;
              }}
              x={bar.x}
              y={bar.y}
              width={10}
              height={bar.height}
              rx={4}
              fill={getTierFill(bar.tier)}
              fillOpacity={bar.opacity}
            />
          ))}
        </svg>
      </div>

      {/* Bottom Scale Caption */}
      <div className="mt-2.5 flex items-center justify-between gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
        <span>36-Band Vocal Envelope</span>
        <span>{active ? (reducedMotion ? 'Reduced Motion Static' : 'Real-Time Level') : 'Ready'}</span>
      </div>
    </div>
  );
}
