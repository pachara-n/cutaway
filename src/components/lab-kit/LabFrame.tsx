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
  { label: 'TRADE-OFF', pillClass: 'dts-pill--amber' },
  { label: 'DEEP DIVE', pillClass: 'dts-pill--blue' },
  { label: 'SCENARIO', pillClass: 'dts-pill--violet' },
  { label: 'RUBRIC', pillClass: 'dts-pill--green' },
  { label: 'MASTERY', pillClass: 'dts-pill--green' },
];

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
  const badge = CHAPTER_BADGE[activeIndex] ?? { label: 'STEP', pillClass: 'dts-pill--blue' };
  const nextLabel = stepShortLabels[activeIndex + 1];
  const progressPct = steps.length > 1 ? (activeIndex / (steps.length - 1)) * 100 : 0;

  return (
    <div
      data-studio-ready={ready ? 'true' : 'false'}
      className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_396px] gap-3.5 p-3.5 lg:overflow-hidden"
    >
      {/* CENTER SHEET: Lesson Header + Interactive Cutaway Stage + Bottom IN THIS LESSON Stepper */}
      <section className="dts-sheet p-4 sm:p-5 flex flex-col gap-3 min-h-0 overflow-hidden">
        {/* Top Breadcrumb + Generous Title + Semantic Pills */}
        <header className="space-y-1 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="font-mono text-xs truncate" style={{ color: 'var(--muted)' }}>
              {meta.breadcrumb}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="dts-pill dts-pill--amber">{meta.durationLabel}</span>
              <span className="dts-pill dts-pill--green">{meta.engineLabel}</span>
              <span className="dts-pill dts-pill--violet">{steps.length} steps</span>
            </div>
          </div>
          <h1
            className="text-2xl sm:text-[28px] font-extrabold tracking-[-0.02em] leading-[1.2] truncate"
            style={{ color: 'var(--ink)' }}
          >
            {meta.titleTh}
          </h1>
          <p className="text-[13.5px] truncate" style={{ color: 'var(--muted)' }}>
            {meta.subtitleTh}
          </p>
        </header>

        {/* Interactive Stage Surface (Telemetry HUD + Stage Canvas + Compact Controls + Legend) */}
        <div className="dts-stage-surface relative flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Top Telemetry Strip + Replay/Reset Buttons */}
          <div
            className="relative z-10 px-3.5 py-2.5 flex items-center justify-between gap-2.5 border-b shrink-0 overflow-x-auto dts-scroll"
            style={{ background: 'var(--card-2)', borderColor: 'var(--line)' }}
          >
            <div className="flex items-center gap-2 shrink-0">
              {hud.map((chip) => (
                <div
                  key={`${chip.label}-${chip.value}`}
                  className={`dts-chip ${chip.value !== '—' ? 'anim-chip-flash' : ''}`}
                  data-tone={chip.tone}
                >
                  <div
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap"
                    style={{ color: 'var(--muted)' }}
                  >
                    {chip.label}
                  </div>
                  <div
                    className="font-mono text-[15.5px] font-bold leading-tight mt-0.5 whitespace-nowrap anim-value-in"
                    style={{ color: 'var(--ink)' }}
                  >
                    {chip.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onReplay && (
                <button
                  type="button"
                  onClick={onReplay}
                  className="dts-btn-ghost h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                  className="dts-btn-ghost h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>{isPaused ? '▶ Play' : '⏸ Pause'}</span>
                </button>
              )}
              {onReset && !onTogglePause && (
                <button
                  type="button"
                  onClick={onReset}
                  className="dts-btn-ghost h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Persistent Visual Cutaway Stage (explicit absolute fill so Three.js canvas gets exact dimensions) */}
          <div className="relative flex-1 min-h-[210px] overflow-hidden">
            <div className="absolute inset-0 flex flex-col">
              {stage}
            </div>
          </div>

          {/* Interactive Stage Controls + Semantic Legend Footer */}
          {(stageControls || legend.length > 0 || narratorCaption) && (
            <div
              className="relative z-10 border-t px-3.5 py-2 space-y-1.5 shrink-0"
              style={{ background: 'var(--card-2)', borderColor: 'var(--line)' }}
            >
              {stageControls}

              {(legend.length > 0 || narratorCaption) && (
                <div className="flex items-center justify-between gap-3 pt-0.5 text-xs overflow-hidden">
                  <div className="flex items-center gap-3.5 font-mono text-[11px] shrink-0" style={{ color: 'var(--muted)' }}>
                    {legend.map((item) => (
                      <span key={item.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <span className="w-2 h-2 rounded-full" style={{ background: item.color }} aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                    ))}
                  </div>
                  {narratorCaption && (
                    <span className="truncate text-[12px]" style={{ color: 'var(--muted)' }}>
                      {narratorCaption}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom IN THIS LESSON Horizontal Numbered Timeline Stepper */}
        <div className="dts-card px-4 py-2.5 shrink-0 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-bold uppercase tracking-[0.04em]" style={{ color: 'var(--ink-2)' }}>
              IN THIS LESSON
            </span>
            <span className="font-mono" style={{ color: 'var(--muted)' }}>
              Step {activeIndex + 1} of {steps.length}
            </span>
          </div>

          <div className="relative pt-0.5">
            {/* Continuous Background Rail + Animated Brand Progress Fill */}
            <div
              className="pointer-events-none absolute top-[17px] left-6 right-6 h-[2px] rounded-full"
              style={{ background: 'var(--line-strong)' }}
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{ width: `${progressPct}%`, background: 'var(--green-bright)' }}
              />
            </div>

            <div
              className="relative z-10 grid gap-1"
              style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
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
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <span
                      className={`w-8 h-8 rounded-full font-mono text-[13px] font-bold flex items-center justify-center transition-transform ${
                        isActive ? 'scale-105' : ''
                      }`}
                      style={
                        isActive
                          ? {
                              background: 'var(--green-bg)',
                              border: '1.5px solid var(--green-border)',
                              color: 'var(--green-ink)',
                            }
                          : isDone
                            ? {
                                background: 'var(--green-soft)',
                                border: '1.5px solid var(--green-border)',
                                color: 'var(--green-bright)',
                              }
                            : {
                                background: 'var(--card)',
                                border: '1.5px solid var(--line-strong)',
                                color: 'var(--muted)',
                              }
                      }
                    >
                      {idx + 1}
                    </span>
                    <span
                      className="text-[12px] leading-tight text-center truncate w-full px-0.5"
                      style={{
                        color: isActive ? 'var(--ink)' : isDone ? 'var(--ink-2)' : 'var(--muted)',
                        fontWeight: isActive ? 700 : 500,
                      }}
                    >
                      {shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT INSPECTOR RAIL: Spacious Guide Card + YOU'LL LEARN Checklist */}
      <aside className="flex flex-col gap-3.5 min-h-0 overflow-hidden">
        {/* Top Guide Card */}
        <div className="dts-card flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="px-5 pt-4 pb-2.5 flex items-center justify-between gap-2 shrink-0">
            <span className="font-mono text-xs font-bold tracking-[0.04em]" style={{ color: 'var(--muted)' }}>
              STEP {activeIndex + 1} / {steps.length}
            </span>
            <span className={`dts-pill ${badge.pillClass}`}>{badge.label}</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto dts-scroll px-5 py-2">
            <div
              key={activeStep.id}
              className={`space-y-4 ${direction === 'next' ? 'anim-step-next' : 'anim-step-prev'}`}
            >
              <h2
                className="text-[20px] font-bold leading-[1.35]"
                style={{ color: 'var(--ink)' }}
              >
                {activeStep.headingTh}
              </h2>

              <p className="text-[14.5px] leading-[1.78]" style={{ color: 'var(--ink-2)' }}>
                {activeStep.bodyTh}
              </p>

              {/* KEY IDEA / PREDICT Tinted Callout Box */}
              {activeStep.predictPromptTh && (
                <div className="dts-callout-violet p-3.5 flex items-start gap-3">
                  <span
                    className="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'var(--tone-violet-tile)', color: 'var(--tone-violet-ink)' }}
                    aria-hidden="true"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
                    </svg>
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div
                      className="font-mono text-[10.5px] font-bold uppercase tracking-[0.06em]"
                      style={{ color: 'var(--tone-violet-ink)' }}
                    >
                      KEY IDEA · PREDICT
                    </div>
                    <p className="text-[13.5px] leading-[1.68]" style={{ color: 'var(--ink)' }}>
                      {activeStep.predictPromptTh}
                    </p>
                  </div>
                </div>
              )}

              {/* Dynamic Interactive Content for Steps 5-7 (Scenario / Rubric / Mastery) */}
              {rightExtra}
            </div>
          </div>

          {/* Pinned Back / Next CTA Footer */}
          <div className="px-5 py-3.5 border-t space-y-2 shrink-0" style={{ borderColor: 'var(--line)' }}>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => onStepChange(Math.max(0, activeIndex - 1))}
                className="dts-btn-ghost h-[42px] px-3.5 text-[13px] font-semibold cursor-pointer disabled:opacity-35 shrink-0"
              >
                ← Back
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
            <div className="text-center font-mono text-[11px]" style={{ color: 'var(--muted-2)' }}>
              ← → step &nbsp;·&nbsp; R replay{onTogglePause ? ' · Space pause' : ''}
            </div>
          </div>
        </div>

        {/* Bottom YOU'LL LEARN Dynamic Objective Checklist */}
        <div className="dts-card px-5 py-3 shrink-0 space-y-2">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.04em]" style={{ color: 'var(--ink-2)' }}>
            YOU&apos;LL LEARN
          </div>
          <ul className="space-y-1.5">
            {steps.slice(0, 4).map((s, idx) => {
              const hit = idx <= activeIndex;
              return (
                <li key={s.id} className="flex items-start gap-2.5 text-[13px] leading-snug">
                  <span
                    key={hit ? `${s.id}-hit` : s.id}
                    className={`w-4 h-4 mt-0.5 rounded-[4px] border inline-flex items-center justify-center shrink-0 font-mono text-[10px] font-bold ${
                      hit ? 'anim-check-pop' : ''
                    }`}
                    style={
                      hit
                        ? {
                            background: 'var(--green-bg)',
                            borderColor: 'var(--green-border)',
                            color: 'var(--green-bright)',
                          }
                        : {
                            background: 'transparent',
                            borderColor: 'var(--line-strong)',
                            color: 'transparent',
                          }
                    }
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span
                    className="line-clamp-1"
                    style={{ color: hit ? 'var(--ink)' : 'var(--muted)' }}
                  >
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
