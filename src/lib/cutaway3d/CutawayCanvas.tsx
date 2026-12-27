import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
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
  const uid = useId().replace(/:/g, '');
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
    <div
      className={`relative w-full h-full flex-1 min-h-[200px] overflow-hidden ${className}`}
      style={{ background: '#0e1015' }}
    >
      {/* Designed-to-Scale Isometric Diamond Lattice SVG with Elliptical Radial Vignette */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id={`iso-grid-${uid}`} patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
            <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="rgba(168, 145, 111, 0.24)" strokeWidth="0.75" />
          </pattern>
          <radialGradient id={`iso-fade-grad-${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="48%" stopColor="white" stopOpacity="0.88" />
            <stop offset="82%" stopColor="white" stopOpacity="0.28" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`iso-fade-mask-${uid}`}>
            <rect width="100%" height="100%" fill={`url(#iso-fade-grad-${uid})`} />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill={`url(#iso-grid-${uid})`} mask={`url(#iso-fade-mask-${uid})`} />
      </svg>

      <canvas
        ref={canvasRef}
        className="relative z-[1] block w-full h-full cursor-grab active:cursor-grabbing"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* Crisp Pill Callouts (Designed-to-Scale rounded badge markers) */}
      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
        {labels.map((item) => {
          const accent =
            item.tone === 'hit'
              ? '#62d26f'
              : item.tone === 'fault'
                ? '#ef6a61'
                : item.tone === 'warn'
                  ? '#e3ae3c'
                  : item.tone === 'flow'
                    ? '#5b9fe0'
                    : '#9699a3';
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
                style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
              />
              <span className="w-4 h-px shrink-0" style={{ background: 'rgba(255, 255, 255, 0.3)' }} />
              <span
                className="text-[11px] font-mono px-2 py-0.5 rounded-full border"
                style={{
                  background: 'rgba(14, 16, 21, 0.88)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#f2f3f5',
                }}
              >
                {item.text}
                {item.subtext && (
                  <span className="ml-1 text-[10px]" style={{ color: accent }}>
                    · {item.subtext}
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
