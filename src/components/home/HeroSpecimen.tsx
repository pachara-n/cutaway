import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CutawayCanvas } from '@/lib/cutaway3d/CutawayCanvas';
import type { BlueprintStageHandle } from '@/lib/cutaway3d/blueprintStage';
import { createGlassNode, type GlassNodeHandle } from '@/lib/cutaway3d/glassNode';
import { createOpticalPipe, createOrthogonalOpticalPipe, type OpticalPipeHandle } from '@/lib/cutaway3d/opticalPipe';
import { createCutawayDiskPlatter, type DiskPlatterHandle } from '@/lib/cutaway3d/hardwareParts';
import type { CanvasLabel3D } from '@/lib/cutaway3d/labels3d';
import { simulateIndexQuery, type IndexStrategy } from '@/labs/p06-indexing-deep-dive/logic';

interface HeroSceneHandles {
  root: GlassNodeHandle;
  internalLeft: GlassNodeHandle;
  internalRight: GlassNodeHandle;
  leaves: GlassNodeHandle[];
  treePipes: OpticalPipeHandle[];
  dropPipes: OpticalPipeHandle[];
  platter: DiskPlatterHandle;
}

const MODES: Array<{ id: IndexStrategy; label: string }> = [
  { id: 'none', label: 'No Index' },
  { id: 'esr', label: 'ESR Index' },
  { id: 'covering', label: 'Covering' },
];

function HeroFallbackSvg({ mode }: { mode: IndexStrategy }) {
  const isScan = mode === 'none';
  const isCovering = mode === 'covering';
  const accent = isScan ? '#f43f5e' : '#10b981';
  return (
    <div className="w-full h-full workbench-grid flex items-center justify-center p-6">
      <svg viewBox="0 0 460 300" className="w-full max-w-md h-auto" role="img" aria-label="แผนภาพ 2 มิติ B+Tree และจานดิสก์">
        <rect x="180" y="20" width="100" height="30" rx="5" fill="#181b20" stroke={isScan ? '#525866' : '#f59e0b'} strokeWidth="1.8" />
        <text x="230" y="39" textAnchor="middle" fill="#f2f4f7" fontSize="10" fontFamily="monospace">Root</text>
        <polyline points="230,50 230,70 130,70 130,90" fill="none" stroke="#363c47" strokeWidth="1.8" />
        <polyline points="230,50 230,70 330,70 330,90" fill="none" stroke={isScan ? '#363c47' : '#f59e0b'} strokeWidth="2.2" className={isScan ? '' : 'anim-signal-flow'} />
        <rect x="85" y="90" width="90" height="28" rx="5" fill="#181b20" stroke="#525866" strokeWidth="1.4" />
        <rect x="285" y="90" width="90" height="28" rx="5" fill="#181b20" stroke={isScan ? '#525866' : '#f59e0b'} strokeWidth="1.8" />
        <polyline points="330,118 330,136 270,136 270,154" fill="none" stroke={isScan ? '#363c47' : '#10b981'} strokeWidth="2.2" className={isScan ? '' : 'anim-signal-flow'} />
        <rect x="225" y="154" width="90" height="28" rx="5" fill="#181b20" stroke={isScan ? '#525866' : '#10b981'} strokeWidth="2" />
        <text x="270" y="172" textAnchor="middle" fill="#f2f4f7" fontSize="10" fontFamily="monospace">Leaf Hit</text>
        {!isCovering && <line x1="270" y1="182" x2="270" y2="220" stroke={accent} strokeWidth="2" />}
        <ellipse cx="230" cy="242" rx="145" ry="26" fill="#1b1e24" stroke={accent} strokeWidth="1.8" />
        <text x="230" y="246" textAnchor="middle" fill="#f2f4f7" fontSize="10" fontFamily="monospace">
          {isScan ? 'Full Platter Scan' : isCovering ? 'Index-Only · 0 Heap Fetch' : 'Pinpoint Disk Seek'}
        </text>
      </svg>
    </div>
  );
}

