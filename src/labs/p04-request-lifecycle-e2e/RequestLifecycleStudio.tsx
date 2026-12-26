import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CutawayCanvas } from '@/lib/cutaway3d/CutawayCanvas';
import type { BlueprintStageHandle } from '@/lib/cutaway3d/blueprintStage';
import { createServerBlade, type ServerBladeHandle } from '@/lib/cutaway3d/hardwareParts';
import { createOpticalPipe, type OpticalPipeHandle } from '@/lib/cutaway3d/opticalPipe';
import type { CanvasLabel3D } from '@/lib/cutaway3d/labels3d';
import type { BaseStudioProps, ScenarioNode } from '@/lib/studioTypes';
import {
  $progress,
  markScenarioCompleted,
  setLessonStatus,
  toggleRubricCheck,
  type MasteryStatus,
} from '@/stores/progress';
import { simulateRequestJourney, type FaultMode, type StationTrace } from './logic';

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
}

const STATION_XS = [-4.5, -3.0, -1.5, 0.0, 1.5, 3.0, 4.5];

const FAULT_BUTTONS: Array<{ id: FaultMode; label: string; code: string; isFault: boolean }> = [
  { id: 'healthy', label: 'Healthy Flow', code: '200 OK', isFault: false },
  { id: 'dns_fail', label: 'DNS ล่ม', code: 'NXDOMAIN', isFault: true },
  { id: 'tls_expired', label: 'Cert หมดอายุ', code: 'TLS ERR', isFault: true },
  { id: 'bad_gateway_502', label: 'App Process ตาย', code: '502', isFault: true },
  { id: 'db_timeout_504', label: 'DB ค้าง Timeout', code: '504', isFault: true },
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
          const color = st.status === 'fault' ? '#f43f5e' : st.status === 'ok' ? '#10b981' : '#475569';
          return (
            <g key={st.id}>
              {idx < stations.length - 1 && (
                <line
                  x1={x + 84}
                  y1={105}
                  x2={x + 102}
                  y2={105}
                  stroke={st.status === 'ok' ? '#38bdf8' : '#334155'}
                  strokeWidth="3"
                />
              )}
              <rect x={x} y={70} width={84} height={70} rx="6" fill="#182234" stroke={color} strokeWidth="2" />
              <text x={x + 42} y={100} textAnchor="middle" fill="#f3f6fc" fontSize="10" fontFamily="monospace">
                {st.label.split(' ')[0]}
              </text>
              <text x={x + 42} y={120} textAnchor="middle" fill={color} fontSize="10" fontFamily="monospace">
                {st.status === 'skipped' ? 'SKIP' : `${st.latencyMs}ms`}
              </text>
            </g>
          );
        })}
        <text x="370" y="196" textAnchor="middle" fill="#f3f6fc" fontSize="13" fontFamily="monospace">
          Browser Status: {code}
        </text>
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

  // Step 5: Branching scenario state
  const nodesById = useMemo(
    () => new Map<string, ScenarioNode>(scenario.nodes.map((n) => [n.id, n])),
    [scenario.nodes]
  );
  const [scNodeId, setScNodeId] = useState(scenario.startNodeId);
  const [scPhase, setScPhase] = useState<'choosing' | 'outcome_revealed'>('choosing');
  const [scSelectedOptId, setScSelectedOptId] = useState<string | null>(null);
  const [scTrail, setScTrail] = useState<Array<{ nodeId: string; optionId: string }>>([]);

  // Step 6 & 7: Progress + UI states
  const [checkedRubrics, setCheckedRubrics] = useState<string[]>([]);
  const [expandedRubric, setExpandedRubric] = useState<string | null>(rubrics[0]?.id ?? null);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');
  const [phrasingLang, setPhrasingLang] = useState<'th' | 'en'>('th');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      const rec = $progress.get().lessons[slug];
      setCheckedRubrics(rec?.checkedRubricIds ?? []);
      setMasteryStatus(rec?.status ?? 'not_started');
    };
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'r' || e.key === 'R') {
        setFault('healthy');
        setFocusedStationIdx(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length]);

  const sceneRef = useRef<SceneHandles | null>(null);
  const journeyRef = useRef(journey);
  journeyRef.current = journey;

  const buildScene = useCallback((stage: BlueprintStageHandle) => {
    const blades = STATION_XS.map((x) => {
      const blade = createServerBlade({ width: 1.0, height: 0.72, depth: 0.85, state: 'active' });
      blade.group.position.set(x, 0, 0);
      return blade;
    });

    const pipes: OpticalPipeHandle[] = [];
    for (let i = 0; i < STATION_XS.length - 1; i++) {
      const x1 = STATION_XS[i]! + 0.52;
      const x2 = STATION_XS[i + 1]! - 0.52;
      const midX = (x1 + x2) / 2;
      const pipe = createOpticalPipe(
        [new THREE.Vector3(x1, 0, 0), new THREE.Vector3(midX, 0.22, 0), new THREE.Vector3(x2, 0, 0)],
        0x38bdf8
      );
      pipes.push(pipe);
    }

    stage.scene.add(...blades.map((b) => b.group), ...pipes.map((p) => p.group));
    stage.camera.position.set(0, 4.4, 8.8);
    stage.controls.maxDistance = 16;

    const handles: SceneHandles = { stage, blades, pipes };
    sceneRef.current = handles;

    stage.onTick((elapsed) => {
      const maxEdge = journeyRef.current.failedAtIndex ?? 6;
      const segT = (elapsed * 0.65) % 1;
      pipes.forEach((p, idx) => {
        if (idx < maxEdge) {
          p.updatePulse((segT + idx * 0.14) % 1);
        }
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

  // Reactive 3D materials + camera glide to focused or faulted station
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
    h.pipes.forEach((pipe, idx) => {
      pipe.setHighlight(idx <= maxActivePipe);
    });

    const focusIdx = journey.failedAtIndex ?? focusedStationIdx;
    const fx = STATION_XS[focusIdx] ?? 0;
    if (journey.failedAtIndex !== null) {
      h.stage.setCameraPreset([fx + 1.2, 2.6, 5.2], [fx, 0, 0]);
    } else if (activeStep.stagePreset === 'overview') {
      h.stage.setCameraPreset([0, 4.4, 9.2], [0, 0, 0]);
    } else {
      h.stage.setCameraPreset([fx + 1.6, 3.2, 6.4], [fx, 0, 0]);
    }
  }, [journey, focusedStationIdx, activeStep.stagePreset]);

  const labels: CanvasLabel3D[] = useMemo(
    () =>
      journey.stations.map((st, idx) => ({
        id: st.id,
        text: `${idx + 1}. ${st.label}`,
        subtext: st.status === 'skipped' ? 'skipped' : `${st.latencyMs}ms`,
        position: [STATION_XS[idx]!, 0.72, 0] as [number, number, number],
        tone: st.status === 'fault' ? 'fault' : st.status === 'skipped' ? 'neutral' : idx === focusedStationIdx ? 'hit' : 'flow',
      })),
    [journey.stations, focusedStationIdx]
  );

  const focusedStation = journey.stations[journey.failedAtIndex ?? focusedStationIdx] ?? journey.stations[0]!;
  const narratorCaption = `${focusedStation.label}: ${focusedStation.detailTh}`;

  // Scenario handlers
  const scNode = nodesById.get(scNodeId);
  const scSelectedOpt = scNode?.options.find((o) => o.id === scSelectedOptId) ?? null;

  const pickScenarioOption = (optionId: string) => {
    const opt = scNode?.options.find((o) => o.id === optionId);
    if (!opt) return;
    setScSelectedOptId(optionId);
    setScPhase('outcome_revealed');
    if (opt.nextNodeId === null && opt.endingType === 'resolved') {
      markScenarioCompleted(slug);
    }
  };

  const continueScenario = () => {
    if (!scSelectedOpt || scSelectedOpt.nextNodeId === null) return;
    setScTrail((t) => [...t, { nodeId: scNodeId, optionId: scSelectedOpt.id }]);
    setScNodeId(scSelectedOpt.nextNodeId);
    setScSelectedOptId(null);
    setScPhase('choosing');
  };

  const undoScenario = () => {
    if (scPhase === 'outcome_revealed') {
      setScPhase('choosing');
      setScSelectedOptId(null);
      return;
    }
    const prev = scTrail[scTrail.length - 1];
    if (!prev) return;
    setScTrail((t) => t.slice(0, -1));
    setScNodeId(prev.nodeId);
    setScSelectedOptId(null);
    setScPhase('choosing');
  };

  const resetScenario = () => {
    setScNodeId(scenario.startNodeId);
    setScPhase('choosing');
    setScSelectedOptId(null);
    setScTrail([]);
  };

  const handleCopyPhrasing = async () => {
    const text = phrasingLang === 'th' ? phrasing.th : phrasing.en;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] min-h-[calc(100vh-56px)]">
      <aside
        className="border-b lg:border-b-0 lg:border-r flex flex-col justify-between p-4 sm:p-5 gap-4 overflow-y-auto"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="ลำดับขั้นตอนบทเรียน">
              {steps.map((s, idx) => {
                const isActive = idx === stepIdx;
                const roleSuffix = idx === 4 ? 'Scenario' : idx === 5 ? 'Rubric' : idx === 6 ? 'Mastery' : s.eyebrowTh;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    aria-label={`Step ${idx + 1}: ${roleSuffix}`}
                    aria-pressed={isActive}
                    className={`tactile-switch h-7 min-w-7 px-2 rounded-[5px] font-mono text-[11px] cursor-pointer ${
                      isActive ? 'tactile-switch-active' : ''
                    }`}
                    style={{ color: isActive ? 'var(--brand-ink)' : 'var(--ink-secondary)' }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] shrink-0" style={{ color: 'var(--ink-muted)' }}>
              Step {stepIdx + 1} / {steps.length}
            </span>
          </div>

          <section className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
            <div className="font-mono text-[11px] tracking-wide" style={{ color: 'var(--brand-signal)' }}>
              {activeStep.eyebrowTh}
            </div>
            <h1 className="text-lg font-bold leading-snug">{activeStep.headingTh}</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{activeStep.bodyTh}</p>
            {activeStep.predictPromptTh && (
              <div
                className="rounded-[6px] border px-3 py-2 text-xs flex items-start gap-2"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--ink-primary)' }}
              >
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: 'var(--eng-flow)' }} aria-hidden="true" />
                <span>{activeStep.predictPromptTh}</span>
              </div>
            )}
          </section>

          {stepIdx <= 3 && (
            <section className="rounded-[8px] border p-4 space-y-4" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
              <div className="space-y-2">
                <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>4 Fault Injectors (แกล้งระบบพังทีละสถานี)</div>
                <div className="grid grid-cols-2 gap-2">
                  {FAULT_BUTTONS.map((btn) => {
                    const active = fault === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setFault(btn.id)}
                        aria-pressed={active}
                        className={`tactile-switch rounded-[6px] px-3 py-2 text-left cursor-pointer ${active ? 'tactile-switch-active' : ''}`}
                        style={{
                          borderColor: !active && btn.isFault ? 'var(--eng-fault)' : undefined,
                          color: active ? 'var(--brand-ink)' : 'var(--ink-primary)',
                        }}
                      >
                        <div className="text-xs font-mono font-bold">{btn.label}</div>
                        <div className="text-[10px] font-mono opacity-80">{btn.code}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>เจาะดูรายสถานี (1–7)</div>
                <div className="space-y-1.5">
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
                        className="w-full rounded-[6px] border px-3 py-2 flex items-center justify-between text-xs font-mono cursor-pointer transition-colors"
                        style={{
                          background: selected ? 'var(--bg-elevated)' : 'var(--bg-surface)',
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
              </div>
            </section>
          )}

          {stepIdx === 4 && scNode && (
            <section className="rounded-[8px] border p-4 space-y-3" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs font-mono">
                <span style={{ color: 'var(--eng-warn)' }}>Turn {scTrail.length + 1}</span>
                <div className="flex items-center gap-2">
                  {(scTrail.length > 0 || scPhase === 'outcome_revealed') && (
                    <button type="button" onClick={undoScenario} className="underline cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>ย้อน 1 ขั้น</button>
                  )}
                  <button type="button" onClick={resetScenario} className="underline cursor-pointer" style={{ color: 'var(--ink-muted)' }}>เริ่มใหม่</button>
                </div>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{scenario.briefingTh}</p>
              <div className="p-3 rounded-[6px] border space-y-2" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}>
                <p className="text-sm font-medium">{scNode.contextTh}</p>
                {scNode.evidenceSnippet && (
                  <pre className="text-[11px] font-mono overflow-x-auto p-2 rounded" style={{ background: 'var(--bg-canvas)', color: 'var(--eng-flow)' }}>
                    {scNode.evidenceSnippet}
                  </pre>
                )}
              </div>

              {scPhase === 'choosing' ? (
                <div className="space-y-2">
                  {scNode.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => pickScenarioOption(opt.id)}
                      className="tactile-switch w-full text-left p-3 rounded-[6px] text-xs leading-relaxed cursor-pointer"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {opt.labelTh}
                    </button>
                  ))}
                </div>
              ) : scSelectedOpt ? (
                <div className="space-y-3">
                  <div
                    className="p-3 rounded-[6px] border space-y-2"
                    style={{
                      background: 'var(--bg-surface)',
                      borderColor:
                        scSelectedOpt.outcomeQuality === 'optimal'
                          ? 'var(--eng-hit)'
                          : scSelectedOpt.outcomeQuality === 'pitfall'
                            ? 'var(--eng-fault)'
                            : 'var(--eng-warn)',
                    }}
                  >
                    <div className="font-mono text-xs font-bold">
                      {scSelectedOpt.outcomeQuality === 'optimal'
                        ? 'วินิจฉัยแม่นจุด'
                        : scSelectedOpt.outcomeQuality === 'pitfall'
                          ? 'หลงชั้นปัญหา (Dead End)'
                          : 'ใกล้เคียง แต่เสียเวลาเพิ่ม'}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{scSelectedOpt.consequenceTh}</p>
                  </div>
                  {scSelectedOpt.nextNodeId ? (
                    <button type="button" onClick={continueScenario} className="tactile-switch tactile-switch-active w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer">
                      ไปสถานการณ์ถัดไป →
                    </button>
                  ) : scSelectedOpt.endingType === 'resolved' ? (
                    <div className="p-3 rounded-[6px] border space-y-1.5" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}>
                      <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-hit)' }}>ปิดเคสสำเร็จ (อัปเดตสถานะเป็น ซ้อมแล้ว)</div>
                      <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>{scenario.debrief.optimalPathSummaryTh}</p>
                      <p className="text-xs font-medium">{scenario.debrief.keyLessonTh}</p>
                    </div>
                  ) : (
                    <button type="button" onClick={undoScenario} className="tactile-switch w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer" style={{ color: 'var(--eng-warn)' }}>
                      ย้อนกลับไปเลือกทางใหม่ ↺
                    </button>
                  )}
                </div>
              ) : null}
            </section>
          )}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <div className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span>Rubric Checklist</span>
                  <span style={{ color: 'var(--eng-hit)' }}>{checkedRubrics.length} / {rubrics.length}</span>
                </div>
                <div className="space-y-2">
                  {rubrics.map((item) => {
                    const checked = checkedRubrics.includes(item.id);
                    const isOpen = expandedRubric === item.id;
                    return (
                      <div key={item.id} className="rounded-[6px] border p-2.5 space-y-1.5" style={{ background: 'var(--bg-surface)', borderColor: checked ? 'var(--eng-hit)' : 'var(--border-subtle)' }}>
                        <div className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRubricCheck(slug, item.id)}
                            className="mt-1 accent-emerald-500 cursor-pointer"
                            aria-label={item.labelTh}
                          />
                          <button type="button" onClick={() => setExpandedRubric(isOpen ? null : item.id)} className="text-left text-xs font-medium flex-1 cursor-pointer">
                            {item.labelTh}
                          </button>
                        </div>
                        {isOpen && <p className="text-xs pl-6 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{item.detailTh}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="p-2.5 rounded-[6px] border text-xs space-y-1" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-fault)' }}>
                  <div className="font-mono font-bold" style={{ color: 'var(--eng-fault)' }}>คำตอบผิวๆ ที่มักพลาด</div>
                  <p style={{ color: 'var(--ink-secondary)' }}>{comparison.juniorTh}</p>
                </div>
                <div className="p-2.5 rounded-[6px] border text-xs space-y-1" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}>
                  <div className="font-mono font-bold" style={{ color: 'var(--eng-hit)' }}>คำตอบระดับ Solid Mid</div>
                  <p>{comparison.solidMidTh}</p>
                </div>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--eng-ai)' }}>
                <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-ai)' }}>AI-Era Pitfall: {aiPitfall.titleTh}</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => setPhrasingLang('th')} aria-pressed={phrasingLang === 'th'} className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer">TH</button>
                    <button type="button" onClick={() => setPhrasingLang('en')} aria-pressed={phrasingLang === 'en'} className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer">EN</button>
                  </div>
                  <button type="button" onClick={handleCopyPhrasing} className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer">
                    {copied ? 'คัดลอกแล้ว' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs leading-relaxed">{phrasingLang === 'th' ? phrasing.th : phrasing.en}</p>
              </div>
            </section>
          )}

          {stepIdx === 6 && (
            <section className="rounded-[8px] border p-4 space-y-3" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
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
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button type="button" disabled={stepIdx === 0} onClick={() => setStepIdx((i) => Math.max(0, i - 1))} className="tactile-switch px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40">
            ← ก่อนหน้า
          </button>
          <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>←/→ เปลี่ยนขั้น · R รีเซ็ต</span>
          <button type="button" disabled={stepIdx === steps.length - 1} onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))} className="tactile-switch tactile-switch-active px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40">
            ถัดไป →
          </button>
        </div>
      </aside>

      <section className="relative min-h-[460px] lg:min-h-0 flex flex-col">
        <div className="relative flex-1 min-h-[420px]">
          <CutawayCanvas
            buildScene={buildScene}
            labels={labels}
            fallback={<LifecycleFallbackSvg stations={journey.stations} code={journey.browserErrorCode} />}
          />

          <div className="pointer-events-none absolute left-4 bottom-12 flex flex-wrap gap-2">
            {[
              { label: 'Browser Status', value: journey.browserErrorCode, tone: journey.failedAtIndex !== null ? 'fault' : 'hit' },
              { label: 'Total Latency', value: `${journey.totalLatencyMs} ms`, tone: journey.totalLatencyMs > 1000 ? 'fault' : 'flow' },
              { label: 'Active Hops', value: `${journey.stations.filter((s) => s.status !== 'skipped').length} / 7`, tone: 'warn' },
            ].map((chip) => (
              <div key={chip.label} className="rounded-[6px] border px-2.5 py-1.5 font-mono" style={{ background: 'rgba(12, 15, 20, 0.88)', borderColor: 'var(--border-strong)' }}>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>{chip.label}</div>
                <div className="text-xs font-bold" style={{ color: `var(--eng-${chip.tone})` }}>{chip.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-10 border-t px-4 flex items-center justify-between gap-3 font-mono text-xs shrink-0" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="truncate">{narratorCaption}</span>
          <span className="shrink-0 text-[11px]" style={{ color: journey.failedAtIndex !== null ? 'var(--eng-fault)' : 'var(--eng-hit)' }}>
            {journey.browserErrorCode}
          </span>
        </div>
      </section>
    </div>
  );
}
