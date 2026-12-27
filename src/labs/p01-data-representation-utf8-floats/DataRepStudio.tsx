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
  { id: 'float_cents', label: 'เก็บเป็นสตางค์ (แก้)' },
  { id: 'utf8_thai', label: 'สระไทย UTF-8' },
  { id: 'id_64bit_num', label: '64-bit ID (Number)' },
  { id: 'id_64bit_str', label: '64-bit ID (String)' },
];

const STEP_SHORT_LABELS = ['ทศนิยมเพี้ยน', 'เก็บสตางค์', 'สระไทย UTF-8', '64-bit ID', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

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
        ? ['ก(3B)', 'ำ(3B)', '้(3B)']
        : mode === 'id_64bit_num'
          ? ['53-bit', 'ปัดเศษ!']
          : mode === 'id_64bit_str'
            ? ['String', 'ครบ 64b']
            : mode === 'float_cents'
              ? ['10 + 20', '= 30']
              : ['0.00011', 'ซ้ำไม่จบ'];

    return {
      viewBox: [42, 34, 720, 385],
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงการแปลงข้อมูลเป็นบิตในหน่วยความจำและผลลัพธ์บนหน้าจอ',
      nodes: [
        {
          id: 'input-doc',
          x: 155,
          y: 232,
          kind: 'doc',
          color: 'blue',
          label: 'ข้อมูลต้นทาง',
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
          label: 'ตัวจัดเก็บระดับบิต',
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
          label: 'ผลลัพธ์ที่แอปได้',
          sublabel: sim.outputDisplay,
          badge: sim.isBug ? 'เพี้ยน!' : 'ตรงเป๊ะ 100%',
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
          label: 'แปลงเป็นบิต',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
        {
          id: 'bits-to-out',
          from: { x: 468, y: 232 },
          to: { x: 590, y: 232 },
          control: { x: 529, y: 204 },
          visible: true,
          color: sim.isBug ? 'rose' : 'teal',
          label: sim.isBug ? 'ข้อมูลคลาดเคลื่อน' : 'อ่านค่ากลับตรง',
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
          text: `${sim.inputDisplay}  →  ${sim.outputDisplay}`,
          tone: sim.isBug ? 'fault' : 'teal',
          visible: true,
        },
      ],
    };
  }, [mode, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '01. ระบบปฏิบัติการและหน่วยความจำ / บทที่ 2 จาก 5',
        titleTh: 'ทำไม 0.1 + 0.2 !== 0.3, UTF-8 ภาษาไทย และ 64-bit ID',
        subtitleTh: 'เจาะ 3 บั๊กระดับบิตที่โผล่บ่อยที่สุดในงานจริง ทั้งยอดเงินเพี้ยน สระไทยแหว่ง และเลข ID โดนปัดเศษ',
        durationLabel: '10 นาที',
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
        { label: 'อินพุต', value: sim.inputDisplay, tone: 'flow' },
        { label: 'ขนาดเก็บ', value: `${sim.byteCount} B`, tone: 'warn' },
        { label: 'ผลลัพธ์', value: sim.outputDisplay, tone: sim.isBug ? 'fault' : 'hit' },
        { label: 'สถานะ', value: sim.isBug ? 'เสี่ยงบั๊ก' : 'ปลอดภัย', tone: sim.isBug ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'เก็บตรง 100%', color: '#2dd4bf' },
        { label: 'เสี่ยงข้อมูลเพี้ยน', color: '#fb7185' },
      ]}
      narratorCaption={sim.summaryTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกตัวอย่างกับดักบิต">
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
