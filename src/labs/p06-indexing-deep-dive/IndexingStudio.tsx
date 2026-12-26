import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CutawayCanvas } from '@/lib/cutaway3d/CutawayCanvas';
import type { BlueprintStageHandle } from '@/lib/cutaway3d/blueprintStage';
import { createGlassNode, type GlassNodeHandle } from '@/lib/cutaway3d/glassNode';
import { createOpticalPipe, type OpticalPipeHandle } from '@/lib/cutaway3d/opticalPipe';
import { createCutawayDiskPlatter, type DiskPlatterHandle } from '@/lib/cutaway3d/hardwareParts';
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
import { CodeSnippet } from '@/components/lab-kit/CodeSnippet';
import { simulateIndexQuery, type IndexQueryMetrics, type IndexStrategy } from './logic';

interface SceneHandles {
  stage: BlueprintStageHandle;
  root: GlassNodeHandle;
  internalLeft: GlassNodeHandle;
  internalRight: GlassNodeHandle;
  leaves: GlassNodeHandle[];
  treePipes: OpticalPipeHandle[];
  leafLinkPipes: OpticalPipeHandle[];
  dropPipes: OpticalPipeHandle[];
  platter: DiskPlatterHandle;
}

const CAMERA_PRESETS: Record<string, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [5.6, 4.1, 6.4], target: [0, 0.1, 0] },
  btree_hops: { pos: [3.8, 3.3, 5.4], target: [0.4, 0.7, 0] },
  esr_vs_ers: { pos: [4.8, 2.5, 5.6], target: [0.5, -0.35, 0] },
  covering_write: { pos: [4.2, 1.9, 5.2], target: [0.6, -1.0, 0] },
  scenario: { pos: [5.9, 3.8, 6.2], target: [0, -0.2, 0] },
  rubric: { pos: [5.4, 4.3, 6.0], target: [0, 0.1, 0] },
  mastery: { pos: [5.2, 4.0, 6.0], target: [0, 0.1, 0] },
};

const STRATEGY_LABELS: Array<{ id: IndexStrategy; label: string; sub: string }> = [
  { id: 'none', label: 'No Index', sub: 'Full Scan' },
  { id: 'esr', label: 'ESR Index', sub: '(user, total, date)' },
  { id: 'ers', label: 'ERS Index', sub: '(user, date, total)' },
  { id: 'covering', label: 'Covering', sub: 'INCLUDE cols' },
];

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

function IndexingFallbackSvg({ metrics, strategy }: { metrics: IndexQueryMetrics; strategy: IndexStrategy }) {
  const isScan = strategy === 'none';
  const isCovering = strategy === 'covering';
  const accent = isScan ? '#f43f5e' : '#10b981';
  return (
    <div className="w-full h-full workbench-grid flex flex-col items-center justify-center p-6">
      <svg viewBox="0 0 640 360" className="w-full max-w-2xl h-auto" role="img" aria-label="แผนภาพ B+Tree และ Disk Platter แบบ 2 มิติ">
        <rect x="260" y="24" width="120" height="36" rx="6" fill="#182234" stroke={isScan ? '#475569' : '#f59e0b'} strokeWidth="2" />
        <text x="320" y="47" textAnchor="middle" fill="#f3f6fc" fontSize="12" fontFamily="monospace">Root Node</text>
        <line x1="320" y1="60" x2="180" y2="108" stroke="#394863" strokeWidth="2" />
        <line x1="320" y1="60" x2="460" y2="108" stroke={isScan ? '#394863' : '#f59e0b'} strokeWidth="2.5" />
        <rect x="120" y="108" width="120" height="34" rx="6" fill="#182234" stroke="#475569" strokeWidth="1.5" />
        <text x="180" y="129" textAnchor="middle" fill="#99a6be" fontSize="11" fontFamily="monospace">Internal L</text>
        <rect x="400" y="108" width="120" height="34" rx="6" fill="#182234" stroke={isScan ? '#475569' : '#f59e0b'} strokeWidth="2" />
        <text x="460" y="129" textAnchor="middle" fill="#f3f6fc" fontSize="11" fontFamily="monospace">Internal R</text>
        {[90, 230, 370, 510].map((cx, i) => {
          const isHit = !isScan && i === 2;
          return (
            <g key={cx}>
              <rect x={cx - 50} y="186" width="100" height="34" rx="6" fill="#182234" stroke={isHit ? '#10b981' : '#475569'} strokeWidth={isHit ? 2.5 : 1.5} />
              <text x={cx} y="207" textAnchor="middle" fill="#f3f6fc" fontSize="11" fontFamily="monospace">Leaf #{i + 1}</text>
            </g>
          );
        })}
        <line x1="140" y1="203" x2="180" y2="203" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1="280" y1="203" x2="320" y2="203" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1="420" y1="203" x2="460" y2="203" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
        {!isCovering && <line x1="370" y1="220" x2="370" y2="270" stroke={accent} strokeWidth="2.5" strokeDasharray={isScan ? '6 4' : undefined} />}
        <ellipse cx="320" cy="300" rx="210" ry="38" fill="#1a2232" stroke={accent} strokeWidth="2" />
        <text x="320" y="305" textAnchor="middle" fill="#f3f6fc" fontSize="12" fontFamily="monospace">
          {metrics.planName} · {metrics.heapFetches.toLocaleString()} Heap Fetches
        </text>
      </svg>
    </div>
  );
}

