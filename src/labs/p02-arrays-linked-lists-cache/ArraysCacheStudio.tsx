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
  { id: 'array_contiguous', label: 'Array (à¹€à¸£à¸µà¸¢à¸‡à¸•à¸´à¸”à¸à¸±à¸™)' },
  { id: 'linked_list', label: 'Linked List (à¸à¸£à¸°à¹‚à¸”à¸” Pointer)' },
  { id: 'array_resize', label: 'Dynamic Array à¸‚à¸¢à¸²à¸¢ 2x' },
];

const STEP_SHORT_LABELS = ['à¹€à¸£à¸µà¸¢à¸‡à¸•à¸´à¸”à¸à¸±à¸™', 'Cache Line', 'Linked List', 'à¸‚à¸¢à¸²à¸¢ 2x', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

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
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸š CPU Cache Line à¸šà¸™ Array à¸à¸±à¸š Pointer Jumping à¸šà¸™ Linked List',
      nodes: [
        {
          id: 'cpu',
          x: 160,
          y: 230,
          kind: 'cpu',
          color: 'amber',
          label: 'CPU + L1 Cache (64B)',
          sublabel: `Cache Hit ${sim.cacheHitRatePct}%`,
          badge: isLL ? 'Cache Miss à¸£à¸±à¸§à¹†!' : 'à¸”à¸¶à¸‡à¸—à¸µà¹€à¸”à¸µà¸¢à¸§à¹„à¸”à¹‰ 8 à¸Šà¹ˆà¸­à¸‡',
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
          label: isLL ? 'Node #1 (à¸­à¸¢à¸¹à¹ˆà¹à¸–à¸§ A à¸‚à¸­à¸‡ RAM)' : 'Array à¹€à¸£à¸µà¸¢à¸‡à¸•à¸´à¸”à¸à¸±à¸™à¹ƒà¸™ RAM',
          sublabel: isLL ? 'à¸Šà¸µà¹‰à¸‚à¹‰à¸²à¸¡à¹„à¸›à¸—à¸µà¹ˆ 0x9F...' : 'à¸—à¸µà¹ˆà¸­à¸¢à¸¹à¹ˆ 0x10, 0x14, 0x18, 0x1C',
          badge: `à¸”à¸¶à¸‡ RAM ${sim.ramFetches} à¸£à¸­à¸š`,
          badgeTone: isLL ? 'fault' : 'teal',
          metaSlots: isLL ? ['val:A', 'â†’0x9F'] : ['*[0]', '*[1]', '*[2]', '*[3]'],
          visible: true,
          fault: isLL,
        },
        {
          id: 'mem-far',
          x: 645,
          y: 312,
          kind: isResize ? 'bucket' : 'heap',
          color: isResize ? 'blue' : 'rose',
          label: isResize ? 'Array à¹ƒà¸«à¸¡à¹ˆà¸‚à¸™à¸²à¸” 2 à¹€à¸—à¹ˆà¸²' : 'Node #2 (à¸à¸£à¸°à¹‚à¸”à¸”à¹„à¸›à¸¡à¸¸à¸¡à¸­à¸·à¹ˆà¸™)',
          sublabel: isResize ? 'à¸à¹Šà¸­à¸›à¸‚à¸­à¸‡à¹€à¸”à¸´à¸¡à¸¡à¸²à¸§à¸²à¸‡à¸•à¹ˆà¸­à¸—à¸µà¹€à¸”à¸µà¸¢à¸§' : 'à¸•à¹‰à¸­à¸‡à¸§à¸´à¹ˆà¸‡à¹„à¸›à¸”à¸¶à¸‡ RAM à¹ƒà¸«à¸¡à¹ˆ (~100 ns)',
          metaSlots: isResize ? ['[0..3]', 'à¸§à¹ˆà¸²à¸‡', 'à¸§à¹ˆà¸²à¸‡', 'à¸§à¹ˆà¸²à¸‡'] : ['val:B', 'â†’0x3C'],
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
          label: isResize ? 'à¸‚à¸¢à¸²à¸¢ 2x (Amortized O(1))' : 'à¸à¸£à¸°à¹‚à¸”à¸”à¸•à¸²à¸¡ Pointer',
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
        breadcrumb: '02. à¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ / à¸šà¸—à¸—à¸µà¹ˆ 2 à¸ˆà¸²à¸ 4',
        titleTh: 'Array, Linked List à¹à¸¥à¸°à¸—à¸³à¹„à¸¡ CPU Cache Locality à¸–à¸¶à¸‡à¸ªà¸³à¸„à¸±à¸',
        subtitleTh: 'à¹€à¸«à¹‡à¸™à¹€à¸«à¸•à¸¸à¸œà¸¥à¸£à¸°à¸”à¸±à¸šà¸®à¸²à¸£à¹Œà¸”à¹à¸§à¸£à¹Œà¸§à¹ˆà¸²à¸—à¸³à¹„à¸¡ Array à¸—à¸µà¹ˆà¸§à¸²à¸‡à¹€à¸£à¸µà¸¢à¸‡à¸•à¸´à¸”à¸à¸±à¸™à¸–à¸¶à¸‡à¸§à¸´à¹ˆà¸‡à¸Šà¸™à¸° Linked List à¸‚à¸²à¸”à¸¥à¸­à¸¢à¹à¸¡à¹‰ Big-O à¸ˆà¸°à¹€à¸—à¹ˆà¸²à¸à¸±à¸™',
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
        { label: 'Cache Hit', value: `${sim.cacheHitRatePct}%`, tone: sim.cacheHitRatePct > 70 ? 'hit' : 'fault' },
        { label: 'à¸£à¸­à¸šà¸”à¸¶à¸‡ RAM', value: `${sim.ramFetches} à¸„à¸£à¸±à¹‰à¸‡`, tone: sim.ramFetches > 100 ? 'fault' : 'hit' },
        { label: 'à¹€à¸§à¸¥à¸²à¸£à¸§à¸¡', value: `${sim.traversalNs.toLocaleString()} ns`, tone: sim.traversalNs > 10_000 ? 'fault' : 'hit' },
        { label: 'à¸ˆà¸³à¸™à¸§à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥', value: `${sim.itemCount} à¸Šà¹ˆà¸­à¸‡`, tone: 'flow' },
      ]}
      legend={[
        { label: 'Cache Hit (à¹€à¸£à¸µà¸¢à¸‡à¸•à¸´à¸”à¸à¸±à¸™)', color: '#2dd4bf' },
        { label: 'à¸‚à¸¢à¸²à¸¢ 2x (Amortized)', color: '#38bdf8' },
        { label: 'Cache Miss (à¸à¸£à¸°à¹‚à¸”à¸”)', color: '#fb7185' },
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
            <span style={{ color: 'var(--muted)' }}>{count} à¸Šà¹ˆà¸­à¸‡</span>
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
