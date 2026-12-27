import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateOsScheduling, type ExecutionMode } from './logic';

const MODES: Array<{ id: ExecutionMode; label: string }> = [
  { id: 'multi_process', label: 'à¹à¸¢à¸ Process' },
  { id: 'multi_thread', label: 'à¹à¸Šà¸£à¹Œ Thread' },
  { id: 'thrashing', label: 'à¹€à¸›à¸´à¸” Thread à¸¥à¹‰à¸™ (à¸Šà¹‰à¸²à¸¥à¸‡!)' },
];

const STEP_SHORT_LABELS = ['Process', 'Threads', 'à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™ OS', 'Thread à¸¥à¹‰à¸™', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

export default function ProcessThreadStudio({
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
  const [mode, setMode] = useState<ExecutionMode>('multi_process');
  const [threads, setThreads] = useState(4);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateOsScheduling(mode, threads, 4), [mode, threads]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'multi_process') {
      setMode('multi_process');
      setThreads(4);
    } else if (p === 'multi_thread') {
      setMode('multi_thread');
      setThreads(4);
    } else if (p === 'context_switch') {
      setMode('multi_thread');
      setThreads(12);
    } else if (p === 'thrashing') {
      setMode('thrashing');
      setThreads(48);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isProc = mode === 'multi_process';
    const isThrash = mode === 'thrashing';

    return {
      viewBox: [42, 32, 720, 390],
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸š Process, Thread à¹à¸¥à¸°à¸à¸²à¸£à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™à¸šà¸™ CPU 4 à¹à¸à¸™',
      nodes: [
        {
          id: 'cpu',
          x: 405,
          y: 120,
          kind: 'cpu',
          color: isThrash ? 'rose' : 'amber',
          label: 'CPU Â· 4 à¹à¸à¸™à¸›à¸£à¸°à¸¡à¸§à¸¥à¸œà¸¥',
          badge: `à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™à¸—à¸´à¹‰à¸‡ ${sim.contextSwitchOverheadPct}%`,
          badgeTone: isThrash ? 'fault' : 'amber',
          metaSlots: ['4 CORES'],
          visible: true,
          fault: isThrash,
        },
        {
          id: 'worker-1',
          x: 205,
          y: 295,
          kind: isProc ? 'server' : 'stack',
          color: 'teal',
          label: isProc ? 'Process A (à¹à¸¢à¸ RAM)' : 'Thread 1 (Stack à¹à¸¢à¸)',
          sublabel: isProc ? 'à¹à¸„à¸£à¸Šà¹„à¸¡à¹ˆà¸à¸£à¸°à¸—à¸šà¸•à¸±à¸§à¸­à¸·à¹ˆà¸™' : 'à¹à¸Šà¸£à¹Œ Heap à¸à¸¥à¸²à¸‡',
          metaSlots: ['T1:fn()'],
          visible: true,
        },
        {
          id: 'shared-heap',
          x: 405,
          y: 300,
          kind: 'heap',
          color: 'violet',
          label: 'Heap à¸—à¸µà¹ˆà¹à¸Šà¸£à¹Œà¸£à¹ˆà¸§à¸¡à¸à¸±à¸™',
          sublabel: `à¹ƒà¸Šà¹‰ RAM à¸£à¸§à¸¡ ${sim.memoryMb} MB`,
          metaSlots: ['Shared', 'Memory'],
          visible: !isProc,
        },
        {
          id: 'worker-2',
          x: 605,
          y: 295,
          kind: isProc ? 'server' : 'stack',
          color: isThrash ? 'rose' : 'blue',
          label: isProc ? 'Process B (à¹à¸¢à¸ RAM)' : `Thread 2..${threads}`,
          sublabel: isThrash ? 'à¹à¸¢à¹ˆà¸‡ CPU à¸ˆà¸™à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™à¹„à¸¡à¹ˆà¸—à¸±à¸™!' : 'à¸—à¸³à¸‡à¸²à¸™à¸ªà¸¥à¸±à¸šà¸šà¸™ CPU',
          metaSlots: isThrash ? ['T46', 'T47', 'T48'] : ['T2:fn()'],
          visible: true,
          fault: isThrash,
        },
      ],
      links: [
        {
          id: 'cpu-to-w1',
          from: { x: 350, y: 158 },
          to: { x: 245, y: 245 },
          control: { x: 278, y: 205 },
          visible: true,
          color: 'teal',
          label: 'à¸•à¸²à¸£à¸²à¸‡à¸£à¸±à¸™ (Schedule)',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'cpu-to-w2',
          from: { x: 460, y: 158 },
          to: { x: 565, y: 245 },
          control: { x: 532, y: 205 },
          visible: true,
          color: isThrash ? 'rose' : 'blue',
          label: isThrash ? 'Context Switch à¸–à¸µà¹ˆà¸¢à¸´à¸š!' : 'à¸ªà¸¥à¸±à¸šà¸šà¸£à¸´à¸šà¸—',
          labelTone: isThrash ? 'fault' : 'neutral',
          fault: isThrash,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#38bdf8' },
        },
        {
          id: 'w1-heap',
          from: { x: 265, y: 300 },
          to: { x: 345, y: 300 },
          visible: !isProc,
          color: 'violet',
          dashed: true,
        },
        {
          id: 'w2-heap',
          from: { x: 545, y: 300 },
          to: { x: 465, y: 300 },
          visible: !isProc,
          color: 'violet',
          dashed: true,
        },
      ],
    };
  }, [mode, threads, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. à¸£à¸°à¸šà¸šà¸›à¸à¸´à¸šà¸±à¸•à¸´à¸à¸²à¸£à¹à¸¥à¸°à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³ / à¸šà¸—à¸—à¸µà¹ˆ 3 à¸ˆà¸²à¸ 5',
        titleTh: 'Process à¸à¸±à¸š Thread à¸•à¹ˆà¸²à¸‡à¸à¸±à¸™à¸•à¸£à¸‡à¹„à¸«à¸™ à¹à¸¥à¸° OS à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™à¸¢à¸±à¸‡à¹„à¸‡',
        subtitleTh: 'à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸šà¸à¸²à¸£à¹à¸¢à¸à¸šà¹‰à¸²à¸™ (Process) à¸à¸±à¸šà¸­à¸¢à¸¹à¹ˆà¸šà¹‰à¸²à¸™à¹€à¸”à¸µà¸¢à¸§à¸à¸±à¸™ (Thread) à¹à¸¥à¸°à¸”à¸¹à¸§à¹ˆà¸²à¸—à¸³à¹„à¸¡à¹€à¸žà¸´à¹ˆà¸¡ Thread à¹€à¸¢à¸­à¸°à¹„à¸›à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¸¢à¸´à¹ˆà¸‡à¸Šà¹‰à¸²',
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
        { label: 'à¸ˆà¸³à¸™à¸§à¸™à¸‡à¸²à¸™', value: `${sim.threadCount}`, tone: 'flow' },
        { label: 'à¹ƒà¸Šà¹‰ RAM', value: `${sim.memoryMb} MB`, tone: sim.memoryMb > 180 ? 'warn' : 'hit' },
        { label: 'à¹€à¸§à¸¥à¸²à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™à¸—à¸´à¹‰à¸‡', value: `${sim.contextSwitchOverheadPct}%`, tone: sim.contextSwitchOverheadPct > 35 ? 'fault' : 'hit' },
        { label: 'à¸‡à¸²à¸™à¸—à¸µà¹ˆà¹„à¸”à¹‰à¸ˆà¸£à¸´à¸‡', value: `${sim.effectiveThroughput} ops/s`, tone: sim.effectiveThroughput < 200 ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'Process à¹à¸¢à¸ RAM', color: '#2dd4bf' },
        { label: 'Heap à¹à¸Šà¸£à¹Œà¸£à¹ˆà¸§à¸¡à¸à¸±à¸™', color: '#a78bfa' },
        { label: 'à¸ªà¸¥à¸±à¸šà¸‡à¸²à¸™à¸ˆà¸™à¸¥à¹‰à¸™', color: '#fb7185' },
      ]}
      narratorCaption={sim.statusTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'thrashing' && threads < 32) setThreads(48);
                  if (m.id !== 'thrashing' && threads > 16) setThreads(4);
                }}
                aria-pressed={mode === m.id}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-mono text-[11.5px]">
            <span style={{ color: 'var(--muted)' }}>à¸ˆà¸³à¸™à¸§à¸™à¸‡à¸²à¸™ {threads}</span>
            <input
              type="range"
              min={2}
              max={64}
              step={2}
              value={threads}
              onChange={(e) => setThreads(Number(e.target.value))}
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
