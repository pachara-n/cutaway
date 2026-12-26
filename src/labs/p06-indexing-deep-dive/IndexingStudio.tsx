import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CutawayCanvas } from '@/lib/cutaway3d/CutawayCanvas';
import type { BlueprintStageHandle } from '@/lib/cutaway3d/blueprintStage';
import { createGlassNode, type GlassNodeHandle } from '@/lib/cutaway3d/glassNode';
import { createOpticalPipe, type OpticalPipeHandle } from '@/lib/cutaway3d/opticalPipe';
import { createCutawayDiskPlatter, type DiskPlatterHandle } from '@/lib/cutaway3d/hardwareParts';
import type { CanvasLabel3D } from '@/lib/cutaway3d/labels3d';
import type { BaseStudioProps, ScenarioNode } from '@/lib/studioTypes';
import {
  $progress,
  markScenarioCompleted,
  setLessonStatus,
  toggleRubricCheck,
  type MasteryStatus,
} from '@/stores/progress';
import { simulateIndexQuery, type IndexQueryMetrics, type IndexStrategy } from './logic';

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
}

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

function IndexingFallbackSvg({ metrics, strategy }: { metrics: IndexQueryMetrics; strategy: IndexStrategy }) {
  const isScan = strategy === 'none';
  const isCovering = strategy === 'covering';
  const accent = isScan ? '#f43f5e' : '#10b981';
  return (
    <div className="w-full h-full workbench-grid flex flex-col items-center justify-center p-6">
      <svg viewBox="0 0 640 360" className="w-full max-w-2xl h-auto" role="img" aria-label="แผนภาพ B+Tree และ Disk Platter แบบ 2 มิติ">
        {/* Root */}
        <rect x="260" y="24" width="120" height="36" rx="6" fill="#182234" stroke={isScan ? '#475569' : '#f59e0b'} strokeWidth="2" />
        <text x="320" y="47" textAnchor="middle" fill="#f3f6fc" fontSize="12" fontFamily="monospace">Root Node</text>

        {/* Internal */}
        <line x1="320" y1="60" x2="180" y2="108" stroke="#394863" strokeWidth="2" />
        <line x1="320" y1="60" x2="460" y2="108" stroke={isScan ? '#394863' : '#f59e0b'} strokeWidth="2.5" />
        <rect x="120" y="108" width="120" height="34" rx="6" fill="#182234" stroke="#475569" strokeWidth="1.5" />
        <text x="180" y="129" textAnchor="middle" fill="#99a6be" fontSize="11" fontFamily="monospace">Internal L</text>
        <rect x="400" y="108" width="120" height="34" rx="6" fill="#182234" stroke={isScan ? '#475569' : '#f59e0b'} strokeWidth="2" />
        <text x="460" y="129" textAnchor="middle" fill="#f3f6fc" fontSize="11" fontFamily="monospace">Internal R</text>

        {/* Linked Leaves */}
        {[90, 230, 370, 510].map((cx, i) => {
          const isHit = !isScan && i === 2;
          return (
            <g key={cx}>
              <rect
                x={cx - 50}
                y="186"
                width="100"
                height="34"
                rx="6"
                fill="#182234"
                stroke={isHit ? '#10b981' : '#475569'}
                strokeWidth={isHit ? 2.5 : 1.5}
              />
              <text x={cx} y="207" textAnchor="middle" fill="#f3f6fc" fontSize="11" fontFamily="monospace">
                Leaf #{i + 1}
              </text>
            </g>
          );
        })}
        <line x1="140" y1="203" x2="180" y2="203" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1="280" y1="203" x2="320" y2="203" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1="420" y1="203" x2="460" y2="203" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />

        {/* Drop beam to Disk Platter */}
        {!isCovering && (
          <line x1="370" y1="220" x2="370" y2="270" stroke={accent} strokeWidth="2.5" strokeDasharray={isScan ? '6 4' : undefined} />
        )}

        {/* Disk Platter */}
        <ellipse cx="320" cy="300" rx="210" ry="38" fill="#1a2232" stroke={accent} strokeWidth="2" />
        <text x="320" y="305" textAnchor="middle" fill="#f3f6fc" fontSize="12" fontFamily="monospace">
          {metrics.planName} · {metrics.heapFetches.toLocaleString()} Heap Fetches
        </text>
      </svg>
    </div>
  );
}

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

  // Sync preset when user switches steps cleanly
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

  // Keyboard shortcuts (← / → / R) with Interactive Element Guard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'r' || e.key === 'R') {
        setStrategy('esr');
        setRangeWidthPct(60);
        setTableRows(100_000);
        setWriteStress(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length]);

  // Three.js scene refs (mount once, update materials reactively)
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

    const leafXs = [-2.4, -0.8, 0.8, 2.4];
    const leaves = leafXs.map((x, idx) => {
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

    const handles: SceneHandles = {
      stage,
      root,
      internalLeft,
      internalRight,
      leaves,
      treePipes,
      leafLinkPipes,
      dropPipes,
      platter,
    };
    sceneRef.current = handles;

    stage.onTick((elapsed, dt) => {
      const { strategy: st, metrics: m, pulseBoostUntil: boost } = animStateRef.current;
      const speed = performance.now() < boost ? 1.85 : 0.48;
      const t = (elapsed * speed) % 1;

      treePipes.forEach((p, idx) => {
        p.updatePulse((t + idx * 0.08) % 1);
      });
      leafLinkPipes.forEach((p, idx) => {
        p.updatePulse((t + idx * 0.22) % 1);
      });
      dropPipes.forEach((p, idx) => {
        p.updatePulse((t + idx * 0.14) % 1);
      });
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

  // Push reactive state changes into existing Three.js objects (zero WebGL recreation!)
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

    // Active traversal pipes: root->internalRight (idx 1) and internalRight->leaf2 (idx 4)
    h.treePipes.forEach((pipe, idx) => {
      pipe.setHighlight(!isScan && (idx === 1 || idx === 4 || (idx === 5 && isErs)));
    });

    // Linked leaf scan pipe between leaf 2 and leaf 3
    h.leafLinkPipes.forEach((pipe, idx) => {
      pipe.setHighlight(!isScan && idx === 2);
    });

    // Disk drop pipes vanish on Covering Index (0 Heap Fetches!)
    h.dropPipes.forEach((pipe) => {
      pipe.setHighlight(!isCovering && !isScan);
    });

    h.platter.highlightBlocks(
      metrics.activeBlockIndices,
      isScan ? 0xf43f5e : isCovering ? 0x334155 : 0x10b981
    );
  }, [strategy, metrics, rangeWidthPct]);

  // Glide camera when step preset changes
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

  // Branching scenario helpers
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
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] min-h-[calc(100vh-56px)]">
      {/* Left 34% Concept 1 Step Deck + Hardware Controls */}
      <aside
        className="border-b lg:border-b-0 lg:border-r flex flex-col justify-between p-4 sm:p-5 gap-4 overflow-y-auto"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-4">
          {/* 7-Step Rail */}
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

          {/* Active Step Card */}
          <section
            className="rounded-[8px] border p-4 space-y-2.5"
            style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="font-mono text-[11px] tracking-wide" style={{ color: 'var(--brand-signal)' }}>
              {activeStep.eyebrowTh}
            </div>
            <h1 className="text-lg font-bold leading-snug">{activeStep.headingTh}</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {activeStep.bodyTh}
            </p>
            {activeStep.predictPromptTh && (
              <div
                className="rounded-[6px] border px-3 py-2 text-xs flex items-start gap-2"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--ink-primary)' }}
              >
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: 'var(--eng-hit)' }} aria-hidden="true" />
                <span>{activeStep.predictPromptTh}</span>
              </div>
            )}
          </section>

          {/* Steps 1-4: Interactive Hardware Controls */}
          {stepIdx <= 3 && (
            <section
              className="rounded-[8px] border p-4 space-y-4"
              style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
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
                  <input
                    type="range"
                    min={2}
                    max={80}
                    step={2}
                    value={rangeWidthPct}
                    onChange={(e) => setRangeWidthPct(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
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
                  <input
                    type="range"
                    min={1000}
                    max={100000}
                    step={1000}
                    value={tableRows}
                    onChange={(e) => setTableRows(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPulseBoostUntil(performance.now() + 2200)}
                  className="tactile-switch tactile-switch-active flex-1 py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer"
                >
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

              <pre
                className="rounded-[6px] border p-2.5 text-[11px] font-mono overflow-x-auto leading-relaxed"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--ink-secondary)' }}
              >
{`-- คิวรีจริง: Equality + Range + Sort + LIMIT
SELECT id, total, created_at FROM orders
WHERE user_id = 42 AND created_at >= :since
ORDER BY total DESC LIMIT 20;`}
              </pre>
            </section>
          )}

          {/* Step 5: Inline Branching Scenario */}
          {stepIdx === 4 && scNode && (
            <section
              className="rounded-[8px] border p-4 space-y-3"
              style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span style={{ color: 'var(--eng-warn)' }}>Turn {scTrail.length + 1}</span>
                <div className="flex items-center gap-2">
                  {(scTrail.length > 0 || scPhase === 'outcome_revealed') && (
                    <button type="button" onClick={undoScenario} className="underline cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>
                      ย้อน 1 ขั้น
                    </button>
                  )}
                  <button type="button" onClick={resetScenario} className="underline cursor-pointer" style={{ color: 'var(--ink-muted)' }}>
                    เริ่มใหม่
                  </button>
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
                        ? 'เลือกถูกจุด'
                        : scSelectedOpt.outcomeQuality === 'pitfall'
                          ? 'ติดกับดัก (Dead End)'
                          : 'พอใช้ได้ แต่ยังไม่สุด'}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {scSelectedOpt.consequenceTh}
                    </p>
                    {scSelectedOpt.telemetryDelta && (
                      <div className="flex flex-wrap gap-1.5">
                        {scSelectedOpt.telemetryDelta.map((d) => (
                          <span key={d.metric} className="font-mono text-[11px] px-2 py-0.5 rounded border" style={{ borderColor: `var(--eng-${d.tone})`, color: `var(--eng-${d.tone})` }}>
                            {d.metric}: {d.value}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {scSelectedOpt.nextNodeId ? (
                    <button
                      type="button"
                      onClick={continueScenario}
                      className="tactile-switch tactile-switch-active w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer"
                    >
                      ไปสถานการณ์ถัดไป →
                    </button>
                  ) : scSelectedOpt.endingType === 'resolved' ? (
                    <div className="p-3 rounded-[6px] border space-y-1.5" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}>
                      <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-hit)' }}>ปิดเคสสำเร็จ (อัปเดตสถานะเป็น ซ้อมแล้ว)</div>
                      <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>{scenario.debrief.optimalPathSummaryTh}</p>
                      <p className="text-xs font-medium">{scenario.debrief.keyLessonTh}</p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={undoScenario}
                      className="tactile-switch w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer"
                      style={{ color: 'var(--eng-warn)' }}
                    >
                      ย้อนกลับไปเลือกทางใหม่ ↺
                    </button>
                  )}
                </div>
              ) : null}
            </section>
          )}

          {/* Step 6: Rubric Checklist + Junior vs Mid + AI Pitfall + Phrasing */}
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
                          <button
                            type="button"
                            onClick={() => setExpandedRubric(isOpen ? null : item.id)}
                            className="text-left text-xs font-medium flex-1 cursor-pointer"
                          >
                            {item.labelTh}
                          </button>
                        </div>
                        {isOpen && (
                          <p className="text-xs pl-6 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            {item.detailTh}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>เทียบคำตอบสัมภาษณ์</div>
                <div className="p-2.5 rounded-[6px] border text-xs space-y-1" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-fault)' }}>
                  <div className="font-mono font-bold" style={{ color: 'var(--eng-fault)' }}>คำตอบผิวๆ ที่มักพลาด</div>
                  <p style={{ color: 'var(--ink-secondary)' }}>{comparison.juniorTh}</p>
                </div>
                <div className="p-2.5 rounded-[6px] border text-xs space-y-1" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}>
                  <div className="font-mono font-bold" style={{ color: 'var(--eng-hit)' }}>คำตอบระดับ Solid Mid</div>
                  <p style={{ color: 'var(--ink-primary)' }}>{comparison.solidMidTh}</p>
                </div>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--eng-ai)' }}>
                <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-ai)' }}>AI-Era Pitfall: {aiPitfall.titleTh}</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--ink-primary)' }}>
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPhrasingLang('th')}
                      aria-pressed={phrasingLang === 'th'}
                      className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
                    >
                      TH
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhrasingLang('en')}
                      aria-pressed={phrasingLang === 'en'}
                      className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
                    >
                      EN
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhrasing}
                    className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
                  >
                    {copied ? 'คัดลอกแล้ว' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-primary)' }}>
                  {phrasingLang === 'th' ? phrasing.th : phrasing.en}
                </p>
              </div>
            </section>
          )}

          {/* Step 7: Mastery Picker */}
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
                    className={`tactile-switch py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer ${
                      masteryStatus === opt.id ? 'tactile-switch-active' : ''
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {nextLesson && (
                <a
                  href={`/learn/${nextLesson.slug}`}
                  className="tactile-switch w-full py-2.5 px-3 rounded-[6px] text-xs font-mono flex items-center justify-between"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <span>บทถัดไป: {nextLesson.labelTh}</span>
                  <span>→</span>
                </a>
              )}
            </section>
          )}
        </div>

        {/* Bottom Prev / Next Step Bar */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="tactile-switch px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40"
          >
            ← ก่อนหน้า
          </button>
          <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>←/→ เปลี่ยนขั้น · R รีเซ็ต</span>
          <button
            type="button"
            disabled={stepIdx === steps.length - 1}
            onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            className="tactile-switch tactile-switch-active px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40"
          >
            ถัดไป →
          </button>
        </div>
      </aside>

      {/* Right 66% Persistent 3D Cutaway Stage */}
      <section className="relative min-h-[460px] lg:min-h-0 flex flex-col">
        <div className="relative flex-1 min-h-[420px]">
          <CutawayCanvas
            buildScene={buildScene}
            labels={labels}
            fallback={<IndexingFallbackSvg metrics={metrics} strategy={strategy} />}
          />

          {/* Bottom-Left Concept 1 Telemetry HUD */}
          <div className="pointer-events-none absolute left-4 bottom-12 flex flex-wrap gap-2">
            {[
              { label: 'Tree Hops', value: `${metrics.treeHops} Hops`, tone: 'warn' },
              { label: 'Leaf Rows', value: metrics.leafRowsScanned.toLocaleString(), tone: strategy === 'none' ? 'fault' : 'hit' },
              { label: 'Heap Fetches', value: metrics.heapFetches.toLocaleString(), tone: metrics.heapFetches === 0 ? 'hit' : 'flow' },
              { label: 'Sort RAM', value: metrics.sortRowsInMemory.toLocaleString(), tone: metrics.sortRowsInMemory > 0 ? 'warn' : 'hit' },
              { label: 'Latency', value: `${metrics.estimatedLatencyMs} ms`, tone: metrics.estimatedLatencyMs > 50 ? 'fault' : 'hit' },
              { label: 'Write Cost', value: `${metrics.writePenaltyMultiplier}x`, tone: metrics.writePenaltyMultiplier > 2 ? 'fault' : 'warn' },
            ].map((chip) => (
              <div
                key={chip.label}
                className="rounded-[6px] border px-2.5 py-1.5 font-mono"
                style={{ background: 'rgba(12, 15, 20, 0.88)', borderColor: 'var(--border-strong)' }}
              >
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>{chip.label}</div>
                <div className="text-xs font-bold" style={{ color: `var(--eng-${chip.tone})` }}>{chip.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Narrator Caption Bar */}
        <div
          className="h-10 border-t px-4 flex items-center justify-between gap-3 font-mono text-xs shrink-0"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="truncate" style={{ color: 'var(--ink-primary)' }}>{narratorCaption}</span>
          <span className="shrink-0 text-[11px]" style={{ color: 'var(--ink-muted)' }}>{metrics.planName}</span>
        </div>
      </section>
    </div>
  );
}
