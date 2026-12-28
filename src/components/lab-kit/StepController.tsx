import { Fragment, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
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
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    setPortalEl(document.getElementById('cutaway-topbar-stepper'));
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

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

  const dottedStepper = (
    <div className="flex items-center gap-3">
      <div className="flex items-center" role="tablist" aria-label="ลำดับขั้นตอนบทเรียน">
        {steps.map((s, idx) => {
          const isActive = idx === activeIndex;
          const isDone = idx < activeIndex;
          const roleSuffix = idx === 4 ? 'Scenario' : idx === 5 ? 'Rubric' : idx === 6 ? 'Mastery' : s.eyebrowTh;
          return (
            <Fragment key={s.id}>
              <button
                type="button"
                onClick={() => onChange(idx)}
                aria-label={`Step ${idx + 1}: ${roleSuffix}`}
                aria-pressed={isActive}
                title={`Step ${idx + 1}: ${s.headingTh}`}
                className="p-1.5 cursor-pointer flex items-center justify-center"
              >
                <span
                  className="block rounded-full transition-all"
                  style={{
                    width: isActive ? 9 : 8,
                    height: isActive ? 9 : 8,
                    background: isActive ? 'var(--ink)' : isDone ? 'var(--muted)' : 'transparent',
                    border: isActive ? '2px solid var(--ink)' : isDone ? '1.5px solid var(--muted)' : '1.5px solid var(--line-strong)',
                    boxShadow: isActive ? 'var(--stepper-glow)' : 'none',
                  }}
                />
              </button>
              {idx < steps.length - 1 && (
                <span
                  className="w-3.5 h-px block"
                  style={{ background: idx < activeIndex ? 'var(--muted)' : 'var(--line-strong)' }}
                  aria-hidden="true"
                />
              )}
            </Fragment>
          );
        })}
      </div>
      <span className="font-mono text-xs shrink-0" style={{ color: 'var(--ink-secondary)' }}>
        Step {activeIndex + 1} of {steps.length}
      </span>
    </div>
  );

  return (
    <>
      {/* Single-instance stepper: portal into 56px Top Bar on desktop, inline fallback on mobile */}
      {portalEl && isDesktop ? (
        createPortal(dottedStepper, portalEl)
      ) : (
        <div className="flex items-center justify-between px-1">{dottedStepper}</div>
      )}

      {/* Top Sculpted Matte Graphite Concept Deck */}
      <section className="hw-deck p-4 space-y-3">
        <div
          className="inline-block px-2 py-0.5 rounded-[4px] font-mono text-[10px] tracking-wider uppercase"
          style={{ background: 'var(--ctrl-bg)', color: 'var(--muted)', border: '1px solid var(--line)' }}
        >
          {activeStep.eyebrowTh}
        </div>
        <h1 className="text-[17px] font-bold leading-snug">{activeStep.headingTh}</h1>
        <p className="text-[13px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {activeStep.bodyTh}
        </p>
        {activeStep.predictPromptTh && (
          <div
            className="rounded-[7px] border px-3 py-2.5 text-xs flex items-start gap-2.5"
            style={{
              background: 'var(--recessed)',
              borderColor: 'var(--line)',
              color: 'var(--ink-primary)',
            }}
          >
            <span
              className="w-2 h-2 rounded-full mt-1.5 shrink-0"
              style={{
                background: `var(--eng-${predictAccent})`,
                boxShadow: `0 0 8px var(--eng-${predictAccent})`,
              }}
              aria-hidden="true"
            />
            <span className="leading-relaxed">{activeStep.predictPromptTh}</span>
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
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        disabled={activeIndex === 0}
        onClick={() => onChange(Math.max(0, activeIndex - 1))}
        className="tactile-switch px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-35"
        style={{ color: 'var(--ink-primary)' }}
      >
        ← ก่อนหน้า
      </button>
      <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>←/→ · R รีเซ็ต</span>
      <button
        type="button"
        disabled={activeIndex === totalSteps - 1}
        onClick={() => onChange(Math.min(totalSteps - 1, activeIndex + 1))}
        className="tactile-switch tactile-switch-active px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-35"
      >
        ถัดไป →
      </button>
    </div>
  );
}
