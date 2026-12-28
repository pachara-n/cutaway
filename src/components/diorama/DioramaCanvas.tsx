import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { COLOR_PALETTE, DioramaPill, DioramaTileGraphic, getTileBadgeY } from './tiles';
import { resolveDioramaLayout, sampleQuad, type Pt } from './layoutSolver';
import type { DioramaSceneSpec, ViewBoxTuple } from './types';

export interface DioramaCanvasProps {
  scene: DioramaSceneSpec;
  isPaused?: boolean;
  replayNonce?: number;
  transparent?: boolean;
  showIsoGrid?: boolean;
}

interface BurstItem {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface AnimSnapshot {
  viewBox: ViewBoxTuple;
  nodeProg: Record<string, number>;
  linkProg: Record<string, number>;
  packetPhase: number;
  bursts: BurstItem[];
  spotKeys: Record<string, number>;
}

const CAMERA_TWEEN_MS = 820;
const NODE_ENTER_MS = 680;
const LINK_DRAW_MS = 560;

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeBackOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const u = c - 1;
  return 1 + 2.35 * u * u * u + 1.35 * u * u;
}

function quadTangentAngle(p0: Pt, p1: Pt, p2: Pt, t: number): number {
  const u = Math.max(0, Math.min(1, t));
  const dx = 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x);
  const dy = 2 * (1 - u) * (p1.y - p0.y) + 2 * u * (p2.y - p1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

export function DioramaCanvas({
  scene,
  isPaused = false,
  replayNonce = 0,
  transparent = false,
  showIsoGrid = false,
}: DioramaCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const resolved = useMemo(() => resolveDioramaLayout(scene), [scene]);
  const safeViewBox = resolved.viewBox;
  const sceneRef = useRef({ scene: resolved, safeViewBox });
  sceneRef.current = { scene: resolved, safeViewBox };

  const [snap, setSnap] = useState<AnimSnapshot>(() => {
    const nodeProg: Record<string, number> = {};
    const spotKeys: Record<string, number> = {};
    for (const n of resolved.nodes) {
      nodeProg[n.id] = n.visible ? 1 : 0;
      spotKeys[n.id] = 0;
    }
    const linkProg: Record<string, number> = {};
    for (const l of resolved.links) {
      linkProg[l.id] = l.visible ? 1 : 0;
    }
    return {
      viewBox: safeViewBox,
      nodeProg,
      linkProg,
      packetPhase: 0,
      bursts: [],
      spotKeys,
    };
  });

  const animRef = useRef({
    camFrom: [...safeViewBox] as ViewBoxTuple,
    camTo: [...safeViewBox] as ViewBoxTuple,
    camCur: [...safeViewBox] as ViewBoxTuple,
    camStart: -9999,
    prevNodeVis: Object.fromEntries(resolved.nodes.map((n) => [n.id, n.visible])) as Record<string, boolean>,
    prevLinkVis: Object.fromEntries(resolved.links.map((l) => [l.id, l.visible])) as Record<string, boolean>,
    nodeStart: Object.fromEntries(resolved.nodes.map((n) => [n.id, n.visible ? -9999 : 0])) as Record<string, number>,
    linkStart: Object.fromEntries(resolved.links.map((l) => [l.id, l.visible ? -9999 : 0])) as Record<string, number>,
    spotKeys: Object.fromEntries(resolved.nodes.map((n) => [n.id, 0])) as Record<string, number>,
    packetPhase: 0,
    lastHalf: 0,
    burstId: 1,
    bursts: [] as Array<BurstItem & { bornAt: number }>,
    prevReplay: replayNonce,
  });

  const visSig =
    safeViewBox.map((n) => Math.round(n)).join(',') +
    '|' +
    resolved.nodes.map((n) => `${n.id}:${n.visible ? 1 : 0}:${n.fault ? 1 : 0}`).join(',') +
    '|' +
    resolved.links.map((l) => `${l.id}:${l.visible ? 1 : 0}`).join(',');

  useEffect(() => {
    const { scene: curScene, safeViewBox: targetVb } = sceneRef.current;
    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';

    const now = performance.now();
    const s = animRef.current;
    const isReplay = replayNonce !== s.prevReplay;
    s.prevReplay = replayNonce;

    if (reduced) {
      s.camFrom = [...targetVb] as ViewBoxTuple;
      s.camTo = [...targetVb] as ViewBoxTuple;
      s.camCur = [...targetVb] as ViewBoxTuple;
      s.camStart = now - CAMERA_TWEEN_MS;
      const nodeProg: Record<string, number> = {};
      const linkProg: Record<string, number> = {};
      for (const n of curScene.nodes) {
        s.prevNodeVis[n.id] = n.visible;
        nodeProg[n.id] = n.visible ? 1 : 0;
      }
      for (const l of curScene.links) {
        s.prevLinkVis[l.id] = l.visible;
        linkProg[l.id] = l.visible ? 1 : 0;
      }
      setSnap({
        viewBox: targetVb,
        nodeProg,
        linkProg,
        packetPhase: 0.35,
        bursts: [],
        spotKeys: { ...s.spotKeys },
      });
      return;
    }

    const camChanged = targetVb.some((v, i) => Math.abs(v - s.camTo[i]!) > 0.5);
    if (camChanged) {
      s.camFrom = [...s.camCur] as ViewBoxTuple;
      s.camTo = [...targetVb] as ViewBoxTuple;
      s.camStart = now;
    }

    let enterIdx = 0;
    for (const n of curScene.nodes) {
      const wasVis = Boolean(s.prevNodeVis[n.id]);
      if ((!wasVis && n.visible) || (isReplay && n.visible)) {
        s.nodeStart[n.id] = now + enterIdx * 120;
        s.spotKeys[n.id] = (s.spotKeys[n.id] ?? 0) + 1;
        enterIdx += 1;
      } else if (!n.visible) {
        s.nodeStart[n.id] = 0;
      }
      s.prevNodeVis[n.id] = n.visible;
    }

    let linkEnterIdx = 0;
    const baseLinkDelay = enterIdx > 0 ? Math.min(440, 260 + (enterIdx - 1) * 90) : 60;
    for (const l of curScene.links) {
      const wasVis = Boolean(s.prevLinkVis[l.id]);
      if ((!wasVis && l.visible) || (isReplay && l.visible)) {
        s.linkStart[l.id] = now + baseLinkDelay + linkEnterIdx * 90;
        linkEnterIdx += 1;
      } else if (!l.visible) {
        s.linkStart[l.id] = 0;
      }
      s.prevLinkVis[l.id] = l.visible;
    }

    if (enterIdx > 0 || linkEnterIdx > 0 || isReplay) {
      s.packetPhase = 0;
      s.lastHalf = 0;
      s.bursts = [];
    }
  }, [visSig, replayNonce]);

  useEffect(() => {
    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';
    if (reduced) return;

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      const { scene: curScene } = sceneRef.current;
      const s = animRef.current;

      const camT = Math.min(1, Math.max(0, (now - s.camStart) / CAMERA_TWEEN_MS));
      const camE = easeInOutCubic(camT);
      s.camCur = [
        s.camFrom[0] + (s.camTo[0] - s.camFrom[0]) * camE,
        s.camFrom[1] + (s.camTo[1] - s.camFrom[1]) * camE,
        s.camFrom[2] + (s.camTo[2] - s.camFrom[2]) * camE,
        s.camFrom[3] + (s.camTo[3] - s.camFrom[3]) * camE,
      ];

      const nodeProg: Record<string, number> = {};
      for (const n of curScene.nodes) {
        if (!n.visible) {
          nodeProg[n.id] = 0;
        } else {
          const st = s.nodeStart[n.id] ?? -9999;
          nodeProg[n.id] = st < 0 ? 1 : Math.max(0, Math.min(1, (now - st) / NODE_ENTER_MS));
        }
      }

      const linkProg: Record<string, number> = {};
      let allVisibleLinksSettled = true;
      for (const l of curScene.links) {
        if (!l.visible) {
          linkProg[l.id] = 0;
        } else {
          const st = s.linkStart[l.id] ?? -9999;
          const p = st < 0 ? 1 : easeInOutCubic(Math.max(0, Math.min(1, (now - st) / LINK_DRAW_MS)));
          linkProg[l.id] = p;
          if (p < 0.99) allVisibleLinksSettled = false;
        }
      }

      if (!isPaused && allVisibleLinksSettled) {
        const nextPhase = (s.packetPhase + dt * 0.36) % 1;
        const half = nextPhase < 0.5 ? 0 : 1;
        if (half !== s.lastHalf) {
          s.lastHalf = half;
          for (const l of curScene.links) {
            if (!l.visible || l.fault || l.dimmed || !l.packet || l.packet.mode === 'none') continue;
            const outColor = l.packet.outboundColor ?? '#fbbf24';
            const retColor = l.packet.returnColor ?? '#2dd4bf';
            if (l.packet.mode === 'bounce') {
              const target = half === 1 ? l.to : l.from;
              s.bursts.push({
                id: s.burstId++,
                x: target.x,
                y: target.y,
                color: half === 1 ? outColor : retColor,
                bornAt: now,
              });
            } else if (l.packet.mode === 'forward' && half === 0) {
              s.bursts.push({
                id: s.burstId++,
                x: l.to.x,
                y: l.to.y,
                color: outColor,
                bornAt: now,
              });
            }
          }
        }
        s.packetPhase = nextPhase;
      }

      s.bursts = s.bursts.filter((b) => now - b.bornAt < 460);

      setSnap({
        viewBox: s.camCur,
        nodeProg,
        linkProg,
        packetPhase: s.packetPhase,
        bursts: s.bursts.map(({ id, x, y, color }) => ({ id, x, y, color })),
        spotKeys: { ...s.spotKeys },
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused]);

  const vbString = snap.viewBox.map((v) => v.toFixed(1)).join(' ');
  const isOutbound = snap.packetPhase < 0.5;
  const bounceT = isOutbound ? snap.packetPhase * 2 : (1 - snap.packetPhase) * 2;
  const pillReveal = (draw: number) => Math.max(0, Math.min(1, (draw - 0.58) / 0.42));

  // True Painter's Algorithm sorting (back-to-front by Y) for isometric 3D tiles
  const sortedVisibleNodes = useMemo(
    () =>
      resolved.nodes
        .filter((n) => n.visible && (snap.nodeProg[n.id] ?? 0) > 0.01)
        .sort((a, b) => a.y - b.y),
    [resolved.nodes, snap.nodeProg]
  );

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none p-2"
      style={{ background: transparent ? 'transparent' : 'var(--diorama-bg)' }}
    >
      {showIsoGrid && (
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
          style={{ opacity: 0.55 }}
        >
          <defs>
            <pattern id={`iso-grid-${uid}`} width="64" height="37" patternUnits="userSpaceOnUse">
              <path
                d="M 0 18.5 L 32 0 L 64 18.5 L 32 37 Z"
                fill="none"
                stroke="var(--hero-iso-stroke)"
                strokeWidth="0.8"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#iso-grid-${uid})`} />
        </svg>
      )}
      <svg
        viewBox={vbString}
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 w-full h-full max-w-[960px] max-h-[520px]"
        role="img"
        aria-label={resolved.ariaLabel}
      >
        <defs>
          {(Object.keys(COLOR_PALETTE) as Array<keyof typeof COLOR_PALETTE>).map((c) => (
            <radialGradient key={c} id={`glow-${c}-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={COLOR_PALETTE[c].glow} style={{ stopOpacity: 'var(--diorama-glow-opacity)' }} />
              <stop offset="100%" stopColor={COLOR_PALETTE[c].glow} stopOpacity="0" />
            </radialGradient>
          ))}

          {resolved.links.map((l) => {
            if (!l.dashed) return null;
            const ctrl = l.resolvedControl;
            const draw = snap.linkProg[l.id] ?? 0;
            return (
              <mask key={`mask-${l.id}`} id={`mask-${l.id}-${uid}`}>
                <path
                  d={`M ${l.from.x} ${l.from.y} Q ${ctrl.x} ${ctrl.y} ${l.to.x} ${l.to.y}`}
                  fill="none"
                  stroke="white"
                  strokeWidth="12"
                  pathLength={100}
                  strokeDasharray="100 100"
                  strokeDashoffset={100 * (1 - draw)}
                />
              </mask>
            );
          })}
        </defs>

        {/* ==================== LAYER 1: FLOOR GLOWS, SHADOWS & SPOTLIGHTS ==================== */}
        {sortedVisibleNodes.map((n) => {
          const p = snap.nodeProg[n.id] ?? 0;
          const sc = n.scale ?? 1;
          const glowKey = n.fault ? 'rose' : n.color;
          const pal = n.fault ? COLOR_PALETTE.rose : COLOR_PALETTE[n.color];
          const op = easeOutCubic(p) * (n.dimmed ? 0.34 : 1);
          const spotKey = snap.spotKeys[n.id] ?? 0;

          return (
            <g key={`floor-${n.id}`} transform={`translate(${n.x}, ${n.y}) scale(${sc})`} opacity={op}>
              <ellipse cx="0" cy="18" rx="96" ry="50" fill={`url(#glow-${glowKey}-${uid})`} />
              {spotKey > 0 && (
                <ellipse
                  key={`spot-${n.id}-${spotKey}`}
                  cx="0"
                  cy="38"
                  rx="68"
                  ry="28"
                  fill="none"
                  style={{ stroke: pal.linkColor }}
                  strokeWidth="2"
                  className="anim-floor-spot"
                />
              )}
              <ellipse cx="0" cy="38" rx="60" ry="24" style={{ fill: 'var(--diorama-shadow)' }} />
            </g>
          );
        })}

        {/* ==================== LAYER 2: CONNECTOR CURVES, PACKETS & BURSTS ==================== */}
        {resolved.links.map((l) => {
          const draw = snap.linkProg[l.id] ?? 0;
          if (!l.visible || draw <= 0.01) return null;
          const ctrl = l.resolvedControl;
          const d = `M ${l.from.x} ${l.from.y} Q ${ctrl.x} ${ctrl.y} ${l.to.x} ${l.to.y}`;
          const strokeColor = l.fault ? 'var(--diorama-link-rose)' : COLOR_PALETTE[l.color].linkColor;
          const angle = quadTangentAngle(l.from, ctrl, l.to, 0.98);
          const speed = l.packet?.speed ?? 1;
          const fwdT = (snap.packetPhase * speed) % 1;
          const packetPos =
            l.packet?.mode === 'bounce'
              ? sampleQuad(l.from, ctrl, l.to, bounceT)
              : sampleQuad(l.from, ctrl, l.to, fwdT);
          const packetFill =
            l.packet?.mode === 'bounce'
              ? isOutbound
                ? l.packet.outboundColor ?? '#fbbf24'
                : l.packet.returnColor ?? '#2dd4bf'
              : l.packet?.outboundColor ?? '#fbbf24';

          return (
            <g key={`path-${l.id}`} opacity={l.dimmed ? 0.42 : 1}>
              <path
                d={d}
                fill="none"
                stroke={strokeColor}
                strokeWidth={l.dimmed ? 1.8 : 2.6}
                strokeLinecap="round"
                strokeDasharray={l.dashed ? '6 6' : '100 100'}
                strokeDashoffset={l.dashed ? 0 : 100 * (1 - draw)}
                pathLength={l.dashed ? undefined : 100}
                mask={l.dashed ? `url(#mask-${l.id}-${uid})` : undefined}
              />

              {l.arrow !== false && draw > 0.94 && (
                <g transform={`translate(${l.to.x}, ${l.to.y}) rotate(${angle.toFixed(2)})`}>
                  <polygon points="0,0 -10,-4.5 -10,4.5" fill={strokeColor} />
                </g>
              )}

              {l.packet && l.packet.mode !== 'none' && !l.fault && !l.dimmed && draw >= 0.99 && (
                <circle
                  cx={packetPos.x}
                  cy={packetPos.y}
                  r="5.6"
                  fill={packetFill}
                  style={{ stroke: 'var(--diorama-halo)' }}
                  strokeWidth="1.6"
                />
              )}
            </g>
          );
        })}

        {snap.bursts.map((b) => (
          <circle
            key={b.id}
            cx={b.x}
            cy={b.y}
            r="8.5"
            fill="none"
            stroke={b.color}
            strokeWidth="2.1"
            className="anim-fx-pop"
          />
        ))}

        {/* ==================== LAYER 3: 2.5D ISOMETRIC TILES (Y-SORTED) ==================== */}
        {sortedVisibleNodes.map((n) => {
          const p = snap.nodeProg[n.id] ?? 0;
          const lift = (1 - easeBackOut(p)) * 102;
          const op = easeOutCubic(p) * (n.dimmed ? 0.34 : 1);
          const sc = n.scale ?? 1;

          return (
            <g key={`tile-${n.id}`} transform={`translate(${n.x}, ${n.y}) scale(${sc})`} opacity={op}>
              <g transform={`translate(0, ${-lift})`}>
                <DioramaTileGraphic node={n} />
              </g>
            </g>
          );
        })}

        {/* ==================== LAYER 4: FOREGROUND LABELS, BADGES & PILLS (TOP Z-INDEX) ==================== */}

        {/* 4A. Link Pills (Collision-resolved & cleanly above arrows and tiles!) */}
        {resolved.links.map((l) => {
          const draw = snap.linkProg[l.id] ?? 0;
          if (!l.visible || !l.label || !l.pillPos || draw <= 0.01) return null;
          return (
            <DioramaPill
              key={`pill-${l.id}`}
              x={l.pillPos.x}
              y={l.pillPos.y}
              text={l.label}
              tone={l.fault ? 'fault' : l.labelTone ?? 'neutral'}
              opacity={pillReveal(draw) * (l.dimmed ? 0.55 : 1)}
            />
          );
        })}

        {/* 4B. Node Top Badges & Bottom Typography with Crisp Dark Halo */}
        {sortedVisibleNodes.map((n) => {
          const p = snap.nodeProg[n.id] ?? 0;
          const lift = (1 - easeBackOut(p)) * 102;
          const op = easeOutCubic(p) * (n.dimmed ? 0.45 : 1);
          const sc = n.scale ?? 1;
          const pal = n.fault ? COLOR_PALETTE.rose : COLOR_PALETTE[n.color];
          const badgeY = getTileBadgeY(n);

          return (
            <g key={`lbl-${n.id}`} transform={`translate(${n.x}, ${n.y}) scale(${sc})`} opacity={op}>
              <g transform={`translate(0, ${-lift})`}>
                {n.badge && (
                  <DioramaPill
                    x={0}
                    y={badgeY}
                    text={n.badge}
                    tone={n.fault ? 'fault' : n.badgeTone ?? 'teal'}
                  />
                )}

                <text
                  x="0"
                  y="62"
                  textAnchor="middle"
                  style={{ fill: pal.text, stroke: 'var(--diorama-halo)' }}
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, Anuphan, sans-serif"
                >
                  {n.label}
                </text>
                {n.sublabel && (
                  <text
                    x="0"
                    y="78"
                    textAnchor="middle"
                    style={{ fill: 'var(--diorama-sublabel)', stroke: 'var(--diorama-halo)' }}
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontSize="11"
                    fontWeight="500"
                    fontFamily="JetBrains Mono, Anuphan, sans-serif"
                  >
                    {n.sublabel}
                  </text>
                )}
              </g>
            </g>
          );
        })}

        {/* 4C. Floating Scene Annotations */}
        {resolved.annotations.map((ann) =>
          ann.visible ? (
            <DioramaPill key={ann.id} x={ann.x} y={ann.y} text={ann.text} tone={ann.tone ?? 'neutral'} />
          ) : null
        )}
      </svg>
    </div>
  );
}
