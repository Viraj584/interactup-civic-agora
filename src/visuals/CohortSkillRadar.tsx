import React, { useMemo, useState } from 'react';
import { cn } from '../components/ui/Primitives';

export interface SkillAxisMetric {
  axis: string;
  baseline: number; // 0..100
  postImmersion: number; // 0..100
  unit?: string;
}

export interface CohortSkillRadarProps {
  metrics?: SkillAxisMetric[];
  title?: string;
  caption?: string;
  className?: string;
}

const DEFAULT_METRICS: SkillAxisMetric[] = [
  { axis: 'Executive Presence', baseline: 46, postImmersion: 89 },
  { axis: 'Impromptu Clarity', baseline: 52, postImmersion: 87 },
  { axis: 'Crisis Composure', baseline: 38, postImmersion: 88 },
  { axis: 'Strategic Negotiation', baseline: 49, postImmersion: 91 },
  { axis: 'Team Execution', baseline: 44, postImmersion: 82 },
  { axis: 'Brand Persuasion', baseline: 41, postImmersion: 84 },
];

const VB_W = 440;
const VB_H = 330;
const CX = VB_W / 2;
const CY = VB_H / 2 + 4;
const RADIUS = 108;
const LABEL_RADIUS = 128;

function pointFor(index: number, count: number, value: number, radius = RADIUS) {
  const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
  const r = (Math.max(0, Math.min(100, value)) / 100) * radius;
  return { x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r, angle };
}

function splitLabel(label: string): string[] {
  const words = label.split(' ');
  if (words.length <= 1) return [label];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function CohortSkillRadar({
  metrics = DEFAULT_METRICS,
  title = 'Cohort Competency Shift',
  caption = '360° observer rubric · pre-cohort baseline vs. post-immersion score',
  className,
}: CohortSkillRadarProps): React.JSX.Element {
  const [showBaseline, setShowBaseline] = useState(true);
  const [showPost, setShowPost] = useState(true);
  const [activeAxis, setActiveAxis] = useState<number | null>(null);
  const count = metrics.length;

  const polygons = useMemo(() => {
    const toPath = (key: 'baseline' | 'postImmersion') =>
      metrics
        .map((m, i) => {
          const p = pointFor(i, count, m[key]);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');
    return { baseline: toPath('baseline'), post: toPath('postImmersion') };
  }, [metrics, count]);

  const avgLift = useMemo(() => {
    if (!count) return 0;
    const total = metrics.reduce((acc, m) => acc + (m.postImmersion - m.baseline), 0);
    return Math.round(total / count);
  }, [metrics, count]);

  const focus = activeAxis !== null ? metrics[activeAxis] : null;

  return (
    <div
      className={cn(
        'w-full rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5',
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            {caption}
          </p>
          <h3 className="mt-1 font-display text-2xl leading-tight text-[var(--color-text)]">{title}</h3>
        </div>
        <div className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-1 font-mono-tabular text-xs text-[var(--color-accent-secondary)]">
          Avg lift +{avgLift} pts
        </div>
      </div>

      <div className="mt-3 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="mx-auto block h-auto w-full max-w-[460px]"
          role="img"
          aria-label={`${title}: ${metrics
            .map((m) => `${m.axis} ${m.baseline} to ${m.postImmersion}`)
            .join(', ')}`}
        >
          {[25, 50, 75, 100].map((ring) => (
            <polygon
              key={ring}
              points={metrics
                .map((_, i) => {
                  const p = pointFor(i, count, ring);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ')}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth={ring === 100 ? 1.2 : 1}
              strokeDasharray={ring === 100 ? undefined : '3 4'}
            />
          ))}
          {metrics.map((m, i) => {
            const outer = pointFor(i, count, 100);
            const label = pointFor(i, count, 100, LABEL_RADIUS);
            const cos = Math.cos(label.angle);
            const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
            const lines = splitLabel(m.axis);
            const isActive = activeAxis === i;
            const baseY = label.y - ((lines.length - 1) * 13) / 2 + 4;
            return (
              <g
                key={m.axis}
                onMouseEnter={() => setActiveAxis(i)}
                onMouseLeave={() => setActiveAxis(null)}
                onClick={() => setActiveAxis((prev) => (prev === i ? null : i))}
                className="cursor-pointer"
              >
                <line
                  x1={CX}
                  y1={CY}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={isActive ? 'var(--color-accent)' : 'var(--color-border)'}
                  strokeWidth={isActive ? 1.6 : 1}
                />
                <text
                  textAnchor={anchor}
                  fontSize="11.5"
                  fontWeight={isActive ? 700 : 500}
                  fill={isActive ? 'var(--color-text)' : 'var(--color-text-muted)'}
                  style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }}
                >
                  {lines.map((line, li) => (
                    <tspan key={line} x={label.x} y={baseY + li * 13}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}

          {showBaseline ? (
            <polygon
              points={polygons.baseline}
              fill="var(--color-text-muted)"
              fillOpacity={0.12}
              stroke="var(--color-text-muted)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          ) : null}
          {showPost ? (
            <polygon
              points={polygons.post}
              fill="var(--color-accent)"
              fillOpacity={0.16}
              stroke="var(--color-accent)"
              strokeWidth={2}
              strokeLinejoin="round"
            />
          ) : null}
          {showPost
            ? metrics.map((m, i) => {
                const p = pointFor(i, count, m.postImmersion);
                return (
                  <circle
                    key={`post-${m.axis}`}
                    cx={p.x}
                    cy={p.y}
                    r={activeAxis === i ? 5 : 3.4}
                    fill="var(--color-accent)"
                    stroke="var(--color-surface)"
                    strokeWidth={1.5}
                  />
                );
              })
            : null}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Toggle radar series">
          <button
            type="button"
            aria-pressed={showBaseline}
            onClick={() => setShowBaseline((v) => !v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              showBaseline
                ? 'border-[var(--color-text-muted)] text-[var(--color-text)]'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)] opacity-70'
            )}
          >
            <span className="h-2 w-3 rounded-sm border border-dashed border-[var(--color-text-muted)]" />
            Pre-cohort baseline
          </button>
          <button
            type="button"
            aria-pressed={showPost}
            onClick={() => setShowPost((v) => !v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              showPost
                ? 'border-[var(--color-accent)] text-[var(--color-text)]'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)] opacity-70'
            )}
          >
            <span className="h-2 w-3 rounded-sm bg-[var(--color-accent)]" />
            Post-immersion 360°
          </button>
        </div>
        <p className="font-mono-tabular text-xs text-[var(--color-text-muted)]" aria-live="polite">
          {focus
            ? `${focus.axis}: ${focus.baseline} → ${focus.postImmersion} (+${focus.postImmersion - focus.baseline})`
            : 'Hover or tap an axis to inspect'}
        </p>
      </div>
    </div>
  );
}

export default CohortSkillRadar;
