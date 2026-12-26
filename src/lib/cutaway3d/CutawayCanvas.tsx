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
          el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(0, -50%)`;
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
      {/* Drafting bench architectural corner crosshairs & perimeter ruler ticks */}
      <div className="pointer-events-none absolute inset-3 border border-white/10" aria-hidden="true">
        <span className="absolute -top-2.5 -left-1.5 font-mono text-xs text-white/35">+</span>
        <span className="absolute -top-2.5 -right-1.5 font-mono text-xs text-white/35">+</span>
        <span className="absolute -bottom-2.5 -left-1.5 font-mono text-xs text-white/35">+</span>
        <span className="absolute -bottom-2.5 -right-1.5 font-mono text-xs text-white/35">+</span>
        <div className="drafting-ruler-left" />
        <div className="drafting-ruler-right" />
        <div className="drafting-ruler-bottom" />
      </div>

      <canvas
        ref={canvasRef}
        className="block w-full h-full cursor-grab active:cursor-grabbing"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* Architectural leader-line callouts (matching Concept 1 technical blueprint style) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {labels.map((item) => {
          const accent =
            item.tone === 'hit'
              ? '#34d399'
              : item.tone === 'fault'
                ? '#fb7185'
                : item.tone === 'warn'
                  ? '#fbbf24'
                  : item.tone === 'flow'
                    ? '#38bdf8'
                    : '#94a3b8';
          return (
            <div
              key={item.id}
              ref={(el) => {
                if (el) labelElsRef.current.set(item.id, el);
                else labelElsRef.current.delete(item.id);
              }}
              className="absolute top-0 left-0 flex items-center gap-1.5 whitespace-nowrap"
              style={{ willChange: 'transform, opacity' }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: accent, boxShadow: `0 0 8px ${accent}` }}
              />
              <span className="w-7 h-px shrink-0" style={{ background: 'rgba(255, 255, 255, 0.35)' }} />
              <span
                className="text-[11px] font-mono tracking-tight"
                style={{ color: '#f2f4f7', textShadow: '0 1px 6px rgba(13,15,18,0.95)' }}
              >
                {item.text}
                {item.subtext && (
                  <span className="ml-1.5 text-[10px]" style={{ color: accent }}>
                    ({item.subtext})
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
