import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateCrypto, type CryptoMode } from './logic';

const MODES: Array<{ id: CryptoMode; label: string }> = [
  { id: 'base64_encode', label: 'Base64 (Encoding)' },
  { id: 'aes_encrypt', label: 'AES-256 (Encryption)' },
  { id: 'sha256_unsalted', label: 'SHA-256 (ไม่มี Salt)' },
  { id: 'argon2_salted', label: 'Argon2id + Salt (แนะนำ)' },
];

const STEP_SHORT_LABELS = ['Encoding', 'Encryption', 'Hash ไวไป', 'Argon2 + Salt', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function CryptoBasicsStudio({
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
  const [mode, setMode] = useState<CryptoMode>('base64_encode');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateCrypto(mode), [mode]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'base64_encode' || p === 'aes_encrypt' || p === 'sha256_unsalted' || p === 'argon2_salted') {
      setMode(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const unsafePwd = !sim.safeForPassword && mode !== 'aes_encrypt';
    return {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ 2.5 มิติเปรียบเทียบ Encoding, Encryption, Fast Hash และ Salted Argon2id',
      nodes: [
        {
          id: 'plain',
          x: 145,
          y: 230,
          kind: 'doc',
          color: 'amber',
          label: 'ข้อความตั้งต้น',
          sublabel: '"password123"',
          metaSlots: ['password123'],
          visible: true,
        },
        {
          id: 'engine',
          x: 405,
          y: 230,
          kind: mode === 'aes_encrypt' ? 'key' : mode === 'argon2_salted' ? 'shield' : 'cpu',
          color: sim.safeForPassword ? 'teal' : mode === 'aes_encrypt' ? 'blue' : 'rose',
          label:
            mode === 'base64_encode'
              ? 'Base64 (ไม่มีกุญแจ)'
              : mode === 'aes_encrypt'
                ? 'AES-256 (ใช้ Secret Key)'
                : mode === 'sha256_unsalted'
                  ? 'SHA-256 (ไวเกิน + ไม่มี Salt)'
                  : 'Argon2id + Unique Salt',
          badge: sim.reversible ? 'แปลงกลับได้' : 'ทางเดียว (One-way)',
          badgeTone: sim.safeForPassword ? 'teal' : mode === 'aes_encrypt' ? 'violet' : 'fault',
          metaSlots: [mode === 'base64_encode' ? 'B64' : 'SHA256'],
          visible: true,
          fault: unsafePwd,
        },
        {
          id: 'stored',
          x: 660,
          y: 230,
          kind: 'database',
          color: sim.safeForPassword ? 'emerald' : mode === 'aes_encrypt' ? 'violet' : 'rose',
          label: 'ผลที่เก็บลง DB',
          sublabel: sim.outputPreview,
          badge: sim.crackTimeLabel,
          badgeTone: sim.safeForPassword ? 'teal' : mode === 'aes_encrypt' ? 'violet' : 'fault',
          visible: true,
          fault: unsafePwd,
        },
      ],
      links: [
        {
          id: 'plain-to-eng',
          from: { x: 205, y: 230 },
          to: { x: 345, y: 230 },
          visible: true,
          color: 'amber',
          label: mode === 'argon2_salted' ? '+ เกลือสุ่มเฉพาะคน' : 'ส่งเข้าแปลง',
          labelTone: mode === 'argon2_salted' ? 'teal' : 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'eng-to-db',
          from: { x: 465, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: sim.safeForPassword ? 'teal' : mode === 'aes_encrypt' ? 'blue' : 'rose',
          label: sim.reversible ? 'ถอดกลับได้ ⇄' : 'ย้อนกลับไม่ได้ →',
          labelTone: sim.safeForPassword ? 'teal' : mode === 'aes_encrypt' ? 'neutral' : 'fault',
          fault: unsafePwd,
          packet: { mode: sim.reversible ? 'bounce' : 'forward', outboundColor: '#2dd4bf', returnColor: '#38bdf8' },
        },
      ],
    };
  }, [mode, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '10. ความปลอดภัยพื้นฐาน / บทที่ 1 จาก 4',
        titleTh: 'Encoding, Hashing และ Encryption: 3 คำที่ห้ามจำสลับกัน',
        subtitleTh: 'แยก Base64, AES และ Argon2id + Salt ให้ขาด พร้อมรู้ว่าทำไมเก็บรหัสผ่านด้วย SHA-256 เปล่าๆ ถึงไม่พอ',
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
        { label: 'ย้อนกลับได้ไหม', value: sim.reversible ? 'ได้ (2 ทาง)' : 'ไม่ได้ (ทางเดียว)', tone: 'flow' },
        { label: 'ใช้กุญแจลับ', value: sim.needsSecretKey ? 'ใช่ (Key)' : 'ไม่ใช้', tone: 'warn' },
        { label: 'เก็บรหัสผ่าน', value: sim.safeForPassword ? 'ปลอดภัย!' : 'ห้ามใช้!', tone: sim.safeForPassword ? 'hit' : 'fault' },
        { label: 'ทนการเดา GPU', value: sim.crackTimeLabel.split(' ')[0] ?? '', tone: sim.safeForPassword ? 'hit' : 'fault' },
      ]}
      legend={[
        { label: 'ปลอดภัยสำหรับรหัสผ่าน', color: '#2dd4bf' },
        { label: 'เข้ารหัสเปิดอ่านกลับได้', color: '#38bdf8' },
        { label: 'เสี่ยงโดนถอด/เดา', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกรูปแบบการแปลงข้อมูล">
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
