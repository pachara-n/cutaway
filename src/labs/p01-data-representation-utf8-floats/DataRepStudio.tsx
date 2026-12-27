import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateDataTrap, type DataTrapMode } from './logic';

const MODES: Array<{ id: DataTrapMode; label: string }> = [
  { id: 'float_naive', label: '0.1 + 0.2 (Float)' },
  { id: 'float_cents', label: 'à¹€à¸à¹‡à¸šà¹€à¸›à¹‡à¸™à¸ªà¸•à¸²à¸‡à¸„à¹Œ (à¹à¸à¹‰)' },
  { id: 'utf8_thai', label: 'à¸ªà¸£à¸°à¹„à¸—à¸¢ UTF-8' },
  { id: 'id_64bit_num', label: '64-bit ID (Number)' },
  { id: 'id_64bit_str', label: '64-bit ID (String)' },
];

const STEP_SHORT_LABELS = ['à¸—à¸¨à¸™à¸´à¸¢à¸¡à¹€à¸žà¸µà¹‰à¸¢à¸™', 'à¹€à¸à¹‡à¸šà¸ªà¸•à¸²à¸‡à¸„à¹Œ', 'à¸ªà¸£à¸°à¹„à¸—à¸¢ UTF-8', '64-bit ID', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

export default function DataRepStudio({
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
  const [mode, setMode] = useState<DataTrapMode>('float_naive');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateDataTrap(mode), [mode]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'float_naive' || p === 'float_cents' || p === 'utf8_thai' || p === 'id_64bit_num' || p === 'id_64bit_str') {
      setMode(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const slots =
      mode === 'utf8_thai'
        ? ['à¸(3B)', 'à¸³(3B)', 'à¹‰(3B)']
        : mode === 'id_64bit_num'
          ? ['53-bit', 'à¸›à¸±à¸”à¹€à¸¨à¸©!']
          : mode === 'id_64bit_str'
            ? ['String', 'à¸„à¸£à¸š 64b']
            : mode === 'float_cents'
              ? ['10 + 20', '= 30']
              : ['0.00011', 'à¸‹à¹‰à¸³à¹„à¸¡à¹ˆà¸ˆà¸š'];

    return {
      viewBox: [42, 34, 720, 385],
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹à¸ªà¸”à¸‡à¸à¸²à¸£à¹à¸›à¸¥à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹€à¸›à¹‡à¸™à¸šà¸´à¸•à¹ƒà¸™à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³à¹à¸¥à¸°à¸œà¸¥à¸¥à¸±à¸žà¸˜à¹Œà¸šà¸™à¸«à¸™à¹‰à¸²à¸ˆà¸­',
      nodes: [
        {
          id: 'input-doc',
          x: 155,
          y: 232,
          kind: 'doc',
          color: 'blue',
          label: 'à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸•à¹‰à¸™à¸—à¸²à¸‡',
          sublabel: sim.inputDisplay,
          metaSlots: [sim.inputDisplay],
          visible: true,
        },
        {
          id: 'encoder-cpu',
          x: 405,
          y: 232,
          kind: 'bucket',
          color: sim.isBug ? 'rose' : 'teal',
          label: 'à¸•à¸±à¸§à¸ˆà¸±à¸”à¹€à¸à¹‡à¸šà¸£à¸°à¸”à¸±à¸šà¸šà¸´à¸•',
          sublabel: sim.storedDisplay,
          badge: `${sim.byteCount} Bytes`,
          badgeTone: sim.isBug ? 'fault' : 'teal',
          metaSlots: slots,
          visible: true,
          fault: sim.isBug,
        },
        {
          id: 'output-laptop',
          x: 650,
          y: 232,
          kind: 'laptop',
          color: sim.isBug ? 'rose' : 'emerald',
          label: 'à¸œà¸¥à¸¥à¸±à¸žà¸˜à¹Œà¸—à¸µà¹ˆà¹à¸­à¸›à¹„à¸”à¹‰',
          sublabel: sim.outputDisplay,
          badge: sim.isBug ? 'à¹€à¸žà¸µà¹‰à¸¢à¸™!' : 'à¸•à¸£à¸‡à¹€à¸›à¹Šà¸° 100%',
          badgeTone: sim.isBug ? 'fault' : 'teal',
          visible: true,
          fault: sim.isBug,
        },
      ],
      links: [
        {
          id: 'in-to-bits',
          from: { x: 215, y: 232 },
          to: { x: 342, y: 232 },
          control: { x: 278, y: 204 },
          visible: true,
          color: 'blue',
          label: 'à¹à¸›à¸¥à¸‡à¹€à¸›à¹‡à¸™à¸šà¸´à¸•',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
        {
          id: 'bits-to-out',
          from: { x: 468, y: 232 },
          to: { x: 590, y: 232 },
          control: { x: 529, y: 204 },
          visible: true,
          color: sim.isBug ? 'rose' : 'teal',
          label: sim.isBug ? 'à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸„à¸¥à¸²à¸”à¹€à¸„à¸¥à¸·à¹ˆà¸­à¸™' : 'à¸­à¹ˆà¸²à¸™à¸„à¹ˆà¸²à¸à¸¥à¸±à¸šà¸•à¸£à¸‡',
          labelTone: sim.isBug ? 'fault' : 'teal',
          fault: sim.isBug,
          packet: { mode: 'forward', outboundColor: sim.isBug ? '#fb7185' : '#2dd4bf' },
        },
      ],
      annotations: [
        {
          id: 'result-banner',
          x: 405,
          y: 78,
          text: `${sim.inputDisplay}  â†’  ${sim.outputDisplay}`,
          tone: sim.isBug ? 'fault' : 'teal',
          visible: true,
        },
      ],
    };
  }, [mode, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. à¸£à¸°à¸šà¸šà¸›à¸à¸´à¸šà¸±à¸•à¸´à¸à¸²à¸£à¹à¸¥à¸°à¸«à¸™à¹ˆà¸§à¸¢à¸„à¸§à¸²à¸¡à¸ˆà¸³ / à¸šà¸—à¸—à¸µà¹ˆ 2 à¸ˆà¸²à¸ 5',
        titleTh: 'à¸—à¸³à¹„à¸¡ 0.1 + 0.2 !== 0.3, UTF-8 à¸ à¸²à¸©à¸²à¹„à¸—à¸¢ à¹à¸¥à¸° 64-bit ID',
        subtitleTh: 'à¹€à¸ˆà¸²à¸° 3 à¸šà¸±à¹Šà¸à¸£à¸°à¸”à¸±à¸šà¸šà¸´à¸•à¸—à¸µà¹ˆà¹‚à¸œà¸¥à¹ˆà¸šà¹ˆà¸­à¸¢à¸—à¸µà¹ˆà¸ªà¸¸à¸”à¹ƒà¸™à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡ à¸—à¸±à¹‰à¸‡à¸¢à¸­à¸”à¹€à¸‡à¸´à¸™à¹€à¸žà¸µà¹‰à¸¢à¸™ à¸ªà¸£à¸°à¹„à¸—à¸¢à¹à¸«à¸§à¹ˆà¸‡ à¹à¸¥à¸°à¹€à¸¥à¸‚ ID à¹‚à¸”à¸™à¸›à¸±à¸”à¹€à¸¨à¸©',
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
        { label: 'à¸­à¸´à¸™à¸žà¸¸à¸•', value: sim.inputDisplay, tone: 'flow' },
        { label: 'à¸‚à¸™à¸²à¸”à¹€à¸à¹‡à¸š', value: `${sim.byteCount} B`, tone: 'warn' },
        { label: 'à¸œà¸¥à¸¥à¸±à¸žà¸˜à¹Œ', value: sim.outputDisplay, tone: sim.isBug ? 'fault' : 'hit' },
        { label: 'à¸ªà¸–à¸²à¸™à¸°', value: sim.isBug ? 'à¹€à¸ªà¸µà¹ˆà¸¢à¸‡à¸šà¸±à¹Šà¸' : 'à¸›à¸¥à¸­à¸”à¸ à¸±à¸¢', tone: sim.isBug ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'à¹€à¸à¹‡à¸šà¸•à¸£à¸‡ 100%', color: '#2dd4bf' },
        { label: 'à¹€à¸ªà¸µà¹ˆà¸¢à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹€à¸žà¸µà¹‰à¸¢à¸™', color: '#fb7185' },
      ]}
      narratorCaption={sim.summaryTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸•à¸±à¸§à¸­à¸¢à¹ˆà¸²à¸‡à¸à¸±à¸šà¸”à¸±à¸à¸šà¸´à¸•">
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
