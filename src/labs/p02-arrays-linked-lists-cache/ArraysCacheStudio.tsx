import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateSeqCache, type SeqStructure } from './logic';

const MODES: Array<{ id: SeqStructure; label: string }> = [
  { id: 'array_contiguous', label: 'Array (เรียงติดกัน)' },
  { id: 'linked_list', label: 'Linked List (กระโดด Pointer)' },
  { id: 'array_resize', label: 'Dynamic Array ขยาย 2x' },
];

const STEP_SHORT_LABELS = ['เรียงติดกัน', 'Cache Line', 'Linked List', 'ขยาย 2x', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function ArraysCacheStudio({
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
  const [structure, setStructure] = useState<SeqStructure>('array_contiguous');
  const [count, setCount] = useState(256);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateSeqCache(structure, count), [structure, count]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'array_contiguous' || p === 'linked_list' || p === 'array_resize') {
      setStructure(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isLL = structure === 'linked_list';
    const isResize = structure === 'array_resize';
    return {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ 2.5 มิติเปรียบเทียบ CPU Cache Line บน Array กับ Pointer Jumping บน Linked List',
      nodes: [
        {
          id: 'cpu',
          x: 160,
          y: 230,
          kind: 'cpu',
          color: 'amber',
          label: 'CPU + L1 Cache (64B)',
          sublabel: `Cache Hit ${sim.cacheHitRatePct}%`,
          badge: isLL ? 'Cache Miss รัวๆ!' : 'ดึงทีเดียวได้ 8 ช่อง',
          badgeTone: isLL ? 'fault' : 'teal',
          metaSlots: ['L1 64B'],
          visible: true,
        },
        {
          id: 'mem-main',
          x: 455,
          y: isLL ? 148 : 230,
          kind: isLL ? 'heap' : 'bucket',
          color: isLL ? 'rose' : 'teal',
          label: isLL ? 'Node #1 (อยู่แถว A ของ RAM)' : 'Array เรียงติดกันใน RAM',
          sublabel: isLL ? 'ชี้ข้ามไปที่ 0x9F...' : 'ที่อยู่ 0x10, 0x14, 0x18, 0x1C',
          badge: `ดึง RAM ${sim.ramFetches} รอบ`,
          badgeTone: isLL ? 'fault' : 'teal',
          metaSlots: isLL ? ['val:A', '→0x9F'] : ['*[0]', '*[1]', '*[2]', '*[3]'],
          visible: true,
          fault: isLL,
        },
        {
          id: 'mem-far',
          x: 645,
          y: 312,
          kind: isResize ? 'bucket' : 'heap',
          color: isResize ? 'blue' : 'rose',
          label: isResize ? 'Array ใหม่ขนาด 2 เท่า' : 'Node #2 (กระโดดไปมุมอื่น)',
          sublabel: isResize ? 'ก๊อปของเดิมมาวางต่อทีเดียว' : 'ต้องวิ่งไปดึง RAM ใหม่ (~100 ns)',
          metaSlots: isResize ? ['[0..3]', 'ว่าง', 'ว่าง', 'ว่าง'] : ['val:B', '→0x3C'],
          visible: isLL || isResize,
          fault: isLL,
          scale: 0.9,
        },
      ],
      links: [
        {
          id: 'cpu-mem',
          from: { x: 222, y: 225 },
          to: { x: 386, y: isLL ? 162 : 230 },
          visible: true,
          color: isLL ? 'rose' : 'teal',
          label: isLL ? 'Cache Miss (~100 ns)' : 'Prefetch 64B (~1 ns)',
          labelTone: isLL ? 'fault' : 'teal',
          fault: isLL,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'mem-jump',
          from: { x: 512, y: isLL ? 174 : 250 },
          to: { x: 590, y: 292 },
          visible: isLL || isResize,
          color: isResize ? 'blue' : 'rose',
          dashed: isLL,
          label: isResize ? 'ขยาย 2x (Amortized O(1))' : 'กระโดดตาม Pointer',
          labelTone: isResize ? 'neutral' : 'fault',
          fault: isLL,
          packet: { mode: 'forward', outboundColor: isResize ? '#38bdf8' : '#fb7185' },
        },
      ],
    };
  }, [structure, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '02. โครงสร้างข้อมูลใช้งานจริง / บทที่ 2 จาก 4',
        titleTh: 'Array, Linked List และทำไม CPU Cache Locality ถึงสำคัญ',
        subtitleTh: 'เห็นเหตุผลระดับฮาร์ดแวร์ว่าทำไม Array ที่วางเรียงติดกันถึงวิ่งชนะ Linked List ขาดลอยแม้ Big-O จะเท่ากัน',
        durationLabel: '10 นาที',
        engineLabel: 'Intermediate',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: 'Cache Hit', value: `${sim.cacheHitRatePct}%`, tone: sim.cacheHitRatePct > 70 ? 'hit' : 'fault' },
        { label: 'รอบดึง RAM', value: `${sim.ramFetches} ครั้ง`, tone: sim.ramFetches > 100 ? 'fault' : 'hit' },
        { label: 'เวลารวม', value: `${sim.traversalNs.toLocaleString()} ns`, tone: sim.traversalNs > 10_000 ? 'fault' : 'hit' },
        { label: 'จำนวนข้อมูล', value: `${sim.itemCount} ช่อง`, tone: 'flow' },
      ]}
      legend={[
        { label: 'Cache Hit (เรียงติดกัน)', color: '#2dd4bf' },
        { label: 'ขยาย 2x (Amortized)', color: '#38bdf8' },
        { label: 'Cache Miss (กระโดด)', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setStructure(m.id)}
                aria-pressed={structure === m.id}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-mono text-[11.5px]">
            <span style={{ color: 'var(--muted)' }}>{count} ช่อง</span>
            <input
              type="range"
              min={32}
              max={512}
              step={32}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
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
