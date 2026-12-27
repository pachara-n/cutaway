import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateTlsStage, type TlsStageMode } from './logic';

const MODES: Array<{ id: TlsStageMode; label: string }> = [
  { id: 'http_plain', label: 'HTTP à¹€à¸›à¸¥à¹ˆà¸² (à¹€à¸ªà¸µà¹ˆà¸¢à¸‡)' },
  { id: 'ca_verify', label: '1. à¸•à¸£à¸§à¸ˆà¹ƒà¸šà¸£à¸±à¸šà¸£à¸­à¸‡ CA' },
  { id: 'ecdhe_pfs', label: '2. à¹à¸¥à¸à¸à¸¸à¸à¹à¸ˆ ECDHE' },
  { id: 'aes_stream', label: '3. à¹€à¸‚à¹‰à¸²à¸£à¸«à¸±à¸ª AES-GCM' },
  { id: 'mitm_fake_cert', label: 'à¸ˆà¸³à¸¥à¸­à¸‡à¹ƒà¸šà¸£à¸±à¸šà¸£à¸­à¸‡à¸›à¸¥à¸­à¸¡' },
];

const STEP_SHORT_LABELS = ['HTTP à¹€à¸›à¸¥à¹ˆà¸²', 'à¸•à¸£à¸§à¸ˆ CA', 'à¹à¸¥à¸à¸à¸¸à¸à¹à¸ˆà¸¥à¸±à¸š', 'à¸ªà¹ˆà¸‡à¸”à¹‰à¸§à¸¢ AES', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

export default function TlsHandshakeStudio({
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
  const [mode, setMode] = useState<TlsStageMode>('http_plain');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateTlsStage(mode), [mode]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'http_plain' || p === 'ca_verify' || p === 'ecdhe_pfs' || p === 'aes_stream' || p === 'mitm_fake_cert') {
      setMode(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isDanger = mode === 'http_plain' || mode === 'mitm_fake_cert';
    const showCa = mode === 'ca_verify' || mode === 'mitm_fake_cert';
    const showKey = mode === 'ecdhe_pfs' || mode === 'aes_stream';

    return {
      viewBox: [38, 28, 730, 395],
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹à¸ªà¸”à¸‡à¸‚à¸±à¹‰à¸™à¸•à¸­à¸™ TLS 1.3 Handshake à¸à¸²à¸£à¸•à¸£à¸§à¸ˆà¹ƒà¸šà¸£à¸±à¸šà¸£à¸­à¸‡ CA à¹à¸¥à¸°à¸à¸²à¸£à¹à¸¥à¸à¸à¸¸à¸à¹à¸ˆ ECDHE',
      nodes: [
        {
          id: 'browser',
          x: 145,
          y: 250,
          kind: 'laptop',
          color: isDanger ? 'rose' : 'teal',
          label: 'à¹€à¸šà¸£à¸²à¸§à¹Œà¹€à¸‹à¸­à¸£à¹Œà¸‚à¸­à¸‡à¸„à¸¸à¸“',
          badge: sim.encrypted ? 'ðŸ”’ à¸¥à¹‡à¸­à¸à¸à¸¸à¸à¹à¸ˆà¹à¸¥à¹‰à¸§' : isDanger ? 'à¹„à¸¡à¹ˆà¸›à¸¥à¸­à¸”à¸ à¸±à¸¢!' : 'à¸à¸³à¸¥à¸±à¸‡à¸•à¸£à¸§à¸ˆà¹ƒà¸šà¸£à¸±à¸šà¸£à¸­à¸‡',
          badgeTone: isDanger ? 'fault' : sim.encrypted ? 'teal' : 'amber',
          visible: true,
          fault: mode === 'mitm_fake_cert',
        },
        {
          id: 'ca-trust',
          x: 405,
          y: 112,
          kind: 'shield',
          color: mode === 'mitm_fake_cert' ? 'rose' : 'amber',
          label: 'CA Â· à¸œà¸¹à¹‰à¸­à¸­à¸à¹ƒà¸šà¸£à¸±à¸šà¸£à¸­à¸‡',
          sublabel: mode === 'mitm_fake_cert' ? 'à¸¥à¸²à¸¢à¹€à¸‹à¹‡à¸™à¸›à¸¥à¸­à¸¡! à¸›à¸à¸´à¹€à¸ªà¸˜à¸—à¸±à¸™à¸—à¸µ' : 'à¸¢à¸·à¸™à¸¢à¸±à¸™à¸•à¸±à¸§à¸•à¸™à¸£à¹‰à¸²à¸™à¸•à¸±à¸§à¸ˆà¸£à¸´à¸‡',
          visible: showCa,
          fault: mode === 'mitm_fake_cert',
          scale: 0.9,
        },
        {
          id: 'session-key',
          x: 405,
          y: 168,
          kind: 'key',
          color: mode === 'aes_stream' ? 'emerald' : 'violet',
          label: mode === 'aes_stream' ? 'Symmetric AES-GCM' : 'à¸à¸¸à¸à¹à¸ˆà¸Šà¸±à¹ˆà¸§à¸„à¸£à¸²à¸§ (ECDHE)',
          sublabel: mode === 'aes_stream' ? 'à¹€à¸£à¹‡à¸§à¸à¸§à¹ˆà¸² Asymmetric 1,000 à¹€à¸—à¹ˆà¸²' : 'à¹ƒà¸Šà¹‰à¹à¸¥à¹‰à¸§à¸—à¸´à¹‰à¸‡ (Forward Secrecy)',
          badge: '1-RTT TLS 1.3',
          badgeTone: 'teal',
          visible: showKey,
          scale: 0.9,
        },
        {
          id: 'server',
          x: 660,
          y: 250,
          kind: 'server',
          color: mode === 'mitm_fake_cert' ? 'rose' : 'blue',
          label: mode === 'mitm_fake_cert' ? 'à¹€à¸§à¹‡à¸šà¸›à¸¥à¸­à¸¡ (MITM!)' : 'Web Server à¸•à¸±à¸§à¸ˆà¸£à¸´à¸‡',
          visible: true,
          fault: mode === 'mitm_fake_cert',
        },
      ],
      links: [
        {
          id: 'br-to-ca',
          from: { x: 200, y: 215 },
          to: { x: 355, y: 128 },
          visible: showCa,
          color: mode === 'mitm_fake_cert' ? 'rose' : 'amber',
          dashed: true,
          label: 'à¸•à¸£à¸§à¸ˆà¸¥à¸²à¸¢à¹€à¸‹à¹‡à¸™ CA',
          labelTone: mode === 'mitm_fake_cert' ? 'fault' : 'amber',
          fault: mode === 'mitm_fake_cert',
        },
        {
          id: 'main-tls',
          from: { x: 205, y: 268 },
          to: { x: 602, y: 268 },
          control: { x: 405, y: showKey ? 378 : 235 },
          visible: true,
          color: isDanger ? 'rose' : 'teal',
          label:
            mode === 'http_plain'
              ? 'password=1234 (à¸­à¹ˆà¸²à¸™à¸­à¸­à¸à¸«à¸¡à¸”!)'
              : mode === 'mitm_fake_cert'
                ? 'à¸•à¸±à¸”à¸ªà¸²à¸¢à¸—à¸±à¸™à¸—à¸µ (SSL Error)'
                : mode === 'aes_stream'
                  ? 'à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹€à¸‚à¹‰à¸²à¸£à¸«à¸±à¸ª AES 100%'
                  : 'à¹à¸¥à¸ Public Share (ECDHE)',
          labelTone: isDanger ? 'fault' : 'teal',
          fault: isDanger,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
      ],
    };
  }, [mode, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '04. à¹€à¸™à¹‡à¸•à¹€à¸§à¸´à¸£à¹Œà¸à¹à¸¥à¸°à¹€à¸§à¹‡à¸š / à¸šà¸—à¸—à¸µà¹ˆ 3 à¸ˆà¸²à¸ 5',
        titleTh: 'HTTPS & TLS 1.3: à¸„à¸¸à¸¢à¹à¸šà¸šà¹€à¸‚à¹‰à¸²à¸£à¸«à¸±à¸ªà¹„à¸”à¹‰à¸¢à¸±à¸‡à¹„à¸‡à¸—à¸±à¹‰à¸‡à¸—à¸µà¹ˆà¹„à¸¡à¹ˆà¹€à¸„à¸¢à¹€à¸ˆà¸­à¸à¸±à¸™',
        subtitleTh: 'à¹à¸¢à¸ 3 à¸«à¸™à¹‰à¸²à¸—à¸µà¹ˆà¸‚à¸­à¸‡ TLS 1.3: à¸¢à¸·à¸™à¸¢à¸±à¸™à¸•à¸±à¸§à¸•à¸™à¸”à¹‰à¸§à¸¢ CA, à¸ªà¸£à¹‰à¸²à¸‡à¸à¸¸à¸à¹à¸ˆà¸¥à¸±à¸šà¹à¸šà¸š Forward Secrecy à¹à¸¥à¸°à¸ªà¹ˆà¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹„à¸§à¸”à¹‰à¸§à¸¢ AES',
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
        { label: 'à¸£à¸­à¸šà¸—à¸±à¸à¸—à¸²à¸¢', value: `${sim.handshakeRtts} RTT`, tone: 'flow' },
        { label: 'à¸¢à¸·à¸™à¸¢à¸±à¸™à¸•à¸±à¸§à¸•à¸™', value: sim.trusted ? 'à¹€à¸Šà¸·à¹ˆà¸­à¸–à¸·à¸­à¹„à¸”à¹‰' : 'à¹„à¸¡à¹ˆà¸›à¸¥à¸­à¸”à¸ à¸±à¸¢', tone: sim.trusted ? 'hit' : 'fault' },
        { label: 'à¹€à¸‚à¹‰à¸²à¸£à¸«à¸±à¸ª', value: sim.encrypted ? 'AES-GCM' : 'à¸‚à¹‰à¸­à¸„à¸§à¸²à¸¡à¹€à¸›à¸¥à¹ˆà¸²', tone: sim.encrypted ? 'hit' : 'fault' },
        { label: 'Forward Secrecy', value: sim.forwardSecrecy ? 'à¸¡à¸µ (ECDHE)' : 'à¹„à¸¡à¹ˆà¸¡à¸µ', tone: sim.forwardSecrecy ? 'hit' : 'warn' },
      ]}
      legend={[
        { label: 'à¹€à¸‚à¹‰à¸²à¸£à¸«à¸±à¸ªà¸›à¸¥à¸­à¸”à¸ à¸±à¸¢', color: '#2dd4bf' },
        { label: 'à¸•à¸£à¸§à¸ˆà¹ƒà¸šà¸£à¸±à¸šà¸£à¸­à¸‡ CA', color: '#f59e0b' },
        { label: 'à¹€à¸ªà¸µà¹ˆà¸¢à¸‡à¸”à¸±à¸à¸Ÿà¸±à¸‡ / à¸›à¸¥à¸­à¸¡', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸‚à¸±à¹‰à¸™à¸•à¸­à¸™ TLS 1.3">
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
