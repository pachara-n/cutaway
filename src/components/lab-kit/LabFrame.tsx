import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { StudioStep } from '@/lib/studioTypes';
import { isInteractiveTarget } from './StepController';

export interface TelemetryChip {
  label: string;
  value: string;
  tone: 'flow' | 'hit' | 'warn' | 'fault';
}

export interface StageLegendItem {
  label: string;
  color: string;
}

export interface LessonMetaHeader {
  breadcrumb: string;
  titleTh: string;
  subtitleTh: string;
  durationLabel: string;
  engineLabel: string;
}

export interface LabFrameProps {
  meta: LessonMetaHeader;
  steps: StudioStep[];
  stepShortLabels: string[];
  activeIndex: number;
  onStepChange: (nextIndex: number) => void;
  onReset?: () => void;
  onReplay?: () => void;
  isPaused?: boolean;
  onTogglePause?: () => void;
  hud?: TelemetryChip[];
  legend?: StageLegendItem[];
  stage: ReactNode;
  stageControls?: ReactNode;
  rightExtra?: ReactNode;
  narratorCaption?: string;
}

const CHAPTER_BADGE: Array<{ label: string; pillClass: string }> = [
  { label: 'PROBLEM', pillClass: 'dts-pill--red' },
  { label: 'CONCEPT', pillClass: 'dts-pill--blue' },
  { label: 'CONNECT', pillClass: 'dts-pill--amber' },
  { label: 'DEEP DIVE', pillClass: 'dts-pill--brand' },
  { label: 'EXPERIMENT', pillClass: 'dts-pill--amber' },
  { label: 'SCENARIO', pillClass: 'dts-pill--violet' },
  { label: 'SUMMARY', pillClass: 'dts-pill--brand' },
];

const TONE_DOT: Record<TelemetryChip['tone'], string> = {
  flow: '#38bdf8',
  hit: '#2dd4bf',
  warn: '#f59e0b',
  fault: '#fb7185',
};

