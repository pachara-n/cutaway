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
  { id: 'http_plain', label: 'HTTP เปล่า (เสี่ยง)' },
  { id: 'ca_verify', label: '1. ตรวจใบรับรอง CA' },
  { id: 'ecdhe_pfs', label: '2. แลกกุญแจ ECDHE' },
  { id: 'aes_stream', label: '3. เข้ารหัส AES-GCM' },
  { id: 'mitm_fake_cert', label: 'จำลองใบรับรองปลอม' },
];

const STEP_SHORT_LABELS = ['HTTP เปล่า', 'ตรวจ CA', 'แลกกุญแจลับ', 'ส่งด้วย AES', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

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
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงขั้นตอน TLS 1.3 Handshake การตรวจใบรับรอง CA และการแลกกุญแจ ECDHE',
      nodes: [
        {
          id: 'browser',
          x: 145,
          y: 250,
          kind: 'laptop',
          color: isDanger ? 'rose' : 'teal',
          label: 'เบราว์เซอร์ของคุณ',
          badge: sim.encrypted ? '🔒 ล็อกกุญแจแล้ว' : isDanger ? 'ไม่ปลอดภัย!' : 'กำลังตรวจใบรับรอง',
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
          label: 'CA · ผู้ออกใบรับรอง',
          sublabel: mode === 'mitm_fake_cert' ? 'ลายเซ็นปลอม! ปฏิเสธทันที' : 'ยืนยันตัวตนร้านตัวจริง',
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
          label: mode === 'aes_stream' ? 'Symmetric AES-GCM' : 'กุญแจชั่วคราว (ECDHE)',
          sublabel: mode === 'aes_stream' ? 'เร็วกว่า Asymmetric 1,000 เท่า' : 'ใช้แล้วทิ้ง (Forward Secrecy)',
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
          label: mode === 'mitm_fake_cert' ? 'เว็บปลอม (MITM!)' : 'Web Server ตัวจริง',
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
          label: 'ตรวจลายเซ็น CA',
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
              ? 'password=1234 (อ่านออกหมด!)'
              : mode === 'mitm_fake_cert'
                ? 'ตัดสายทันที (SSL Error)'
                : mode === 'aes_stream'
                  ? 'ข้อมูลเข้ารหัส AES 100%'
                  : 'แลก Public Share (ECDHE)',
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
        breadcrumb: '04. เน็ตเวิร์กและเว็บ / บทที่ 3 จาก 5',
        titleTh: 'HTTPS & TLS 1.3: คุยแบบเข้ารหัสได้ยังไงทั้งที่ไม่เคยเจอกัน',
        subtitleTh: 'แยก 3 หน้าที่ของ TLS 1.3: ยืนยันตัวตนด้วย CA, สร้างกุญแจลับแบบ Forward Secrecy และส่งข้อมูลไวด้วย AES',
        durationLabel: '10 นาที',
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
        { label: 'รอบทักทาย', value: `${sim.handshakeRtts} RTT`, tone: 'flow' },
        { label: 'ยืนยันตัวตน', value: sim.trusted ? 'เชื่อถือได้' : 'ไม่ปลอดภัย', tone: sim.trusted ? 'hit' : 'fault' },
        { label: 'เข้ารหัส', value: sim.encrypted ? 'AES-GCM' : 'ข้อความเปล่า', tone: sim.encrypted ? 'hit' : 'fault' },
        { label: 'Forward Secrecy', value: sim.forwardSecrecy ? 'มี (ECDHE)' : 'ไม่มี', tone: sim.forwardSecrecy ? 'hit' : 'warn' },
      ]}
      legend={[
        { label: 'เข้ารหัสปลอดภัย', color: '#2dd4bf' },
        { label: 'ตรวจใบรับรอง CA', color: '#f59e0b' },
        { label: 'เสี่ยงดักฟัง / ปลอม', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกขั้นตอน TLS 1.3">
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
