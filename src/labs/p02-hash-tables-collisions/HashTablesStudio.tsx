import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateHashTable, type HashScenarioMode } from './logic';

const MODES: Array<{ id: HashScenarioMode; label: string }> = [
  { id: 'healthy_o1', label: 'ปกติ O(1)' },
  { id: 'collision_chain', label: 'Hash ชนกัน (Chaining)' },
  { id: 'high_load_rehash', label: 'เต็ม 75% → Rehash 2x' },
  { id: 'dos_worst_case', label: 'ชนกองเดียว O(n)!' },
];

const STEP_SHORT_LABELS = ['Hash → ช่อง', 'Hash ชนกัน', 'Rehash 2x', 'Worst Case', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function HashTablesStudio({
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
  const [mode, setMode] = useState<HashScenarioMode>('healthy_o1');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateHashTable(mode), [mode]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'healthy_o1' || p === 'collision_chain' || p === 'high_load_rehash' || p === 'dos_worst_case') {
      setMode(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const showChain = mode === 'collision_chain' || mode === 'dos_worst_case';
    const isRehash = mode === 'high_load_rehash';
    return {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงการทำงานของ Hash Function, Buckets, Collision Chaining และ Rehashing',
      nodes: [
        {
          id: 'key-in',
          x: 135,
          y: 230,
          kind: 'key',
          color: 'amber',
          label: 'Key ("user_42")',
          sublabel: 'ส่งเข้าเครื่องแปลงเลข',
          visible: true,
        },
        {
          id: 'hash-fn',
          x: 350,
          y: 230,
          kind: 'cpu',
          color: sim.degraded ? 'rose' : 'blue',
          label: 'Hash Function',
          sublabel: sim.degraded ? 'hash(k) = 0 ทุกตัว!' : `hash(k) % ${sim.bucketCount}`,
          badge: sim.degraded ? 'กระจายห่วย!' : 'แปลงใน O(1)',
          badgeTone: sim.degraded ? 'fault' : 'teal',
          metaSlots: ['HASH %'],
          visible: true,
          fault: sim.degraded,
        },
        {
          id: 'buckets',
          x: 590,
          y: showChain ? 168 : 230,
          kind: 'bucket',
          color: sim.degraded ? 'rose' : 'teal',
          label: isRehash ? 'ขยายเป็น 32 ช่อง (Rehash)' : 'ตาราง Buckets (Array)',
          sublabel: `Load Factor ${sim.loadFactor}`,
          badge: `เฉลี่ย ${sim.avgProbes} ก้าว`,
          badgeTone: sim.degraded ? 'fault' : 'teal',
          metaSlots: sim.degraded ? ['*16ตัว', 'ว่าง', 'ว่าง', 'ว่าง'] : ['[0]', '[1]', '*[3]', '[4]'],
          visible: true,
          fault: sim.degraded,
        },
        {
          id: 'chain-list',
          x: 600,
          y: 322,
          kind: 'queue',
          color: sim.degraded ? 'rose' : 'violet',
          label: sim.degraded ? 'ต่อแถวยาว 16 ตัว = O(n)!' : 'Chaining (ต่อหางในช่อง #3)',
          metaSlots: sim.degraded ? ['k1', 'k2', '...', 'k16'] : ['u42', 'u88'],
          visible: showChain,
          fault: sim.degraded,
          scale: 0.9,
        },
      ],
      links: [
        {
          id: 'key-to-hash',
          from: { x: 192, y: 230 },
          to: { x: 292, y: 230 },
          visible: true,
          color: 'amber',
          label: '"user_42"',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'hash-to-bucket',
          from: { x: 408, y: 222 },
          to: { x: 522, y: showChain ? 178 : 230 },
          visible: true,
          color: sim.degraded ? 'rose' : 'teal',
          label: sim.degraded ? 'ลงช่อง [0] หมด!' : 'ตรงไปช่อง [3]',
          labelTone: sim.degraded ? 'fault' : 'teal',
          fault: sim.degraded,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'bucket-to-chain',
          from: { x: 595, y: 215 },
          to: { x: 598, y: 280 },
          visible: showChain,
          color: sim.degraded ? 'rose' : 'violet',
          dashed: true,
          fault: sim.degraded,
          packet: { mode: 'forward', outboundColor: sim.degraded ? '#fb7185' : '#a78bfa' },
        },
      ],
    };
  }, [mode, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '02. โครงสร้างข้อมูลใช้งานจริง / บทที่ 3 จาก 4',
        titleTh: 'Hash Table ทำงานยังไง ทำไมค้นไว O(1) และตอน Hash ชนกัน',
        subtitleTh: 'ดูกลไกแปลง Key เป็นหมายเลขช่อง Array, การแก้ Hash ชนกันด้วย Chaining และจังหวะ Rehash 2 เท่า',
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
        { label: 'จำนวนช่อง', value: `${sim.bucketCount}`, tone: 'flow' },
        { label: 'Load Factor', value: `${sim.loadFactor}`, tone: sim.loadFactor >= 0.75 ? 'warn' : 'hit' },
        { label: 'ค้นเฉลี่ย', value: `${sim.avgProbes} ก้าว`, tone: sim.degraded ? 'fault' : 'hit' },
        { label: 'แย่สุด', value: `${sim.worstProbes} ก้าว`, tone: sim.degraded ? 'fault' : 'warn' },
      ]}
      legend={[
        { label: 'ค้นไว O(1)', color: '#2dd4bf' },
        { label: 'Chaining เมื่อชน', color: '#a78bfa' },
        { label: 'Collision พังเป็น O(n)', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกสถานะ Hash Table">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              aria-pressed={mode === m.id}
              className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
            >
              {m.label}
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
