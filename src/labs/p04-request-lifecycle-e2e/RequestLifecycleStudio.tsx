import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CutawayCanvas } from '@/lib/cutaway3d/CutawayCanvas';
import type { BlueprintStageHandle } from '@/lib/cutaway3d/blueprintStage';
import { createServerBlade, type ServerBladeHandle } from '@/lib/cutaway3d/hardwareParts';
import { createOpticalPipe, type OpticalPipeHandle } from '@/lib/cutaway3d/opticalPipe';
import type { CanvasLabel3D } from '@/lib/cutaway3d/labels3d';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { StepController, StepFooterNav } from '@/components/lab-kit/StepController';
import { ControlBar } from '@/components/lab-kit/ControlBar';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { RubricChecklist } from '@/components/lab-kit/RubricChecklist';
import { AnswerComparison } from '@/components/lab-kit/AnswerComparison';
import { InterviewPhrasingCard } from '@/components/lab-kit/InterviewPhrasingCard';
import { simulateRequestJourney, type FaultMode, type StationTrace } from './logic';

const STATION_XS = [-3.9, -2.6, -1.3, 0.0, 1.3, 2.6, 3.9];

const FAULT_BUTTONS: Array<{ id: FaultMode; label: string; code: string; isFault: boolean }> = [
  { id: 'healthy', label: 'Healthy', code: '200 OK', isFault: false },
  { id: 'dns_fail', label: 'DNS ล่ม', code: 'NXDOMAIN', isFault: true },
  { id: 'tls_expired', label: 'Cert หมด', code: 'TLS ERR', isFault: true },
  { id: 'bad_gateway_502', label: 'App ตาย', code: '502', isFault: true },
  { id: 'db_timeout_504', label: 'DB ค้าง', code: '504', isFault: true },
];

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

interface SceneHandles {
  stage: BlueprintStageHandle;
  blades: ServerBladeHandle[];
  pipes: OpticalPipeHandle[];
}

