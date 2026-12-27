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
  { id: 'unbalanced_bst', label: 'BST à¹€à¸­à¸µà¸¢à¸‡ (à¸žà¸±à¸‡)' },
  { id: 'balanced_bst', label: 'Balanced BST (RAM)' },
  { id: 'btree_db', label: 'B+Tree (Database)' },
  { id: 'trie_prefix', label: 'Trie (à¸„à¹‰à¸™à¸„à¸³à¸™à¸³à¸«à¸™à¹‰à¸²)' },
];

const STEP_SHORT_LABELS = ['BST à¹€à¸­à¸µà¸¢à¸‡', 'Balanced BST', 'B+Tree DB', 'Trie à¸„à¹‰à¸™à¸„à¸³', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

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
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸šà¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡à¸•à¹‰à¸™à¹„à¸¡à¹‰ BST, B+Tree à¹à¸¥à¸° Trie',
      nodes: [
        {
          id: 'root',
          x: isUnbal ? 230 : 400,
          y: 95,
          kind: 'tree',
          color: isUnbal ? 'rose' : isTrie ? 'violet' : 'amber',
          label: isTrie ? 'Root ("")' : isBtree ? 'B+Tree Root (~500 à¸à¸´à¹ˆà¸‡)' : 'Root Node',
          badge: `à¸ªà¸¹à¸‡ ${sim.treeHeight} à¸Šà¸±à¹‰à¸™`,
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
          label: isTrie ? '"s" â†’ "sh"' : isUnbal ? 'à¹€à¸­à¸µà¸¢à¸‡à¸‚à¸§à¸²à¹€à¸£à¸·à¹ˆà¸­à¸¢à¹†...' : 'à¸à¸´à¹ˆà¸‡à¸‹à¹‰à¸²à¸¢',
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
          label: isTrie ? '"sho" â†’ "shop"' : isBtree ? 'Internal Page' : isUnbal ? 'à¸à¸¥à¸²à¸¢à¹€à¸›à¹‡à¸™à¹€à¸ªà¹‰à¸™à¸•à¸£à¸‡ O(n)!' : 'à¸à¸´à¹ˆà¸‡à¸‚à¸§à¸² (à¸ªà¸¡à¸”à¸¸à¸¥)',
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
          label: 'Leaf Page (à¹€à¸Šà¸·à¹ˆà¸­à¸¡à¹€à¸›à¹‡à¸™à¹à¸–à¸§)',
          badge: 'à¸­à¹ˆà¸²à¸™à¸”à¸´à¸ªà¸à¹Œà¹à¸„à¹ˆ 3 à¸£à¸­à¸š',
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
          label: 'Leaf à¸–à¸±à¸”à¹„à¸› (Range)',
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
          label: isTrie ? 'à¸•à¸±à¸§à¸­à¸±à¸à¸©à¸£à¸–à¸±à¸”à¹„à¸›' : undefined,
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
        breadcrumb: '02. à¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ / à¸šà¸—à¸—à¸µà¹ˆ 4 à¸ˆà¸²à¸ 4',
        titleTh: 'BST, B+Tree à¹à¸¥à¸° Trie: à¸—à¸³à¹„à¸¡ DB à¸à¸±à¸šà¸„à¹‰à¸™à¸«à¸²à¸„à¸³à¹ƒà¸Šà¹‰à¸•à¹‰à¸™à¹„à¸¡à¹‰à¸„à¸™à¸¥à¸°à¹à¸šà¸š',
        subtitleTh: 'à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸šà¸„à¸§à¸²à¸¡à¸ªà¸¹à¸‡à¸‚à¸­à¸‡à¸•à¹‰à¸™à¹„à¸¡à¹‰ 1 à¸¥à¹‰à¸²à¸™à¹à¸–à¸§à¸£à¸°à¸«à¸§à¹ˆà¸²à¸‡ BST à¹ƒà¸™ RAM, B+Tree à¸šà¸™à¸”à¸´à¸ªà¸à¹Œ à¹à¸¥à¸° Trie à¸ªà¸³à¸«à¸£à¸±à¸š Autocomplete',
        durationLabel: '10 à¸™à¸²à¸—à¸µ',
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
        { label: 'à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”', value: '1,000,000', tone: 'flow' },
        { label: 'à¸„à¸§à¸²à¸¡à¸ªà¸¹à¸‡à¸•à¹‰à¸™à¹„à¸¡à¹‰', value: `${sim.treeHeight} à¸Šà¸±à¹‰à¸™`, tone: sim.treeHeight > 30 ? 'fault' : 'hit' },
        { label: 'à¸£à¸­à¸šà¸­à¹ˆà¸²à¸™à¸”à¸´à¸ªà¸à¹Œ', value: `${sim.diskReads} à¸£à¸­à¸š`, tone: sim.diskReads > 10 ? 'warn' : 'hit' },
        { label: 'à¹€à¸«à¸¡à¸²à¸°à¸à¸±à¸šà¸‡à¸²à¸™', value: sim.bestForTh.split(' ')[0] ?? '', tone: 'flow' },
      ]}
      legend={[
        { label: 'B+Tree (à¸”à¸´à¸ªà¸à¹Œ 3 à¸Šà¸±à¹‰à¸™)', color: '#2dd4bf' },
        { label: 'Trie (à¸„à¸³à¸™à¸³à¸«à¸™à¹‰à¸²)', color: '#a78bfa' },
        { label: 'BST à¹€à¸­à¸µà¸¢à¸‡ (à¸Šà¹‰à¸² O(n))', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸Šà¸™à¸´à¸”à¸•à¹‰à¸™à¹„à¸¡à¹‰">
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
