import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateTransport, type TransportMode } from './logic';

const MODES: Array<{ id: TransportMode; label: string }> = [
  { id: 'tcp_healthy', label: 'TCP (à¸Šà¸±à¸§à¸£à¹Œ 100%)' },
  { id: 'tcp_packet_loss', label: 'TCP à¹à¸žà¹‡à¸à¹€à¸à¹‡à¸•à¸«à¸²à¸¢ (à¸•à¸´à¸”à¸„à¸´à¸§)' },
  { id: 'udp_realtime', label: 'UDP (à¹„à¸§ 0-RTT)' },
  { id: 'udp_quic', label: 'QUIC / HTTP3 (à¸šà¸™ UDP)' },
];

const STEP_SHORT_LABELS = ['TCP 3-Way', 'à¹à¸žà¹‡à¸à¹€à¸à¹‡à¸•à¸«à¸²à¸¢', 'UDP à¸ªà¸”à¹„à¸§', 'QUIC HTTP/3', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

export default function TcpUdpStudio({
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
  const [mode, setMode] = useState<TransportMode>('tcp_healthy');
  const [rtt, setRtt] = useState(30);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => simulateTransport(mode, rtt), [mode, rtt]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'tcp_healthy' || p === 'tcp_packet_loss' || p === 'udp_realtime' || p === 'udp_quic') {
      setMode(p);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isLoss = mode === 'tcp_packet_loss';
    const isUdp = mode === 'udp_realtime';
    const isQuic = mode === 'udp_quic';
    return {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸š TCP Handshake, Head-of-Line Blocking, UDP à¹à¸¥à¸° QUIC',
      nodes: [
        {
          id: 'sender',
          x: 145,
          y: 230,
          kind: 'laptop',
          color: 'teal',
          label: 'à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¸ªà¹ˆà¸‡ (Client)',
          badge: sim.handshakeRtts === 0 ? 'à¸¢à¸´à¸‡à¸—à¸±à¸™à¸—à¸µ 0-RTT' : `à¸—à¸±à¸à¸—à¸²à¸¢ ${sim.handshakeRtts} RTT`,
          badgeTone: isUdp ? 'amber' : 'teal',
          visible: true,
        },
        {
          id: 'pipe-queue',
          x: 405,
          y: 230,
          kind: 'queue',
          color: isLoss ? 'rose' : isQuic ? 'emerald' : isUdp ? 'amber' : 'blue',
          label: isLoss ? 'à¸„à¸´à¸§à¸•à¸´à¸”à¸„à¹‰à¸²à¸‡ (HOL Blocking!)' : isQuic ? 'QUIC à¹à¸¢à¸à¸«à¸¥à¸²à¸¢à¸ªà¸²à¸¢à¸­à¸´à¸ªà¸£à¸°' : isUdp ? 'à¸ªà¹ˆà¸‡à¸ªà¸” à¹„à¸¡à¹ˆà¹€à¸Šà¹‡à¸à¸‹à¹‰à¸³' : 'à¸—à¹ˆà¸­ TCP à¹€à¸£à¸µà¸¢à¸‡à¸¥à¸³à¸”à¸±à¸š',
          sublabel: isLoss ? '#2 à¸«à¸²à¸¢ â†’ #3 #4 à¸£à¸­à¸„à¹‰à¸²à¸‡à¸«à¸¡à¸”' : isQuic ? 'à¸ªà¸²à¸¢à¸­à¸·à¹ˆà¸™à¸§à¸´à¹ˆà¸‡à¸•à¹ˆà¸­à¹„à¸”à¹‰à¸—à¸±à¸™à¸—à¸µ' : undefined,
          badge: `${sim.effectiveLatencyMs} ms`,
          badgeTone: isLoss ? 'fault' : 'teal',
          metaSlots: isLoss ? ['#1', 'à¸«à¸²à¸¢!', 'à¸£à¸­#3', 'à¸£à¸­#4'] : isUdp ? ['#1', 'à¸‚à¹‰à¸²à¸¡', '#3', '#4'] : ['#1', '#2', '#3', '#4'],
          visible: true,
          fault: isLoss,
        },
        {
          id: 'receiver',
          x: 660,
          y: 230,
          kind: 'server',
          color: isLoss ? 'rose' : 'blue',
          label: 'à¹€à¸„à¸£à¸·à¹ˆà¸­à¸‡à¸£à¸±à¸š (Server)',
          sublabel: sim.deliveryGuaranteed ? 'à¸£à¸±à¸šà¸„à¸£à¸š 100%' : 'à¹€à¸™à¹‰à¸™à¸ªà¸”à¸—à¸±à¸™à¹€à¸§à¸¥à¸²',
          visible: true,
          fault: isLoss,
        },
      ],
      links: [
        {
          id: 'send-to-q',
          from: { x: 205, y: 230 },
          to: { x: 335, y: 230 },
          visible: true,
          color: isUdp ? 'amber' : 'teal',
          label: isUdp ? 'UDP Stream' : 'SYN / Packets',
          labelTone: isUdp ? 'amber' : 'teal',
          packet: { mode: isUdp ? 'forward' : 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'q-to-recv',
          from: { x: 475, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: isLoss ? 'rose' : isQuic ? 'emerald' : 'blue',
          dashed: isLoss || isUdp,
          label: isLoss ? 'à¸‚à¸­à¸ªà¹ˆà¸‡ #2 à¸‹à¹‰à¸³!' : isQuic ? 'à¸«à¸¥à¸²à¸¢ Stream' : 'ACK à¸¢à¸·à¸™à¸¢à¸±à¸™',
          labelTone: isLoss ? 'fault' : 'neutral',
          fault: isLoss,
          packet: { mode: isUdp ? 'forward' : 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' },
        },
      ],
    };
  }, [mode, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '04. à¹€à¸™à¹‡à¸•à¹€à¸§à¸´à¸£à¹Œà¸à¹à¸¥à¸°à¹€à¸§à¹‡à¸š / à¸šà¸—à¸—à¸µà¹ˆ 2 à¸ˆà¸²à¸ 5',
        titleTh: 'TCP 3-Way Handshake, Retransmission à¸à¸±à¸š UDP: à¸Šà¸±à¸§à¸£à¹Œ vs à¹„à¸§',
        subtitleTh: 'à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸šà¸à¸²à¸£à¸ªà¹ˆà¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹à¸šà¸šà¸£à¸±à¸šà¸›à¸£à¸°à¸à¸±à¸™à¸„à¸£à¸šà¸‚à¸­à¸‡ TCP à¸à¸±à¸šà¸„à¸§à¸²à¸¡à¹„à¸§à¸‚à¸­à¸‡ UDP à¹à¸¥à¸°à¹€à¸«à¸•à¸¸à¸œà¸¥à¸—à¸µà¹ˆ HTTP/3 à¸ªà¸£à¹‰à¸²à¸‡ QUIC à¸šà¸™ UDP',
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
        { label: 'à¸—à¸±à¸à¸—à¸²à¸¢à¸à¹ˆà¸­à¸™à¸ªà¹ˆà¸‡', value: `${sim.handshakeRtts} RTT`, tone: 'flow' },
        { label: 'à¹€à¸§à¸¥à¸²à¸ˆà¸£à¸´à¸‡', value: `${sim.effectiveLatencyMs} ms`, tone: sim.holBlocked ? 'fault' : 'hit' },
        { label: 'à¸à¸²à¸£à¸±à¸™à¸•à¸µà¸„à¸£à¸š', value: sim.deliveryGuaranteed ? 'à¸„à¸£à¸š 100%' : 'à¸›à¸¥à¹ˆà¸­à¸¢à¸‚à¹‰à¸²à¸¡à¹„à¸”à¹‰', tone: 'warn' },
        { label: 'à¸„à¹‰à¸²à¸‡à¸„à¸´à¸§ (HOL)', value: sim.holBlocked ? 'à¸•à¸´à¸”à¸„à¹‰à¸²à¸‡!' : 'à¹„à¸¡à¹ˆà¸•à¸´à¸”à¸„à¸´à¸§', tone: sim.holBlocked ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'TCP (à¸Šà¸±à¸§à¸£à¹Œ)', color: '#38bdf8' },
        { label: 'UDP (à¹„à¸§)', color: '#fbbf24' },
        { label: 'à¸•à¸´à¸”à¸„à¸´à¸§ HOL Blocking', color: '#fb7185' },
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
                onClick={() => setMode(m.id)}
                aria-pressed={mode === m.id}
                className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
              >
                {m.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 font-mono text-[11.5px]">
            <span style={{ color: 'var(--muted)' }}>RTT {rtt} ms</span>
            <input
              type="range"
              min={10}
              max={150}
              step={10}
              value={rtt}
              onChange={(e) => setRtt(Number(e.target.value))}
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
