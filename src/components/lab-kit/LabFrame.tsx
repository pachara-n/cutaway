import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { StudioStep } from '@/lib/studioTypes';
import { isInteractiveTarget } from './StepController';
import { GlossaryText } from './GlossaryText';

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
  nextLesson?: { slug: string; labelTh: string };
}

const CHAPTER_BADGE: Array<{ label: string; pillClass: string }> = [
  { label: 'ปัญหาที่เจอ', pillClass: 'dts-pill--red' },
  { label: 'หลักการทำงาน', pillClass: 'dts-pill--blue' },
  { label: 'เชื่อมต่อระบบ', pillClass: 'dts-pill--amber' },
  { label: 'เจาะลึกกลไก', pillClass: 'dts-pill--brand' },
  { label: 'ทดลองจริง', pillClass: 'dts-pill--amber' },
  { label: 'ซ้อมแก้ปัญหา', pillClass: 'dts-pill--violet' },
  { label: 'สรุปและเช็กความเข้าใจ', pillClass: 'dts-pill--brand' },
];

const TONE_DOT: Record<TelemetryChip['tone'], string> = {
  flow: '#38bdf8',
  hit: '#2dd4bf',
  warn: '#f59e0b',
  fault: '#fb7185',
};

function parseNumericToken(raw: string): { prefix: string; num: number; decimals: number; hasCommas: boolean; suffix: string } | null {
  const m = raw.match(/^([^0-9-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!m) return null;
  const numStr = m[2]!;
  const num = Number(numStr.replace(/,/g, ''));
  if (!Number.isFinite(num)) return null;
  const dotIdx = numStr.indexOf('.');
  return {
    prefix: m[1] ?? '',
    num,
    decimals: dotIdx >= 0 ? numStr.length - dotIdx - 1 : 0,
    hasCommas: numStr.includes(','),
    suffix: m[3] ?? '',
  };
}

/** Designed-to-Scale rAF smooth numeric counter (780ms cubic ease-out) + value-in fade */
function AnimatedMetricCell({ chip }: { chip: TelemetryChip }) {
  const [display, setDisplay] = useState(chip.value);
  const [flashNonce, setFlashNonce] = useState(0);
  const prevRawRef = useRef(chip.value);
  const prevNumRef = useRef<number | null>(parseNumericToken(chip.value)?.num ?? null);

  useEffect(() => {
    const prevRaw = prevRawRef.current;
    if (prevRaw === chip.value) return;
    prevRawRef.current = chip.value;

    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';

    if (chip.value !== '—') {
      setFlashNonce((n) => n + 1);
    }

    const parsed = parseNumericToken(chip.value);
    if (!parsed || reduced) {
      prevNumRef.current = parsed?.num ?? null;
      setDisplay(chip.value);
      return;
    }

    const startVal = prevNumRef.current ?? 0;
    const endVal = parsed.num;
    prevNumRef.current = endVal;

    const startTime = performance.now();
    const duration = 760;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = startVal + (endVal - startVal) * eased;
      const formatted = parsed.decimals > 0
        ? cur.toFixed(parsed.decimals)
        : parsed.hasCommas || Math.abs(endVal) >= 1000
          ? Math.round(cur).toLocaleString()
          : String(Math.round(cur));
      setDisplay(`${parsed.prefix}${formatted}${parsed.suffix}`);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(chip.value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [chip.value]);

  const isPlaceholder = chip.value === '—';

  return (
    <div
      key={flashNonce > 0 ? `flash-${flashNonce}` : 'init'}
      className={`px-3 py-1.5 flex items-center gap-2 whitespace-nowrap ${flashNonce > 0 && !isPlaceholder ? 'anim-chip-flash' : ''}`}
      style={{ borderColor: 'var(--line-soft)' }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{
          background: isPlaceholder ? 'var(--line-strong)' : TONE_DOT[chip.tone],
        }}
        aria-hidden="true"
      />
      <span className="text-[12px] font-medium" style={{ color: 'var(--muted)' }}>
        {chip.label}
      </span>
      <span
        key={isPlaceholder ? 'dash' : `val-${flashNonce}`}
        className={`font-mono text-[12.5px] font-semibold ${!isPlaceholder && flashNonce > 0 ? 'anim-value-in' : ''}`}
        style={{ color: isPlaceholder ? 'var(--muted-2)' : 'var(--ink)' }}
      >
        {display}
      </span>
    </div>
  );
}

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
  nextLesson,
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
  const badge = CHAPTER_BADGE[activeIndex] ?? { label: 'ขั้นตอน', pillClass: 'dts-pill--brand' };
  const nextLabel = stepShortLabels[activeIndex + 1];
  const progressPct = Math.round(((activeIndex + 1) / Math.max(1, steps.length)) * 100);
  const slideCss = { '--slide': direction === 'next' ? '34px' : '-34px' } as CSSProperties;
  const chipSlideCss = { '--slide': direction === 'next' ? '14px' : '-14px' } as CSSProperties;

  return (
    <div
      data-studio-ready={ready ? 'true' : 'false'}
      className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] lg:overflow-hidden"
    >
      {/* CENTER WORKSPACE PANE (Seamless Apple Canvas, zero nested card border) */}
      <section
        className="px-5 sm:px-6 py-4 sm:py-5 flex flex-col gap-3.5 min-h-0 overflow-hidden"
        style={{ background: 'var(--paper)' }}
      >
        {/* Lesson Title + Unified Telemetry Bar + Quiet Ghost Controls */}
        <header className="space-y-3 shrink-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1
              className="text-[20px] sm:text-[23px] font-bold leading-snug truncate"
              style={{ color: 'var(--ink)' }}
            >
              {meta.titleTh}
            </h1>
            <span className="text-[12.5px] font-medium shrink-0" style={{ color: 'var(--muted)' }}>
              {meta.durationLabel} · {meta.engineLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5 min-w-0">
            {/* Single Unified Recessed Telemetry Bar (scrolls internally so Replay/Pause NEVER clip!) */}
            {hud.length > 0 && (
              <div
                className="inline-flex items-center divide-x rounded-[10px] border min-w-0 overflow-x-auto dts-scroll"
                style={{
                  background: 'var(--sheet)',
                  borderColor: 'var(--line-soft)',
                }}
              >
                {hud.slice(0, 4).map((chip) => (
                  <AnimatedMetricCell key={chip.label} chip={chip} />
                ))}
              </div>
            )}

            {/* Borderless Quiet Playback Controls (Always 100% Visible) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {onReplay && (
                <button
                  type="button"
                  onClick={onReplay}
                  className="dts-btn-ghost h-8 px-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                  className="dts-btn-ghost h-8 px-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  <span>{isPaused ? '▶ เล่น' : '⏸ พัก'}</span>
                </button>
              )}
              {onReset && !onTogglePause && (
                <button
                  type="button"
                  onClick={onReset}
                  className="dts-btn-ghost h-8 px-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  <span>รีเซ็ต</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Matte Diorama / Interactive Stage Viewport */}
        <div className="dts-stage-surface relative flex-1 min-h-[260px] flex flex-col overflow-hidden">
          <div className="relative flex-1 min-h-[220px] overflow-hidden">
            <div className="absolute inset-0 flex flex-col">
              {stage}
            </div>
          </div>

          {(stageControls || narratorCaption) && (
            <div
              className="relative z-10 border-t px-4 py-2.5 space-y-2 shrink-0"
              style={{ background: 'var(--sheet)', borderColor: 'var(--line)' }}
            >
              {stageControls}
              {narratorCaption && (
                <div className="flex items-center justify-between gap-3 text-[12.5px] overflow-hidden">
                  {legend.length > 0 && (
                    <div className="hidden sm:flex items-center gap-3.5 text-[12px] shrink-0" style={{ color: 'var(--muted)' }}>
                      {legend.map((item) => (
                        <span key={item.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <span className="w-2 h-2 rounded-full" style={{ background: item.color }} aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="truncate" style={{ color: 'var(--ink-2)' }}>
                    {narratorCaption}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Connected Milestone Stepper (Airy Track + Numbered Nodes) */}
        <div
          className="shrink-0 pt-2 pb-1 px-1"
          role="tablist"
          aria-label="ลำดับขั้นตอนบทเรียน"
        >
          <div className="relative">
            {/* Background Connecting Track spanning from center of first node to center of last node */}
            {steps.length > 1 && (
              <div
                className="pointer-events-none absolute top-[13px] h-[2px] rounded-full overflow-hidden"
                style={{
                  left: `calc(100% / ${steps.length * 2})`,
                  right: `calc(100% / ${steps.length * 2})`,
                  background: 'var(--line-strong)',
                }}
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    width: `${(activeIndex / (steps.length - 1)) * 100}%`,
                    background: 'var(--brand-solid)',
                  }}
                />
              </div>
            )}

            <div
              className="relative grid"
              style={{
                gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
              }}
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
                    className="group flex flex-col items-center gap-1.5 px-1 cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className="w-[26px] h-[26px] rounded-full flex items-center justify-center font-mono text-[11px] font-bold transition-all duration-200"
                      style={
                        isActive
                          ? {
                              background: 'var(--brand-solid)',
                              color: 'var(--brand-on-solid)',
                              boxShadow: '0 0 0 4px var(--tint-brand), 0 0 14px rgba(20, 184, 166, 0.35)',
                              transform: 'scale(1.06)',
                            }
                          : isDone
                            ? {
                                background: 'color-mix(in srgb, var(--brand-solid) 18%, var(--paper))',
                                border: '1.5px solid var(--brand-solid)',
                                color: 'var(--brand-ink)',
                              }
                            : {
                                background: 'var(--sheet)',
                                border: '1.5px solid var(--line-strong)',
                                color: 'var(--muted)',
                              }
                      }
                    >
                      {isDone ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span
                      className="text-[11.5px] leading-tight text-center truncate max-w-full transition-colors"
                      style={{
                        color: isActive ? 'var(--ink)' : isDone ? 'var(--ink-2)' : 'var(--muted)',
                        fontWeight: isActive ? 600 : 500,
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

      {/* RIGHT READING INSPECTOR PANE (Flush Apple Split View, High-Impact Thai Editorial) */}
      <aside
        className="border-t xl:border-t-0 xl:border-l flex flex-col min-h-0 overflow-hidden"
        style={{ background: 'var(--sheet)', borderColor: 'var(--line)' }}
      >
        {/* Top 2px Hairline Step Progress Bar */}
        <div className="h-[2px] w-full shrink-0" style={{ background: 'var(--line-soft)' }}>
          <div
            className="h-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%`, background: 'var(--brand-solid)' }}
          />
        </div>

        {/* Quiet Step Counter & Directional Tag */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[13px] font-medium" style={{ color: 'var(--muted)' }}>
            ขั้นตอนที่ <span className="font-mono font-semibold" style={{ color: 'var(--ink-2)' }}>{activeIndex + 1}</span> จาก {steps.length}
          </span>
          <span
            key={`badge-${activeIndex}`}
            className={`dts-pill ${badge.pillClass} anim-chip-in`}
            style={chipSlideCss}
          >
            {badge.label}
          </span>
        </div>

        {/* Directional Staggered Cascade Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto dts-scroll px-6 pb-6">
          <div
            key={activeStep.id}
            className="dts-guide-cascade space-y-5"
            style={slideCss}
          >
            <h2
              className="text-[22px] font-bold leading-[1.35]"
              style={{ color: 'var(--ink)' }}
            >
              {activeStep.headingTh}
            </h2>

            <p
              className="text-[15.5px] leading-[1.8]"
              style={{ color: 'var(--ink-2)' }}
            >
              <GlossaryText text={activeStep.bodyTh} />
            </p>

            {/* Borderless Warm Amber Key Idea Inset */}
            {activeStep.predictPromptTh && (
              <div
                className="rounded-[12px] p-4 space-y-1.5"
                style={{ background: 'var(--tint-amber)' }}
              >
                <div
                  className="flex items-center gap-2 text-[13px] font-bold"
                  style={{ color: 'var(--tone-amber-ink)' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M9 21h6v-1.5H9V21zm3-19C7.9 2 4.5 5.4 4.5 9.5c0 2.6 1.3 4.8 3.3 6.2.4.3.7.8.7 1.3v.5h7V17c0-.5.3-1 .7-1.3 2-1.4 3.3-3.6 3.3-6.2C19.5 5.4 16.1 2 12 2z" />
                  </svg>
                  <span>แก่นสำคัญ</span>
                </div>
                <p className="text-[14px] leading-[1.72]" style={{ color: 'var(--ink)' }}>
                  <GlossaryText text={activeStep.predictPromptTh} />
                </p>
              </div>
            )}

            {/* Hairline "Under the Hood" Micro-Trace (fills empty space meaningfully on Steps 1-4) */}
            {!rightExtra && activeStep.subSteps && activeStep.subSteps.length > 0 && (
              <section className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--line-soft)' }}>
                <h3 className="text-[12.5px] font-semibold" style={{ color: 'var(--muted)' }}>
                  เบื้องหลังขั้นตอนนี้
                </h3>
                <ol className="divide-y" style={{ borderColor: 'var(--line-soft)' }}>
                  {activeStep.subSteps.map((sub, i) => (
                    <li
                      key={sub.labelTh}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-3"
                      style={{ borderColor: 'var(--line-soft)' }}
                    >
                      <span
                        className="font-mono text-[11px] font-semibold pt-0.5 shrink-0"
                        style={{ color: 'var(--brand-ink)' }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[13.5px] font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                            {sub.labelTh}
                          </span>
                          {sub.metric && (
                            <span className="font-mono text-[11.5px] shrink-0" style={{ color: 'var(--muted)' }}>
                              {sub.metric}
                            </span>
                          )}
                        </div>
                        {sub.detailTh && (
                          <p className="text-[12.5px] leading-[1.6]" style={{ color: 'var(--muted)' }}>
                            {sub.detailTh}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {rightExtra && (
              <div className="pt-6 border-t" style={{ borderColor: 'var(--line-soft)' }}>
                {rightExtra}
              </div>
            )}
          </div>
        </div>

        {/* Clean Pinned Footer Navigation */}
        <div
          className="px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => onStepChange(Math.max(0, activeIndex - 1))}
              className="dts-btn-ghost h-11 px-4 text-[14px] font-medium cursor-pointer disabled:opacity-35 shrink-0"
            >
              ย้อนกลับ
            </button>
            {activeIndex < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => onStepChange(Math.min(steps.length - 1, activeIndex + 1))}
                className="dts-btn-pop flex-1 h-11 px-4 text-[14px] flex items-center justify-between gap-2 cursor-pointer min-w-0"
              >
                <span className="truncate">
                  {nextLabel ? `ถัดไป: ${nextLabel}` : 'ถัดไป'}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            ) : nextLesson ? (
              <a
                href={`/learn/${nextLesson.slug}`}
                className="dts-btn-pop flex-1 h-11 px-4 text-[14px] flex items-center justify-between gap-2 min-w-0"
              >
                <span className="truncate">บทถัดไป: {nextLesson.labelTh}</span>
                <span aria-hidden="true">→</span>
              </a>
            ) : (
              <a
                href="/curriculum"
                className="dts-btn-pop flex-1 h-11 px-4 text-[14px] flex items-center justify-between gap-2 min-w-0"
              >
                <span className="truncate">ดูภาพรวมหลักสูตรทั้งหมด</span>
                <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