export function LabFrame({
  meta,
  steps,
  stepShortLabels,
  activeIndex,
  onStepChange,
  onReset,
  onReplay,
  isPaused,
  onTogglePause,
  hud = [],
  legend = [],
  stage,
  stageControls,
  rightExtra,
  narratorCaption,
}: LabFrameProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const prevIdxRef = useRef(activeIndex);
  const direction = activeIndex >= prevIdxRef.current ? 'next' : 'prev';
  useEffect(() => {
    prevIdxRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (e.key === 'ArrowRight') {
        onStepChange(Math.min(steps.length - 1, activeIndex + 1));
      } else if (e.key === 'ArrowLeft') {
        onStepChange(Math.max(0, activeIndex - 1));
      } else if ((e.key === 'r' || e.key === 'R') && (onReplay || onReset)) {
        (onReplay ?? onReset)?.();
      } else if (e.key === ' ' && onTogglePause) {
        e.preventDefault();
        onTogglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length, activeIndex, onStepChange, onReplay, onReset, onTogglePause]);

  const activeStep = steps[activeIndex] ?? steps[0]!;
  const badge = CHAPTER_BADGE[activeIndex] ?? { label: 'STEP', pillClass: 'dts-pill--brand' };
  const nextLabel = stepShortLabels[activeIndex + 1];

  return (
    <div
      data-studio-ready={ready ? 'true' : 'false'}
      className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_384px] gap-3 p-3 lg:overflow-hidden"
    >
      {/* CENTER FLOATING STUDIO PANEL */}
      <section className="dts-sheet p-4 sm:p-5 flex flex-col gap-3.5 min-h-0 overflow-hidden">
        {/* Top Title + Compact Telemetry Dot Pills + Replay/Pause Row */}
        <header className="space-y-3 shrink-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1
              className="text-xl sm:text-[25px] font-extrabold tracking-[-0.02em] leading-tight truncate"
              style={{ color: 'var(--ink)' }}
            >
              {meta.titleTh}
            </h1>
            <span className="font-mono text-xs shrink-0" style={{ color: 'var(--muted)' }}>
              {meta.durationLabel} · {meta.engineLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 overflow-x-auto dts-scroll pb-0.5">
            {/* Compact Colored-Dot Telemetry Pills (Concept D Style!) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {hud.slice(0, 4).map((chip) => (
                <div
                  key={`${chip.label}-${chip.value}`}
                  className={`dts-telemetry-pill ${chip.value !== '—' ? 'anim-chip-flash' : ''}`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: TONE_DOT[chip.tone] }}
                    aria-hidden="true"
                  />
                  <span style={{ color: 'var(--muted)' }}>{chip.label}</span>
                  <span style={{ color: 'var(--muted-2)' }}>·</span>
                  <span className="font-bold anim-value-in" style={{ color: 'var(--ink)' }}>
                    {chip.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Rounded Pill Replay / Pause Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {onReplay && (
                <button
                  type="button"
                  onClick={onReplay}
                  className="dts-btn-ghost h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  <span>Replay</span>
                </button>
              )}
              {onTogglePause && (
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="dts-btn-ghost h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>{isPaused ? '▶ Play' : '⏸ Pause'}</span>
                </button>
              )}
              {onReset && !onTogglePause && (
                <button
                  type="button"
                  onClick={onReset}
                  className="dts-btn-ghost h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Clean Matte Diorama Stage Viewport */}
        <div className="dts-stage-surface relative flex-1 min-h-[260px] flex flex-col overflow-hidden">
          <div className="relative flex-1 min-h-[220px] overflow-hidden">
            <div className="absolute inset-0 flex flex-col">
              {stage}
            </div>
          </div>

          {/* Interactive Controls / Subtle Caption Footer inside Stage */}
          {(stageControls || narratorCaption) && (
            <div
              className="relative z-10 border-t px-4 py-2.5 space-y-2 shrink-0"
              style={{ background: 'var(--card-2)', borderColor: 'var(--line)' }}
            >
              {stageControls}
              {narratorCaption && (
                <div className="flex items-center justify-between gap-3 text-xs overflow-hidden">
                  {legend.length > 0 && (
                    <div className="hidden sm:flex items-center gap-3.5 font-mono text-[11px] shrink-0" style={{ color: 'var(--muted)' }}>
                      {legend.map((item) => (
                        <span key={item.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <span className="w-2 h-2 rounded-full" style={{ background: item.color }} aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="truncate text-[12px]" style={{ color: 'var(--muted)' }}>
                    {narratorCaption}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Segmented Horizontal Pill Step Bar (Concept D Signature!) */}
        <div
          className="rounded-full border p-1 shrink-0 grid gap-1"
          style={{
            background: 'var(--card-2)',
            borderColor: 'var(--line)',
            gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
          }}
          role="tablist"
          aria-label="ลำดับขั้นตอนบทเรียน"
        >
          {steps.map((s, idx) => {
            const isActive = idx === activeIndex;
            const isDone = idx < activeIndex;
            const shortLabel = stepShortLabels[idx] ?? `Step ${idx + 1}`;
            const roleSuffix = idx === 4 ? 'Scenario' : idx === 5 ? 'Rubric' : idx === 6 ? 'Mastery' : shortLabel;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onStepChange(idx)}
                aria-label={`Step ${idx + 1}: ${roleSuffix}`}
                aria-pressed={isActive}
                className="h-9 px-2 rounded-full text-[12.5px] flex items-center justify-center gap-1.5 truncate cursor-pointer transition-all"
                style={
                  isActive
                    ? {
                        background: 'linear-gradient(180deg, var(--brand-solid) 0%, var(--brand-solid-2) 100%)',
                        color: 'var(--brand-on-solid)',
                        fontWeight: 700,
                      }
                    : isDone
                      ? {
                          background: 'rgba(20, 184, 166, 0.09)',
                          color: 'var(--ink-2)',
                          fontWeight: 600,
                        }
                      : {
                          background: 'transparent',
                          color: 'var(--muted)',
                          fontWeight: 500,
                        }
                }
              >
                <span className="truncate">{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* RIGHT FLOATING READING CARD (Single Unified Panel matching Concept D) */}
      <aside className="dts-card flex flex-col min-h-0 overflow-hidden">
        {/* Top Meta Header */}
        <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-2 shrink-0">
          <span className="font-mono text-xs font-semibold tracking-[0.04em]" style={{ color: 'var(--muted)' }}>
            STEP {activeIndex + 1} OF {steps.length}
          </span>
          <span className={`dts-pill ${badge.pillClass}`}>{badge.label}</span>
        </div>

        {/* Animated Scrollable Reading Body */}
        <div className="flex-1 min-h-0 overflow-y-auto dts-scroll px-5 pb-4">
          <div
            key={activeStep.id}
            className={`space-y-4 ${direction === 'next' ? 'anim-step-next' : 'anim-step-prev'}`}
          >
            <h2 className="text-[21px] font-extrabold leading-[1.32]" style={{ color: 'var(--ink)' }}>
              {activeStep.headingTh}
            </h2>

            <p className="text-[14.5px] leading-[1.8]" style={{ color: 'var(--ink-2)' }}>
              {activeStep.bodyTh}
            </p>

            {/* Warm Amber KEY IDEA Callout with Lightbulb Icon (Concept D!) */}
            {activeStep.predictPromptTh && (
              <div className="dts-callout-amber p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--tone-amber-ink)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M9 21h6v-1.5H9V21zm3-19C7.9 2 4.5 5.4 4.5 9.5c0 2.6 1.3 4.8 3.3 6.2.4.3.7.8.7 1.3v.5h7V17c0-.5.3-1 .7-1.3 2-1.4 3.3-3.6 3.3-6.2C19.5 5.4 16.1 2 12 2z" />
                  </svg>
                  <span>KEY IDEA</span>
                </div>
                <p className="text-[13.5px] leading-[1.7]" style={{ color: 'var(--ink)' }}>
                  {activeStep.predictPromptTh}
                </p>
              </div>
            )}

            {rightExtra}
          </div>
        </div>

        {/* Pinned Navigation + Integrated Compact Objective Checklist */}
        <div className="px-5 py-4 border-t space-y-4 shrink-0" style={{ borderColor: 'var(--line)' }}>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => onStepChange(Math.max(0, activeIndex - 1))}
              className="dts-btn-ghost h-[42px] px-4 text-[13.5px] font-semibold cursor-pointer disabled:opacity-35 shrink-0"
            >
              Back
            </button>
            <button
              type="button"
              disabled={activeIndex === steps.length - 1}
              onClick={() => onStepChange(Math.min(steps.length - 1, activeIndex + 1))}
              className="dts-btn-pop flex-1 h-[42px] px-4 text-[13.5px] flex items-center justify-between gap-2 cursor-pointer disabled:opacity-35 min-w-0"
            >
              <span className="truncate">
                {nextLabel ? `Next: ${nextLabel}` : 'จบบทเรียนแล้ว'}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* Clean Borderless Integrated Checklist (Concept D!) */}
          <ul className="space-y-1.5 pt-1">
            {steps.slice(0, 4).map((s, idx) => {
              const hit = idx <= activeIndex;
              return (
                <li key={s.id} className="flex items-center gap-2.5 text-[12.5px]">
                  {hit ? (
                    <svg
                      key={`${s.id}-hit`}
                      width="14"
                      height="14"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="var(--brand-solid)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0 anim-check-pop"
                      aria-hidden="true"
                    >
                      <polyline points="4 10.5 8 14.5 16 6" />
                    </svg>
                  ) : (
                    <span
                      className="w-3.5 h-3.5 rounded-full border shrink-0"
                      style={{ borderColor: 'var(--line-strong)' }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate" style={{ color: hit ? 'var(--ink-2)' : 'var(--muted)' }}>
                    {s.headingTh}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
