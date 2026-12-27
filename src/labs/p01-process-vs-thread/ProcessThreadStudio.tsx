import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateOsScheduling, type ExecutionMode } from './logic';

const MODES: Array<{ id: ExecutionMode; label: string }> = [
  { id: 'multi_process', label: 'แยก Process' },
  { id: 'multi_thread', label: 'แชร์ Thread' },
  { id: 'thrashing', label: 'เปิด Thread ล้น (ช้าลง!)' },
];

const STEP_SHORT_LABELS = ['Process', 'Threads', 'สลับงาน OS', 'Thread ล้น', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function ProcessThreadStudio({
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
  const [mode, setMode] = useState<ExecutionMode>('multi_process');
  const [threads, setThreads] = useState(4);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateOsScheduling(mode, threads, 4), [mode, threads]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'multi_process') {
      setMode('multi_process');
      setThreads(4);
    } else if (p === 'multi_thread') {
      setMode('multi_thread');
      setThreads(4);
    } else if (p === 'context_switch') {
      setMode('multi_thread');
      setThreads(12);
    } else if (p === 'thrashing') {
      setMode('thrashing');
      setThreads(48);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isProc = mode === 'multi_process';
    const isThrash = mode === 'thrashing';

    return {
      viewBox: [42, 32, 720, 390],
      ariaLabel: 'แผนภาพ 2.5 มิติเปรียบเทียบ Process, Thread และการสลับงานบน CPU 4 แกน',
      nodes: [
        {
          id: 'cpu',
          x: 405,
          y: 120,
          kind: 'cpu',
          color: isThrash ? 'rose' : 'amber',
          label: 'CPU · 4 แกนประมวลผล',
          badge: `สลับงานทิ้ง ${sim.contextSwitchOverheadPct}%`,
          badgeTone: isThrash ? 'fault' : 'amber',
          metaSlots: ['4 CORES'],
          visible: true,
          fault: isThrash,
        },
        {
          id: 'worker-1',
          x: 205,
          y: 295,
          kind: isProc ? 'server' : 'stack',
          color: 'teal',
          label: isProc ? 'Process A (แยก RAM)' : 'Thread 1 (Stack แยก)',
          sublabel: isProc ? 'แครชไม่กระทบตัวอื่น' : 'แชร์ Heap กลาง',
          metaSlots: ['T1:fn()'],
          visible: true,
        },
        {
          id: 'shared-heap',
          x: 405,
          y: 300,
          kind: 'heap',
          color: 'violet',
          label: 'Heap ที่แชร์ร่วมกัน',
          sublabel: `ใช้ RAM รวม ${sim.memoryMb} MB`,
          metaSlots: ['Shared', 'Memory'],
          visible: !isProc,
        },
        {
          id: 'worker-2',
          x: 605,
          y: 295,
          kind: isProc ? 'server' : 'stack',
          color: isThrash ? 'rose' : 'blue',
          label: isProc ? 'Process B (แยก RAM)' : `Thread 2..${threads}`,
          sublabel: isThrash ? 'แย่ง CPU จนสลับงานไม่ทัน!' : 'ทำงานสลับบน CPU',
          metaSlots: isThrash ? ['T46', 'T47', 'T48'] : ['T2:fn()'],
          visible: true,
          fault: isThrash,
        },
      ],
      links: [
        {
          id: 'cpu-to-w1',
          from: { x: 350, y: 158 },
          to: { x: 245, y: 245 },
          control: { x: 278, y: 205 },
          visible: true,
          color: 'teal',
          label: 'ตารางรัน (Schedule)',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'cpu-to-w2',
          from: { x: 460, y: 158 },
          to: { x: 565, y: 245 },
          control: { x: 532, y: 205 },
          visible: true,
          color: isThrash ? 'rose' : 'blue',
          label: isThrash ? 'Context Switch ถี่ยิบ!' : 'สลับบริบท',
          labelTone: isThrash ? 'fault' : 'neutral',
          fault: isThrash,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#38bdf8' },
        },
        {
          id: 'w1-heap',
          from: { x: 265, y: 300 },
          to: { x: 345, y: 300 },
          visible: !isProc,
          color: 'violet',
          dashed: true,
        },
        {
          id: 'w2-heap',
          from: { x: 545, y: 300 },
          to: { x: 465, y: 300 },
          visible: !isProc,
          color: 'violet',
          dashed: true,
        },
      ],
    };
  }, [mode, threads, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. ระบบปฏิบัติการและหน่วยความจำ / บทที่ 3 จาก 5',
        titleTh: 'Process กับ Thread ต่างกันตรงไหน และ OS สลับงานยังไง',
        subtitleTh: 'เปรียบเทียบการแยกบ้าน (Process) กับอยู่บ้านเดียวกัน (Thread) และดูว่าทำไมเพิ่ม Thread เยอะไปเครื่องยิ่งช้า',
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
        { label: 'จำนวนงาน', value: `${sim.threadCount}`, tone: 'flow' },
        { label: 'ใช้ RAM', value: `${sim.memoryMb} MB`, tone: sim.memoryMb > 180 ? 'warn' : 'hit' },
        { label: 'เวลาสลับงานทิ้ง', value: `${sim.contextSwitchOverheadPct}%`, tone: sim.contextSwitchOverheadPct > 35 ? 'fault' : 'hit' },
        { label: 'งานที่ได้จริง', value: `${sim.effectiveThroughput} ops/s`, tone: sim.effectiveThroughput < 200 ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'Process แยก RAM', color: '#2dd4bf' },
        { label: 'Heap แชร์ร่วมกัน', color: '#a78bfa' },
        { label: 'สลับงานจนล้น', color: '#fb7185' },
      ]}
      narratorCaption={sim.statusTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'thrashing' && threads < 32) setThreads(48);
                  if (m.id !== 'thrashing' && threads > 16) setThreads(4);
                }}
                aria-pressed={mode === m.id}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-mono text-[11.5px]">
            <span style={{ color: 'var(--muted)' }}>จำนวนงาน {threads}</span>
            <input
              type="range"
              min={2}
              max={64}
              step={2}
              value={threads}
              onChange={(e) => setThreads(Number(e.target.value))}
              className="hw-slider w-24"
            />
          </label>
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
          <StudioMasteryStep
            slug={slug}
            rubrics={rubrics}
            onJumpToScenario={() => setStepIdx(4)}
            onJumpToRubric={() => setStepIdx(5)}
            nextLesson={nextLesson}
          />
        ) : undefined
      }
    />
  );
}
