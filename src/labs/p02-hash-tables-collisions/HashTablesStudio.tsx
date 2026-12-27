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
  { id: 'healthy_o1', label: 'à¸›à¸à¸•à¸´ O(1)' },
  { id: 'collision_chain', label: 'Hash à¸Šà¸™à¸à¸±à¸™ (Chaining)' },
  { id: 'high_load_rehash', label: 'à¹€à¸•à¹‡à¸¡ 75% â†’ Rehash 2x' },
  { id: 'dos_worst_case', label: 'à¸Šà¸™à¸à¸­à¸‡à¹€à¸”à¸µà¸¢à¸§ O(n)!' },
];

const STEP_SHORT_LABELS = ['Hash â†’ à¸Šà¹ˆà¸­à¸‡', 'Hash à¸Šà¸™à¸à¸±à¸™', 'Rehash 2x', 'Worst Case', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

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
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹à¸ªà¸”à¸‡à¸à¸²à¸£à¸—à¸³à¸‡à¸²à¸™à¸‚à¸­à¸‡ Hash Function, Buckets, Collision Chaining à¹à¸¥à¸° Rehashing',
      nodes: [
        {
          id: 'key-in',
          x: 135,
          y: 230,
          kind: 'key',
          color: 'amber',
          label: 'Key ("user_42")',
          sublabel: 'à¸ªà¹ˆà¸‡à¹€à¸‚à¹‰à¸²à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¹à¸›à¸¥à¸‡à¹€à¸¥à¸‚',
          visible: true,
        },
        {
          id: 'hash-fn',
          x: 350,
          y: 230,
          kind: 'cpu',
          color: sim.degraded ? 'rose' : 'blue',
          label: 'Hash Function',
          sublabel: sim.degraded ? 'hash(k) = 0 à¸—à¸¸à¸à¸•à¸±à¸§!' : `hash(k) % ${sim.bucketCount}`,
          badge: sim.degraded ? 'à¸à¸£à¸°à¸ˆà¸²à¸¢à¸«à¹ˆà¸§à¸¢!' : 'à¹à¸›à¸¥à¸‡à¹ƒà¸™ O(1)',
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
          label: isRehash ? 'à¸‚à¸¢à¸²à¸¢à¹€à¸›à¹‡à¸™ 32 à¸Šà¹ˆà¸­à¸‡ (Rehash)' : 'à¸•à¸²à¸£à¸²à¸‡ Buckets (Array)',
          sublabel: `Load Factor ${sim.loadFactor}`,
          badge: `à¹€à¸‰à¸¥à¸µà¹ˆà¸¢ ${sim.avgProbes} à¸à¹‰à¸²à¸§`,
          badgeTone: sim.degraded ? 'fault' : 'teal',
          metaSlots: sim.degraded ? ['*16à¸•à¸±à¸§', 'à¸§à¹ˆà¸²à¸‡', 'à¸§à¹ˆà¸²à¸‡', 'à¸§à¹ˆà¸²à¸‡'] : ['[0]', '[1]', '*[3]', '[4]'],
          visible: true,
          fault: sim.degraded,
        },
        {
          id: 'chain-list',
          x: 600,
          y: 322,
          kind: 'queue',
          color: sim.degraded ? 'rose' : 'violet',
          label: sim.degraded ? 'à¸•à¹ˆà¸­à¹à¸–à¸§à¸¢à¸²à¸§ 16 à¸•à¸±à¸§ = O(n)!' : 'Chaining (à¸•à¹ˆà¸­à¸«à¸²à¸‡à¹ƒà¸™à¸Šà¹ˆà¸­à¸‡ #3)',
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
          label: sim.degraded ? 'à¸¥à¸‡à¸Šà¹ˆà¸­à¸‡ [0] à¸«à¸¡à¸”!' : 'à¸•à¸£à¸‡à¹„à¸›à¸Šà¹ˆà¸­à¸‡ [3]',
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
        breadcrumb: '02. à¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ / à¸šà¸—à¸—à¸µà¹ˆ 3 à¸ˆà¸²à¸ 4',
        titleTh: 'Hash Table à¸—à¸³à¸‡à¸²à¸™à¸¢à¸±à¸‡à¹„à¸‡ à¸—à¸³à¹„à¸¡à¸„à¹‰à¸™à¹„à¸§ O(1) à¹à¸¥à¸°à¸•à¸­à¸™ Hash à¸Šà¸™à¸à¸±à¸™',
        subtitleTh: 'à¸”à¸¹à¸à¸¥à¹„à¸à¹à¸›à¸¥à¸‡ Key à¹€à¸›à¹‡à¸™à¸«à¸¡à¸²à¸¢à¹€à¸¥à¸‚à¸Šà¹ˆà¸­à¸‡ Array, à¸à¸²à¸£à¹à¸à¹‰ Hash à¸Šà¸™à¸à¸±à¸™à¸”à¹‰à¸§à¸¢ Chaining à¹à¸¥à¸°à¸ˆà¸±à¸‡à¸«à¸§à¸° Rehash 2 à¹€à¸—à¹ˆà¸²',
        durationLabel: '10 à¸™à¸²à¸—à¸µ',
        engineLabel: 'Beginner â†’ Mid',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: 'à¸ˆà¸³à¸™à¸§à¸™à¸Šà¹ˆà¸­à¸‡', value: `${sim.bucketCount}`, tone: 'flow' },
        { label: 'Load Factor', value: `${sim.loadFactor}`, tone: sim.loadFactor >= 0.75 ? 'warn' : 'hit' },
        { label: 'à¸„à¹‰à¸™à¹€à¸‰à¸¥à¸µà¹ˆà¸¢', value: `${sim.avgProbes} à¸à¹‰à¸²à¸§`, tone: sim.degraded ? 'fault' : 'hit' },
        { label: 'à¹à¸¢à¹ˆà¸ªà¸¸à¸”', value: `${sim.worstProbes} à¸à¹‰à¸²à¸§`, tone: sim.degraded ? 'fault' : 'warn' },
      ]}
      legend={[
        { label: 'à¸„à¹‰à¸™à¹„à¸§ O(1)', color: '#2dd4bf' },
        { label: 'Chaining à¹€à¸¡à¸·à¹ˆà¸­à¸Šà¸™', color: '#a78bfa' },
        { label: 'Collision à¸žà¸±à¸‡à¹€à¸›à¹‡à¸™ O(n)', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸ªà¸–à¸²à¸™à¸° Hash Table">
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
