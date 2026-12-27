import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { RubricChecklist } from '@/components/lab-kit/RubricChecklist';
import { AnswerComparison } from '@/components/lab-kit/AnswerComparison';
import { InterviewPhrasingCard } from '@/components/lab-kit/InterviewPhrasingCard';
import { CodeSnippet } from '@/components/lab-kit/CodeSnippet';
import { simulateDoubleSpend, type TimelineSlot } from './logic';

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

const STEP_SHORT_LABELS = ['รอดเพราะโชค', 'แทรกคิว', 'ชนพร้อมกัน', 'Atomic CAS', 'สถานการณ์', 'Rubric', 'สรุป'];

const OP_STYLE: Record<TimelineSlot['op'], { bg: string; border: string; text: string; label: string }> = {
  READ: { bg: 'var(--tone-blue-bg)', border: 'var(--tone-blue-border)', text: 'var(--tone-blue-ink)', label: 'READ' },
  CHECK: { bg: 'var(--tone-amber-bg)', border: 'var(--tone-amber-border)', text: 'var(--tone-amber-ink)', label: 'CHECK' },
  WRITE: { bg: 'var(--green-soft)', border: 'var(--green-border)', text: 'var(--green-ink)', label: 'WRITE' },
  WAIT_LOCK: { bg: 'var(--tone-violet-bg)', border: 'var(--tone-violet-border)', text: 'var(--tone-violet-ink)', label: 'WAIT LOCK' },
  REJECT: { bg: 'var(--tone-red-bg)', border: 'var(--tone-red-border)', text: 'var(--tone-red-ink)', label: 'REJECT' },
};

