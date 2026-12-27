import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { RubricChecklist } from '@/components/lab-kit/RubricChecklist';
import { AnswerComparison } from '@/components/lab-kit/AnswerComparison';
import { InterviewPhrasingCard } from '@/components/lab-kit/InterviewPhrasingCard';
import { IsometricRequestStage } from './IsometricRequestStage';
import { simulateRequestJourney, type FaultMode } from './logic';

const FAULT_BUTTONS: Array<{ id: FaultMode; label: string; code: string; isFault: boolean }> = [
  { id: 'healthy', label: 'ปกติ', code: '200 OK', isFault: false },
  { id: 'dns_fail', label: 'DNS พัง', code: 'หาเว็บไม่เจอ', isFault: true },
  { id: 'tls_expired', label: 'HTTPS หมดอายุ', code: 'SSL Error', isFault: true },
  { id: 'bad_gateway_502', label: 'Server ตาย', code: '502', isFault: true },
  { id: 'db_timeout_504', label: 'Database ค้าง', code: '504', isFault: true },
];

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

const STEP_SHORT_LABELS = [
  'พิมพ์ชื่อเว็บ',
  'ถามหา IP',
  'ต่อสาย HTTPS',
  'ดึงข้อมูล',
  'ลองทำพัง',
  'ซ้อมแก้จริง',
  'เช็ก & สรุป',
];

