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
  { id: 'call_push', label: 'à¹€à¸£à¸µà¸¢à¸à¸Ÿà¸±à¸‡à¸à¹Œà¸Šà¸±à¸™à¸‹à¹‰à¸­à¸™' },
  { id: 'mutate_prop', label: 'à¹à¸à¹‰ property à¸‚à¹‰à¸²à¸‡à¹ƒà¸™' },
  { id: 'reassign_ref', label: 'à¸ªà¸±à¹ˆà¸‡ = à¸à¹‰à¸­à¸™à¹ƒà¸«à¸¡à¹ˆ' },
  { id: 'stack_overflow', label: 'à¸§à¸™à¹€à¸£à¸µà¸¢à¸à¹„à¸¡à¹ˆà¸£à¸¹à¹‰à¸ˆà¸š' },
];

const STEP_SHORT_LABELS = ['Stack & Heap', 'à¹à¸à¹‰à¸„à¹ˆà¸²à¸‚à¹‰à¸²à¸‡à¹ƒà¸™', 'à¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¸•à¸±à¸§à¸Šà¸µà¹‰', 'Stack à¹€à¸•à¹‡à¸¡', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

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
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹à¸ªà¸”à¸‡à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³ Stack à¹à¸¥à¸° Heap à¸žà¸£à¹‰à¸­à¸¡à¸•à¸±à¸§à¸Šà¸µà¹‰ Reference',
      nodes: [
        {
          id: 'stack',
          x: 240,
          y: 236,
          kind: 'stack',
          color: sim.overflowed ? 'rose' : 'teal',
          label: 'Stack Â· à¸„à¸´à¸§à¸Ÿà¸±à¸‡à¸à¹Œà¸Šà¸±à¸™',
          sublabel: 'à¹€à¸‚à¹‰à¸²à¸—à¸µà¸«à¸¥à¸±à¸‡ à¸­à¸­à¸à¸à¹ˆà¸­à¸™ (LIFO)',
          badge: sim.overflowed ? 'Stack Overflow!' : `${sim.stackFrames.length} à¹€à¸Ÿà¸£à¸¡`,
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
          label: 'Heap Â· à¸à¹‰à¸­à¸™ Object #0x4A',
          sublabel: `à¸•à¸±à¸§à¸™à¸­à¸à¹€à¸«à¹‡à¸™à¸¢à¸­à¸” ${sim.outerCartTotal} à¸¿`,
          badge: isMutate ? 'à¹‚à¸”à¸™à¹à¸à¹‰à¹€à¸›à¹‡à¸™ 400à¸¿!' : `à¸¢à¸­à¸” ${sim.outerCartTotal} à¸¿`,
          badgeTone: isMutate ? 'amber' : 'violet',
          metaSlots: [`0x4A`, `${sim.outerCartTotal}à¸¿`],
          visible: showHeap,
        },
        {
          id: 'heap-new',
          x: 560,
          y: 325,
          kind: 'heap',
          color: 'blue',
          label: 'Heap Â· à¸à¹‰à¸­à¸™à¹ƒà¸«à¸¡à¹ˆ #0x9F',
          sublabel: 'à¸Ÿà¸±à¸‡à¸à¹Œà¸Šà¸±à¸™à¸Šà¸µà¹‰à¸¡à¸²à¸à¹‰à¸­à¸™à¸™à¸µà¹‰à¹à¸—à¸™',
          badge: 'à¸¢à¸­à¸” 0 à¸¿ (à¹à¸¢à¸à¸à¹‰à¸­à¸™)',
          badgeTone: 'teal',
          metaSlots: ['0x9F', '0à¸¿'],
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
          label: isMutate ? 'à¸Šà¸µà¹‰à¸à¹‰à¸­à¸™à¹€à¸”à¸µà¸¢à¸§à¸à¸±à¸™ (0x4A)' : 'main â†’ 0x4A',
          labelTone: isMutate ? 'amber' : 'teal',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'ref-inner-new',
          from: { x: 300, y: 262 },
          to: { x: 498, y: 318 },
          visible: isReassign,
          color: 'blue',
          label: 'reset â†’ 0x9F (à¸à¹‰à¸­à¸™à¹ƒà¸«à¸¡à¹ˆ)',
          labelTone: 'neutral',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
      ],
    };
  }, [stepIdx, action, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. à¸£à¸°à¸šà¸šà¸›à¸à¸´à¸šà¸±à¸•à¸´à¸à¸²à¸£à¹à¸¥à¸°à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³ / à¸šà¸—à¸—à¸µà¹ˆ 1 à¸ˆà¸²à¸ 5',
        titleTh: 'Stack à¸à¸±à¸š Heap à¸•à¹ˆà¸²à¸‡à¸à¸±à¸™à¸¢à¸±à¸‡à¹„à¸‡ à¹à¸¥à¸°à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³à¸—à¸³à¸‡à¸²à¸™à¸¢à¸±à¸‡à¹„à¸‡',
        subtitleTh: 'à¹à¸¢à¸à¸„à¸§à¸²à¸¡à¸•à¹ˆà¸²à¸‡à¸£à¸°à¸«à¸§à¹ˆà¸²à¸‡ Stack à¸—à¸µà¹ˆà¹€à¸à¹‡à¸šà¸•à¸±à¸§à¹à¸›à¸£à¸Šà¸±à¹ˆà¸§à¸„à¸£à¸²à¸§à¸à¸±à¸š Heap à¸—à¸µà¹ˆà¹€à¸à¹‡à¸š Object à¹à¸¥à¸°à¹€à¸‚à¹‰à¸²à¹ƒà¸ˆ Call by Sharing à¹à¸šà¸šà¹€à¸«à¹‡à¸™à¸ à¸²à¸ž',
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
        { label: 'Stack à¹€à¸Ÿà¸£à¸¡', value: `${sim.stackFrames.length} à¸Šà¸±à¹‰à¸™`, tone: sim.overflowed ? 'fault' : 'flow' },
        { label: 'à¸à¹‰à¸­à¸™à¸šà¸™ Heap', value: `${sim.heapRetainedCount} à¸à¹‰à¸­à¸™`, tone: 'warn' },
        { label: 'à¸¢à¸­à¸”à¸•à¸±à¸§à¸™à¸­à¸', value: `${sim.outerCartTotal} à¸¿`, tone: action === 'mutate_prop' ? 'warn' : 'hit' },
        { label: 'à¸¢à¸­à¸”à¹ƒà¸™à¸Ÿà¸±à¸‡à¸à¹Œà¸Šà¸±à¸™', value: `${sim.innerCartTotal} à¸¿`, tone: 'flow' },
      ]}
      legend={[
        { label: 'Stack (à¹€à¸£à¹‡à¸§/à¸Šà¸±à¹ˆà¸§à¸„à¸£à¸²à¸§)', color: '#2dd4bf' },
        { label: 'Heap (Object à¹ƒà¸«à¸à¹ˆ)', color: '#a78bfa' },
        { label: 'Stack Overflow', color: '#fb7185' },
      ]}
      narratorCaption={sim.explanationTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸à¸²à¸£à¸—à¸”à¸¥à¸­à¸‡à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³">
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