export default function RaceConditionStudio({
  slug,
  steps,
  scenario,
  rubrics,
  comparison,
  phrasing,
  aiPitfall,
  nextLesson,
}: BaseStudioProps) {
  const uid = useId().replace(/:/g, '');
  const [stepIdx, setStepIdx] = useState(0);
  const [reqBOffsetSlots, setReqBOffsetSlots] = useState(1);
  const [atomicGuard, setAtomicGuard] = useState(false);
  const [cursorTick, setCursorTick] = useState(5);
  const [showCode, setShowCode] = useState(false);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');

  useEffect(() => {
    const sync = () => setMasteryStatus($progress.get().lessons[slug]?.status ?? 'not_started');
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const sim = useMemo(
    () =>
      simulateDoubleSpend({
        initialBalance: 1000,
        withdrawAmount: 800,
        reqBOffsetSlots,
        atomicGuard,
      }),
    [reqBOffsetSlots, atomicGuard]
  );

  const maxTick = useMemo(() => Math.max(5, ...sim.timeline.map((s) => s.tick)), [sim.timeline]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const preset = activeStep.stagePreset;
    if (preset === 'serial_safe') {
      setAtomicGuard(false);
      setReqBOffsetSlots(3);
      setCursorTick(5);
    } else if (preset === 'race_interleave') {
      setAtomicGuard(false);
      setReqBOffsetSlots(1);
      setCursorTick(5);
    } else if (preset === 'same_tick') {
      setAtomicGuard(false);
      setReqBOffsetSlots(0);
      setCursorTick(5);
    } else if (preset === 'atomic_guard') {
      setAtomicGuard(true);
      setReqBOffsetSlots(1);
      setCursorTick(5);
    }
  }, [activeStep.stagePreset]);

  const handleReset = useCallback(() => {
    setReqBOffsetSlots(1);
    setAtomicGuard(false);
    setCursorTick(5);
  }, []);

  const ticks = Array.from({ length: maxTick + 1 }, (_, i) => i);
  const slotAt = (actor: 'A' | 'B', tick: number) =>
    sim.timeline.find((s) => s.actor === actor && s.tick === tick);

  const balanceAtCursor = useMemo(() => {
    const past = sim.timeline.filter((s) => s.tick <= cursorTick);
    const last = past[past.length - 1];
    return last ? last.dbBalanceAfter : 1000;
  }, [sim.timeline, cursorTick]);

  const narratorCaption = useMemo(() => {
    if (atomicGuard) return 'Atomic CAS: Req B รอคิวจน Req A เขียนเสร็จ จึงเห็นยอด 200 แล้ว REJECT ทันที';
    if (sim.doubleSpendOccurred) return 'Double-Spend เกิดแล้ว! Req B อ่านยอดเก่า 1,000 ก่อน Req A เขียน 200 เงินออก 1,600 บาท';
    return 'รอดหวุดหวิดเพราะ Req B มาอ่านหลัง Req A เขียน 200 เสร็จแล้ว (Flaky Race)';
  }, [atomicGuard, sim.doubleSpendOccurred]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. OS, Memory & Runtime / Lesson 4 of 5',
        titleTh: 'Concurrency และ Race Condition เมื่อหลายงานแย่งแก้ข้อมูล',
        subtitleTh: 'ลากจังหวะ Read-Check-Write พิสูจน์ Double-Spend และกดสวิตช์ Atomic CAS กันพังทุกตารางเวลา',
        durationLabel: '10 min',
        engineLabel: 'Precision 2D',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReset={handleReset}
      hud={[
        { label: `DB @ T${cursorTick}`, value: `${balanceAtCursor.toLocaleString()} ฿`, tone: 'flow' },
        { label: 'FINAL DB', value: `${sim.finalBalance.toLocaleString()} ฿`, tone: 'warn' },
        { label: 'PAID OUT', value: `${sim.totalPaidOut.toLocaleString()} ฿`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
        { label: 'REQ A / B', value: `${sim.reqAApproved ? 'OK' : 'NO'} / ${sim.reqBApproved ? 'OK' : 'NO'}`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'read', color: '#5b9fe0' },
        { label: 'check', color: '#e3ae3c' },
        { label: 'write', color: '#62d26f' },
        { label: 'wait lock', color: '#9d88e2' },
        { label: 'reject / race', color: '#ef6a61' },
      ]}
      narratorCaption={narratorCaption}
      stage={
        <div className="relative flex-1 p-5 sm:p-7 flex flex-col justify-center gap-4 overflow-y-auto dts-scroll" style={{ background: 'var(--stage-bg)' }}>
          {/* Isometric Diamond Lattice SVG */}
          <svg className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true" preserveAspectRatio="none">
            <defs>
              <pattern id={`race-iso-${uid}`} patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
                <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="var(--iso-stroke)" strokeWidth="0.75" />
              </pattern>
              <radialGradient id={`race-fade-${uid}`} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="50%" stopColor="white" stopOpacity="0.85" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id={`race-mask-${uid}`}>
                <rect width="100%" height="100%" fill={`url(#race-fade-${uid})`} />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill={`url(#race-iso-${uid})`} mask={`url(#race-mask-${uid})`} />
          </svg>

          {/* Status Banner */}
          <div
            className="relative z-10 rounded-[12px] border p-4 flex flex-wrap items-center justify-between gap-3"
            style={{
              background: 'var(--card)',
              borderColor: sim.doubleSpendOccurred ? 'var(--tone-red-border)' : 'var(--green-border)',
            }}
          >
            <div className="space-y-0.5">
              <div
                className="font-mono text-[11px] font-bold uppercase tracking-wider"
                style={{ color: sim.doubleSpendOccurred ? 'var(--tone-red-ink)' : 'var(--green-bright)' }}
              >
                {sim.doubleSpendOccurred
                  ? 'ALERT · DOUBLE-SPEND RACE DETECTED'
                  : atomicGuard
                    ? 'SAFE · ATOMIC GUARD SERIALIZED'
                    : 'SAFE (BY LUCK) · NON-ATOMIC SCHEDULE'}
              </div>
              <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                บัญชีเริ่มต้น 1,000 บาท · ถอนพร้อมกัน 2 คำขอ (800 + 800)
              </div>
            </div>
            <span className={`dts-pill ${sim.doubleSpendOccurred ? 'dts-pill--red' : 'dts-pill--green'}`}>
              {atomicGuard ? 'ATOMIC CAS' : sim.doubleSpendOccurred ? 'RACE FAULT' : 'LUCKY RUN'}
            </span>
          </div>

          {/* Interactive Execution Timeline Matrix */}
          <div className="relative z-10 dts-card p-4 overflow-x-auto">
            <div className="min-w-[520px] space-y-2.5">
              <div className="grid gap-2 items-center font-mono text-[11px]" style={{ gridTemplateColumns: `104px repeat(${ticks.length}, minmax(70px, 1fr))` }}>
                <div style={{ color: 'var(--muted)' }}>EXECUTION</div>
                {ticks.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCursorTick(t)}
                    className={`py-1 rounded-[7px] font-mono text-xs cursor-pointer ${cursorTick === t ? 'dts-btn-pop' : 'dts-btn-ghost'}`}
                  >
                    T{t}
                  </button>
                ))}
              </div>

              {(['A', 'B'] as const).map((actor) => {
                const approved = actor === 'A' ? sim.reqAApproved : sim.reqBApproved;
                return (
                  <div key={actor} className="grid gap-2 items-stretch" style={{ gridTemplateColumns: `104px repeat(${ticks.length}, minmax(70px, 1fr))` }}>
                    <div className="rounded-[9px] border px-2.5 py-2 flex flex-col justify-center font-mono" style={{ background: 'var(--card-2)', borderColor: 'var(--line)' }}>
                      <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>Req {actor}</span>
                      <span className="text-[10px]" style={{ color: approved ? 'var(--green-bright)' : 'var(--eng-fault)' }}>
                        {approved ? 'จ่าย 800 ฿' : 'ปฏิเสธ'}
                      </span>
                    </div>

                    {ticks.map((t) => {
                      const slot = slotAt(actor, t);
                      const dimmed = t > cursorTick;
                      if (!slot) {
                        return (
                          <div
                            key={t}
                            className="rounded-[9px] border border-dashed min-h-[60px]"
                            style={{ borderColor: 'var(--line)', opacity: dimmed ? 0.3 : 0.65 }}
                          />
                        );
                      }
                      const style = OP_STYLE[slot.op];
                      return (
                        <div
                          key={t}
                          className="rounded-[9px] border p-2 flex flex-col justify-between font-mono min-h-[60px] transition-opacity"
                          style={{ background: style.bg, borderColor: style.border, opacity: dimmed ? 0.3 : 1 }}
                        >
                          <span className="text-[10px] font-bold" style={{ color: style.text }}>{style.label}</span>
                          <span className="text-[10px]" style={{ color: 'var(--ink)' }}>
                            {slot.op === 'WAIT_LOCK' ? 'รอ Lock' : slot.op === 'WRITE' ? `DB=${slot.dbBalanceAfter}` : `เห็น ${slot.seenBalance}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      }
      stageControls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAtomicGuard(false)}
                aria-pressed={!atomicGuard}
                className="hw-radio px-2.5 py-1 text-[11px] font-mono cursor-pointer"
              >
                Non-Atomic (Race Risk)
              </button>
              <button
                type="button"
                onClick={() => setAtomicGuard(true)}
                aria-pressed={atomicGuard}
                className="hw-radio px-2.5 py-1 text-[11px] font-mono cursor-pointer"
              >
                Atomic CAS (Serialized)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <label className="flex items-center gap-2">
                <span style={{ color: 'var(--muted)' }}>Req B Offset T+{reqBOffsetSlots}</span>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={reqBOffsetSlots}
                  onChange={(e) => setReqBOffsetSlots(Number(e.target.value))}
                  className="hw-slider w-20"
                />
              </label>
              <label className="flex items-center gap-2">
                <span style={{ color: 'var(--muted)' }}>Tick T{cursorTick}</span>
                <input
                  type="range"
                  min={0}
                  max={maxTick}
                  step={1}
                  value={Math.min(cursorTick, maxTick)}
                  onChange={(e) => setCursorTick(Number(e.target.value))}
                  className="hw-slider w-20"
                />
              </label>
              <button
                type="button"
                onClick={() => setShowCode((c) => !c)}
                aria-pressed={showCode}
                className="tactile-switch px-2 py-1 text-[10.5px] font-mono cursor-pointer"
              >
                Code
              </button>
            </div>
          </div>

          {showCode && (
            <CodeSnippet
              language={atomicGuard ? 'sql' : 'ts'}
              caption={atomicGuard ? 'Atomic Conditional Update' : 'Check-Then-Act (เสี่ยง Race)'}
              code={
                atomicGuard
                  ? `UPDATE accounts SET balance = balance - 800
WHERE id = 1 AND balance >= 800;`
                  : `const bal = await db.getBalance(1); // READ
if (bal >= 800) await db.setBalance(1, bal - 800);`
              }
            />
          )}
        </div>
      }
      rightExtra={
        <>
          {stepIdx === 4 && <BranchingSimulator slug={slug} scenario={scenario} />}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <RubricChecklist slug={slug} items={rubrics} />
              <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
              <div className="dts-callout-violet p-3 space-y-1.5">
                <div className="font-mono text-[11px] font-bold" style={{ color: 'var(--tone-violet-ink)' }}>
                  AI-Era Pitfall: {aiPitfall.titleTh}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--ink)' }}>
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
            </section>
          )}

          {stepIdx === 6 && (
            <section className="space-y-3 pt-1">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                บันทึกสถานะความคล่อง
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLessonStatus(slug, opt.id)}
                    aria-pressed={masteryStatus === opt.id}
                    className={`tactile-switch py-2 px-3 text-xs font-mono cursor-pointer ${masteryStatus === opt.id ? 'tactile-switch-active' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {nextLesson && (
                <a href={`/learn/${nextLesson.slug}`} className="dts-btn-pop w-full py-2 px-3 text-xs font-mono flex items-center justify-between">
                  <span>บทถัดไป: {nextLesson.labelTh}</span>
                  <span>→</span>
                </a>
              )}
            </section>
          )}
        </>
      }
    />
  );
}