export default function IndexingStudio({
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
  const [strategy, setStrategy] = useState<IndexStrategy>('esr');
  const [rangeWidthPct, setRangeWidthPct] = useState(60);
  const [tableRows, setTableRows] = useState(100_000);
  const [writeStress, setWriteStress] = useState(false);
  const [pulseBoostUntil, setPulseBoostUntil] = useState(0);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');

  useEffect(() => {
    const sync = () => setMasteryStatus($progress.get().lessons[slug]?.status ?? 'not_started');
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const metrics = useMemo(
    () =>
      simulateIndexQuery({
        tableRows,
        userSelectivityPct: 4,
        rangeWidthPct,
        limit: 20,
        strategy,
        indexCountForWrites: writeStress ? 6 : 1,
      }),
    [tableRows, rangeWidthPct, strategy, writeStress]
  );

  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const preset = activeStep.stagePreset;
    if (preset === 'overview') {
      setStrategy('none');
      setRangeWidthPct(60);
      setWriteStress(false);
    } else if (preset === 'btree_hops') {
      setStrategy('esr');
      setRangeWidthPct(60);
      setWriteStress(false);
    } else if (preset === 'esr_vs_ers') {
      setStrategy('ers');
      setRangeWidthPct(4);
      setWriteStress(false);
    } else if (preset === 'covering_write') {
      setStrategy('covering');
      setWriteStress(true);
    }
  }, [activeStep.stagePreset]);

  const handleReset = useCallback(() => {
    setStrategy('esr');
    setRangeWidthPct(60);
    setTableRows(100_000);
    setWriteStress(false);
  }, []);

  const sceneRef = useRef<SceneHandles | null>(null);
  const animStateRef = useRef({ strategy, metrics, pulseBoostUntil });
  animStateRef.current = { strategy, metrics, pulseBoostUntil };

  const buildScene = useCallback((stage: BlueprintStageHandle) => {
    const root = createGlassNode({ width: 1.5, height: 0.42, depth: 1.0, state: 'active' });
    root.group.position.set(0, 2.15, 0);

    const internalLeft = createGlassNode({ width: 1.35, height: 0.38, depth: 0.9, state: 'idle' });
    internalLeft.group.position.set(-1.65, 1.0, 0);

    const internalRight = createGlassNode({ width: 1.35, height: 0.38, depth: 0.9, state: 'active' });
    internalRight.group.position.set(1.65, 1.0, 0);

    const leaves = [-2.4, -0.8, 0.8, 2.4].map((x, idx) => {
      const leaf = createGlassNode({ width: 1.15, height: 0.36, depth: 0.85, state: idx === 2 ? 'hit' : 'idle' });
      leaf.group.position.set(x, -0.15, 0);
      return leaf;
    });

    const treePipes = [
      createOpticalPipe([new THREE.Vector3(0, 1.92, 0), new THREE.Vector3(-0.8, 1.55, 0), new THREE.Vector3(-1.65, 1.2, 0)], 0xf59e0b),
      createOpticalPipe([new THREE.Vector3(0, 1.92, 0), new THREE.Vector3(0.8, 1.55, 0), new THREE.Vector3(1.65, 1.2, 0)], 0xf59e0b),
      createOpticalPipe([new THREE.Vector3(-1.65, 0.78, 0), new THREE.Vector3(-2.4, 0.05, 0)], 0xf59e0b),
      createOpticalPipe([new THREE.Vector3(-1.65, 0.78, 0), new THREE.Vector3(-0.8, 0.05, 0)], 0xf59e0b),
      createOpticalPipe([new THREE.Vector3(1.65, 0.78, 0), new THREE.Vector3(0.8, 0.05, 0)], 0xf59e0b),
      createOpticalPipe([new THREE.Vector3(1.65, 0.78, 0), new THREE.Vector3(2.4, 0.05, 0)], 0xf59e0b),
    ];

    const leafLinkPipes = [
      createOpticalPipe([new THREE.Vector3(-1.8, -0.15, 0), new THREE.Vector3(-1.4, -0.15, 0)], 0x38bdf8),
      createOpticalPipe([new THREE.Vector3(-0.2, -0.15, 0), new THREE.Vector3(0.2, -0.15, 0)], 0x38bdf8),
      createOpticalPipe([new THREE.Vector3(1.4, -0.15, 0), new THREE.Vector3(1.8, -0.15, 0)], 0x38bdf8),
    ];

    const dropPipes = [
      createOpticalPipe([new THREE.Vector3(0.55, -0.35, 0), new THREE.Vector3(0.55, -1.42, 0.25)], 0x10b981),
      createOpticalPipe([new THREE.Vector3(0.8, -0.35, 0), new THREE.Vector3(0.8, -1.42, 0.0)], 0xf59e0b),
      createOpticalPipe([new THREE.Vector3(1.05, -0.35, 0), new THREE.Vector3(1.05, -1.42, -0.25)], 0x10b981),
    ];

    const platter = createCutawayDiskPlatter({ radius: 1.8, blockCount: 16 });
    platter.group.position.set(0, -1.72, 0);

    stage.scene.add(
      root.group,
      internalLeft.group,
      internalRight.group,
      ...leaves.map((l) => l.group),
      ...treePipes.map((p) => p.group),
      ...leafLinkPipes.map((p) => p.group),
      ...dropPipes.map((p) => p.group),
      platter.group
    );

    sceneRef.current = { stage, root, internalLeft, internalRight, leaves, treePipes, leafLinkPipes, dropPipes, platter };

    stage.onTick((elapsed, dt) => {
      const { strategy: st, metrics: m, pulseBoostUntil: boost } = animStateRef.current;
      const speed = performance.now() < boost ? 1.85 : 0.48;
      const t = (elapsed * speed) % 1;
      treePipes.forEach((p, idx) => p.updatePulse((t + idx * 0.08) % 1));
      leafLinkPipes.forEach((p, idx) => p.updatePulse((t + idx * 0.22) % 1));
      dropPipes.forEach((p, idx) => p.updatePulse((t + idx * 0.14) % 1));
      platter.setSpin(st === 'none' ? dt * 0.6 : m.heapFetches > 0 ? dt * 0.14 : dt * 0.03);
    });

    return {
      dispose() {
        sceneRef.current = null;
        root.dispose();
        internalLeft.dispose();
        internalRight.dispose();
        leaves.forEach((l) => l.dispose());
        treePipes.forEach((p) => p.dispose());
        leafLinkPipes.forEach((p) => p.dispose());
        dropPipes.forEach((p) => p.dispose());
        platter.dispose();
      },
    };
  }, []);

  useEffect(() => {
    const h = sceneRef.current;
    if (!h) return;
    const isScan = strategy === 'none';
    const isCovering = strategy === 'covering';
    const isErs = strategy === 'ers';

    h.root.setState(isScan ? 'idle' : 'active');
    h.internalLeft.setState('idle');
    h.internalRight.setState(isScan ? 'idle' : 'active');
    h.leaves.forEach((leaf, i) => {
      if (isScan) leaf.setState('idle');
      else if (i === 2) leaf.setState('hit');
      else if (i === 3 && (isErs || rangeWidthPct > 35)) leaf.setState('active');
      else leaf.setState('idle');
    });
    h.treePipes.forEach((pipe, idx) => pipe.setHighlight(!isScan && (idx === 1 || idx === 4 || (idx === 5 && isErs))));
    h.leafLinkPipes.forEach((pipe, idx) => pipe.setHighlight(!isScan && idx === 2));
    h.dropPipes.forEach((pipe) => pipe.setHighlight(!isCovering && !isScan));
    h.platter.highlightBlocks(metrics.activeBlockIndices, isScan ? 0xf43f5e : isCovering ? 0x334155 : 0x10b981);
  }, [strategy, metrics, rangeWidthPct]);

  useEffect(() => {
    const h = sceneRef.current;
    if (!h) return;
    const cam = CAMERA_PRESETS[activeStep.stagePreset] ?? CAMERA_PRESETS.overview!;
    h.stage.setCameraPreset(cam.pos, cam.target);
  }, [activeStep.stagePreset]);

  const labels: CanvasLabel3D[] = useMemo(
    () => [
      { id: 'root', text: 'Root Node', subtext: strategy === 'none' ? 'bypassed' : `${metrics.treeHops} hops`, position: [0, 2.55, 0], tone: strategy === 'none' ? 'neutral' : 'warn' },
      { id: 'internal', text: 'Internal Node', position: [1.65, 1.38, 0], tone: strategy === 'none' ? 'neutral' : 'warn' },
      { id: 'leaf', text: strategy === 'covering' ? 'Leaf (Index-Only)' : 'Target Leaf', subtext: `${metrics.leafRowsScanned.toLocaleString()} rows`, position: [0.8, 0.25, 0], tone: strategy === 'none' ? 'neutral' : 'hit' },
      { id: 'platter', text: strategy === 'none' ? 'Full Table Scan' : strategy === 'covering' ? 'Disk Bypassed (0 Fetch)' : 'Disk Heap Fetch', position: [0, -1.35, 1.4], tone: strategy === 'none' ? 'fault' : strategy === 'covering' ? 'hit' : 'flow' },
    ],
    [strategy, metrics.treeHops, metrics.leafRowsScanned]
  );

  const narratorCaption = useMemo(() => {
    if (strategy === 'none') return 'ไม่มี Index: ฐานข้อมูลไล่เปิดทุกบล็อกบนดิสก์ (Seq Scan) กว่าแสนแถว';
    if (strategy === 'covering') return 'Covering Index: ข้อมูลครบในใบ B+Tree จึงไม่ต้องลงไปอ่าน Heap ดิสก์ (0 Fetch)';
    if (strategy === 'esr') {
      return metrics.winner === 'esr'
        ? 'Range กว้าง + LIMIT 20: ESR เรียงตาม Sort รอไว้แล้ว กวาดไม่กี่แถวก็หยุดทันที'
        : 'Range แคบมาก: ESR ต้องข้ามหลายแถวที่อยู่นอกช่วงเวลา จนสแกนเยอะกว่า ERS';
    }
    return metrics.winner === 'ers'
      ? 'Range แคบมาก: ERS กรองเหลือไม่กี่สิบแถวแล้ว Sort ใน RAM เร็วกว่า ESR ชัดเจน'
      : 'Range กว้าง: ERS ต้องดึงหลายพันแถวขึ้นมา Sort ในหน่วยความจำจนช้ากว่า ESR';
  }, [strategy, metrics.winner]);

  return (
    <LabFrame
      leftDeck={
        <>
          <StepController
            steps={steps}
            activeIndex={stepIdx}
            onChange={setStepIdx}
            onReset={handleReset}
            predictAccent="hit"
          />

          {stepIdx <= 3 && (
            <ControlBar>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--ink-secondary)' }}>
                  <span>กลยุทธ์ Index</span>
                  <span style={{ color: metrics.winner === 'esr' ? 'var(--eng-hit)' : 'var(--eng-flow)' }}>
                    ช่วงนี้ {metrics.winner.toUpperCase()} สแกนน้อยกว่า ({metrics.esrRows} vs {metrics.ersRows})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {STRATEGY_LABELS.map((item) => {
                    const active = strategy === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStrategy(item.id)}
                        aria-pressed={active}
                        className={`tactile-switch rounded-[6px] px-3 py-2 text-left cursor-pointer ${active ? 'tactile-switch-active' : ''}`}
                        style={{ color: active ? 'var(--brand-ink)' : 'var(--ink-primary)' }}
                      >
                        <div className="text-xs font-mono font-bold">{item.label}</div>
                        <div className="text-[10px] font-mono opacity-80">{item.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span style={{ color: 'var(--ink-secondary)' }}>Range Width (ความกว้างช่วงเวลา)</span>
                    <span>{rangeWidthPct}%</span>
                  </div>
                  <input type="range" min={2} max={80} step={2} value={rangeWidthPct} onChange={(e) => setRangeWidthPct(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                  <div className="flex justify-between text-[10px] font-mono" style={{ color: 'var(--ink-muted)' }}>
                    <span>2% (แคบ: ERS ชนะ)</span>
                    <span>80% (กว้าง+LIMIT: ESR ชนะ)</span>
                  </div>
                </label>

                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span style={{ color: 'var(--ink-secondary)' }}>ขนาดตาราง orders</span>
                    <span>{tableRows.toLocaleString()} แถว</span>
                  </div>
                  <input type="range" min={1000} max={100000} step={1000} value={tableRows} onChange={(e) => setTableRows(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer" />
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPulseBoostUntil(performance.now() + 2200)} className="tactile-switch tactile-switch-active flex-1 py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer">
                  Run Query ↗
                </button>
                <button
                  type="button"
                  onClick={() => setWriteStress((w) => !w)}
                  aria-pressed={writeStress}
                  className="tactile-switch py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer"
                  style={{ color: writeStress ? 'var(--brand-ink)' : 'var(--eng-warn)' }}
                >
                  {writeStress ? 'Write 6 Indexes: ON' : '+ จำลอง INSERT'}
                </button>
              </div>

              <CodeSnippet
                language="sql"
                caption="คิวรีจริง (Equality + Range + Sort + LIMIT)"
                code={`SELECT id, total, created_at FROM orders
WHERE user_id = 42 AND created_at >= :since
ORDER BY total DESC LIMIT 20;`}
              />
            </ControlBar>
          )}

          {stepIdx === 4 && <BranchingSimulator slug={slug} scenario={scenario} />}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <RubricChecklist slug={slug} items={rubrics} />
              <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--eng-ai)' }}>
                <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-ai)' }}>AI-Era Pitfall: {aiPitfall.titleTh}</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--ink-primary)' }}>
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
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
        </>
      }
      leftFooter={<StepFooterNav activeIndex={stepIdx} totalSteps={steps.length} onChange={setStepIdx} />}
      rightStage={
        <div className="flex-1 min-h-[420px]">
          <CutawayCanvas
            buildScene={buildScene}
            labels={labels}
            fallback={<IndexingFallbackSvg metrics={metrics} strategy={strategy} />}
          />
        </div>
      }
      hud={[
        { label: 'Tree Hops', value: `${metrics.treeHops} Hops`, tone: 'warn' },
        { label: 'Leaf Rows', value: metrics.leafRowsScanned.toLocaleString(), tone: strategy === 'none' ? 'fault' : 'hit' },
        { label: 'Heap Fetches', value: metrics.heapFetches.toLocaleString(), tone: metrics.heapFetches === 0 ? 'hit' : 'flow' },
        { label: 'Sort RAM', value: metrics.sortRowsInMemory.toLocaleString(), tone: metrics.sortRowsInMemory > 0 ? 'warn' : 'hit' },
        { label: 'Latency', value: `${metrics.estimatedLatencyMs} ms`, tone: metrics.estimatedLatencyMs > 50 ? 'fault' : 'hit' },
        { label: 'Write Cost', value: `${metrics.writePenaltyMultiplier}x`, tone: metrics.writePenaltyMultiplier > 2 ? 'fault' : 'warn' },
      ]}
      narratorCaption={narratorCaption}
      statusLabel={metrics.planName}
      statusTone={strategy === 'none' ? 'fault' : 'hit'}
    />
  );
}
