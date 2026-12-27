import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { CodeSnippet } from '@/components/lab-kit/CodeSnippet';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateDoubleSpend } from './logic';

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

const STEP_SHORT_LABELS = ['รอดเพราะโชค', 'แทรกคิว', 'ชนพร้อมกัน', 'ล็อก Atomic', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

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
  const [showCode, setShowCode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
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

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const balanceAtCursor = useMemo(() => {
    const past = sim.timeline.filter((s) => s.tick <= cursorTick);
    const last = past[past.length - 1];
    return last ? last.dbBalanceAfter : 1000;
  }, [sim.timeline, cursorTick]);

  const reqALatest = useMemo(() => {
    const list = sim.timeline.filter((s) => s.actor === 'A' && s.tick <= cursorTick);
    return list[list.length - 1];
  }, [sim.timeline, cursorTick]);

  const reqBLatest = useMemo(() => {
    const list = sim.timeline.filter((s) => s.actor === 'B' && s.tick <= cursorTick);
    return list[list.length - 1];
  }, [sim.timeline, cursorTick]);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const race = sim.doubleSpendOccurred;
    const reqABadge = reqALatest
      ? `${reqALatest.op} · เห็น ${reqALatest.seenBalance} ฿`
      : 'รอเริ่ม (ถอน 800 ฿)';
    const reqBBadge = reqBLatest
      ? reqBLatest.op === 'WAIT_LOCK'
        ? 'รอคิวล็อก (WAIT)'
        : reqBLatest.op === 'REJECT'
          ? 'ถูกปฏิเสธ (ยอดไม่พอ)'
          : `${reqBLatest.op} · เห็น ${reqBLatest.seenBalance} ฿`
      : `มาช้ากว่า T+${reqBOffsetSlots}`;

    return {
      viewBox: [36, 26, 730, 395],
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงคำขอถอนเงิน 2 เครื่องแย่งอ่านและหักยอดจากบัญชีเดียวกัน',
      nodes: [
        {
          id: 'client-a',
          x: 150,
          y: 146,
          kind: 'laptop',
          color: 'teal',
          label: 'เครื่อง A · ถอน 800 ฿',
          sublabel: sim.reqAApproved ? 'อนุมัติจ่าย 800 ฿' : 'ปฏิเสธ',
          badge: reqABadge,
          badgeTone: 'teal',
          visible: true,
          scale: 0.9,
        },
        {
          id: 'client-b',
          x: 150,
          y: 316,
          kind: 'laptop',
          color: race ? 'rose' : 'amber',
          label: `เครื่อง B · ถอน 800 ฿`,
          sublabel: sim.reqBApproved ? 'อนุมัติจ่ายซ้ำ!' : 'ปฏิเสธ (ปลอดภัย)',
          badge: reqBBadge,
          badgeTone: race ? 'fault' : atomicGuard ? 'violet' : 'amber',
          visible: true,
          fault: race,
          scale: 0.9,
        },
        {
          id: 'app',
          x: 410,
          y: 230,
          kind: atomicGuard ? 'shield' : 'server',
          color: atomicGuard ? 'teal' : race ? 'rose' : 'blue',
          label: atomicGuard ? 'ด่าน Atomic Guard' : 'App Server (if เช็กยอด)',
          sublabel: atomicGuard ? 'ต่อคิวทีละคำสั่ง' : 'อ่านแล้วเช็กแยกกัน',
          badge: atomicGuard ? 'LOCKED · ปลอดภัย' : race ? 'แทรกคิวชนกัน!' : 'ไม่ชนเพราะโชคช่วย',
          badgeTone: atomicGuard ? 'teal' : race ? 'fault' : 'amber',
          visible: true,
          fault: race,
        },
        {
          id: 'vault',
          x: 660,
          y: 230,
          kind: 'database',
          color: race ? 'rose' : 'violet',
          label: 'ตู้เซฟยอดเงิน (DB)',
          sublabel: `คงเหลือ ${balanceAtCursor.toLocaleString()} ฿`,
          badge: `จ่ายออกรวม ${sim.totalPaidOut.toLocaleString()} ฿`,
          badgeTone: race ? 'fault' : 'teal',
          visible: true,
          fault: race,
        },
      ],
      links: [
        {
          id: 'a-to-app',
          from: { x: 205, y: 158 },
          to: { x: 356, y: 212 },
          visible: true,
          color: 'teal',
          label: 'Req A (T0)',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'b-to-app',
          from: { x: 205, y: 304 },
          to: { x: 356, y: 248 },
          visible: true,
          color: race ? 'rose' : atomicGuard ? 'violet' : 'amber',
          dashed: atomicGuard && reqBLatest?.op === 'WAIT_LOCK',
          label: `Req B (T+${reqBOffsetSlots})`,
          labelTone: race ? 'fault' : atomicGuard ? 'violet' : 'amber',
          fault: race,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'app-to-vault',
          from: { x: 468, y: 230 },
          to: { x: 604, y: 230 },
          control: { x: 536, y: 202 },
          visible: true,
          color: race ? 'rose' : atomicGuard ? 'teal' : 'violet',
          label: atomicGuard ? 'WHERE balance >= 800' : 'READ → IF → WRITE',
          labelTone: race ? 'fault' : atomicGuard ? 'teal' : 'neutral',
          fault: race,
          packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
        },
      ],
      annotations: [
        {
          id: 'race-alert',
          x: 410,
          y: 66,
          text: race
            ? 'Double-Spend! เงินต้น 1,000 แต่จ่ายออก 1,600 ฿'
            : atomicGuard
              ? 'Atomic CAS: รอด 100% ทุกจังหวะเวลา'
              : 'รอดเพราะ Req B มาช้า (T+3) ไม่ใช่เพราะโค้ดปลอดภัย',
          tone: race ? 'fault' : atomicGuard ? 'teal' : 'amber',
          visible: true,
        },
      ],
    };
  }, [sim, reqALatest, reqBLatest, reqBOffsetSlots, atomicGuard, balanceAtCursor]);

  const ticks = Array.from({ length: maxTick + 1 }, (_, i) => i);

  const narratorCaption = useMemo(() => {
    if (atomicGuard) return 'เปิด Atomic Guard แล้ว: คำขอ B ต้องรอจน A หักเงินเสร็จ จึงเห็นยอด 200 และถูกปฏิเสธทันที';
    if (sim.doubleSpendOccurred) return 'เกิด Double-Spend! เครื่อง B เข้ามาอ่านยอด 1,000 ก่อนที่เครื่อง A จะบันทึก 200 เงินเลยออก 1,600 บาท';
    return 'รอดหวุดหวิดเพราะเครื่อง B มาช้ากว่าจนเครื่อง A บันทึกเสร็จแล้ว (Flaky Race — พังเมื่อไรก็ได้)';
  }, [atomicGuard, sim.doubleSpendOccurred]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. ระบบปฏิบัติการและหน่วยความจำ / บทที่ 4 จาก 5',
        titleTh: 'Concurrency & Race Condition: เมื่อ 2 คนกดถอนเงินพร้อมกัน',
        subtitleTh: 'ดูจังหวะแทรกคิว Read-Check-Write ที่ทำให้เงิน 1,000 ถูกถอน 1,600 และพิสูจน์การป้องกันด้วย Atomic Lock',
        durationLabel: '10 นาที',
        engineLabel: 'Beginner → Mid',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: `ยอด DB @ T${cursorTick}`, value: `${balanceAtCursor.toLocaleString()} ฿`, tone: 'flow' },
        { label: 'จ่ายออกรวม', value: `${sim.totalPaidOut.toLocaleString()} ฿`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
        { label: 'เครื่อง A', value: sim.reqAApproved ? 'จ่าย 800 ฿' : 'ปฏิเสธ', tone: 'hit' },
        { label: 'เครื่อง B', value: sim.reqBApproved ? 'จ่ายซ้ำ!' : 'ปฏิเสธ', tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'เครื่อง A (ผ่าน)', color: '#2dd4bf' },
        { label: 'เครื่อง B (แทรกคิว)', color: '#fbbf24' },
        { label: 'ชนกัน / Double-Spend', color: '#fb7185' },
      ]}
      narratorCaption={narratorCaption}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="โหมดป้องกัน Race Condition">
              <button
                type="button"
                onClick={() => setAtomicGuard(false)}
                aria-pressed={!atomicGuard}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                แยก Read-Check-Write (เสี่ยงพัง)
              </button>
              <button
                type="button"
                onClick={() => setAtomicGuard(true)}
                aria-pressed={atomicGuard}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                Atomic CAS (ล็อกใน DB)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11.5px]">
              <label className="flex items-center gap-2 whitespace-nowrap">
                <span style={{ color: 'var(--muted)' }}>B มาช้า T+{reqBOffsetSlots}</span>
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

              {/* Compact Tick Scrubber Pills */}
              <div className="flex items-center gap-1" role="group" aria-label="เลือกจังหวะเวลา">
                {ticks.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCursorTick(t)}
                    aria-pressed={cursorTick === t}
                    className="tactile-switch px-2 py-0.5 text-[11px] font-mono cursor-pointer"
                  >
                    T{t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowCode((c) => !c)}
                aria-pressed={showCode}
                className="tactile-switch px-2.5 py-1 text-[11px] font-mono cursor-pointer"
              >
                Code
              </button>
            </div>
          </div>

          {showCode && (
            <CodeSnippet
              language={atomicGuard ? 'sql' : 'ts'}
              caption={atomicGuard ? 'Atomic Conditional Update (ปลอดภัยทุกจังหวะ)' : 'Check-Then-Act (เสี่ยง Double-Spend)'}
              code={
                atomicGuard
                  ? `UPDATE accounts SET balance = balance - 800
WHERE id = 1 AND balance >= 800;`
                  : `const bal = await db.getBalance(1); // 1. READ
if (bal >= 800) await db.setBalance(1, bal - 800); // 2-3. CHECK + WRITE`
              }
            />
          )}
        </div>
      }
      rightExtra={
        stepIdx === 4 ? (
          <BranchingSimulator slug={slug} scenario={scenario} />
        ) : stepIdx === 5 ? (
          <MasteryReviewSection
            slug={slug}
            rubrics={rubrics}
            comparison={comparison}
            aiPitfall={aiPitfall}
            phrasing={phrasing}
          />
        ) : stepIdx === 6 ? (
          <section className="space-y-3.5">
            <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
              บันทึกความมั่นใจของบทนี้
            </h3>
            <div className="dts-segmented grid grid-cols-4 gap-1" role="group" aria-label="สถานะความคล่อง">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLessonStatus(slug, opt.id)}
                  aria-pressed={masteryStatus === opt.id}
                  className="dts-segmented-btn py-2 px-1.5 text-[12px] cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {nextLesson && (
              <a href={`/learn/${nextLesson.slug}`} className="dts-btn-pop w-full h-11 px-4 text-[14px] flex items-center justify-between">
                <span>บทถัดไป: {nextLesson.labelTh}</span>
                <span aria-hidden="true">→</span>
              </a>
            )}
          </section>
        ) : undefined
      }
    />
  );
}
