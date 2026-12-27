import { useEffect, useId, useRef, useState } from 'react';
import { COLOR_PALETTE, DioramaPill, DioramaTileGraphic } from './tiles';
import type { DioramaLinkSpec, DioramaSceneSpec, ViewBoxTuple } from './types';

export interface DioramaCanvasProps {
  scene: DioramaSceneSpec;
  isPaused?: boolean;
  replayNonce?: number;
}

interface Pt {
  x: number;
  y: number;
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

function autoControlPoint(from: Pt, to: Pt): Pt {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(34, len * 0.12);
  return { x: mx - (dy / len) * bend * 0.45, y: my + (dx / len) * bend * 0.45 };
}

function sampleQuad(p0: Pt, p1: Pt, p2: Pt, t: number): Pt {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  };
}

function quadTangentAngle(p0: Pt, p1: Pt, p2: Pt, t: number): number {
  const u = Math.max(0, Math.min(1, t));
  const dx = 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x);
  const dy = 2 * (1 - u) * (p1.y - p0.y) + 2 * u * (p2.y - p1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

function getLinkControl(link: DioramaLinkSpec): Pt {
  return link.control ?? autoControlPoint(link.from, link.to);
}

export function DioramaCanvas({
  scene,
  isPaused = false,
  replayNonce = 0,
}: DioramaCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const sceneRef = useRef(scene);
  sceneRef.current = scene;

  const [snap, setSnap] = useState<AnimSnapshot>(() => {
    const nodeProg: Record<string, number> = {};
    const spotKeys: Record<string, number> = {};
    for (const n of scene.nodes) {
      nodeProg[n.id] = n.visible ? 1 : 0;
      spotKeys[n.id] = 0;
    }
    const linkProg: Record<string, number> = {};
    for (const l of scene.links) {
      linkProg[l.id] = l.visible ? 1 : 0;
    }
    return {
      viewBox: scene.viewBox,
      nodeProg,
      linkProg,
      packetPhase: 0,
      bursts: [],
      spotKeys,
    };
  });

  const animRef = useRef({
    camFrom: [...scene.viewBox] as ViewBoxTuple,
    camTo: [...scene.viewBox] as ViewBoxTuple,
    camCur: [...scene.viewBox] as ViewBoxTuple,
    camStart: -9999,
    prevNodeVis: Object.fromEntries(scene.nodes.map((n) => [n.id, n.visible])) as Record<string, boolean>,
    prevLinkVis: Object.fromEntries(scene.links.map((l) => [l.id, l.visible])) as Record<string, boolean>,
    nodeStart: Object.fromEntries(scene.nodes.map((n) => [n.id, n.visible ? -9999 : 0])) as Record<string, number>,
    linkStart: Object.fromEntries(scene.links.map((l) => [l.id, l.visible ? -9999 : 0])) as Record<string, number>,
    spotKeys: Object.fromEntries(scene.nodes.map((n) => [n.id, 0])) as Record<string, number>,
    packetPhase: 0,
    lastHalf: 0,
    burstId: 1,
    bursts: [] as Array<BurstItem & { bornAt: number }>,
    prevReplay: replayNonce,
  });

  // Fingerprint visibility + viewBox changes to trigger Designed-to-Scale choreography
  const visSig =
    scene.viewBox.join(',') +
    '|' +
    scene.nodes.map((n) => `${n.id}:${n.visible ? 1 : 0}:${n.fault ? 1 : 0}`).join(',') +
    '|' +
    scene.links.map((l) => `${l.id}:${l.visible ? 1 : 0}`).join(',');

  useEffect(() => {
    const curScene = sceneRef.current;
    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';

    const now = performance.now();
    const s = animRef.current;
    const isReplay = replayNonce !== s.prevReplay;
    s.prevReplay = replayNonce;

    if (reduced) {
      s.camFrom = [...curScene.viewBox] as ViewBoxTuple;
      s.camTo = [...curScene.viewBox] as ViewBoxTuple;
      s.camCur = [...curScene.viewBox] as ViewBoxTuple;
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
        viewBox: curScene.viewBox,
        nodeProg,
        linkProg,
        packetPhase: 0.35,
        bursts: [],
        spotKeys: { ...s.spotKeys },
      });
      return;
    }

    const camChanged = curScene.viewBox.some((v, i) => Math.abs(v - s.camTo[i]!) > 0.5);
    if (camChanged) {
      s.camFrom = [...s.camCur] as ViewBoxTuple;
      s.camTo = [...curScene.viewBox] as ViewBoxTuple;
      s.camStart = now;
    }

    // Staggered spring drop-in for newly visible nodes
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

    // Sequential draw-in for newly visible links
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

  // Single 60fps requestAnimationFrame driver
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
      const curScene = sceneRef.current;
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

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      style={{ background: '#0b0d12' }}
    >
      <svg
        viewBox={vbString}
        className="w-full h-full max-w-[960px] max-h-[500px]"
        role="img"
        aria-label={scene.ariaLabel}
      >
        <defs>
          {(Object.keys(COLOR_PALETTE) as Array<keyof typeof COLOR_PALETTE>).map((c) => (
            <radialGradient key={c} id={`glow-${c}-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={COLOR_PALETTE[c].glow} stopOpacity="0.28" />
              <stop offset="100%" stopColor={COLOR_PALETTE[c].glow} stopOpacity="0" />
            </radialGradient>
          ))}

          {scene.links.map((l) => {
            if (!l.dashed) return null;
            const ctrl = getLinkControl(l);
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

        {/* Ambient Floor Glow Pools */}
        {scene.nodes.map((n) => {
          const p = snap.nodeProg[n.id] ?? 0;
          if (!n.visible || p <= 0.01) return null;
          const glowKey = n.fault ? 'rose' : n.color;
          return (
            <ellipse
              key={`glow-${n.id}`}
              cx={n.x}
              cy={n.y + 18}
              rx={98 * (n.scale ?? 1)}
              ry={52 * (n.scale ?? 1)}
              fill={`url(#glow-${glowKey}-${uid})`}
              opacity={easeOutCubic(p) * (n.dimmed ? 0.35 : 1)}
            />
          );
        })}

        {/* Sequential Draw-In Connector Links */}
        {scene.links.map((l) => {
          const draw = snap.linkProg[l.id] ?? 0;
          if (!l.visible || draw <= 0.01) return null;
          const ctrl = getLinkControl(l);
          const d = `M ${l.from.x} ${l.from.y} Q ${ctrl.x} ${ctrl.y} ${l.to.x} ${l.to.y}`;
          const strokeColor = l.fault ? '#fb7185' : COLOR_PALETTE[l.color].glow;
          const mid = sampleQuad(l.from, ctrl, l.to, 0.5);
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
            <g key={l.id} opacity={l.dimmed ? 0.42 : 1}>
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
                <g transform={`translate(${l.to.x}, ${l.to.y}) rotate(${angle})`}>
                  <polygon points="0,0 -10,-4.5 -10,4.5" fill={strokeColor} />
                </g>
              )}

              {l.packet && l.packet.mode !== 'none' && !l.fault && !l.dimmed && draw >= 0.99 && (
                <circle
                  cx={packetPos.x}
                  cy={packetPos.y}
                  r="5.6"
                  fill={packetFill}
                  stroke="#0b0d12"
                  strokeWidth="1.6"
                />
              )}

              {l.label && (
                <DioramaPill
                  x={mid.x}
                  y={mid.y - 2}
                  text={l.label}
                  tone={l.fault ? 'fault' : l.labelTone ?? 'neutral'}
                  opacity={pillReveal(draw)}
                />
              )}
            </g>
          );
        })}

        {/* Arrival Burst Rings */}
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

        {/* 2.5D Isometric Diorama Nodes (Pinned Shadows + Spring Overshoot Drop-In) */}
        {scene.nodes.map((n) => {
          const p = snap.nodeProg[n.id] ?? 0;
          if (!n.visible || p <= 0.01) return null;
          const lift = (1 - easeBackOut(p)) * 102;
          const op = easeOutCubic(p) * (n.dimmed ? 0.34 : 1);
          const sc = n.scale ?? 1;
          const pal = n.fault ? COLOR_PALETTE.rose : COLOR_PALETTE[n.color];
          const spotKey = snap.spotKeys[n.id] ?? 0;

          return (
            <g key={n.id} transform={`translate(${n.x}, ${n.y}) scale(${sc})`} opacity={op}>
              {spotKey > 0 && (
                <ellipse
                  key={`spot-${n.id}-${spotKey}`}
                  cx="0"
                  cy="38"
                  rx="68"
                  ry="28"
                  fill="none"
                  stroke={pal.glow}
                  strokeWidth="2"
                  className="anim-floor-spot"
                />
              )}

              {/* Pinned Floor Shadow */}
              <ellipse cx="0" cy="38" rx="60" ry="24" fill="rgba(0,0,0,0.46)" />

              {/* Spring-Animated 2.5D Tile */}
              <g transform={`translate(0, ${-lift})`}>
                <DioramaTileGraphic node={n} />

                {n.badge && (
                  <DioramaPill
                    x={0}
                    y={-82}
                    text={n.badge}
                    tone={n.fault ? 'fault' : n.badgeTone ?? 'teal'}
                  />
                )}

                <text
                  x="0"
                  y="62"
                  textAnchor="middle"
                  fill={pal.text}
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
                    fill="#94a0b5"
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

        {/* Floating Scene Annotations */}
        {(scene.annotations ?? []).map((ann) =>
          ann.visible ? (
            <DioramaPill key={ann.id} x={ann.x} y={ann.y} text={ann.text} tone={ann.tone ?? 'neutral'} />
          ) : null
        )}
      </svg>
    </div>
  );
}
