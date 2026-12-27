import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CutawayCanvas } from '@/lib/cutaway3d/CutawayCanvas';
import type { BlueprintStageHandle } from '@/lib/cutaway3d/blueprintStage';
import { createGlassNode, type GlassNodeHandle } from '@/lib/cutaway3d/glassNode';
import { createOpticalPipe, createOrthogonalOpticalPipe, type OpticalPipeHandle } from '@/lib/cutaway3d/opticalPipe';
import { createCutawayDiskPlatter, type DiskPlatterHandle } from '@/lib/cutaway3d/hardwareParts';
import type { CanvasLabel3D } from '@/lib/cutaway3d/labels3d';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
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
  overview: { pos: [4.8, 3.6, 8.6], target: [0.3, 0.15, 0] },
  btree_hops: { pos: [3.8, 3.1, 7.2], target: [0.4, 0.55, 0] },
  esr_vs_ers: { pos: [4.9, 2.7, 7.6], target: [0.45, -0.25, 0] },
  covering_write: { pos: [4.4, 2.2, 6.8], target: [0.5, -0.75, 0] },
  scenario: { pos: [5.0, 3.6, 8.6], target: [0.25, 0.05, 0] },
  rubric: { pos: [4.8, 3.8, 8.6], target: [0.25, 0.15, 0] },
  mastery: { pos: [4.8, 3.6, 8.6], target: [0.25, 0.15, 0] },
};

const STRATEGY_LABELS: Array<{ id: IndexStrategy; label: string }> = [
  { id: 'none', label: 'No Index' },
  { id: 'esr', label: 'ESR Index' },
  { id: 'ers', label: 'ERS Index' },
  { id: 'covering', label: 'Covering' },
];

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

const STEP_SHORT_LABELS = ['ปัญหา', 'B+Tree', 'ESR vs ERS', 'Covering', 'สถานการณ์', 'Rubric', 'สรุป'];

