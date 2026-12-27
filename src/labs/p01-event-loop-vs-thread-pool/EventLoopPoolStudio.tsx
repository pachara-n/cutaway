import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateServerArch, type ConcurrencyArch, type WorkloadType } from './logic';

const ARCHS: Array<{ id: ConcurrencyArch; label: string }> = [
  { id: 'event_loop', label: 'Event Loop (Node.js)' },
  { id: 'thread_pool', label: 'Thread Pool (100 à¸„à¸™)' },
  { id: 'event_loop_worker', label: 'Event Loop + Worker' },
];

const STEP_SHORT_LABELS = ['I/O à¹€à¸¢à¸­à¸°', 'Thread Pool', 'à¸‡à¸²à¸™ CPU à¸šà¸¥à¹‡à¸­à¸', 'à¹à¸¢à¸ Worker', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

export default function EventLoopPoolStudio({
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
  const [arch, setArch] = useState<ConcurrencyArch>('event_loop');
  const [workload, setWorkload] = useState<WorkloadType>('io_heavy');
  const [reqs, setReqs] = useState(500);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateServerArch(arch, workload, reqs), [arch, workload, reqs]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'ev_io') {
      setArch('event_loop');
      setWorkload('io_heavy');
      setReqs(500);
    } else if (p === 'tp_io') {
      setArch('thread_pool');
      setWorkload('io_heavy');
      setReqs(500);
    } else if (p === 'ev_cpu_block') {
      setArch('event_loop');
      setWorkload('cpu_spike');
      setReqs(300);
    } else if (p === 'ev_worker_fix') {
      setArch('event_loop_worker');
      setWorkload('cpu_spike');
      setReqs(300);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const showWorkers = arch === 'event_loop_worker';
    return {
      viewBox: [38, 30, 730, 395],
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸š Event Loop à¸à¸±à¸š Thread Pool à¹€à¸¡à¸·à¹ˆà¸­à¸£à¸±à¸šà¸„à¸³à¸‚à¸­à¸žà¸£à¹‰à¸­à¸¡à¸à¸±à¸™à¸ˆà¸³à¸™à¸§à¸™à¸¡à¸²à¸',
      nodes: [
        {
          id: 'clients',
          x: 140,
          y: 230,
          kind: 'laptop',
          color: 'teal',
          label: `à¸¥à¸¹à¸à¸„à¹‰à¸² ${reqs} à¸„à¸™à¸žà¸£à¹‰à¸­à¸¡à¸à¸±à¸™`,
          badge: workload === 'cpu_spike' ? 'à¸¡à¸µà¹„à¸Ÿà¸¥à¹Œ JSON 40MB!' : 'à¹€à¸›à¸´à¸”à¹€à¸§à¹‡à¸š/à¸”à¸¶à¸‡ DB',
          badgeTone: workload === 'cpu_spike' ? 'amber' : 'teal',
          visible: true,
          scale: 0.9,
        },
        {
          id: 'queue',
          x: 370,
          y: 230,
          kind: arch === 'thread_pool' ? 'server' : 'queue',
          color: sim.blocked ? 'rose' : 'blue',
          label: arch === 'thread_pool' ? 'Thread Pool (100 à¸•à¸±à¸§)' : 'Event Loop (1 à¸„à¸´à¸§à¸«à¸¥à¸±à¸)',
          sublabel: sim.blocked ? 'à¸„à¹‰à¸²à¸‡à¸—à¸±à¹‰à¸‡à¸„à¸´à¸§!' : `P99 ${sim.p99LatencyMs} ms`,
          badge: sim.blocked ? 'BLOCKED!' : `RAM ${sim.ramUsageMb} MB`,
          badgeTone: sim.blocked ? 'fault' : 'teal',
          metaSlots: sim.blocked ? ['CPU', 'WAIT', 'WAIT', 'WAIT'] : ['R1', 'R2', 'R3', 'R4'],
          visible: true,
          fault: sim.blocked,
        },
        {
          id: 'io-db',
          x: 645,
          y: 165,
          kind: 'database',
          color: 'violet',
          label: 'OS / Database (I/O)',
          sublabel: 'à¸—à¸³à¹€à¸šà¸·à¹‰à¸­à¸‡à¸«à¸¥à¸±à¸‡à¹„à¸¡à¹ˆà¸šà¸¥à¹‡à¸­à¸',
          visible: true,
          scale: 0.9,
        },
        {
          id: 'worker-cpu',
          x: 645,
          y: 318,
          kind: 'cpu',
          color: 'emerald',
          label: 'Worker Pool (à¹à¸¢à¸à¹à¸à¸™)',
          sublabel: 'à¸£à¸±à¸šà¸‡à¸²à¸™ CPU à¸«à¸™à¸±à¸à¹à¸—à¸™',
          badge: 'à¹„à¸¡à¹ˆà¸šà¸¥à¹‡à¸­à¸à¸«à¸™à¹‰à¸²à¸£à¹‰à¸²à¸™',
          badgeTone: 'teal',
          metaSlots: ['WORKER'],
          visible: showWorkers,
          scale: 0.9,
        },
      ],
      links: [
        {
          id: 'cli-to-srv',
          from: { x: 196, y: 230 },
          to: { x: 304, y: 230 },
          visible: true,
          color: sim.blocked ? 'rose' : 'teal',
          label: `${reqs} req`,
          labelTone: sim.blocked ? 'fault' : 'teal',
          fault: sim.blocked,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'srv-to-db',
          from: { x: 432, y: 210 },
          to: { x: 590, y: 172 },
          visible: true,
          color: 'violet',
          label: 'à¸à¸²à¸ I/O à¸—à¸³à¸•à¹ˆà¸­',
          labelTone: 'violet',
          dimmed: sim.blocked,
          packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
        },
        {
          id: 'srv-to-worker',
          from: { x: 432, y: 256 },
          to: { x: 588, y: 312 },
          visible: showWorkers,
          color: 'emerald',
          label: 'à¹‚à¸¢à¸™à¸‡à¸²à¸™à¸«à¸™à¸±à¸à¹„à¸› Worker',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#34d399' },
        },
      ],
    };
  }, [arch, workload, reqs, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. à¸£à¸°à¸šà¸šà¸›à¸à¸´à¸šà¸±à¸•à¸´à¸à¸²à¸£à¹à¸¥à¸°à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³ / à¸šà¸—à¸—à¸µà¹ˆ 5 à¸ˆà¸²à¸ 5',
        titleTh: 'Event Loop à¸à¸±à¸š Thread Pool à¸£à¸±à¸š Request à¹€à¸¢à¸­à¸°à¹† à¸•à¹ˆà¸²à¸‡à¸à¸±à¸™à¸¢à¸±à¸‡à¹„à¸‡',
        subtitleTh: 'à¹€à¸«à¹‡à¸™à¸Šà¸±à¸”à¸§à¹ˆà¸²à¸—à¸³à¹„à¸¡ Event Loop à¸£à¸±à¸šà¸‡à¸²à¸™ I/O à¹„à¸”à¹‰à¹€à¸›à¹‡à¸™à¸žà¸±à¸™à¹‚à¸”à¸¢à¸à¸´à¸™ RAM à¸™à¸´à¸”à¹€à¸”à¸µà¸¢à¸§ à¹à¸•à¹ˆà¸žà¸±à¸‡à¸—à¸±à¸™à¸—à¸µà¸–à¹‰à¸²à¸¡à¸µà¸‡à¸²à¸™ CPU à¸«à¸™à¸±à¸à¸¡à¸²à¸‚à¸§à¸²à¸‡',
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
        { label: 'à¸„à¸³à¸‚à¸­à¸žà¸£à¹‰à¸­à¸¡à¸à¸±à¸™', value: `${sim.concurrentRequests}`, tone: 'flow' },
        { label: 'à¹€à¸§à¸¥à¸² P99', value: `${sim.p99LatencyMs} ms`, tone: sim.blocked ? 'fault' : 'hit' },
        { label: 'à¹ƒà¸Šà¹‰ RAM', value: `${sim.ramUsageMb} MB`, tone: sim.ramUsageMb > 250 ? 'warn' : 'hit' },
        { label: 'à¸„à¸´à¸§à¸«à¸™à¹‰à¸²à¸£à¹‰à¸²à¸™', value: sim.blocked ? 'à¸„à¹‰à¸²à¸‡à¸—à¸±à¹‰à¸‡à¸£à¹‰à¸²à¸™' : 'à¸¥à¸·à¹ˆà¸™à¸›à¸à¸•à¸´', tone: sim.blocked ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'I/O à¹„à¸¡à¹ˆà¸šà¸¥à¹‡à¸­à¸', color: '#a78bfa' },
        { label: 'Worker à¹à¸¢à¸à¹à¸à¸™', color: '#34d399' },
        { label: 'Event Loop à¸„à¹‰à¸²à¸‡', color: '#fb7185' },
      ]}
      narratorCaption={sim.verdictTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {ARCHS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setArch(a.id)}
                aria-pressed={arch === a.id}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                {a.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWorkload(workload === 'io_heavy' ? 'cpu_spike' : 'io_heavy')}
              aria-pressed={workload === 'cpu_spike'}
              className="tactile-switch px-3 py-1 text-[11.5px] cursor-pointer"
            >
              {workload === 'cpu_spike' ? 'à¸‡à¸²à¸™à¸«à¸™à¸±à¸: CPU 40MB ON' : '+ à¸¢à¸´à¸‡à¸‡à¸²à¸™ CPU à¸«à¸™à¸±à¸'}
            </button>
            <label className="flex items-center gap-2 font-mono text-[11.5px]">
              <span style={{ color: 'var(--muted)' }}>{reqs} req</span>
              <input
                type="range"
                min={50}
                max={1000}
                step={50}
                value={reqs}
                onChange={(e) => setReqs(Number(e.target.value))}
                className="hw-slider w-20"
              />
            </label>
          </div>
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
