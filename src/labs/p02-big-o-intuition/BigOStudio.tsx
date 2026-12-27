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
  { id: 'o1', label: 'O(1) à¸•à¸£à¸‡à¸Šà¹ˆà¸­à¸‡' },
  { id: 'ologn', label: 'O(log n) à¸•à¸±à¸”à¸„à¸£à¸¶à¹ˆà¸‡' },
  { id: 'on', label: 'O(n) Hash Set' },
  { id: 'on2', label: 'O(nÂ²) à¸¥à¸¹à¸›à¸‹à¹‰à¸­à¸™' },
];

const STEP_SHORT_LABELS = ['à¸¥à¸¹à¸›à¸‹à¹‰à¸­à¸™à¸žà¸±à¸‡', 'O(1) & log n', 'à¹à¸¥à¸ RAM à¹€à¸›à¹‡à¸™à¹€à¸§à¸¥à¸²', 'à¸¥à¸­à¸‡à¹€à¸£à¹ˆà¸‡ N', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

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
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹à¸ªà¸”à¸‡à¸­à¸±à¸•à¸£à¸²à¸à¸²à¸£à¹€à¸•à¸´à¸šà¹‚à¸•à¸‚à¸­à¸‡à¸‡à¸²à¸™à¸•à¸²à¸¡à¸ˆà¸³à¸™à¸§à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥ N à¸‚à¸­à¸‡à¹à¸•à¹ˆà¸¥à¸° Big-O',
      nodes: [
        {
          id: 'input-n',
          x: 155,
          y: 230,
          kind: 'bucket',
          color: 'blue',
          label: `à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹€à¸‚à¹‰à¸² (N = ${n.toLocaleString()})`,
          metaSlots: ['1', '2', '...', `${Math.round(n / 1000)}k`],
          visible: true,
        },
        {
          id: 'algo-cpu',
          x: 410,
          y: 230,
          kind: 'cpu',
          color: sim.overBudget ? 'rose' : 'teal',
          label: algo === 'o1' ? 'O(1) à¸«à¸¢à¸´à¸šà¸•à¸£à¸‡à¸Šà¹ˆà¸­à¸‡' : algo === 'ologn' ? 'O(log n) à¸•à¸±à¸”à¸„à¸£à¸¶à¹ˆà¸‡' : algo === 'on' ? 'O(n) à¹€à¸”à¸´à¸™à¸£à¸­à¸šà¹€à¸”à¸µà¸¢à¸§' : 'O(nÂ²) à¸¥à¸¹à¸›à¸‹à¹‰à¸­à¸™à¸¥à¸¹à¸›!',
          sublabel: `${sim.operations.toLocaleString()} à¸£à¸­à¸šà¸—à¸³à¸‡à¸²à¸™`,
          badge: sim.overBudget ? `${sim.estimatedMs.toLocaleString()} ms (à¸„à¹‰à¸²à¸‡!)` : `${sim.estimatedMs} ms`,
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
          label: 'Hash Set à¹ƒà¸™ RAM',
          sublabel: 'à¹à¸¥à¸à¸žà¸·à¹‰à¸™à¸—à¸µà¹ˆ O(n) à¹€à¸žà¸·à¹ˆà¸­à¸„à¸§à¸²à¸¡à¹€à¸£à¹‡à¸§',
          badge: 'à¸„à¹‰à¸™à¹€à¸ˆà¸­à¹ƒà¸™ O(1)',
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
          label: 'à¸«à¸™à¹‰à¸²à¹€à¸§à¹‡à¸šà¸¥à¸¹à¸à¸„à¹‰à¸²',
          sublabel: sim.overBudget ? 'à¸„à¹‰à¸²à¸‡à¸ˆà¸™ Timeout!' : 'à¸•à¸­à¸šà¸—à¸±à¸™à¹ƒà¸™à¸žà¸£à¸´à¸šà¸•à¸²',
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
          label: 'à¹€à¸Šà¹‡à¸à¸‹à¹‰à¸³à¹ƒà¸™ Set',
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
        breadcrumb: '02. à¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ / à¸šà¸—à¸—à¸µà¹ˆ 1 à¸ˆà¸²à¸ 4',
        titleTh: 'Big-O à¹à¸šà¸šà¹€à¸«à¹‡à¸™à¸ à¸²à¸ž: à¸—à¸³à¹„à¸¡ O(nÂ²) à¸–à¸¶à¸‡à¸žà¸±à¸‡à¹€à¸§à¸¥à¸²à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹‚à¸•',
        subtitleTh: 'à¸”à¸¹à¸ˆà¸³à¸™à¸§à¸™à¸£à¸­à¸šà¸à¸²à¸£à¸—à¸³à¸‡à¸²à¸™à¸—à¸µà¹ˆà¸žà¸¸à¹ˆà¸‡à¸—à¸°à¸¥à¸¸à¹€à¸žà¸”à¸²à¸™à¹€à¸¡à¸·à¹ˆà¸­ N à¹‚à¸•à¸‚à¸¶à¹‰à¸™ à¹à¸¥à¸°à¸§à¸´à¸˜à¸µà¹ƒà¸Šà¹‰ Hash Set à¸«à¸±à¹ˆà¸™à¹€à¸§à¸¥à¸²à¸ˆà¸²à¸ O(nÂ²) à¹€à¸«à¸¥à¸·à¸­ O(n)',
        durationLabel: '10 à¸™à¸²à¸—à¸µ',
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
        { label: 'à¸‚à¹‰à¸­à¸¡à¸¹à¸¥ N', value: n.toLocaleString(), tone: 'flow' },
        { label: 'à¸ˆà¸³à¸™à¸§à¸™à¸£à¸­à¸š', value: sim.operations.toLocaleString(), tone: sim.overBudget ? 'fault' : 'hit' },
        { label: 'à¹€à¸§à¸¥à¸²à¹‚à¸”à¸¢à¸›à¸£à¸°à¸¡à¸²à¸“', value: `${sim.estimatedMs} ms`, tone: sim.overBudget ? 'fault' : 'hit' },
        { label: 'à¸žà¸·à¹‰à¸™à¸—à¸µà¹ˆ RAM', value: sim.spaceClass, tone: 'warn' },
      ]}
      legend={[
        { label: 'à¹€à¸£à¹‡à¸§à¸—à¸±à¸™à¹ƒà¸ˆ', color: '#2dd4bf' },
        { label: 'à¹ƒà¸Šà¹‰ RAM à¹à¸¥à¸à¹€à¸§à¸¥à¸²', color: '#a78bfa' },
        { label: 'à¸‡à¸²à¸™à¸£à¸°à¹€à¸šà¸´à¸” (à¸„à¹‰à¸²à¸‡)', color: '#fb7185' },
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