export default function RequestLifecycleStudio({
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
  const [fault, setFault] = useState<FaultMode>('healthy');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');

  useEffect(() => {
    const sync = () => setMasteryStatus($progress.get().lessons[slug]?.status ?? 'not_started');
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const journey = useMemo(() => simulateRequestJourney(fault), [fault]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const preset = activeStep.stagePreset;
    if (preset === 'overview' || preset === 'dns_step' || preset === 'connect_step' || preset === 'fetch_step') {
      setFault('healthy');
    } else if (preset === 'fault_injectors') {
      setFault('bad_gateway_502');
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  // Progressive telemetry numbers (appear step by step, just like designed-to-scale!)
  const dnsVal = stepIdx < 1 ? '—' : fault === 'dns_fail' ? 'ERROR' : '18 ms';
  const connectVal =
    stepIdx < 2 || fault === 'dns_fail'
      ? '—'
      : fault === 'tls_expired'
        ? 'BLOCKED'
        : '50 ms';
  const serverDbVal =
    stepIdx < 3 || fault === 'dns_fail' || fault === 'tls_expired'
      ? '—'
      : fault === 'bad_gateway_502'
        ? '502 DOWN'
        : fault === 'db_timeout_504'
          ? '30,000 ms'
          : '46 ms';
  const renderVal = stepIdx < 3 || fault !== 'healthy' ? '—' : '28 ms';
  const totalVal =
    stepIdx === 0
      ? '—'
      : stepIdx === 1
        ? fault === 'dns_fail'
          ? 'ล่มที่ DNS'
          : '18 ms'
        : stepIdx === 2
          ? fault === 'tls_expired'
            ? 'ติด HTTPS'
            : '68 ms'
          : `${journey.totalLatencyMs.toLocaleString()} ms`;

  const narratorCaption = useMemo(() => {
    if (fault === 'dns_fail') return 'DNS หาเลข IP ไม่เจอ เบราว์เซอร์เลยไม่รู้จะติดต่อไปที่ไหน (ยังไม่ทันถึง Server)';
    if (fault === 'tls_expired') return 'ใบรับรอง HTTPS หมดอายุ เบราว์เซอร์สั่งหยุดทันทีเพื่อกันข้อมูลรั่ว';
    if (fault === 'bad_gateway_502') return '502 Bad Gateway: ต่อถึงหน้าบ้านแล้ว แต่โปรแกรม Web Server ข้างในไม่ตอบหรือปิดอยู่';
    if (fault === 'db_timeout_504') return '504 Timeout: Web Server รอ Database ค้นข้อมูลนานเกิน 30 วินาทีจนต้องตัดสาย';
    if (stepIdx === 0) return 'กดปุ่ม Next ด้านขวาเพื่อดูขั้นตอนแรกหลังจากกด Enter';
    if (stepIdx === 1) return 'ขั้นตอน DNS: แปลงชื่อเว็บเป็นเลข IP (18 ms)';
    if (stepIdx === 2) return 'ขั้นตอนต่อสาย: ทักทายและเข้ารหัส HTTPS (50 ms)';
    return 'ครบทุกขั้นตอน: ดึงข้อมูลจาก Database กลับมาแสดงบนหน้าจอใน ~142 ms (200 OK)';
  }, [fault, stepIdx]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '04. เน็ตเวิร์กและเว็บ / บทที่ 1 จาก 5',
        titleTh: 'พิมพ์ชื่อเว็บแล้วกด Enter เกิดอะไรขึ้นบ้าง?',
        subtitleTh: 'ตามรอย 1 คลิกตั้งแต่เครื่องของคุณจนหน้าเว็บโผล่ขึ้นจอ พร้อมลองแกล้งทำพังทีละจุด',
        durationLabel: '10 นาที',
        engineLabel: 'Beginner',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={handleTogglePause}
      hud={[
        { label: 'หาที่อยู่ (DNS)', value: dnsVal, tone: fault === 'dns_fail' ? 'fault' : stepIdx >= 1 ? 'warn' : 'flow' },
        { label: 'ต่อสาย + HTTPS', value: connectVal, tone: fault === 'tls_expired' ? 'fault' : stepIdx >= 2 ? 'flow' : 'flow' },
        { label: 'SERVER + DB', value: serverDbVal, tone: fault === 'bad_gateway_502' || fault === 'db_timeout_504' ? 'fault' : stepIdx >= 3 ? 'hit' : 'flow' },
        { label: 'วาดหน้าจอ', value: renderVal, tone: stepIdx >= 3 && fault === 'healthy' ? 'hit' : 'flow' },
        { label: 'เวลารวม', value: totalVal, tone: fault !== 'healthy' ? 'fault' : stepIdx >= 3 ? 'hit' : 'flow' },
      ]}
      legend={[
        { label: 'คำขอ (request)', color: '#f3b47f' },
        { label: 'ข้อมูลตอบกลับ (response)', color: '#89e091' },
        { label: 'ทักทาย/เข้ารหัส', color: '#f4fbef' },
      ]}
      narratorCaption={narratorCaption}
      stage={
        <IsometricRequestStage
          stepIdx={stepIdx}
          fault={fault}
          isPaused={isPaused}
          replayNonce={replayNonce}
        />
      }
      stageControls={
        stepIdx >= 4 ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ปุ่มลองทำพังทีละจุด">
            <span className="font-mono text-[11px] font-semibold mr-1" style={{ color: 'var(--muted)' }}>
              ลองกดทำพัง:
            </span>
            {FAULT_BUTTONS.map((btn) => {
              const active = fault === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFault(btn.id)}
                  aria-pressed={active}
                  className="hw-radio px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: btn.isFault ? '#ef6a61' : '#62d26f' }}
                    aria-hidden="true"
                  />
                  <span>{btn.label}</span>
                  <span className="font-mono text-[10.5px] opacity-75">({btn.code})</span>
                </button>
              );
            })}
          </div>
        ) : undefined
      }
      rightExtra={
        <>
          {stepIdx === 5 && <BranchingSimulator slug={slug} scenario={scenario} />}

          {stepIdx === 6 && (
            <section className="space-y-3">
              <RubricChecklist slug={slug} items={rubrics} />
              <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
              <div className="dts-callout-violet p-3.5 space-y-1.5">
                <div className="font-mono text-[11px] font-bold" style={{ color: 'var(--tone-violet-ink)' }}>
                  ข้อควรระวังเวลาให้ AI ช่วยแก้บั๊ก
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--ink)' }}>
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
              <div className="pt-2 space-y-2 border-t" style={{ borderColor: 'var(--line)' }}>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                  บันทึกความมั่นใจของคุณ
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLessonStatus(slug, opt.id)}
                      aria-pressed={masteryStatus === opt.id}
                      className={`tactile-switch py-2 px-3 text-xs cursor-pointer ${masteryStatus === opt.id ? 'tactile-switch-active' : ''}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {nextLesson && (
                  <a href={`/learn/${nextLesson.slug}`} className="dts-btn-pop w-full py-2 px-3 text-xs flex items-center justify-between">
                    <span>บทถัดไป: {nextLesson.labelTh}</span>
                    <span>→</span>
                  </a>
                )}
              </div>
            </section>
          )}
        </>
      }
    />
  );
}
