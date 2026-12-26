import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { StepController, StepFooterNav } from '@/components/lab-kit/StepController';
import { ControlBar } from '@/components/lab-kit/ControlBar';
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

const OP_STYLE: Record<TimelineSlot['op'], { bg: string; border: string; text: string; label: string }> = {
  READ: { bg: 'rgba(56, 189, 248, 0.14)', border: 'var(--eng-flow)', text: 'var(--eng-flow)', label: 'READ' },
  CHECK: { bg: 'rgba(245, 158, 11, 0.14)', border: 'var(--eng-warn)', text: 'var(--eng-warn)', label: 'CHECK' },
  WRITE: { bg: 'rgba(16, 185, 129, 0.14)', border: 'var(--eng-hit)', text: 'var(--eng-hit)', label: 'WRITE' },
  WAIT_LOCK: { bg: 'rgba(167, 139, 250, 0.14)', border: 'var(--eng-ai)', text: 'var(--eng-ai)', label: 'WAIT LOCK' },
  REJECT: { bg: 'rgba(244, 63, 94, 0.16)', border: 'var(--eng-fault)', text: 'var(--eng-fault)', label: 'REJECT' },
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
  const [stepIdx, setStepIdx] = useState(0);
  const [reqBOffsetSlots, setReqBOffsetSlots] = useState(1);
  const [atomicGuard, setAtomicGuard] = useState(false);
  const [cursorTick, setCursorTick] = useState(5);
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
    if (atomicGuard) return 'Atomic CAS / Row Lock: Req B ต้องรอคิวหลัง Req A จบ พอเห็นยอดเหลือ 200 จึง REJECT ทันที';
    if (sim.doubleSpendOccurred) return 'Double-Spend เกิดแล้ว! Req B อ่านยอดเก่า 1,000 ก่อน Req A เขียนเสร็จ เงินจึงออก 1,600 บาท';
    return 'ตารางเวลานี้รอดหวุดหวิดเพราะ Req B มาอ่านหลัง Req A เขียน 200 เสร็จแล้ว (Flaky Race!)';
  }, [atomicGuard, sim.doubleSpendOccurred]);

  return (
    <LabFrame
      leftDeck={
        <>
          <StepController
            steps={steps}
            activeIndex={stepIdx}
            onChange={setStepIdx}
            onReset={handleReset}
            predictAccent="fault"
          />

          {stepIdx <= 3 && (
            <ControlBar>
              <label className="block">
                <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                  <span style={{ color: 'var(--ink-secondary)' }}>Req B Offset</span>
                  <span>Tick T+{reqBOffsetSlots}</span>
                </div>
                <input type="range" min={0} max={3} step={1} value={reqBOffsetSlots} onChange={(e) => setReqBOffsetSlots(Number(e.target.value))} className="hw-slider" />
                <div className="hw-slider-ticks" aria-hidden="true" />
                <div className="flex justify-between text-[10px] font-mono mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  <span>T+0 (ชนพร้อมกัน)</span>
                  <span>T+1 (แทรก)</span>
                  <span>T+3 (ต่อคิว)</span>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAtomicGuard(false)}
                  aria-pressed={!atomicGuard}
                  className="hw-radio rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-left cursor-pointer"
                  style={{ color: !atomicGuard ? '#0c0e11' : 'var(--ink-primary)' }}
                >
                  <span className="w-3 h-3 rounded-full border shrink-0" style={{ borderColor: !atomicGuard ? '#0c0e11' : '#525866', background: !atomicGuard ? '#fff7ed' : '#0c0e11' }} aria-hidden="true" />
                  <div>
                    <div className="text-xs font-mono font-semibold">Non-Atomic</div>
                    <div className="text-[10px] font-mono opacity-75">Race Risk</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setAtomicGuard(true)}
                  aria-pressed={atomicGuard}
                  className="hw-radio rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-left cursor-pointer"
                  style={{ color: atomicGuard ? '#0c0e11' : 'var(--ink-primary)' }}
                >
                  <span className="w-3 h-3 rounded-full border shrink-0" style={{ borderColor: atomicGuard ? '#0c0e11' : '#525866', background: atomicGuard ? '#fff7ed' : '#0c0e11' }} aria-hidden="true" />
                  <div>
                    <div className="text-xs font-mono font-semibold">Atomic CAS</div>
                    <div className="text-[10px] font-mono opacity-75">Serialized</div>
                  </div>
                </button>
              </div>

              <label className="block">
                <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                  <span style={{ color: 'var(--ink-secondary)' }}>Timeline Scrubber</span>
                  <span>Tick T{cursorTick}</span>
                </div>
                <input type="range" min={0} max={maxTick} step={1} value={Math.min(cursorTick, maxTick)} onChange={(e) => setCursorTick(Number(e.target.value))} className="hw-slider" />
                <div className="hw-slider-ticks" aria-hidden="true" />
              </label>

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
            </ControlBar>
          )}

          {stepIdx === 4 && <BranchingSimulator slug={slug} scenario={scenario} />}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <RubricChecklist slug={slug} items={rubrics} />
              <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
              <div className="hw-deck p-4 space-y-2" style={{ borderColor: 'var(--eng-ai)' }}>
                <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-ai)' }}>AI-Era Pitfall: {aiPitfall.titleTh}</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
            </section>
          )}

          {stepIdx === 6 && (
            <section className="hw-deck p-4 space-y-3">
              <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>บันทึกสถานะความคล่องของบทนี้</div>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLessonStatus(slug, opt.id)}
                    aria-pressed={masteryStatus === opt.id}
                    className={`tactile-switch py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer ${masteryStatus === opt.id ? 'tactile-switch-active' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {nextLesson && (
                <a href={`/learn/${nextLesson.slug}`} className="tactile-switch w-full py-2.5 px-3 rounded-[6px] text-xs font-mono flex items-center justify-between" style={{ color: 'var(--ink-primary)' }}>
                  <span>บทถัดไป: {nextLesson.labelTh}</span>
                  <span>→</span>
                </a>
              )}
            </section>
          )}
        </>
      }
      leftFooter={<StepFooterNav activeIndex={stepIdx} totalSteps={steps.length} onChange={setStepIdx} />}
      rightStage={
        <div className="relative flex-1 workbench-grid p-6 sm:p-10 pb-28 flex flex-col justify-center gap-6">
          <div className="pointer-events-none absolute inset-3 border border-white/10" aria-hidden="true">
            <span className="absolute -top-2.5 -left-1.5 font-mono text-xs text-white/35">+</span>
            <span className="absolute -top-2.5 -right-1.5 font-mono text-xs text-white/35">+</span>
            <span className="absolute -bottom-2.5 -left-1.5 font-mono text-xs text-white/35">+</span>
            <span className="absolute -bottom-2.5 -right-1.5 font-mono text-xs text-white/35">+</span>
            <div className="drafting-ruler-left" />
            <div className="drafting-ruler-right" />
            <div className="drafting-ruler-bottom" />
          </div>

          <div
            className="relative z-10 rounded-[10px] border p-4 flex flex-wrap items-center justify-between gap-4"
            style={{ background: 'rgba(20, 22, 26, 0.95)', borderColor: sim.doubleSpendOccurred ? 'var(--eng-fault)' : 'var(--eng-hit)' }}
          >
            <div className="space-y-1">
              <div className="font-mono text-xs font-bold" style={{ color: sim.doubleSpendOccurred ? 'var(--eng-fault)' : 'var(--eng-hit)' }}>
                {sim.doubleSpendOccurred
                  ? 'ALERT · DOUBLE-SPEND RACE DETECTED'
                  : atomicGuard
                    ? 'SAFE · ATOMIC GUARD SERIALIZED'
                    : 'SAFE (BY LUCK) · NON-ATOMIC SCHEDULE'}
              </div>
              <div className="text-sm font-bold" style={{ color: '#f2f4f7' }}>
                บัญชีเริ่มต้น 1,000 บาท · ถอนพร้อมกัน 2 คำขอ (800 + 800)
              </div>
            </div>
            <div className="flex items-center gap-3 font-mono">
              <div className="px-3 py-1.5 rounded-[6px] border" style={{ background: '#0d0f12', borderColor: '#2c313b' }}>
                <div className="text-[10px]" style={{ color: '#9ca3af' }}>DB ที่ Tick T{cursorTick}</div>
                <div className="text-base font-bold" style={{ color: '#38bdf8' }}>{balanceAtCursor.toLocaleString()} ฿</div>
              </div>
              <div className="px-3 py-1.5 rounded-[6px] border" style={{ background: '#0d0f12', borderColor: sim.doubleSpendOccurred ? '#f43f5e' : '#10b981' }}>
                <div className="text-[10px]" style={{ color: '#9ca3af' }}>จ่ายออกรวม</div>
                <div className="text-base font-bold" style={{ color: sim.doubleSpendOccurred ? '#f43f5e' : '#10b981' }}>
                  {sim.totalPaidOut.toLocaleString()} ฿
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 rounded-[10px] border p-4 sm:p-5 space-y-4 overflow-x-auto" style={{ background: 'rgba(20, 22, 26, 0.95)', borderColor: '#2c313b' }}>
            <div className="min-w-[540px] space-y-3">
              <div className="grid gap-2 items-center font-mono text-[11px]" style={{ gridTemplateColumns: `110px repeat(${ticks.length}, minmax(74px, 1fr))` }}>
                <div style={{ color: '#9ca3af' }}>EXECUTION</div>
                {ticks.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCursorTick(t)}
                    className="py-1 rounded-[5px] border text-center cursor-pointer"
                    style={{
                      background: cursorTick === t ? '#f97316' : '#1b1e24',
                      borderColor: cursorTick === t ? '#fdba74' : '#292e37',
                      color: cursorTick === t ? '#0c0e11' : '#9ca3af',
                      fontWeight: cursorTick === t ? 700 : 400,
                    }}
                  >
                    T{t}
                  </button>
                ))}
              </div>

              {(['A', 'B'] as const).map((actor) => {
                const approved = actor === 'A' ? sim.reqAApproved : sim.reqBApproved;
                return (
                  <div key={actor} className="grid gap-2 items-stretch" style={{ gridTemplateColumns: `110px repeat(${ticks.length}, minmax(74px, 1fr))` }}>
                    <div className="rounded-[7px] border px-2.5 py-2 flex flex-col justify-center font-mono" style={{ background: '#0d0f12', borderColor: '#292e37' }}>
                      <span className="text-xs font-bold" style={{ color: '#f2f4f7' }}>Req {actor}</span>
                      <span className="text-[10px]" style={{ color: approved ? '#10b981' : '#f43f5e' }}>{approved ? 'จ่าย 800 ฿' : 'ปฏิเสธ'}</span>
                    </div>

                    {ticks.map((t) => {
                      const slot = slotAt(actor, t);
                      const dimmed = t > cursorTick;
                      if (!slot) {
                        return (
                          <div key={t} className="rounded-[7px] border border-dashed min-h-[62px]" style={{ borderColor: 'rgba(255,255,255,0.08)', opacity: dimmed ? 0.35 : 0.7 }} />
                        );
                      }
                      const style = OP_STYLE[slot.op];
                      return (
                        <div key={t} className="rounded-[7px] border p-2 flex flex-col justify-between font-mono min-h-[62px] transition-opacity" style={{ background: style.bg, borderColor: style.border, opacity: dimmed ? 0.3 : 1 }}>
                          <span className="text-[10px] font-bold" style={{ color: style.text }}>{style.label}</span>
                          <span className="text-[10px]" style={{ color: '#f2f4f7' }}>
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
      hud={[
        { label: 'DB Balance', value: `${sim.finalBalance} ฿`, tone: 'warn' },
        { label: 'Paid Out', value: `${sim.totalPaidOut} ฿`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
        { label: 'Req A / B', value: `${sim.reqAApproved ? 'OK' : 'NO'} / ${sim.reqBApproved ? 'OK' : 'NO'}`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
      ]}
      narratorCaption={narratorCaption}
      statusLabel={atomicGuard ? 'ATOMIC' : sim.doubleSpendOccurred ? 'RACE FAULT' : 'LUCKY RUN'}
      statusTone={sim.doubleSpendOccurred ? 'fault' : 'hit'}
    />
  );
}