export default function HeroSpecimen() {
  const [mode, setMode] = useState<IndexStrategy>('esr');

  const metrics = useMemo(
    () =>
      simulateIndexQuery({
        tableRows: 100_000,
        userSelectivityPct: 4,
        rangeWidthPct: 60,
        limit: 20,
        strategy: mode,
        indexCountForWrites: 1,
      }),
    [mode]
  );

  const sceneRef = useRef<HeroSceneHandles | null>(null);
  const stateRef = useRef({ mode, metrics });
  stateRef.current = { mode, metrics };

  const buildScene = useCallback((stage: BlueprintStageHandle) => {
    const root = createGlassNode({ width: 1.18, height: 0.3, depth: 0.88, state: 'active' });
    root.group.position.set(0, 2.02, 0);

    const internalLeft = createGlassNode({ width: 1.08, height: 0.28, depth: 0.82, state: 'idle' });
    internalLeft.group.position.set(-1.42, 0.94, 0);

    const internalRight = createGlassNode({ width: 1.08, height: 0.28, depth: 0.82, state: 'active' });
    internalRight.group.position.set(1.42, 0.94, 0);

    const leafXs = [-2.12, -0.72, 0.72, 2.12];
    const leaves = leafXs.map((x, idx) => {
      const leaf = createGlassNode({ width: 0.96, height: 0.26, depth: 0.76, state: idx === 2 ? 'hit' : 'idle' });
      leaf.group.position.set(x, -0.14, 0);
      return leaf;
    });

    const treePipes = [
      createOrthogonalOpticalPipe(new THREE.Vector3(-0.2, 1.86, 0), new THREE.Vector3(-1.42, 1.1, 0), 0xfbbf24, 1.5),
      createOrthogonalOpticalPipe(new THREE.Vector3(0.2, 1.86, 0), new THREE.Vector3(1.42, 1.1, 0), 0xfbbf24, 1.5),
      createOrthogonalOpticalPipe(new THREE.Vector3(-1.6, 0.78, 0), new THREE.Vector3(-2.12, 0.0, 0), 0xfbbf24, 0.4),
      createOrthogonalOpticalPipe(new THREE.Vector3(-1.24, 0.78, 0), new THREE.Vector3(-0.72, 0.0, 0), 0xfbbf24, 0.4),
      createOrthogonalOpticalPipe(new THREE.Vector3(1.24, 0.78, 0), new THREE.Vector3(0.72, 0.0, 0), 0xfbbf24, 0.4),
      createOrthogonalOpticalPipe(new THREE.Vector3(1.6, 0.78, 0), new THREE.Vector3(2.12, 0.0, 0), 0xfbbf24, 0.4),
    ];

    const dropPipes = [
      createOpticalPipe([new THREE.Vector3(0.55, -0.28, 0.1), new THREE.Vector3(0.55, -1.36, 0.45)], 0x34d399, { radius: 0.016 }),
      createOpticalPipe([new THREE.Vector3(0.72, -0.28, 0.0), new THREE.Vector3(0.72, -1.36, 0.28)], 0xfbbf24, { radius: 0.018 }),
      createOpticalPipe([new THREE.Vector3(0.88, -0.28, 0.1), new THREE.Vector3(0.88, -1.36, 0.6)], 0xfbbf24, { radius: 0.016 }),
    ];

    const platter = createCutawayDiskPlatter({ radius: 1.82, blockCount: 16 });
    platter.group.position.set(0.04, -1.56, 0.12);

    stage.scene.add(
      root.group,
      internalLeft.group,
      internalRight.group,
      ...leaves.map((l) => l.group),
      ...treePipes.map((p) => p.group),
      ...dropPipes.map((p) => p.group),
      platter.group
    );

    stage.camera.position.set(4.5, 3.2, 8.2);
    stage.controls.target.set(0.25, 0.1, 0);
    stage.controls.enableZoom = false;

    sceneRef.current = { root, internalLeft, internalRight, leaves, treePipes, dropPipes, platter };

    stage.onTick((elapsed, dt) => {
      const { mode: m, metrics: met } = stateRef.current;
      const t = (elapsed * 0.5) % 1;
      treePipes.forEach((p, idx) => p.updatePulse((t + idx * 0.11) % 1));
      dropPipes.forEach((p, idx) => p.updatePulse((t + idx * 0.18) % 1));
      platter.setSpin(m === 'none' ? dt * 0.8 : met.heapFetches > 0 ? dt * 0.18 : dt * 0.05);
    });

    return {
      dispose() {
        sceneRef.current = null;
        root.dispose();
        internalLeft.dispose();
        internalRight.dispose();
        leaves.forEach((l) => l.dispose());
        treePipes.forEach((p) => p.dispose());
        dropPipes.forEach((p) => p.dispose());
        platter.dispose();
      },
    };
  }, []);

  useEffect(() => {
    const h = sceneRef.current;
    if (!h) return;
    const isScan = mode === 'none';
    const isCovering = mode === 'covering';
    h.root.setState(isScan ? 'idle' : 'active');
    h.internalLeft.setState('idle');
    h.internalRight.setState(isScan ? 'idle' : 'active');
    h.leaves.forEach((leaf, i) => {
      if (isScan) leaf.setState('idle');
      else if (i === 2) leaf.setState('hit');
      else leaf.setState('idle');
    });
    h.treePipes.forEach((pipe, idx) => pipe.setHighlight(!isScan && (idx === 1 || idx === 4)));
    h.dropPipes.forEach((pipe) => pipe.setHighlight(!isScan && !isCovering));
    h.platter.highlightBlocks(metrics.activeBlockIndices, isScan ? 0xf43f5e : isCovering ? 0x363c47 : 0xfbbf24);
  }, [mode, metrics]);

  const labels: CanvasLabel3D[] = useMemo(
    () => [
      { id: 'hero-root', text: 'Root Node', position: [0.68, 2.04, 0], tone: mode === 'none' ? 'neutral' : 'warn' },
      { id: 'hero-leaf', text: mode === 'covering' ? 'Index-Only Leaf' : 'Target Leaf', position: [2.62, -0.14, 0], tone: mode === 'none' ? 'neutral' : 'hit' },
      { id: 'hero-disk', text: mode === 'none' ? 'Full Platter Scan' : mode === 'covering' ? '0 Heap Fetches' : 'Disk Blocks', position: [1.9, -1.36, 0.35], tone: mode === 'none' ? 'fault' : mode === 'covering' ? 'hit' : 'warn' },
    ],
    [mode]
  );

  const toneColor = mode === 'none' ? 'var(--eng-fault)' : 'var(--eng-hit)';

  return (
    <div
      className="relative flex flex-col rounded-[12px] border overflow-hidden h-[400px] sm:h-[448px]"
      style={{
        background: '#0b0d10',
        borderColor: '#2c313b',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {/* Top Specimen Header Overlay */}
      <div className="pointer-events-none absolute top-4 left-5 right-5 z-10 flex items-center justify-between gap-2">
        <div
          className="inline-flex items-center gap-2 rounded-[6px] border px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase"
          style={{ background: 'rgba(20, 22, 26, 0.88)', borderColor: '#2c313b', color: '#9ca3af' }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full anim-led-breathe"
            style={{ background: toneColor, boxShadow: `0 0 8px ${toneColor}` }}
            aria-hidden="true"
          />
          <span>LIVE SPECIMEN 06 · DRAG TO ORBIT</span>
        </div>

        <div
          className="hidden sm:inline-flex items-center gap-3 rounded-[6px] border px-2.5 py-1 font-mono text-[11px]"
          style={{ background: 'rgba(20, 22, 26, 0.88)', borderColor: '#2c313b' }}
        >
          <span style={{ color: '#9ca3af' }}>{metrics.treeHops} Hops</span>
          <span style={{ color: '#363c47' }}>|</span>
          <span style={{ color: mode === 'none' ? 'var(--eng-fault)' : '#f2f4f7' }}>
            {metrics.leafRowsScanned.toLocaleString()} Rows
          </span>
          <span style={{ color: '#363c47' }}>|</span>
          <span style={{ color: toneColor, fontWeight: 700 }}>{metrics.estimatedLatencyMs} ms</span>
        </div>
      </div>

      {/* Live 3D Cutaway Stage */}
      <div className="flex-1 min-h-0">
        <CutawayCanvas buildScene={buildScene} labels={labels} fallback={<HeroFallbackSvg mode={mode} />} />
      </div>

      {/* Integrated Tactile Hardware Control Dock */}
      <div
        className="relative z-10 border-t px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
        style={{ background: '#14161a', borderColor: '#242830' }}
      >
        <div className="flex items-center gap-1.5" role="group" aria-label="สลับกลยุทธ์ Index บนชิ้นงาน 3 มิติ">
          {MODES.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                aria-pressed={active}
                className="hw-radio rounded-[6px] px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-mono font-semibold cursor-pointer"
                style={{ color: active ? '#0c0e11' : '#f2f4f7' }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: active ? '#0c0e11' : item.id === 'none' ? '#f43f5e' : '#10b981',
                  }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <a
          href="/learn/p06-indexing-deep-dive"
          className="font-mono text-[11px] px-2.5 py-1 rounded-[5px] transition-colors"
          style={{ color: 'var(--brand-signal)' }}
        >
          เปิดห้องแล็บเต็ม →
        </a>
      </div>
    </div>
  );
}
