import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateMemoryModel, type MemoryAction } from './logic';

const ACTIONS: Array<{ id: MemoryAction; label: string }> = [
  { id: 'call_push', label: 'เรียกฟังก์ชันซ้อน' },
  { id: 'mutate_prop', label: 'แก้ property ข้างใน' },
  { id: 'reassign_ref', label: 'สั่ง = ก้อนใหม่' },
  { id: 'stack_overflow', label: 'วนเรียกไม่รู้จบ' },
];

const STEP_SHORT_LABELS = ['Stack & Heap', 'แก้ค่าข้างใน', 'เปลี่ยนตัวชี้', 'Stack เต็ม', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function MemoryStackHeapStudio({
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
  const [action, setAction] = useState<MemoryAction>('call_push');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateMemoryModel(action), [action]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'call_push' || p === 'mutate_prop' || p === 'reassign_ref' || p === 'stack_overflow') {
      setAction(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const showHeap = stepIdx >= 1 || action !== 'stack_overflow';
    const isReassign = action === 'reassign_ref';
    const isMutate = action === 'mutate_prop';

    return {
      viewBox: stepIdx === 0 ? [95, 50, 560, 340] : [50, 36, 700, 380],
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงหน่วยความจำ Stack และ Heap พร้อมตัวชี้ Reference',
      nodes: [
        {
          id: 'stack',
          x: 240,
          y: 236,
          kind: 'stack',
          color: sim.overflowed ? 'rose' : 'teal',
          label: 'Stack · คิวฟังก์ชัน',
          sublabel: 'เข้าทีหลัง ออกก่อน (LIFO)',
          badge: sim.overflowed ? 'Stack Overflow!' : `${sim.stackFrames.length} เฟรม`,
          badgeTone: sim.overflowed ? 'fault' : 'teal',
          metaSlots: sim.stackFrames,
          visible: true,
          fault: sim.overflowed,
        },
        {
          id: 'heap-primary',
          x: 560,
          y: 190,
          kind: 'heap',
          color: isMutate ? 'amber' : 'violet',
          label: 'Heap · ก้อน Object #0x4A',
          sublabel: `ตัวนอกเห็นยอด ${sim.outerCartTotal} ฿`,
          badge: isMutate ? 'โดนแก้เป็น 400฿!' : `ยอด ${sim.outerCartTotal} ฿`,
          badgeTone: isMutate ? 'amber' : 'violet',
          metaSlots: [`0x4A`, `${sim.outerCartTotal}฿`],
          visible: showHeap,
        },
        {
          id: 'heap-new',
          x: 560,
          y: 325,
          kind: 'heap',
          color: 'blue',
          label: 'Heap · ก้อนใหม่ #0x9F',
          sublabel: 'ฟังก์ชันชี้มาก้อนนี้แทน',
          badge: 'ยอด 0 ฿ (แยกก้อน)',
          badgeTone: 'teal',
          metaSlots: ['0x9F', '0฿'],
          visible: isReassign,
          scale: 0.9,
        },
      ],
      links: [
        {
          id: 'ref-outer',
          from: { x: 300, y: 215 },
          to: { x: 495, y: 185 },
          visible: showHeap && !sim.overflowed,
          color: isMutate ? 'amber' : 'teal',
          label: isMutate ? 'ชี้ก้อนเดียวกัน (0x4A)' : 'main → 0x4A',
          labelTone: isMutate ? 'amber' : 'teal',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'ref-inner-new',
          from: { x: 300, y: 262 },
          to: { x: 498, y: 318 },
          visible: isReassign,
          color: 'blue',
          label: 'reset → 0x9F (ก้อนใหม่)',
          labelTone: 'neutral',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
      ],
    };
  }, [stepIdx, action, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. ระบบปฏิบัติการและหน่วยความจำ / บทที่ 1 จาก 5',
        titleTh: 'Stack กับ Heap ต่างกันยังไง และหน่วยความจำทำงานยังไง',
        subtitleTh: 'แยกความต่างระหว่าง Stack ที่เก็บตัวแปรชั่วคราวกับ Heap ที่เก็บ Object และเข้าใจ Call by Sharing แบบเห็นภาพ',
        durationLabel: '10 นาที',
        engineLabel: 'Beginner',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: 'Stack เฟรม', value: `${sim.stackFrames.length} ชั้น`, tone: sim.overflowed ? 'fault' : 'flow' },
        { label: 'ก้อนบน Heap', value: `${sim.heapRetainedCount} ก้อน`, tone: 'warn' },
        { label: 'ยอดตัวนอก', value: `${sim.outerCartTotal} ฿`, tone: action === 'mutate_prop' ? 'warn' : 'hit' },
        { label: 'ยอดในฟังก์ชัน', value: `${sim.innerCartTotal} ฿`, tone: 'flow' },
      ]}
      legend={[
        { label: 'Stack (เร็ว/ชั่วคราว)', color: '#2dd4bf' },
        { label: 'Heap (Object ใหญ่)', color: '#a78bfa' },
        { label: 'Stack Overflow', color: '#fb7185' },
      ]}
      narratorCaption={sim.explanationTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกการทดลองหน่วยความจำ">
          {ACTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAction(a.id)}
              aria-pressed={action === a.id}
              className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
            >
              {a.label}
            </button>
          ))}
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
