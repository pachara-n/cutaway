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
  { id: 'sha256_unsalted', label: 'SHA-256 (à¹„à¸¡à¹ˆà¸¡à¸µ Salt)' },
  { id: 'argon2_salted', label: 'Argon2id + Salt (à¹à¸™à¸°à¸™à¸³)' },
];

const STEP_SHORT_LABELS = ['Encoding', 'Encryption', 'Hash à¹„à¸§à¹„à¸›', 'Argon2 + Salt', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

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
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸š Encoding, Encryption, Fast Hash à¹à¸¥à¸° Salted Argon2id',
      nodes: [
        {
          id: 'plain',
          x: 145,
          y: 230,
          kind: 'doc',
          color: 'amber',
          label: 'à¸‚à¹‰à¸­à¸„à¸§à¸²à¸¡à¸•à¸±à¹‰à¸‡à¸•à¹‰à¸™',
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
              ? 'Base64 (à¹„à¸¡à¹ˆà¸¡à¸µà¸à¸¸à¸à¹à¸ˆ)'
              : mode === 'aes_encrypt'
                ? 'AES-256 (à¹ƒà¸Šà¹‰ Secret Key)'
                : mode === 'sha256_unsalted'
                  ? 'SHA-256 (à¹„à¸§à¹€à¸à¸´à¸™ + à¹„à¸¡à¹ˆà¸¡à¸µ Salt)'
                  : 'Argon2id + Unique Salt',
          badge: sim.reversible ? 'à¹à¸›à¸¥à¸‡à¸à¸¥à¸±à¸šà¹„à¸”à¹‰' : 'à¸—à¸²à¸‡à¹€à¸”à¸µà¸¢à¸§ (One-way)',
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
          label: 'à¸œà¸¥à¸—à¸µà¹ˆà¹€à¸à¹‡à¸šà¸¥à¸‡ DB',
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
          label: mode === 'argon2_salted' ? '+ à¹€à¸à¸¥à¸·à¸­à¸ªà¸¸à¹ˆà¸¡à¹€à¸‰à¸žà¸²à¸°à¸„à¸™' : 'à¸ªà¹ˆà¸‡à¹€à¸‚à¹‰à¸²à¹à¸›à¸¥à¸‡',
          labelTone: mode === 'argon2_salted' ? 'teal' : 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'eng-to-db',
          from: { x: 465, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: sim.safeForPassword ? 'teal' : mode === 'aes_encrypt' ? 'blue' : 'rose',
          label: sim.reversible ? 'à¸–à¸­à¸”à¸à¸¥à¸±à¸šà¹„à¸”à¹‰ â‡„' : 'à¸¢à¹‰à¸­à¸™à¸à¸¥à¸±à¸šà¹„à¸¡à¹ˆà¹„à¸”à¹‰ â†’',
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
        breadcrumb: '10. à¸„à¸§à¸²à¸¡à¸›à¸¥à¸­à¸”à¸ à¸±à¸¢à¸žà¸·à¹‰à¸™à¸à¸²à¸™ / à¸šà¸—à¸—à¸µà¹ˆ 1 à¸ˆà¸²à¸ 4',
        titleTh: 'Encoding, Hashing à¹à¸¥à¸° Encryption: 3 à¸„à¸³à¸—à¸µà¹ˆà¸«à¹‰à¸²à¸¡à¸ˆà¸³à¸ªà¸¥à¸±à¸šà¸à¸±à¸™',
        subtitleTh: 'à¹à¸¢à¸ Base64, AES à¹à¸¥à¸° Argon2id + Salt à¹ƒà¸«à¹‰à¸‚à¸²à¸” à¸žà¸£à¹‰à¸­à¸¡à¸£à¸¹à¹‰à¸§à¹ˆà¸²à¸—à¸³à¹„à¸¡à¹€à¸à¹‡à¸šà¸£à¸«à¸±à¸ªà¸œà¹ˆà¸²à¸™à¸”à¹‰à¸§à¸¢ SHA-256 à¹€à¸›à¸¥à¹ˆà¸²à¹† à¸–à¸¶à¸‡à¹„à¸¡à¹ˆà¸žà¸­',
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
        { label: 'à¸¢à¹‰à¸­à¸™à¸à¸¥à¸±à¸šà¹„à¸”à¹‰à¹„à¸«à¸¡', value: sim.reversible ? 'à¹„à¸”à¹‰ (2 à¸—à¸²à¸‡)' : 'à¹„à¸¡à¹ˆà¹„à¸”à¹‰ (à¸—à¸²à¸‡à¹€à¸”à¸µà¸¢à¸§)', tone: 'flow' },
        { label: 'à¹ƒà¸Šà¹‰à¸à¸¸à¸à¹à¸ˆà¸¥à¸±à¸š', value: sim.needsSecretKey ? 'à¹ƒà¸Šà¹ˆ (Key)' : 'à¹„à¸¡à¹ˆà¹ƒà¸Šà¹‰', tone: 'warn' },
        { label: 'à¹€à¸à¹‡à¸šà¸£à¸«à¸±à¸ªà¸œà¹ˆà¸²à¸™', value: sim.safeForPassword ? 'à¸›à¸¥à¸­à¸”à¸ à¸±à¸¢!' : 'à¸«à¹‰à¸²à¸¡à¹ƒà¸Šà¹‰!', tone: sim.safeForPassword ? 'hit' : 'fault' },
        { label: 'à¸—à¸™à¸à¸²à¸£à¹€à¸”à¸² GPU', value: sim.crackTimeLabel.split(' ')[0] ?? '', tone: sim.safeForPassword ? 'hit' : 'fault' },
      ]}
      legend={[
        { label: 'à¸›à¸¥à¸­à¸”à¸ à¸±à¸¢à¸ªà¸³à¸«à¸£à¸±à¸šà¸£à¸«à¸±à¸ªà¸œà¹ˆà¸²à¸™', color: '#2dd4bf' },
        { label: 'à¹€à¸‚à¹‰à¸²à¸£à¸«à¸±à¸ªà¹€à¸›à¸´à¸”à¸­à¹ˆà¸²à¸™à¸à¸¥à¸±à¸šà¹„à¸”à¹‰', color: '#38bdf8' },
        { label: 'à¹€à¸ªà¸µà¹ˆà¸¢à¸‡à¹‚à¸”à¸™à¸–à¸­à¸”/à¹€à¸”à¸²', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸£à¸¹à¸›à¹à¸šà¸šà¸à¸²à¸£à¹à¸›à¸¥à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥">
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
