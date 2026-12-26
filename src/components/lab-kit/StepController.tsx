import { useEffect } from 'react';
import type { StudioStep } from '@/lib/studioTypes';

export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
}

export interface StepControllerProps {
  steps: StudioStep[];
  activeIndex: number;
  onChange: (nextIndex: number) => void;
  onReset?: () => void;
  predictAccent?: 'flow' | 'hit' | 'warn' | 'fault';
  enableKeyboardShortcuts?: boolean;
}

export function StepController({
  steps,
  activeIndex,
  onChange,
  onReset,
  predictAccent = 'hit',
  enableKeyboardShortcuts = true,
}: StepControllerProps) {
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (e.key === 'ArrowRight') {
        onChange(Math.min(steps.length - 1, activeIndex + 1));
      } else if (e.key === 'ArrowLeft') {
        onChange(Math.max(0, activeIndex - 1));
      } else if ((e.key === 'r' || e.key === 'R') && onReset) {
        onReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableKeyboardShortcuts, steps.length, activeIndex, onChange, onReset]);

  const activeStep = steps[activeIndex] ?? steps[0]!;

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="ลำดับขั้นตอนบทเรียน">
          {steps.map((s, idx) => {
            const isActive = idx === activeIndex;
            const roleSuffix = idx === 4 ? 'Scenario' : idx === 5 ? 'Rubric' : idx === 6 ? 'Mastery' : s.eyebrowTh;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChange(idx)}
                aria-label={`Step ${idx + 1}: ${roleSuffix}`}
                aria-pressed={isActive}
                className={`tactile-switch h-7 min-w-7 px-2 rounded-[5px] font-mono text-[11px] cursor-pointer ${
                  isActive ? 'tactile-switch-active' : ''
                }`}
                style={{ color: isActive ? 'var(--brand-ink)' : 'var(--ink-secondary)' }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[11px] shrink-0" style={{ color: 'var(--ink-muted)' }}>
          Step {activeIndex + 1} / {steps.length}
        </span>
      </div>

      <section
        className="rounded-[8px] border p-4 space-y-2.5"
        style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="font-mono text-[11px] tracking-wide" style={{ color: 'var(--brand-signal)' }}>
          {activeStep.eyebrowTh}
        </div>
        <h1 className="text-lg font-bold leading-snug">{activeStep.headingTh}</h1>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {activeStep.bodyTh}
        </p>
        {activeStep.predictPromptTh && (
          <div
            className="rounded-[6px] border px-3 py-2 text-xs flex items-start gap-2"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--ink-primary)' }}
          >
            <span
              className="w-2 h-2 rounded-full mt-1.5 shrink-0"
              style={{ background: `var(--eng-${predictAccent})` }}
              aria-hidden="true"
            />
            <span>{activeStep.predictPromptTh}</span>
          </div>
        )}
      </section>
    </>
  );
}

export function StepFooterNav({
  activeIndex,
  totalSteps,
  onChange,
}: {
  activeIndex: number;
  totalSteps: number;
  onChange: (nextIndex: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
      <button
        type="button"
        disabled={activeIndex === 0}
        onClick={() => onChange(Math.max(0, activeIndex - 1))}
        className="tactile-switch px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40"
      >
        ← ก่อนหน้า
      </button>
      <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>←/→ เปลี่ยนขั้น · R รีเซ็ต</span>
      <button
        type="button"
        disabled={activeIndex === totalSteps - 1}
        onClick={() => onChange(Math.min(totalSteps - 1, activeIndex + 1))}
        className="tactile-switch tactile-switch-active px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40"
      >
        ถัดไป →
      </button>
    </div>
  );
}