function IndexingFallbackSvg({ metrics, strategy }: { metrics: IndexQueryMetrics; strategy: IndexStrategy }) {
  const isScan = strategy === 'none';
  const isCovering = strategy === 'covering';
  const accent = isScan ? '#ef6a61' : '#62d26f';
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6" style={{ background: '#0e1015' }}>
      <svg viewBox="0 0 640 360" className="w-full max-w-2xl h-auto" role="img" aria-label="แผนภาพ B+Tree และ Disk Platter แบบ 2 มิติ">
        <rect x="260" y="24" width="120" height="36" rx="6" fill="#16181e" stroke={isScan ? '#4b505d' : '#e3ae3c'} strokeWidth="2" />
        <text x="320" y="47" textAnchor="middle" fill="#f2f3f5" fontSize="12" fontFamily="monospace">Root Node</text>
        <polyline points="320,60 320,84 180,84 180,108" fill="none" stroke="#343740" strokeWidth="2" />
        <polyline points="320,60 320,84 460,84 460,108" fill="none" stroke={isScan ? '#343740' : '#e3ae3c'} strokeWidth="2.5" />
        <rect x="120" y="108" width="120" height="34" rx="6" fill="#16181e" stroke="#4b505d" strokeWidth="1.5" />
        <text x="180" y="129" textAnchor="middle" fill="#9699a3" fontSize="11" fontFamily="monospace">Internal L</text>
        <rect x="400" y="108" width="120" height="34" rx="6" fill="#16181e" stroke={isScan ? '#4b505d' : '#e3ae3c'} strokeWidth="2" />
        <text x="460" y="129" textAnchor="middle" fill="#f2f3f5" fontSize="11" fontFamily="monospace">Internal R</text>
        {[90, 230, 370, 510].map((cx, i) => {
          const isHit = !isScan && i === 2;
          return (
            <g key={cx}>
              <rect x={cx - 50} y="186" width="100" height="34" rx="6" fill="#16181e" stroke={isHit ? '#62d26f' : '#4b505d'} strokeWidth={isHit ? 2.5 : 1.5} />
              <text x={cx} y="207" textAnchor="middle" fill="#f2f3f5" fontSize="11" fontFamily="monospace">Leaf #{i + 1}</text>
            </g>
          );
        })}
        {!isCovering && <line x1="370" y1="220" x2="370" y2="270" stroke={accent} strokeWidth="2.5" />}
        <ellipse cx="320" cy="300" rx="210" ry="38" fill="#181b22" stroke={accent} strokeWidth="2" />
        <text x="320" y="305" textAnchor="middle" fill="#f2f3f5" fontSize="12" fontFamily="monospace">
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
  const [showSql, setShowSql] = useState(false);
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
      setStrategy('esr');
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

  const handleReplay = useCallback(() => {
    setPulseBoostUntil(performance.now() + 2200);
  }, []);

  const sceneRef = useRef<SceneHandles | null>(null);
  const animStateRef = useRef({ strategy, metrics, pulseBoostUntil });
  animStateRef.current = { strategy, metrics, pulseBoostUntil };

  const buildScene = useCallback((stage: BlueprintStageHandle) => {
    const root = createGlassNode({ width: 1.28, height: 0.34, depth: 0.96, state: 'active' });
    root.group.position.set(0, 2.22, 0);

    const internalLeft = createGlassNode({ width: 1.18, height: 0.32, depth: 0.9, state: 'idle' });
    internalLeft.group.position.set(-1.55, 1.05, 0);

    const internalRight = createGlassNode({ width: 1.18, height: 0.32, depth: 0.9, state: 'active' });
    internalRight.group.position.set(1.55, 1.05, 0);

    const leafXs = [-2.3, -0.78, 0.78, 2.3];
    const leaves = leafXs.map((x, idx) => {
      const leaf = createGlassNode({ width: 1.06, height: 0.3, depth: 0.84, state: idx === 2 ? 'hit' : 'idle' });
      leaf.group.position.set(x, -0.14, 0);
      return leaf;
    });

    const treePipes = [
      createOrthogonalOpticalPipe(new THREE.Vector3(-0.22, 2.04, 0), new THREE.Vector3(-1.55, 1.22, 0), 0xfbbf24, 1.66),
      createOrthogonalOpticalPipe(new THREE.Vector3(0.22, 2.04, 0), new THREE.Vector3(1.55, 1.22, 0), 0xfbbf24, 1.66),
      createOrthogonalOpticalPipe(new THREE.Vector3(-1.75, 0.88, 0), new THREE.Vector3(-2.3, 0.02, 0), 0xfbbf24, 0.46),
      createOrthogonalOpticalPipe(new THREE.Vector3(-1.35, 0.88, 0), new THREE.Vector3(-0.78, 0.02, 0), 0xfbbf24, 0.46),
      createOrthogonalOpticalPipe(new THREE.Vector3(1.35, 0.88, 0), new THREE.Vector3(0.78, 0.02, 0), 0xfbbf24, 0.46),
      createOrthogonalOpticalPipe(new THREE.Vector3(1.75, 0.88, 0), new THREE.Vector3(2.3, 0.02, 0), 0xfbbf24, 0.46),
    ];

    const leafLinkPipes = [
      createOpticalPipe([new THREE.Vector3(-1.74, -0.14, 0), new THREE.Vector3(-1.34, -0.14, 0)], 0x38bdf8, { radius: 0.015 }),
      createOpticalPipe([new THREE.Vector3(-0.22, -0.14, 0), new THREE.Vector3(0.22, -0.14, 0)], 0x38bdf8, { radius: 0.015 }),
      createOpticalPipe([new THREE.Vector3(1.34, -0.14, 0), new THREE.Vector3(1.74, -0.14, 0)], 0x38bdf8, { radius: 0.015 }),
    ];

    const dropPipes = [
      createOpticalPipe([new THREE.Vector3(0.56, -0.3, 0.14), new THREE.Vector3(0.56, -1.48, 0.52)], 0x34d399, { radius: 0.018 }),
      createOpticalPipe([new THREE.Vector3(0.74, -0.3, 0.02), new THREE.Vector3(0.74, -1.48, 0.34)], 0xfbbf24, { radius: 0.02 }),
      createOpticalPipe([new THREE.Vector3(0.92, -0.3, 0.14), new THREE.Vector3(0.92, -1.48, 0.68)], 0xfbbf24, { radius: 0.018 }),
      createOpticalPipe([new THREE.Vector3(0.82, -0.3, -0.1), new THREE.Vector3(0.82, -1.48, 0.12)], 0x34d399, { radius: 0.016 }),
    ];

    const platter = createCutawayDiskPlatter({ radius: 1.98, blockCount: 16 });
    platter.group.position.set(0.05, -1.68, 0.15);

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

    stage.camera.position.set(4.8, 3.6, 8.6);
    stage.controls.target.set(0.3, 0.15, 0);

    sceneRef.current = { stage, root, internalLeft, internalRight, leaves, treePipes, leafLinkPipes, dropPipes, platter };

    stage.onTick((elapsed, dt) => {
      const { strategy: st, metrics: m, pulseBoostUntil: boost } = animStateRef.current;
      const speed = performance.now() < boost ? 1.9 : 0.45;
      const t = (elapsed * speed) % 1;
      treePipes.forEach((p, idx) => p.updatePulse((t + idx * 0.1) % 1));
      leafLinkPipes.forEach((p, idx) => p.updatePulse((t + idx * 0.22) % 1));
      dropPipes.forEach((p, idx) => p.updatePulse((t + idx * 0.16) % 1));
      platter.setSpin(st === 'none' ? dt * 0.85 : m.heapFetches > 0 ? dt * 0.16 : dt * 0.04);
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
    h.platter.highlightBlocks(metrics.activeBlockIndices, isScan ? 0xef6a61 : isCovering ? 0x343740 : 0xfbbf24);
  }, [strategy, metrics, rangeWidthPct]);

  useEffect(() => {
    const h = sceneRef.current;
    if (!h) return;
    const cam = CAMERA_PRESETS[activeStep.stagePreset] ?? CAMERA_PRESETS.overview!;
    h.stage.setCameraPreset(cam.pos, cam.target);
  }, [activeStep.stagePreset]);

  const labels: CanvasLabel3D[] = useMemo(
    () => [
      { id: 'root', text: 'Root Node', subtext: strategy === 'none' ? 'bypassed' : `${metrics.treeHops} hops`, position: [0.72, 2.25, 0], tone: strategy === 'none' ? 'neutral' : 'warn' },
      { id: 'internal', text: 'Internal Node', position: [2.2, 1.05, 0], tone: strategy === 'none' ? 'neutral' : 'warn' },
      { id: 'leaf', text: strategy === 'covering' ? 'Index-Only Leaf' : 'Target Leaf', position: [2.85, -0.14, 0], tone: strategy === 'none' ? 'neutral' : 'hit' },
      { id: 'platter', text: strategy === 'none' ? 'Full Platter Scan' : strategy === 'covering' ? '0 Heap Fetches' : 'Disk Blocks', position: [2.05, -1.45, 0.45], tone: strategy === 'none' ? 'fault' : strategy === 'covering' ? 'hit' : 'warn' },
    ],
    [strategy, metrics.treeHops]
  );

  const narratorCaption = useMemo(() => {
    if (strategy === 'none') return 'Seq Scan: อ่านทุกบล็อกบนจานดิสก์กว่าแสนแถว';
    if (strategy === 'covering') return 'Index-Only Scan: ได้ครบทุกคอลัมน์จากใบ B+Tree (0 Heap Fetch)';
    if (strategy === 'esr') {
      return metrics.winner === 'esr'
        ? `ESR ชนะ (${metrics.esrRows} vs ${metrics.ersRows} แถว): เรียงตาม Sort รอไว้แล้ว หยุดที่ LIMIT 20`
        : `Range แคบมาก: ERS สแกนน้อยกว่า (${metrics.ersRows} vs ${metrics.esrRows} แถว)`;
    }
    return metrics.winner === 'ers'
      ? `ERS ชนะ (${metrics.ersRows} vs ${metrics.esrRows} แถว): กรองช่วงแคบแล้ว Sort ใน RAM เร็วมาก`
      : `Range กว้าง: ERS ต้องดึง ${metrics.ersRows.toLocaleString()} แถวมา Sort ใน RAM`;
  }, [strategy, metrics]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '06. Databases & Storage / Lesson 3 of 6',
        titleTh: 'Database Indexing: B+Tree, ESR vs ERS',
        subtitleTh: 'ผ่าโหนดแก้ว B+Tree คู่จานดิสก์ผ่าซีก เพื่อเห็นจังหวะที่ ESR ชนะ ERS, Covering Index และ Write Penalty',
        durationLabel: '12 min',
        engineLabel: '3D WebGL',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReset={handleReset}
      onReplay={handleReplay}
      hud={[
        { label: 'TREE HOPS', value: `${metrics.treeHops} hops`, tone: 'warn' },
        { label: 'LEAF ROWS', value: metrics.leafRowsScanned.toLocaleString(), tone: strategy === 'none' ? 'fault' : 'hit' },
        { label: 'HEAP FETCHES', value: metrics.heapFetches.toLocaleString(), tone: metrics.heapFetches === 0 ? 'hit' : strategy === 'none' ? 'fault' : 'flow' },
        { label: 'LATENCY', value: `${metrics.estimatedLatencyMs} ms`, tone: metrics.estimatedLatencyMs > 50 ? 'fault' : 'hit' },
        { label: 'WRITE COST', value: `${metrics.writePenaltyMultiplier}x`, tone: metrics.writePenaltyMultiplier > 2 ? 'fault' : 'flow' },
      ]}
      legend={[
        { label: 'B+Tree path', color: '#e3ae3c' },
        { label: 'target leaf hit', color: '#62d26f' },
        { label: 'full table scan', color: '#ef6a61' },
      ]}
      narratorCaption={narratorCaption}
      stage={
        <CutawayCanvas
          buildScene={buildScene}
          labels={labels}
          fallback={<IndexingFallbackSvg metrics={metrics} strategy={strategy} />}
        />
      }
      stageControls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Strategy Switch Pills */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="กลยุทธ์ Index">
              {STRATEGY_LABELS.map((item) => {
                const active = strategy === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStrategy(item.id)}
                    aria-pressed={active}
                    className="hw-radio px-2.5 py-1 text-[11px] font-mono cursor-pointer"
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Compact Range & Rows Sliders + Auxiliary Toggles */}
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <label className="flex items-center gap-2 whitespace-nowrap">
                <span style={{ color: 'var(--muted)' }}>Range {rangeWidthPct}%</span>
                <input
                  type="range"
                  min={2}
                  max={80}
                  step={2}
                  value={rangeWidthPct}
                  onChange={(e) => setRangeWidthPct(Number(e.target.value))}
                  className="hw-slider w-20"
                />
              </label>
              <label className="flex items-center gap-2 whitespace-nowrap">
                <span style={{ color: 'var(--muted)' }}>{(tableRows / 1000).toFixed(0)}k rows</span>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={tableRows}
                  onChange={(e) => setTableRows(Number(e.target.value))}
                  className="hw-slider w-20"
                />
              </label>
              <button
                type="button"
                onClick={() => setWriteStress((w) => !w)}
                aria-pressed={writeStress}
                className="tactile-switch px-2 py-1 text-[10.5px] font-mono cursor-pointer"
              >
                {writeStress ? 'Write 6x: ON' : '+ INSERT Cost'}
              </button>
              <button
                type="button"
                onClick={() => setShowSql((s) => !s)}
                aria-pressed={showSql}
                className="tactile-switch px-2 py-1 text-[10.5px] font-mono cursor-pointer"
              >
                SQL
              </button>
            </div>
          </div>

          {showSql && (
            <CodeSnippet
              language="sql"
              caption="คิวรีจริง (Equality + Range + Sort + LIMIT)"
              code={`SELECT id, total, created_at FROM orders
WHERE user_id = 42 AND created_at >= :since
ORDER BY total DESC LIMIT 20;`}
            />
          )}
        </div>
      }
      rightExtra={
        <>
          {stepIdx === 4 && <BranchingSimulator slug={slug} scenario={scenario} />}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <RubricChecklist slug={slug} items={rubrics} />
              <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
              <div className="dts-callout-violet p-3 space-y-1.5">
                <div className="font-mono text-[11px] font-bold" style={{ color: 'var(--tone-violet-ink)' }}>
                  AI-Era Pitfall: {aiPitfall.titleTh}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--ink)' }}>
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
            </section>
          )}

          {stepIdx === 6 && (
            <section className="space-y-3 pt-1">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                บันทึกสถานะความคล่อง
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLessonStatus(slug, opt.id)}
                    aria-pressed={masteryStatus === opt.id}
                    className={`tactile-switch py-2 px-3 text-xs font-mono cursor-pointer ${masteryStatus === opt.id ? 'tactile-switch-active' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {nextLesson && (
                <a href={`/learn/${nextLesson.slug}`} className="dts-btn-pop w-full py-2 px-3 text-xs font-mono flex items-center justify-between">
                  <span>บทถัดไป: {nextLesson.labelTh}</span>
                  <span>→</span>
                </a>
              )}
            </section>
          )}
        </>
      }
    />
  );
}
