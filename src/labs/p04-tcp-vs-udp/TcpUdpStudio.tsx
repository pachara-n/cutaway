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
  { id: 'tcp_healthy', label: 'TCP (ชัวร์ 100%)' },
  { id: 'tcp_packet_loss', label: 'TCP แพ็กเก็ตหาย (ติดคิว)' },
  { id: 'udp_realtime', label: 'UDP (ไว 0-RTT)' },
  { id: 'udp_quic', label: 'QUIC / HTTP3 (บน UDP)' },
];

const STEP_SHORT_LABELS = ['TCP 3-Way', 'แพ็กเก็ตหาย', 'UDP สดไว', 'QUIC HTTP/3', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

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
      ariaLabel: 'แผนภาพ 2.5 มิติเปรียบเทียบ TCP Handshake, Head-of-Line Blocking, UDP และ QUIC',
      nodes: [
        {
          id: 'sender',
          x: 145,
          y: 230,
          kind: 'laptop',
          color: 'teal',
          label: 'เครื่องส่ง (Client)',
          badge: sim.handshakeRtts === 0 ? 'ยิงทันที 0-RTT' : `ทักทาย ${sim.handshakeRtts} RTT`,
          badgeTone: isUdp ? 'amber' : 'teal',
          visible: true,
        },
        {
          id: 'pipe-queue',
          x: 405,
          y: 230,
          kind: 'queue',
          color: isLoss ? 'rose' : isQuic ? 'emerald' : isUdp ? 'amber' : 'blue',
          label: isLoss ? 'คิวติดค้าง (HOL Blocking!)' : isQuic ? 'QUIC แยกหลายสายอิสระ' : isUdp ? 'ส่งสด ไม่เช็กซ้ำ' : 'ท่อ TCP เรียงลำดับ',
          sublabel: isLoss ? '#2 หาย → #3 #4 รอค้างหมด' : isQuic ? 'สายอื่นวิ่งต่อได้ทันที' : undefined,
          badge: `${sim.effectiveLatencyMs} ms`,
          badgeTone: isLoss ? 'fault' : 'teal',
          metaSlots: isLoss ? ['#1', 'หาย!', 'รอ#3', 'รอ#4'] : isUdp ? ['#1', 'ข้าม', '#3', '#4'] : ['#1', '#2', '#3', '#4'],
          visible: true,
          fault: isLoss,
        },
        {
          id: 'receiver',
          x: 660,
          y: 230,
          kind: 'server',
          color: isLoss ? 'rose' : 'blue',
          label: 'เครื่องรับ (Server)',
          sublabel: sim.deliveryGuaranteed ? 'รับครบ 100%' : 'เน้นสดทันเวลา',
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
          label: isLoss ? 'ขอส่ง #2 ซ้ำ!' : isQuic ? 'หลาย Stream' : 'ACK ยืนยัน',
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
        breadcrumb: '04. เน็ตเวิร์กและเว็บ / บทที่ 2 จาก 5',
        titleTh: 'TCP 3-Way Handshake, Retransmission กับ UDP: ชัวร์ vs ไว',
        subtitleTh: 'เปรียบเทียบการส่งข้อมูลแบบรับประกันครบของ TCP กับความไวของ UDP และเหตุผลที่ HTTP/3 สร้าง QUIC บน UDP',
        durationLabel: '10 นาที',
        engineLabel: 'Beginner → Mid',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: 'ทักทายก่อนส่ง', value: `${sim.handshakeRtts} RTT`, tone: 'flow' },
        { label: 'เวลาจริง', value: `${sim.effectiveLatencyMs} ms`, tone: sim.holBlocked ? 'fault' : 'hit' },
        { label: 'การันตีครบ', value: sim.deliveryGuaranteed ? 'ครบ 100%' : 'ปล่อยข้ามได้', tone: 'warn' },
        { label: 'ค้างคิว (HOL)', value: sim.holBlocked ? 'ติดค้าง!' : 'ไม่ติดคิว', tone: sim.holBlocked ? 'fault' : 'hit' },
      ]}
      legend={[
        { label: 'TCP (ชัวร์)', color: '#38bdf8' },
        { label: 'UDP (ไว)', color: '#fbbf24' },
        { label: 'ติดคิว HOL Blocking', color: '#fb7185' },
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
