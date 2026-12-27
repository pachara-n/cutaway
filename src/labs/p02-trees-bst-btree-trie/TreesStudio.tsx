import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateTreeChoice, type TreeKind } from './logic';

const MODES: Array<{ id: TreeKind; label: string }> = [
  { id: 'unbalanced_bst', label: 'BST เอียง (พัง)' },
  { id: 'balanced_bst', label: 'Balanced BST (RAM)' },
  { id: 'btree_db', label: 'B+Tree (Database)' },
  { id: 'trie_prefix', label: 'Trie (ค้นคำนำหน้า)' },
];

const STEP_SHORT_LABELS = ['BST เอียง', 'Balanced BST', 'B+Tree DB', 'Trie ค้นคำ', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function TreesStudio({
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
  const [kind, setKind] = useState<TreeKind>('unbalanced_bst');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateTreeChoice(kind, 1_000_000), [kind]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'unbalanced_bst' || p === 'balanced_bst' || p === 'btree_db' || p === 'trie_prefix') {
      setKind(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isUnbal = kind === 'unbalanced_bst';
    const isBtree = kind === 'btree_db';
    const isTrie = kind === 'trie_prefix';
    return {
      viewBox: [42, 24, 720, 410],
      ariaLabel: 'แผนภาพ 2.5 มิติเปรียบเทียบโครงสร้างต้นไม้ BST, B+Tree และ Trie',
      nodes: [
        {
          id: 'root',
          x: isUnbal ? 230 : 400,
          y: 95,
          kind: 'tree',
          color: isUnbal ? 'rose' : isTrie ? 'violet' : 'amber',
          label: isTrie ? 'Root ("")' : isBtree ? 'B+Tree Root (~500 กิ่ง)' : 'Root Node',
          badge: `สูง ${sim.treeHeight} ชั้น`,
          badgeTone: isUnbal ? 'fault' : 'teal',
          metaSlots: isTrie ? ['a', 'c', 's'] : isBtree ? ['100', '500', '900'] : ['50'],
          visible: true,
          fault: isUnbal,
        },
        {
          id: 'mid-1',
          x: isUnbal ? 360 : 225,
          y: 215,
          kind: 'tree',
          color: isUnbal ? 'rose' : 'slate',
          label: isTrie ? '"s" → "sh"' : isUnbal ? 'เอียงขวาเรื่อยๆ...' : 'กิ่งซ้าย',
          metaSlots: isTrie ? ['sh'] : ['25'],
          visible: true,
          dimmed: !isUnbal && !isTrie,
          fault: isUnbal,
          scale: 0.88,
        },
        {
          id: 'mid-2',
          x: isUnbal ? 500 : 575,
          y: isUnbal ? 330 : 215,
          kind: 'tree',
          color: isUnbal ? 'rose' : isTrie ? 'violet' : 'teal',
          label: isTrie ? '"sho" → "shop"' : isBtree ? 'Internal Page' : isUnbal ? 'กลายเป็นเส้นตรง O(n)!' : 'กิ่งขวา (สมดุล)',
          metaSlots: isTrie ? ['shop', 'shoe'] : isBtree ? ['501..700'] : ['75'],
          visible: true,
          fault: isUnbal,
          scale: 0.9,
        },
        {
          id: 'leaf-a',
          x: 420,
          y: 342,
          kind: 'bucket',
          color: 'teal',
          label: 'Leaf Page (เชื่อมเป็นแถว)',
          badge: 'อ่านดิสก์แค่ 3 รอบ',
          badgeTone: 'teal',
          metaSlots: ['*510', '*511', '*512'],
          visible: isBtree,
          scale: 0.9,
        },
        {
          id: 'leaf-b',
          x: 625,
          y: 342,
          kind: 'bucket',
          color: 'blue',
          label: 'Leaf ถัดไป (Range)',
          metaSlots: ['513', '514', '515'],
          visible: isBtree,
          scale: 0.85,
        },
      ],
      links: [
        {
          id: 'r-m1',
          from: { x: isUnbal ? 265 : 365, y: 120 },
          to: { x: isUnbal ? 335 : 255, y: 185 },
          visible: true,
          color: isUnbal ? 'rose' : isTrie ? 'violet' : 'slate',
          dimmed: !isUnbal && !isTrie,
          fault: isUnbal,
          packet: { mode: 'forward', outboundColor: isUnbal ? '#fb7185' : '#a78bfa' },
        },
        {
          id: 'r-m2',
          from: { x: isUnbal ? 395 : 435, y: isUnbal ? 240 : 120 },
          to: { x: isUnbal ? 470 : 545, y: isUnbal ? 300 : 185 },
          visible: true,
          color: isUnbal ? 'rose' : isTrie ? 'violet' : 'teal',
          label: isTrie ? 'ตัวอักษรถัดไป' : undefined,
          fault: isUnbal,
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'm2-leaf',
          from: { x: 545, y: 245 },
          to: { x: 455, y: 310 },
          visible: isBtree,
          color: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'leaf-link',
          from: { x: 482, y: 342 },
          to: { x: 568, y: 342 },
          visible: isBtree,
          color: 'blue',
          dashed: true,
          label: 'Linked Leaf',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
      ],
    };
  }, [kind, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '02. โครงสร้างข้อมูลใช้งานจริง / บทที่ 4 จาก 4',
        titleTh: 'BST, B+Tree และ Trie: ทำไม DB กับค้นหาคำใช้ต้นไม้คนละแบบ',
        subtitleTh: 'เปรียบเทียบความสูงของต้นไม้ 1 ล้านแถวระหว่าง BST ใน RAM, B+Tree บนดิสก์ และ Trie สำหรับ Autocomplete',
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
        { label: 'ข้อมูลทั้งหมด', value: '1,000,000', tone: 'flow' },
        { label: 'ความสูงต้นไม้', value: `${sim.treeHeight} ชั้น`, tone: sim.treeHeight > 30 ? 'fault' : 'hit' },
        { label: 'รอบอ่านดิสก์', value: `${sim.diskReads} รอบ`, tone: sim.diskReads > 10 ? 'warn' : 'hit' },
        { label: 'เหมาะกับงาน', value: sim.bestForTh.split(' ')[0] ?? '', tone: 'flow' },
      ]}
      legend={[
        { label: 'B+Tree (ดิสก์ 3 ชั้น)', color: '#2dd4bf' },
        { label: 'Trie (คำนำหน้า)', color: '#a78bfa' },
        { label: 'BST เอียง (ช้า O(n))', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกชนิดต้นไม้">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setKind(m.id)}
              aria-pressed={kind === m.id}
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
