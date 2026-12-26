import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { createBlueprintStage, type BlueprintStageHandle } from './blueprintStage';
import { projectWorldToScreen, type CanvasLabel3D } from './labels3d';

export interface CutawayCanvasProps {
  buildScene: (stage: BlueprintStageHandle) => { dispose: () => void };
  labels?: CanvasLabel3D[];
  fallback: ReactNode;
  className?: string;
}

export function CutawayCanvas({ buildScene, labels = [], fallback, className = '' }: CutawayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const labelsRef = useRef<CanvasLabel3D[]>(labels);
  labelsRef.current = labels;

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stage: BlueprintStageHandle | null = null;
    let custom: { dispose: () => void } | null = null;

    try {
      const reducedMotion = document.documentElement.getAttribute('data-reduced-motion') === 'true';
      stage = createBlueprintStage(canvas, { reducedMotion });
      custom = buildScene(stage);

      stage.onTick(() => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w <= 0 || h <= 0) return;
        for (const item of labelsRef.current) {
          const el = labelElsRef.current.get(item.id);
          if (!el) continue;
          const pt = projectWorldToScreen(new THREE.Vector3(...item.position), stage!.camera, w, h);
          el.style.opacity = pt.visible ? '1' : '0';
          el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -100%)`;
        }
      });
    } catch {
      setWebglFailed(true);
    }

    return () => {
      custom?.dispose();
      stage?.dispose();
    };
  }, [buildScene]);

  if (webglFailed) {
    return <div className={`relative w-full h-full ${className}`} data-webgl-fallback="true">{fallback}</div>;
  }

  return (
    <div className={`relative w-full h-full overflow-hidden workbench-grid ${className}`}>
      {/* Drafting bench crosshair corner ticks */}
      <span className="pointer-events-none absolute top-3 left-3 font-mono text-xs select-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true">+</span>
      <span className="pointer-events-none absolute top-3 right-3 font-mono text-xs select-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true">+</span>
      <span className="pointer-events-none absolute bottom-3 left-3 font-mono text-xs select-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true">+</span>
      <span className="pointer-events-none absolute bottom-3 right-3 font-mono text-xs select-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true">+</span>

      <canvas ref={canvasRef} className="block w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {labels.map((item) => (
          <div
            key={item.id}
            ref={(el) => {
              if (el) labelElsRef.current.set(item.id, el);
              else labelElsRef.current.delete(item.id);
            }}
            className="absolute top-0 left-0 px-2 py-0.5 rounded border text-[11px] font-mono whitespace-nowrap"
            style={{
              background: 'rgba(12, 15, 20, 0.88)',
              borderColor:
                item.tone === 'hit'
                  ? 'var(--eng-hit)'
                  : item.tone === 'fault'
                    ? 'var(--eng-fault)'
                    : item.tone === 'warn'
                      ? 'var(--eng-warn)'
                      : item.tone === 'flow'
                        ? 'var(--eng-flow)'
                        : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <span>{item.text}</span>
            {item.subtext && <span className="ml-1.5 opacity-70">{item.subtext}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
