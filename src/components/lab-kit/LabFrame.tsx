import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { StudioStep } from '@/lib/studioTypes';
import { isInteractiveTarget } from './StepController';
import { GlossaryText } from './GlossaryText';

export interface TelemetryChip {
  label: string;
  value: string;
  tone: 'flow' | 'hit' | 'warn' | 'fault';
  icon?: 'clock' | 'zap' | 'cpu' | 'db' | 'users' | 'shield' | 'alert';
}

export interface StoryNoteCardRow {
  label: string;
  value?: string;
  accent?: 'teal' | 'amber' | 'rose' | 'violet';
}

export interface StoryNoteCardSpec {
  id: string;
  icon?: 'flag' | 'pulse' | 'clock' | 'shield' | 'bolt';
  title: string;
  rows: StoryNoteCardRow[];
  footnote?: string;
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
  importanceLabel?: string;
  importanceLevel?: 'core' | 'interview' | 'deep';
}

export interface StoryObjective {
  id: string;
  labelTh: string;
  unlockStep: number;
}

export interface LabFrameProps {
  variant?: 'default' | 'story';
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
  showLegendInStory?: boolean;
  storyObjectives?: StoryObjective[];
  storyNoteCard?: StoryNoteCardSpec;
  storyExtraAction?: ReactNode;
  storyFooterAction?: ReactNode;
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

const EYEBROW_BADGE: Record<string, { label: string; pillClass: string }> = {
  PROBLEM: { label: 'ปัญหาที่เจอ', pillClass: 'dts-pill--red' },
  INSIGHT: { label: 'จุดสังเกต', pillClass: 'dts-pill--blue' },
  SOLUTION: { label: 'ทางแก้', pillClass: 'dts-pill--brand' },
  TECHNIQUE: { label: 'เทคนิค', pillClass: 'dts-pill--amber' },
  RECAP: { label: 'สรุปบทนี้', pillClass: 'dts-pill--brand' },
  PATTERN: { label: 'รูปแบบหลัก', pillClass: 'dts-pill--blue' },
  'TRADE-OFF': { label: 'ข้อแลกเปลี่ยน', pillClass: 'dts-pill--amber' },
  SCENARIO: { label: 'ซ้อมแก้จริง', pillClass: 'dts-pill--violet' },
  SUMMARY: { label: 'สรุป', pillClass: 'dts-pill--brand' },
  MASTERY: { label: 'ต่อยอด', pillClass: 'dts-pill--brand' },
};

const CALLOUT_STYLE: Record<'warn' | 'info' | 'good' | 'next', { bg: string; border: string; ink: string }> = {
  warn: {
    bg: 'color-mix(in srgb, var(--eng-fault) 10%, transparent)',
    border: 'color-mix(in srgb, var(--eng-fault) 32%, transparent)',
    ink: 'var(--eng-fault)',
  },
  info: {
    bg: 'var(--tint-amber)',
    border: 'color-mix(in srgb, var(--eng-warn) 28%, transparent)',
    ink: 'var(--tone-amber-ink)',
  },
  good: {
    bg: 'color-mix(in srgb, var(--brand-solid) 10%, transparent)',
    border: 'color-mix(in srgb, var(--brand-solid) 28%, transparent)',
    ink: 'var(--brand-ink)',
  },
  next: {
    bg: 'var(--paper)',
    border: 'var(--line-strong)',
    ink: 'var(--muted)',
  },
};

const CHANGE_META: Record<'add' | 'update' | 'remove', { symbol: string; color: string }> = {
  add: { symbol: '+', color: 'var(--brand-ink)' },
  update: { symbol: '~', color: 'var(--tone-amber-ink)' },
  remove: { symbol: '−', color: 'var(--eng-fault)' },
};

const STORY_METRIC_ACCENT: Record<TelemetryChip['tone'], { border: string; value: string }> = {
  flow: { border: 'var(--hero-tab-border)', value: 'var(--ink)' },
  hit: { border: 'color-mix(in srgb, var(--brand-solid) 42%, var(--hero-tab-border))', value: 'var(--brand-ink)' },
  warn: { border: 'color-mix(in srgb, var(--eng-warn) 48%, var(--hero-tab-border))', value: 'var(--tone-amber-ink)' },
  fault: { border: 'color-mix(in srgb, var(--eng-fault) 55%, var(--hero-tab-border))', value: 'var(--eng-fault)' },
};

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

function useAnimatedMetricValue(rawValue: string) {
  const [display, setDisplay] = useState(rawValue);
  const [flashNonce, setFlashNonce] = useState(0);
  const prevRawRef = useRef(rawValue);
  const prevNumRef = useRef<number | null>(parseNumericToken(rawValue)?.num ?? null);

  useEffect(() => {
    const prevRaw = prevRawRef.current;
    if (prevRaw === rawValue) return;
    prevRawRef.current = rawValue;

    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';

    if (rawValue !== '—') {
      setFlashNonce((n) => n + 1);
    }

    const parsed = parseNumericToken(rawValue);
    if (!parsed || reduced) {
      prevNumRef.current = parsed?.num ?? null;
      setDisplay(rawValue);
      return;
    }

    const startVal = prevNumRef.current ?? 0;
    const endVal = parsed.num;
    prevNumRef.current = endVal;

    const startTime = performance.now();
    const duration = 680;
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
        setDisplay(rawValue);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [rawValue]);

  return { display, flashNonce };
}

/** Designed-to-Scale rAF smooth numeric counter (680ms cubic ease-out) + value-in fade */
function AnimatedMetricCell({ chip }: { chip: TelemetryChip }) {
  const { display, flashNonce } = useAnimatedMetricValue(chip.value);
  const isPlaceholder = chip.value === '—';

  return (
    <div
      key={flashNonce > 0 ? `flash-${flashNonce}` : 'init'}
      className={`px-2.5 py-1 flex items-center gap-1.5 whitespace-nowrap ${flashNonce > 0 && !isPlaceholder ? 'anim-chip-flash' : ''}`}
      style={{ borderColor: 'var(--line-soft)' }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{
          background: isPlaceholder ? 'var(--line-strong)' : TONE_DOT[chip.tone],
        }}
        aria-hidden="true"
      />
      <span className="text-[11.5px] font-medium" style={{ color: 'var(--muted)' }}>
        {chip.label}
      </span>
      <span
        key={isPlaceholder ? 'dash' : `val-${flashNonce}`}
        className={`font-mono text-[12px] font-semibold ${!isPlaceholder && flashNonce > 0 ? 'anim-value-in' : ''}`}
        style={{ color: isPlaceholder ? 'var(--muted-2)' : 'var(--ink)' }}
      >
        {display}
      </span>
    </div>
  );
}

function MetricMiniIcon({ kind }: { kind: NonNullable<TelemetryChip['icon']> }) {
  const props = { width: 11, height: 11, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  switch (kind) {
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></svg>;
    case 'zap':
      return <svg {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>;
    case 'cpu':
      return <svg {...props}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>;
    case 'db':
      return <svg {...props}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></svg>;
    case 'users':
      return <svg {...props}><circle cx="9" cy="8" r="3" /><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" /><path d="M16 11a2.5 2.5 0 1 0 0-5M21 19c0-2.2-1.8-4-4-4.6" /></svg>;
    case 'shield':
      return <svg {...props}><path d="M12 2l8 4v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V6l8-4z" /></svg>;
    case 'alert':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>;
  }
}

function NoteCardIcon({ kind }: { kind: NonNullable<StoryNoteCardSpec['icon']> }) {
  const props = { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  switch (kind) {
    case 'flag':
      return <svg {...props}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>;
    case 'pulse':
      return <svg {...props}><polyline points="22 12 18 12 15 20 9 4 6 12 2 12" /></svg>;
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></svg>;
    case 'shield':
      return <svg {...props}><path d="M12 2l8 4v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V6l8-4z" /></svg>;
    case 'bolt':
      return <svg {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>;
  }
}

const NOTE_ACCENT: Record<NonNullable<StoryNoteCardRow['accent']>, string> = {
  teal: 'var(--brand-ink)',
  amber: 'var(--tone-amber-ink)',
  rose: 'var(--eng-fault)',
  violet: 'var(--eng-violet, #a78bfa)',
};

/** Compact floating HUD metric card inside the Guided Story stage */
function StoryMetricCard({ chip }: { chip: TelemetryChip }) {
  const { display, flashNonce } = useAnimatedMetricValue(chip.value);
  const accent = STORY_METRIC_ACCENT[chip.tone];

  return (
    <div
      className="px-2.5 py-1.5 rounded-[10px] border backdrop-blur-sm min-w-[90px] transition-colors duration-300"
      style={{
        background: 'var(--hero-tab-bg)',
        borderColor: accent.border,
      }}
    >
      <div className="flex items-center gap-1 text-[9.5px] font-semibold tracking-wide leading-tight whitespace-nowrap" style={{ color: 'var(--muted)' }}>
        {chip.icon && <MetricMiniIcon kind={chip.icon} />}
        <span>{chip.label}</span>
      </div>
      <div
        key={`sv-${flashNonce}`}
        className={`font-mono text-[14.5px] font-bold leading-snug tabular-nums whitespace-nowrap mt-0.5 ${flashNonce > 0 ? 'anim-value-in' : ''}`}
        style={{ color: accent.value }}
      >
        {display}
      </div>
    </div>
  );
}

/** Floating callout note card (like "THE BRIEF" / "WHO READS WHAT") anchored bottom-right in stage */
function StoryNoteCard({ card }: { card: StoryNoteCardSpec }) {
  return (
    <div
      key={card.id}
      className="hidden md:block absolute bottom-3.5 right-3.5 z-20 max-w-[275px] rounded-[12px] border backdrop-blur-md px-3.5 py-2.5 anim-value-in pointer-events-none"
      style={{
        background: 'var(--hero-tab-bg)',
        borderColor: 'var(--hero-tab-border)',
        boxShadow: '0 8px 24px -12px rgba(0,0,0,0.45)',
      }}
    >
      <div
        className="flex items-center gap-1.5 pb-1.5 mb-2 border-b text-[10.5px] font-mono font-semibold tracking-wider uppercase"
        style={{ color: 'var(--muted)', borderColor: 'var(--line-soft)' }}
      >
        {card.icon && <NoteCardIcon kind={card.icon} />}
        <span>{card.title}</span>
      </div>
      <div className="space-y-1 font-mono text-[11.5px] leading-snug">
        {card.rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <span style={{ color: 'var(--ink-2)' }}>{row.label}</span>
            {row.value && (
              <span
                className="font-semibold whitespace-nowrap shrink-0"
                style={{ color: row.accent ? NOTE_ACCENT[row.accent] : 'var(--ink)' }}
              >
                {row.value}
              </span>
            )}
          </div>
        ))}
      </div>
      {card.footnote && (
        <p className="mt-2 pt-1.5 border-t text-[11px] leading-snug" style={{ color: 'var(--muted)', borderColor: 'var(--line-soft)' }}>
          {card.footnote}
        </p>
      )}
    </div>
  );
}

export function LabFrame({
  variant = 'default',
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
  showLegendInStory = false,
  storyObjectives = [],
  storyNoteCard,
  storyExtraAction,
  storyFooterAction,
  stage,
  stageControls,
  rightExtra,
  nextLesson,
}: LabFrameProps) {
  const isStory = variant === 'story';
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
  const badge = (isStory ? EYEBROW_BADGE[activeStep.eyebrowTh] : undefined)
    ?? CHAPTER_BADGE[activeIndex]
    ?? EYEBROW_BADGE[activeStep.eyebrowTh]
    ?? { label: 'ขั้นตอน', pillClass: 'dts-pill--brand' };
  const nextLabel = stepShortLabels[activeIndex + 1];
  const progressPct = Math.round(((activeIndex + 1) / Math.max(1, steps.length)) * 100);
  const slideCss = { '--slide': direction === 'next' ? '34px' : '-34px' } as CSSProperties;
  const chipSlideCss = { '--slide': direction === 'next' ? '14px' : '-14px' } as CSSProperties;
  const bodyParagraphs = activeStep.bodyTh
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const isDenseStepper = steps.length > 9;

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
        {/* Lesson Title (+ Breadcrumb, Subtitle & colored pills in Story mode) */}
        <header className={isStory ? 'space-y-1 shrink-0' : 'space-y-2.5 shrink-0'}>
          {isStory && meta.breadcrumb && (
            <div className="text-[11px] font-mono truncate" style={{ color: 'var(--muted)' }}>
              {meta.breadcrumb}
            </div>
          )}
          <div className="flex items-center justify-between gap-3 min-w-0">
            <h1
              className={`${isStory ? 'text-[19px] sm:text-[21px]' : 'text-[20px] sm:text-[23px]'} font-bold leading-snug truncate min-w-0 flex-1`}
              style={{ color: 'var(--ink)' }}
            >
              {meta.titleTh}
            </h1>
            {isStory && (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0 text-[11px] font-semibold">
                {meta.importanceLabel && (
                  <span
                    className="px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 whitespace-nowrap"
                    style={
                      meta.importanceLevel === 'core'
                        ? {
                            color: 'var(--brand-ink)',
                            background: 'color-mix(in srgb, var(--brand-solid) 12%, transparent)',
                            borderColor: 'color-mix(in srgb, var(--brand-solid) 32%, transparent)',
                          }
                        : meta.importanceLevel === 'interview'
                          ? {
                              color: 'var(--tone-amber-ink)',
                              background: 'var(--tint-amber)',
                              borderColor: 'color-mix(in srgb, var(--eng-warn) 32%, transparent)',
                            }
                          : {
                              color: 'var(--muted)',
                              background: 'var(--ctrl-bg)',
                              borderColor: 'var(--line)',
                            }
                    }
                  >
                    <span>{meta.importanceLabel}</span>
                  </span>
                )}
                <span
                  className="px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 whitespace-nowrap"
                  style={{
                    color: 'var(--tone-amber-ink)',
                    background: 'var(--tint-amber)',
                    borderColor: 'color-mix(in srgb, var(--eng-warn) 32%, transparent)',
                  }}
                >
                  <MetricMiniIcon kind="clock" />
                  <span>{meta.durationLabel}</span>
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 whitespace-nowrap"
                  style={{
                    color: 'var(--brand-ink)',
                    background: 'color-mix(in srgb, var(--brand-solid) 12%, transparent)',
                    borderColor: 'color-mix(in srgb, var(--brand-solid) 32%, transparent)',
                  }}
                >
                  <span>{steps.length} ขั้น</span>
                </span>
              </div>
            )}
          </div>
          {isStory && meta.subtitleTh && (
            <p className="text-[12.5px] leading-snug truncate" style={{ color: 'var(--muted)' }}>
              {meta.subtitleTh}
            </p>
          )}

          {!isStory && hud.length > 0 && (
            <div
              className="flex flex-wrap items-center rounded-[10px] border w-fit max-w-full"
              style={{
                background: 'var(--sheet)',
                borderColor: 'var(--line-soft)',
              }}
            >
              {hud.slice(0, 4).map((chip, idx) => (
                <div
                  key={chip.label}
                  className={idx > 0 ? 'border-l' : ''}
                  style={{ borderColor: 'var(--line-soft)' }}
                >
                  <AnimatedMetricCell chip={chip} />
                </div>
              ))}
            </div>
          )}
        </header>

        {/* Matte Diorama / Interactive Stage Viewport */}
        <div className="dts-stage-surface relative flex-1 min-h-[260px] flex flex-col overflow-hidden">
          <div className="relative flex-1 min-h-[220px] overflow-hidden">
            <div className="absolute inset-0 flex flex-col">
              {stage}
            </div>

            {isStory && hud.length > 0 && (
              <div className="absolute top-3 left-3 z-20 flex flex-wrap items-stretch gap-1.5 max-w-[calc(100%-92px)] pointer-events-none">
                {hud.slice(0, 4).map((chip) => (
                  <StoryMetricCard key={chip.label} chip={chip} />
                ))}
              </div>
            )}

            {isStory && showLegendInStory && legend.length > 0 && (
              <div
                className="hidden sm:flex absolute bottom-3 left-3.5 z-20 items-center gap-3 text-[11px] pointer-events-none"
                style={{ color: 'var(--muted)' }}
              >
                {legend.map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full" style={{ background: item.color }} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            )}

            {isStory && storyNoteCard && <StoryNoteCard card={storyNoteCard} />}

            {(onReplay || onTogglePause || onReset) && (
              <div
                className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-0.5 p-0.5 rounded-[9px] border backdrop-blur-sm opacity-65 hover:opacity-100 focus-within:opacity-100 transition-opacity"
                style={{
                  background: 'var(--hero-tab-bg)',
                  borderColor: 'var(--hero-tab-border)',
                }}
              >
                {onReplay && (
                  <button
                    type="button"
                    onClick={onReplay}
                    title="เล่นแอนิเมชันใหม่ (R)"
                    aria-label="เล่นแอนิเมชันใหม่"
                    className="w-7 h-7 rounded-[7px] inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--ctrl-hover)]"
                    style={{ color: 'var(--muted)' }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  </button>
                )}
                {onTogglePause && (
                  <button
                    type="button"
                    onClick={onTogglePause}
                    aria-pressed={isPaused}
                    title={isPaused ? 'เล่นแอนิเมชัน (Space)' : 'พักแอนิเมชัน (Space)'}
                    aria-label={isPaused ? 'เล่นแอนิเมชัน' : 'พักแอนิเมชัน'}
                    className="w-7 h-7 rounded-[7px] inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--ctrl-hover)]"
                    style={{ color: isPaused ? 'var(--brand-ink)' : 'var(--muted)' }}
                  >
                    {isPaused ? (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    ) : (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                    )}
                  </button>
                )}
                {onReset && !onTogglePause && (
                  <button
                    type="button"
                    onClick={onReset}
                    title="รีเซ็ต (R)"
                    aria-label="รีเซ็ต"
                    className="w-7 h-7 rounded-[7px] inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--ctrl-hover)]"
                    style={{ color: 'var(--muted)' }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          {stageControls && (
            <div
              className="relative z-10 border-t px-4 py-2.5 shrink-0"
              style={{ background: 'var(--sheet)', borderColor: 'var(--line)' }}
            >
              {stageControls}
            </div>
          )}
        </div>

        {/* Bottom Connected Milestone Stepper (Enclosed matte card in Story mode) */}
        <div
          className={
            isStory
              ? 'shrink-0 rounded-[12px] border px-4 pt-2.5 pb-2.5 space-y-2'
              : 'shrink-0 pt-2 pb-1 px-1'
          }
          style={
            isStory
              ? { background: 'var(--sheet)', borderColor: 'var(--line-soft)' }
              : undefined
          }
          role="tablist"
          aria-label="ลำดับขั้นตอนบทเรียน"
        >
          {isStory && (
            <div className="flex items-center justify-between text-[10.5px] font-mono tracking-wider" style={{ color: 'var(--muted)' }}>
              <span className="font-semibold">ในบทเรียนนี้</span>
              <span>ขั้นที่ {activeIndex + 1} จาก {steps.length}</span>
            </div>
          )}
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
                      className={`${isDenseStepper ? 'w-[22px] h-[22px] text-[10px]' : 'w-[26px] h-[26px] text-[11px]'} rounded-full flex items-center justify-center font-mono font-bold transition-all duration-200`}
                      style={
                        isActive
                          ? {
                              background: 'var(--brand-solid)',
                              color: 'var(--brand-on-solid)',
                              boxShadow: 'var(--stepper-glow)',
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
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span
                      className={`${isDenseStepper ? 'text-[10px] hidden sm:block' : 'text-[11.5px]'} leading-tight text-center truncate max-w-full transition-colors`}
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
            className={`dts-guide-cascade ${isStory ? 'space-y-4' : 'space-y-5'}`}
            style={slideCss}
          >
            <h2
              className="text-[22px] font-bold leading-[1.35]"
              style={{ color: 'var(--ink)' }}
            >
              {activeStep.headingTh}
            </h2>

            <div className="space-y-3">
              {bodyParagraphs.map((para, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[15px] leading-[1.78]"
                  style={{ color: 'var(--ink-2)' }}
                >
                  <GlossaryText text={para} />
                </p>
              ))}
            </div>

            {activeStep.recapBullets && activeStep.recapBullets.length > 0 && (
              <ul className="space-y-1.5 pt-0.5">
                {activeStep.recapBullets.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-[1.58]" style={{ color: 'var(--ink)' }}>
                    <span
                      className="w-[18px] h-[18px] mt-0.5 rounded-[5px] shrink-0 flex items-center justify-center"
                      style={{ background: 'color-mix(in srgb, var(--brand-solid) 20%, transparent)', color: 'var(--brand-ink)' }}
                      aria-hidden="true"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span>
                      <GlossaryText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Semantic Callout Box (Guided Story) or Default Warm Amber Key Idea Inset */}
            {activeStep.callout ? (
              <div
                className="rounded-[12px] border p-3.5 space-y-1"
                style={{
                  background: CALLOUT_STYLE[activeStep.callout.tone].bg,
                  borderColor: CALLOUT_STYLE[activeStep.callout.tone].border,
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-[12px] font-bold"
                  style={{ color: CALLOUT_STYLE[activeStep.callout.tone].ink }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M9 21h6v-1.5H9V21zm3-19C7.9 2 4.5 5.4 4.5 9.5c0 2.6 1.3 4.8 3.3 6.2.4.3.7.8.7 1.3v.5h7V17c0-.5.3-1 .7-1.3 2-1.4 3.3-3.6 3.3-6.2C19.5 5.4 16.1 2 12 2z" />
                  </svg>
                  <span>{activeStep.callout.labelTh}</span>
                </div>
                <p className="text-[13.5px] leading-[1.68]" style={{ color: 'var(--ink)' }}>
                  <GlossaryText text={activeStep.callout.textTh} />
                </p>
              </div>
            ) : activeStep.predictPromptTh ? (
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
            ) : null}

            {/* Explicit Diff List ("รอบนี้เปลี่ยนอะไร") for Guided Story */}
            {activeStep.changes && activeStep.changes.length > 0 && (
              <section className="pt-3.5 border-t space-y-2" style={{ borderColor: 'var(--line-soft)' }}>
                <h3 className="text-[11.5px] font-semibold tracking-wide" style={{ color: 'var(--muted)' }}>
                  รอบนี้เปลี่ยนอะไร
                </h3>
                <ul className="space-y-1.5">
                  {activeStep.changes.map((chg) => {
                    const metaChg = CHANGE_META[chg.kind];
                    return (
                      <li key={`${chg.kind}-${chg.textTh}`} className="flex items-start gap-2 text-[13px] leading-[1.5]">
                        <span
                          className="font-mono text-[13px] font-bold w-3 shrink-0 text-center"
                          style={{ color: metaChg.color }}
                          aria-hidden="true"
                        >
                          {metaChg.symbol}
                        </span>
                        <span style={{ color: 'var(--ink)' }}>
                          <GlossaryText text={chg.textTh} />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {storyExtraAction}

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
                            <GlossaryText text={sub.detailTh} />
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

        {/* Clean Pinned Footer Navigation + Optional Auto-Checking Learning Objectives */}
        <div
          className="px-6 py-4 border-t shrink-0 space-y-3.5"
          style={{ borderColor: 'var(--line)' }}
        >
          {isStory && storyFooterAction}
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
                <span className="truncate">
                  บทถัดไป: {nextLesson.labelTh.replace(/^(ไปบทถัดไป|บทถัดไป):\s*/, '')}
                </span>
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

          {isStory && storyObjectives.length > 0 && (
            <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--line-soft)' }}>
              <div className="flex items-center justify-between text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
                <span>สิ่งที่จะได้เรียนรู้</span>
                <span className="font-mono">
                  {storyObjectives.filter((o) => activeIndex >= o.unlockStep).length}/{storyObjectives.length}
                </span>
              </div>
              <ul className="space-y-1.5">
                {storyObjectives.map((obj) => {
                  const checked = activeIndex >= obj.unlockStep;
                  return (
                    <li
                      key={obj.id}
                      className="flex items-start gap-2 text-[12px] leading-snug transition-colors"
                      style={{ color: checked ? 'var(--ink)' : 'var(--muted)' }}
                    >
                      <span
                        className="w-[15px] h-[15px] mt-0.5 rounded-[4px] border shrink-0 flex items-center justify-center transition-colors"
                        style={
                          checked
                            ? {
                                background: 'color-mix(in srgb, var(--brand-solid) 20%, transparent)',
                                borderColor: 'var(--brand-solid)',
                                color: 'var(--brand-ink)',
                              }
                            : {
                                borderColor: 'var(--line-strong)',
                              }
                        }
                        aria-hidden="true"
                      >
                        {checked && (
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </span>
                      <span>{obj.labelTh}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