function LifecycleFallbackSvg({ stations, code }: { stations: StationTrace[]; code: string }) {
  return (
    <div className="w-full h-full workbench-grid flex flex-col items-center justify-center p-6">
      <svg viewBox="0 0 740 240" className="w-full max-w-3xl h-auto" role="img" aria-label="แผนภาพ 7 สถานี Request Lifecycle แบบ 2 มิติ">
        {stations.map((st, idx) => {
          const x = 20 + idx * 102;
          const color = st.status === 'fault' ? '#f43f5e' : st.status === 'ok' ? '#10b981' : '#525866';
          return (
            <g key={st.id}>
              {idx < stations.length - 1 && (
                <line x1={x + 84} y1={105} x2={x + 102} y2={105} stroke={st.status === 'ok' ? '#38bdf8' : '#363c47'} strokeWidth="3" />
              )}
              <rect x={x} y={70} width={84} height={70} rx="6" fill="#181b20" stroke={color} strokeWidth="2" />
              <text x={x + 42} y="100" textAnchor="middle" fill="#f2f4f7" fontSize="10" fontFamily="monospace">{st.label.split(' ')[0]}</text>
              <text x={x + 42} y={120} textAnchor="middle" fill={color} fontSize="10" fontFamily="monospace">
                {st.status === 'skipped' ? 'SKIP' : `${st.latencyMs}ms`}
              </text>
            </g>
          );
        })}
        <text x="370" y="196" textAnchor="middle" fill="#f3f6fc" fontSize="13" fontFamily="monospace">Browser Status: {code}</text>
      </svg>
    </div>
  );
}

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
  const [focusedStationIdx, setFocusedStationIdx] = useState<number>(0);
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
    if (preset === 'overview') {
      setFault('healthy');
      setFocusedStationIdx(0);
    } else if (preset === 'dns_tcp_tls') {
      setFault('healthy');
      setFocusedStationIdx(2);
    } else if (preset === 'edge_app_db') {
      setFault('healthy');
      setFocusedStationIdx(4);
    } else if (preset === 'fault_injectors') {
      setFault('bad_gateway_502');
      setFocusedStationIdx(3);
    }
  }, [activeStep.stagePreset]);

  const handleReset = useCallback(() => {
    setFault('healthy');
    setFocusedStationIdx(0);
  }, []);

  const sceneRef = useRef<SceneHandles | null>(null);
  const journeyRef = useRef(journey);
  journeyRef.current = journey;

  const buildScene = useCallback((stage: BlueprintStageHandle) => {
    const blades = STATION_XS.map((x) => {
      const blade = createServerBlade({ width: 0.88, height: 0.68, depth: 0.82, state: 'active' });
      blade.group.position.set(x, 0, 0);
      return blade;
    });

    const pipes: OpticalPipeHandle[] = [];
    for (let i = 0; i < STATION_XS.length - 1; i++) {
      const x1 = STATION_XS[i]! + 0.45;
      const x2 = STATION_XS[i + 1]! - 0.45;
      pipes.push(
        createOpticalPipe(
          [new THREE.Vector3(x1, 0, 0), new THREE.Vector3((x1 + x2) / 2, 0.22, 0), new THREE.Vector3(x2, 0, 0)],
          0x38bdf8,
          { radius: 0.02 }
        )
      );
    }

    stage.scene.add(...blades.map((b) => b.group), ...pipes.map((p) => p.group));
    stage.camera.position.set(0.4, 4.6, 13.6);
    stage.controls.target.set(0.3, 0, 0);
    stage.controls.maxDistance = 20;

    sceneRef.current = { stage, blades, pipes };

    stage.onTick((elapsed) => {
      const maxEdge = journeyRef.current.failedAtIndex ?? 6;
      const segT = (elapsed * 0.65) % 1;
      pipes.forEach((p, idx) => {
        if (idx < maxEdge) p.updatePulse((segT + idx * 0.14) % 1);
      });
    });

    return {
      dispose() {
        sceneRef.current = null;
        blades.forEach((b) => b.dispose());
        pipes.forEach((p) => p.dispose());
      },
    };
  }, []);

  useEffect(() => {
    const h = sceneRef.current;
    if (!h) return;

    journey.stations.forEach((st, idx) => {
      const blade = h.blades[idx];
      if (!blade) return;
      if (st.status === 'fault') blade.setState('fault');
      else if (st.status === 'skipped') blade.setState('idle');
      else if (idx === focusedStationIdx) blade.setState('hit');
      else blade.setState('active');
    });

    const maxActivePipe = journey.failedAtIndex !== null ? journey.failedAtIndex - 1 : 5;
    h.pipes.forEach((pipe, idx) => pipe.setHighlight(idx <= maxActivePipe));

    const focusIdx = journey.failedAtIndex ?? focusedStationIdx;
    const fx = STATION_XS[focusIdx] ?? 0;
    if (journey.failedAtIndex !== null) {
      h.stage.setCameraPreset([fx + 1.2, 2.5, 5.4], [fx, 0, 0]);
    } else if (activeStep.stagePreset === 'overview') {
      h.stage.setCameraPreset([0.4, 4.6, 13.6], [0.3, 0, 0]);
    } else {
      h.stage.setCameraPreset([fx + 1.4, 3.1, 6.8], [fx, 0, 0]);
    }
  }, [journey, focusedStationIdx, activeStep.stagePreset]);

  const labels: CanvasLabel3D[] = useMemo(
    () =>
      journey.stations.map((st, idx) => ({
        id: st.id,
        text: `${idx + 1}. ${st.label.split(' ')[0]}`,
        subtext: st.status === 'skipped' ? 'skip' : `${st.latencyMs}ms`,
        position: [STATION_XS[idx]!, idx % 2 === 0 ? 0.78 : -0.78, 0] as [number, number, number],
        tone: st.status === 'fault' ? 'fault' : st.status === 'skipped' ? 'neutral' : idx === focusedStationIdx ? 'hit' : 'flow',
      })),
    [journey.stations, focusedStationIdx]
  );

  const focusedStation = journey.stations[journey.failedAtIndex ?? focusedStationIdx] ?? journey.stations[0]!;

  return (
    <LabFrame
      leftDeck={
        <>
          <StepController
            steps={steps}
            activeIndex={stepIdx}
            onChange={setStepIdx}
            onReset={handleReset}
            predictAccent="flow"
          />

          {stepIdx <= 3 && (
            <ControlBar>
              <div className="space-y-2">
                <div className="font-mono text-[11px]" style={{ color: 'var(--ink-secondary)' }}>4 Fault Injectors</div>
                <div className="grid grid-cols-2 gap-2">
                  {FAULT_BUTTONS.map((btn) => {
                    const active = fault === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setFault(btn.id)}
                        aria-pressed={active}
                        className="hw-radio rounded-[7px] px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer"
                        style={{
                          borderColor: !active && btn.isFault ? 'rgba(244,63,94,0.45)' : undefined,
                          color: active ? '#0c0e11' : 'var(--ink-primary)',
                        }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: active ? '#0c0e11' : btn.isFault ? '#f43f5e' : '#10b981' }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-semibold truncate">{btn.label}</div>
                          <div className="text-[10px] font-mono opacity-75">{btn.code}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[11px]" style={{ color: 'var(--ink-secondary)' }}>เจาะดูรายสถานี (1–7)</div>
                {journey.stations.map((st, idx) => {
                  const selected = (journey.failedAtIndex ?? focusedStationIdx) === idx;
                  const dotColor = st.status === 'fault' ? 'var(--eng-fault)' : st.status === 'skipped' ? 'var(--ink-muted)' : 'var(--eng-hit)';
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        if (fault !== 'healthy') setFault('healthy');
                        setFocusedStationIdx(idx);
                      }}
                      className="w-full rounded-[6px] border px-2.5 py-1.5 flex items-center justify-between text-xs font-mono cursor-pointer transition-colors"
                      style={{
                        background: selected ? 'var(--bg-elevated)' : 'rgba(13, 15, 18, 0.72)',
                        borderColor: selected ? 'var(--border-strong)' : 'var(--border-subtle)',
                      }}
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: dotColor }} aria-hidden="true" />
                        <span>{idx + 1}. {st.label}</span>
                      </span>
                      <span style={{ color: dotColor }}>{st.status === 'skipped' ? 'SKIP' : `${st.latencyMs}ms`}</span>
                    </button>
                  );
                })}
              </div>
            </ControlBar>
          )}

          {stepIdx === 4 && <BranchingSimulator slug={slug} scenario={scenario} />}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <RubricChecklist slug={slug} items={rubrics} />
              <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
              <div className="hw-deck p-4 space-y-2" style={{ borderColor: 'var(--eng-ai)' }}>
                <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-ai)' }}>AI-Era Pitfall: {aiPitfall.titleTh}</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
            </section>
          )}

          {stepIdx === 6 && (
            <section className="hw-deck p-4 space-y-3">
              <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>บันทึกสถานะความคล่องของบทนี้</div>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLessonStatus(slug, opt.id)}
                    aria-pressed={masteryStatus === opt.id}
                    className={`tactile-switch py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer ${masteryStatus === opt.id ? 'tactile-switch-active' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {nextLesson && (
                <a href={`/learn/${nextLesson.slug}`} className="tactile-switch w-full py-2.5 px-3 rounded-[6px] text-xs font-mono flex items-center justify-between" style={{ color: 'var(--ink-primary)' }}>
                  <span>บทถัดไป: {nextLesson.labelTh}</span>
                  <span>→</span>
                </a>
              )}
            </section>
          )}
        </>
      }
      leftFooter={<StepFooterNav activeIndex={stepIdx} totalSteps={steps.length} onChange={setStepIdx} />}
      rightStage={
        <div className="flex-1 min-h-[420px]">
          <CutawayCanvas
            buildScene={buildScene}
            labels={labels}
            fallback={<LifecycleFallbackSvg stations={journey.stations} code={journey.browserErrorCode} />}
          />
        </div>
      }
      hud={[
        { label: 'Status', value: journey.browserErrorCode, tone: journey.failedAtIndex !== null ? 'fault' : 'hit' },
        { label: 'Latency', value: `${journey.totalLatencyMs} ms`, tone: journey.totalLatencyMs > 1000 ? 'fault' : 'flow' },
        { label: 'Stations', value: `${journey.stations.filter((s) => s.status !== 'skipped').length} / 7`, tone: 'warn' },
      ]}
      narratorCaption={`${focusedStation.label}: ${focusedStation.detailTh}`}
      statusLabel={journey.browserErrorCode}
      statusTone={journey.failedAtIndex !== null ? 'fault' : 'hit'}
    />
  );
}
