import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateBigO, type ComplexityAlgo } from './logic';

const ALGOS: Array<{ id: ComplexityAlgo; label: string }> = [
  { id: 'o1', label: 'O(1) ตรงช่อง' },
  { id: 'ologn', label: 'O(log n) ตัดครึ่ง' },
  { id: 'on', label: 'O(n) Hash Set' },
  { id: 'on2', label: 'O(n²) ลูปซ้อน' },
];

const STEP_SHORT_LABELS = ['ลูปซ้อนพัง', 'O(1) & log n', 'แลก RAM เป็นเวลา', 'ลองเร่ง N', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function BigOStudio({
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
  const [algo, setAlgo] = useState<ComplexityAlgo>('on2');
  const [n, setN] = useState(10_000);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateBigO(algo, n), [algo, n]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'on2_boom') {
      setAlgo('on2');
      setN(10_000);
    } else if (p === 'fast_o1_logn') {
      setAlgo('ologn');
      setN(10_000);
    } else if (p === 'space_time') {
      setAlgo('on');
      setN(10_000);
    } else if (p === 'scale_n') {
      setAlgo('on2');
      setN(20_000);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((k) => k + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const useSet = algo === 'on';
    const isQuad = algo === 'on2';
    return {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงอัตราการเติบโตของงานตามจำนวนข้อมูล N ของแต่ละ Big-O',
      nodes: [
        {
          id: 'input-n',
          x: 155,
          y: 230,
          kind: 'bucket',
          color: 'blue',
          label: `ข้อมูลเข้า (N = ${n.toLocaleString()})`,
          metaSlots: ['1', '2', '...', `${Math.round(n / 1000)}k`],
          visible: true,
        },
        {
          id: 'algo-cpu',
          x: 410,
          y: 230,
          kind: 'cpu',
          color: sim.overBudget ? 'rose' : 'teal',
          label: algo === 'o1' ? 'O(1) หยิบตรงช่อง' : algo === 'ologn' ? 'O(log n) ตัดครึ่ง' : algo === 'on' ? 'O(n) เดินรอบเดียว' : 'O(n²) ลูปซ้อนลูป!',
          sublabel: `${sim.operations.toLocaleString()} รอบทำงาน`,
          badge: sim.overBudget ? `${sim.estimatedMs.toLocaleString()} ms (ค้าง!)` : `${sim.estimatedMs} ms`,
          badgeTone: sim.overBudget ? 'fault' : 'teal',
          metaSlots: [algo.toUpperCase()],
          visible: true,
          fault: sim.overBudget,
        },
        {
          id: 'ram-set',
          x: 650,
          y: 165,
          kind: 'heap',
          color: 'violet',
          label: 'Hash Set ใน RAM',
          sublabel: 'แลกพื้นที่ O(n) เพื่อความเร็ว',
          badge: 'ค้นเจอใน O(1)',
          badgeTone: 'violet',
          metaSlots: ['Set', 'O(n)'],
          visible: useSet,
          scale: 0.9,
        },
        {
          id: 'result-out',
          x: 650,
          y: useSet ? 315 : 230,
          kind: 'laptop',
          color: sim.overBudget ? 'rose' : 'emerald',
          label: 'หน้าเว็บลูกค้า',
          sublabel: sim.overBudget ? 'ค้างจน Timeout!' : 'ตอบทันในพริบตา',
          visible: true,
          fault: sim.overBudget,
          scale: 0.9,
        },
      ],
      links: [
        {
          id: 'in-to-cpu',
          from: { x: 222, y: 230 },
          to: { x: 348, y: 230 },
          visible: true,
          color: isQuad ? 'rose' : 'blue',
          label: `N = ${n.toLocaleString()}`,
          labelTone: isQuad ? 'fault' : 'neutral',
          fault: sim.overBudget,
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
        {
          id: 'cpu-to-set',
          from: { x: 468, y: 205 },
          to: { x: 590, y: 172 },
          visible: useSet,
          color: 'violet',
          label: 'เช็กซ้ำใน Set',
          labelTone: 'violet',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#a78bfa' },
        },
        {
          id: 'cpu-to-out',
          from: { x: 468, y: useSet ? 255 : 230 },
          to: { x: 590, y: useSet ? 305 : 230 },
          visible: true,
          color: sim.overBudget ? 'rose' : 'teal',
          label: `${sim.estimatedMs} ms`,
          labelTone: sim.overBudget ? 'fault' : 'teal',
          fault: sim.overBudget,
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
      ],
    };
  }, [algo, n, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '02. โครงสร้างข้อมูลใช้งานจริง / บทที่ 1 จาก 4',
        titleTh: 'Big-O แบบเห็นภาพ: ทำไม O(n²) ถึงพังเวลาข้อมูลโต',
        subtitleTh: 'ดูจำนวนรอบการทำงานที่พุ่งทะลุเพดานเมื่อ N โตขึ้น และวิธีใช้ Hash Set หั่นเวลาจาก O(n²) เหลือ O(n)',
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
        { label: 'ข้อมูล N', value: n.toLocaleString(), tone: 'flow' },
        { label: 'จำนวนรอบ', value: sim.operations.toLocaleString(), tone: sim.overBudget ? 'fault' : 'hit' },
        { label: 'เวลาโดยประมาณ', value: `${sim.estimatedMs} ms`, tone: sim.overBudget ? 'fault' : 'hit' },
        { label: 'พื้นที่ RAM', value: sim.spaceClass, tone: 'warn' },
      ]}
      legend={[
        { label: 'เร็วทันใจ', color: '#2dd4bf' },
        { label: 'ใช้ RAM แลกเวลา', color: '#a78bfa' },
        { label: 'งานระเบิด (ค้าง)', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {ALGOS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAlgo(a.id)}
                aria-pressed={algo === a.id}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                {a.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-mono text-[11.5px]">
            <span style={{ color: 'var(--muted)' }}>N = {n.toLocaleString()}</span>
            <input
              type="range"
              min={100}
              max={25000}
              step={500}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="hw-slider w-28"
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
