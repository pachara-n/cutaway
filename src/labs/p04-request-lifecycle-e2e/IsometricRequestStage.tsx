import { useEffect, useId, useRef, useState } from 'react';
import type { FaultMode } from './logic';

export interface IsometricRequestStageProps {
  stepIdx: number;
  fault: FaultMode;
  isPaused: boolean;
  replayNonce: number;
}

interface Pt {
  x: number;
  y: number;
}

type ViewBoxTuple = [number, number, number, number];
type NodeKey = 'laptop' | 'dns' | 'server' | 'db';
type LinkKey = 'dns' | 'dnsSrv' | 'main' | 'db';

interface ArrivalBurst {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface FrameState {
  viewBox: ViewBoxTuple;
  nodeProg: Record<NodeKey, number>;
  linkProg: Record<LinkKey, number>;
  packetPhase: number;
  bursts: ArrivalBurst[];
  spotKeys: Record<NodeKey, number>;
}

/** Exact Designed-to-Scale easing curves */
function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/** Overshoot spring drop-in: Df.back(t) = 1 + 2.35*(t-1)^3 + 1.35*(t-1)^2 */
function easeBackOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const u = c - 1;
  return 1 + 2.35 * u * u * u + 1.35 * u * u;
}

/** Quadratic Bezier sampling for smooth constant-feel packet flight */
function sampleQuad(p0: Pt, p1: Pt, p2: Pt, t: number): Pt {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  };
}

/** Smooth 2-segment curve sampling for main Laptop <-> Server route */
function sampleMainRoute(t: number): Pt {
  const u = Math.max(0, Math.min(1, t));
  if (u < 0.65) {
    return sampleQuad({ x: 242, y: 306 }, { x: 342, y: 362 }, { x: 438, y: 326 }, u / 0.65);
  }
  const s = (u - 0.65) / 0.35;
  return {
    x: 438 + (536 - 438) * s,
    y: 326 + (274 - 326) * s,
  };
}

function targetViewBoxForStep(stepIdx: number): ViewBoxTuple {
  if (stepIdx <= 0) return [42, 118, 300, 255];
  if (stepIdx === 1) return [52, 46, 470, 355];
  if (stepIdx === 2) return [50, 36, 615, 390];
  return [46, 36, 765, 395];
}

/** Floating dark frosted pill badge for diorama labels */
function DioramaPill({
  x,
  y,
  text,
  tone = 'neutral',
  opacity = 1,
}: {
  x: number;
  y: number;
  text: string;
  tone?: 'neutral' | 'fault' | 'teal' | 'amber';
  opacity?: number;
}) {
  if (opacity <= 0.01) return null;
  const width = Math.max(88, text.length * 7.6 + 26);
  const bg =
    tone === 'fault'
      ? 'var(--diorama-pill-fault-bg)'
      : tone === 'teal'
        ? 'var(--diorama-pill-teal-bg)'
        : tone === 'amber'
          ? 'var(--diorama-pill-amber-bg)'
          : 'var(--diorama-pill-neutral-bg)';
  const border =
    tone === 'fault'
      ? 'var(--diorama-pill-fault-border)'
      : tone === 'teal'
        ? 'var(--diorama-pill-teal-border)'
        : tone === 'amber'
          ? 'var(--diorama-pill-amber-border)'
          : 'var(--diorama-pill-neutral-border)';
  const fg =
    tone === 'fault'
      ? 'var(--diorama-pill-fault-fg)'
      : tone === 'teal'
        ? 'var(--diorama-pill-teal-fg)'
        : tone === 'amber'
          ? 'var(--diorama-pill-amber-fg)'
          : 'var(--diorama-pill-neutral-fg)';

  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      <rect x={-width / 2} y={-14} width={width} height={28} rx={9} style={{ fill: bg, stroke: border }} strokeWidth="1.2" />
      <text
        x="0"
        y="4.5"
        textAnchor="middle"
        style={{ fill: fg }}
        fontSize="12"
        fontWeight="600"
        fontFamily="JetBrains Mono, Anuphan, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

const NODE_ENTER_MS = 680;
const LINK_DRAW_MS = 560;
const CAMERA_TWEEN_MS = 820;

export function IsometricRequestStage({
  stepIdx,
  fault,
  isPaused,
  replayNonce,
}: IsometricRequestStageProps) {
  const uid = useId().replace(/:/g, '');

  const showDns = stepIdx >= 1;
  const showServer = stepIdx >= 2;
  const showDb = stepIdx >= 3;
  const showLoadedScreen = stepIdx >= 3 && fault === 'healthy';

  const dnsBroken = fault === 'dns_fail';
  const tlsBroken = fault === 'tls_expired';
  const serverBroken = fault === 'bad_gateway_502';
  const dbBroken = fault === 'db_timeout_504';

  const [frame, setFrame] = useState<FrameState>(() => ({
    viewBox: targetViewBoxForStep(stepIdx),
    nodeProg: {
      laptop: 1,
      dns: showDns ? 1 : 0,
      server: showServer ? 1 : 0,
      db: showDb ? 1 : 0,
    },
    linkProg: {
      dns: showDns ? 1 : 0,
      dnsSrv: showServer ? 1 : 0,
      main: showServer ? 1 : 0,
      db: showDb ? 1 : 0,
    },
    packetPhase: 0,
    bursts: [],
    spotKeys: { laptop: 0, dns: 0, server: 0, db: 0 },
  }));

  // Mutable animation choreography state (driven at 60fps in a single rAF loop)
  const animRef = useRef({
    camFrom: targetViewBoxForStep(stepIdx) as ViewBoxTuple,
    camTo: targetViewBoxForStep(stepIdx) as ViewBoxTuple,
    camCur: targetViewBoxForStep(stepIdx) as ViewBoxTuple,
    camStart: 0,
    prevVisible: { laptop: true, dns: showDns, server: showServer, db: showDb } as Record<NodeKey, boolean>,
    nodeStart: { laptop: -9999, dns: showDns ? -9999 : 0, server: showServer ? -9999 : 0, db: showDb ? -9999 : 0 } as Record<NodeKey, number>,
    linkStart: { dns: showDns ? -9999 : 0, dnsSrv: showServer ? -9999 : 0, main: showServer ? -9999 : 0, db: showDb ? -9999 : 0 } as Record<LinkKey, number>,
    spotKeys: { laptop: 0, dns: 0, server: 0, db: 0 } as Record<NodeKey, number>,
    packetPhase: 0,
    lastPhaseHalf: 0,
    burstId: 1,
    bursts: [] as Array<ArrivalBurst & { bornAt: number }>,
    prevReplayNonce: replayNonce,
    prevFault: fault,
  });

  // Trigger camera tween + staggered node spring drop-in + sequential arrow draw-in on step/fault/replay changes
  useEffect(() => {
    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';

    const now = performance.now();
    const s = animRef.current;
    const desiredVisible: Record<NodeKey, boolean> = {
      laptop: true,
      dns: showDns,
      server: showServer,
      db: showDb,
    };

    const nextCam = targetViewBoxForStep(stepIdx);
    const camChanged = nextCam.some((v, i) => Math.abs(v - s.camTo[i]!) > 0.5);
    const isReplay = replayNonce !== s.prevReplayNonce;
    const isFaultChange = fault !== s.prevFault;
    s.prevReplayNonce = replayNonce;
    s.prevFault = fault;

    if (reduced) {
      s.camFrom = nextCam;
      s.camTo = nextCam;
      s.camCur = nextCam;
      s.camStart = now - CAMERA_TWEEN_MS;
      s.prevVisible = desiredVisible;
      setFrame({
        viewBox: nextCam,
        nodeProg: {
          laptop: 1,
          dns: showDns ? 1 : 0,
          server: showServer ? 1 : 0,
          db: showDb ? 1 : 0,
        },
        linkProg: {
          dns: showDns ? 1 : 0,
          dnsSrv: showServer ? 1 : 0,
          main: showServer ? 1 : 0,
          db: showDb ? 1 : 0,
        },
        packetPhase: 0.35,
        bursts: [],
        spotKeys: { ...s.spotKeys },
      });
      return;
    }

    if (camChanged) {
      s.camFrom = [...s.camCur] as ViewBoxTuple;
      s.camTo = nextCam;
      s.camStart = now;
    }

    // Staggered spring drop-in for newly entering nodes (130ms apart)
    let enterIdx = 0;
    const keys: NodeKey[] = ['laptop', 'dns', 'server', 'db'];
    for (const k of keys) {
      const wasVis = s.prevVisible[k];
      const nowVis = desiredVisible[k];
      if (!wasVis && nowVis) {
        const start = now + enterIdx * 130;
        s.nodeStart[k] = start;
        s.spotKeys[k] += 1;
        // Start drawing the incoming link right as the tile lands (~440ms into 680ms drop)
        if (k === 'dns') s.linkStart.dns = start + 420;
        if (k === 'server') {
          s.linkStart.dnsSrv = start + 380;
          s.linkStart.main = start + 470;
        }
        if (k === 'db') s.linkStart.db = start + 420;
        enterIdx++;
      } else if (!nowVis) {
        s.nodeStart[k] = 0;
        if (k === 'dns') s.linkStart.dns = 0;
        if (k === 'server') {
          s.linkStart.dnsSrv = 0;
          s.linkStart.main = 0;
        }
        if (k === 'db') s.linkStart.db = 0;
      }
    }

    // Replay re-triggers the hero element for the current step cleanly
    if (isReplay) {
      s.packetPhase = 0;
      s.bursts = [];
      if (stepIdx === 0) {
        s.nodeStart.laptop = now;
        s.spotKeys.laptop += 1;
      } else if (stepIdx === 1) {
        s.nodeStart.dns = now;
        s.spotKeys.dns += 1;
        s.linkStart.dns = now + 420;
      } else if (stepIdx === 2) {
        s.nodeStart.server = now;
        s.spotKeys.server += 1;
        s.linkStart.dnsSrv = now + 380;
        s.linkStart.main = now + 470;
      } else {
        s.nodeStart.db = now;
        s.spotKeys.db += 1;
        s.linkStart.main = now + 220;
        s.linkStart.db = now + 420;
      }
    }

    if (isFaultChange) {
      s.packetPhase = 0;
      s.bursts = [];
      if (fault === 'dns_fail') s.spotKeys.dns += 1;
      if (fault === 'bad_gateway_502') s.spotKeys.server += 1;
      if (fault === 'db_timeout_504') s.spotKeys.db += 1;
    }

    s.prevVisible = desiredVisible;
    // Clear packets momentarily on step change so they respawn cleanly after arrows finish drawing
    s.packetPhase = 0;
    s.lastPhaseHalf = 0;
  }, [stepIdx, fault, replayNonce, showDns, showServer, showDb]);

  // Single 60fps requestAnimationFrame loop driving camera, spring drop-ins, arrow draw-ins, packets & arrival bursts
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
      const s = animRef.current;

      // 1. Camera viewBox tween (820ms cubic in-out)
      const camT = Math.min(1, (now - s.camStart) / CAMERA_TWEEN_MS);
      const camE = easeInOutCubic(camT);
      s.camCur = [
        s.camFrom[0] + (s.camTo[0] - s.camFrom[0]) * camE,
        s.camFrom[1] + (s.camTo[1] - s.camFrom[1]) * camE,
        s.camFrom[2] + (s.camTo[2] - s.camFrom[2]) * camE,
        s.camFrom[3] + (s.camTo[3] - s.camFrom[3]) * camE,
      ];

      // 2. Node spring drop-in progress (680ms)
      const calcNode = (k: NodeKey, vis: boolean) => {
        if (!vis) return 0;
        if (s.nodeStart[k] < 0) return 1;
        return Math.max(0, Math.min(1, (now - s.nodeStart[k]) / NODE_ENTER_MS));
      };
      const nodeProg: Record<NodeKey, number> = {
        laptop: calcNode('laptop', true),
        dns: calcNode('dns', showDns),
        server: calcNode('server', showServer),
        db: calcNode('db', showDb),
      };

      // 3. Link sequential stroke-dashoffset draw-in progress (560ms cubic in-out)
      const calcLink = (k: LinkKey, vis: boolean) => {
        if (!vis) return 0;
        if (s.linkStart[k] < 0) return 1;
        return easeInOutCubic(Math.max(0, Math.min(1, (now - s.linkStart[k]) / LINK_DRAW_MS)));
      };
      const linkProg: Record<LinkKey, number> = {
        dns: calcLink('dns', showDns),
        dnsSrv: calcLink('dnsSrv', showServer && !dnsBroken),
        main: calcLink('main', showServer && !dnsBroken),
        db: calcLink('db', showDb && !dnsBroken && !tlsBroken && !serverBroken),
      };

      // 4. Advance bouncing packets ONLY after active arrows have settled
      const activeArrowSettled =
        (stepIdx === 1 && linkProg.dns >= 0.99) ||
        (stepIdx === 2 && linkProg.main >= 0.99) ||
        (stepIdx >= 3 && linkProg.main >= 0.99 && linkProg.db >= 0.99);

      if (!isPaused && activeArrowSettled) {
        const nextPhase = (s.packetPhase + dt * 0.34) % 1;
        const half = nextPhase < 0.5 ? 0 : 1;

        // Spawn crisp Arrival Burst Ring when a packet reaches its destination & reverses!
        if (half !== s.lastPhaseHalf) {
          s.lastPhaseHalf = half;
          if (stepIdx === 1 && !dnsBroken) {
            s.bursts.push({
              id: s.burstId++,
              x: half === 1 ? 375 : 245,
              y: half === 1 ? 178 : 242,
              color: half === 1 ? '#fbbf24' : '#2dd4bf',
              bornAt: now,
            });
          } else if (stepIdx >= 2 && !dnsBroken && !tlsBroken && !serverBroken) {
            s.bursts.push({
              id: s.burstId++,
              x: half === 1 ? 536 : 242,
              y: half === 1 ? 274 : 306,
              color: half === 1 ? '#fbbf24' : '#2dd4bf',
              bornAt: now,
            });
            if (stepIdx >= 3 && !dbBroken) {
              s.bursts.push({
                id: s.burstId++,
                x: half === 1 ? 704 : 608,
                y: half === 1 ? 280 : 278,
                color: half === 1 ? '#a78bfa' : '#2dd4bf',
                bornAt: now,
              });
            }
          }
        }
        s.packetPhase = nextPhase;
      }

      // Prune finished arrival bursts (> 480ms)
      s.bursts = s.bursts.filter((b) => now - b.bornAt < 480);

      setFrame({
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
  }, [isPaused, stepIdx, showDns, showServer, showDb, dnsBroken, tlsBroken, serverBroken, dbBroken]);

  // Compute spring drop-in lifts & opacities (shadows stay pinned to floor!)
  const tileLift = (p: number) => (1 - easeBackOut(p)) * 105;
  const tileOpacity = (p: number) => easeOutCubic(p);

  const p = frame.packetPhase;
  const isOutbound = p < 0.5;
  const legT = isOutbound ? p * 2 : (1 - p) * 2; // 0 -> 1 outbound, 1 -> 0 return

  const dnsPacket = sampleQuad({ x: 245, y: 242 }, { x: 305, y: 202 }, { x: 375, y: 178 }, legT);
  const mainPacket = sampleMainRoute(legT);
  const dbPacket = sampleQuad({ x: 608, y: 278 }, { x: 658, y: 310 }, { x: 704, y: 280 }, legT);

  const dnsLinkAlpha = frame.linkProg.dns;
  const mainLinkAlpha = frame.linkProg.main;
  const dbLinkAlpha = frame.linkProg.db;

  const pillReveal = (draw: number) => Math.max(0, Math.min(1, (draw - 0.58) / 0.42));

  const vbString = frame.viewBox.map((n) => n.toFixed(1)).join(' ');

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      style={{ background: 'var(--diorama-bg)' }}
    >
      <svg
        viewBox={vbString}
        className="w-full h-full max-w-[960px] max-h-[500px]"
        role="img"
        aria-label="แผนภาพ Diorama 2.5 มิติแสดงการเดินทางของคำขอจากเครื่องผู้ใช้ผ่านเสาสัญญาณ DNS, ตึก Web Server และคลังข้อมูล Database"
      >
        <defs>
          {/* Ambient Spotlight Glow Halos (Concept D plain matte stage — zero grid lines!) */}
          <radialGradient id={`glow-teal-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#14b8a6" style={{ stopOpacity: 'var(--diorama-glow-opacity)' }} />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-amber-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" style={{ stopOpacity: 'var(--diorama-glow-opacity)' }} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-blue-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" style={{ stopOpacity: 'var(--diorama-glow-opacity)' }} />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-violet-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a78bfa" style={{ stopOpacity: 'var(--diorama-glow-opacity)' }} />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-red-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fb7185" style={{ stopOpacity: 'var(--diorama-glow-opacity)' }} />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
          </radialGradient>

          {/* Marigold DNS Tower Gradients */}
          <linearGradient id={`dns-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id={`dns-side-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>

          {/* Cerulean Server Building Gradients */}
          <linearGradient id={`srv-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={`srv-left-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id={`srv-right-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>

          {/* Plum-Violet Database Vault Gradients */}
          <linearGradient id={`db-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e9d5ff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id={`db-side-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>

          {/* Fault Red Gradients */}
          <linearGradient id={`err-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fecdd3" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
          <linearGradient id={`err-side-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#881337" />
          </linearGradient>

          {/* Path Gradients */}
          <linearGradient id={`path-teal-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={`path-amber-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>

          {/* Smooth stroke-dashoffset reveal mask for dashed DNS path */}
          <mask id={`mask-dns-${uid}`}>
            <path
              d="M 245 242 Q 305 202 375 178"
              fill="none"
              stroke="white"
              strokeWidth="12"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100 * (1 - dnsLinkAlpha)}
            />
          </mask>
        </defs>

        {/* Subtle Ambient Spotlight Pools on Matte Floor */}
        <ellipse cx="195" cy="295" rx="115" ry="62" fill={`url(#glow-teal-${uid})`} />
        {showDns && (
          <ellipse
            cx="408"
            cy="168"
            rx="105"
            ry="62"
            fill={dnsBroken ? `url(#glow-red-${uid})` : `url(#glow-amber-${uid})`}
            opacity={tileOpacity(frame.nodeProg.dns)}
          />
        )}
        {showServer && (
          <ellipse
            cx="572"
            cy="248"
            rx="115"
            ry="68"
            fill={serverBroken ? `url(#glow-red-${uid})` : `url(#glow-blue-${uid})`}
            opacity={tileOpacity(frame.nodeProg.server) * (dnsBroken || tlsBroken ? 0.35 : 1)}
          />
        )}
        {showDb && (
          <ellipse
            cx="718"
            cy="275"
            rx="100"
            ry="60"
            fill={dbBroken ? `url(#glow-red-${uid})` : `url(#glow-violet-${uid})`}
            opacity={tileOpacity(frame.nodeProg.db) * (dnsBroken || tlsBroken || serverBroken ? 0.35 : 1)}
          />
        )}

        {/* ==================== SEQUENTIAL DRAW-IN CONNECTOR PATHS ==================== */}

        {/* 1. Laptop <-> DNS Dashed Path (Mask Draw-In) */}
        {showDns && dnsLinkAlpha > 0.01 && (
          <g>
            <path
              d="M 245 242 Q 305 202 375 178"
              fill="none"
              stroke={dnsBroken ? '#fb7185' : stepIdx === 1 ? '#fbbf24' : 'rgba(148, 163, 184, 0.36)'}
              strokeWidth={stepIdx === 1 || dnsBroken ? 2.6 : 1.7}
              strokeDasharray="6 6"
              mask={`url(#mask-dns-${uid})`}
            />
            {stepIdx === 1 && !dnsBroken && dnsLinkAlpha >= 0.99 && (
              <circle
                cx={dnsPacket.x}
                cy={dnsPacket.y}
                r="5.8"
                fill={isOutbound ? '#fbbf24' : '#2dd4bf'}
                stroke={isOutbound ? '#451a03' : '#042f2e'}
                strokeWidth="1.6"
              />
            )}
            <DioramaPill
              x={314}
              y={204}
              text={dnsBroken ? 'ไม่พบชื่อเว็บ!' : stepIdx === 1 ? 'ถามหาเลข IP' : 'จำไว้ 5 นาที'}
              tone={dnsBroken ? 'fault' : stepIdx === 1 ? 'amber' : 'neutral'}
              opacity={pillReveal(dnsLinkAlpha)}
            />
          </g>
        )}

        {/* 2. Subtle DNS -> Server Arc (Step 3+) */}
        {showServer && !dnsBroken && frame.linkProg.dnsSrv > 0.01 && (
          <g opacity={0.7}>
            <path
              d="M 448 168 Q 498 184 534 218"
              fill="none"
              stroke={`url(#path-amber-${uid})`}
              strokeWidth="2.2"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100 * (1 - frame.linkProg.dnsSrv)}
            />
          </g>
        )}

        {/* 3. Main Laptop <-> Web Server Glowing Path (stroke-dashoffset draw-in + bouncing packet) */}
        {showServer && !dnsBroken && mainLinkAlpha > 0.01 && (
          <g>
            <path
              d="M 242 306 Q 342 362 438 326 L 536 274"
              fill="none"
              stroke={tlsBroken || serverBroken ? '#fb7185' : `url(#path-teal-${uid})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100 * (1 - mainLinkAlpha)}
            />
            {/* Arrowhead snaps on at draw > 0.95 */}
            {mainLinkAlpha > 0.95 && (
              <polygon
                points="539,272 526,272 531,282"
                fill={tlsBroken || serverBroken ? '#fb7185' : '#38bdf8'}
              />
            )}

            {/* Bouncing Request (Amber) -> Response (Teal) packet after arrow finishes drawing */}
            {!tlsBroken && !serverBroken && mainLinkAlpha >= 0.99 && (
              <circle
                cx={mainPacket.x}
                cy={mainPacket.y}
                r="6.2"
                fill={
                  stepIdx === 2
                    ? '#f0fdfa'
                    : isOutbound
                      ? '#fbbf24'
                      : dbBroken
                        ? '#fb7185'
                        : '#2dd4bf'
                }
                stroke={stepIdx === 2 ? '#0d9488' : isOutbound ? '#451a03' : '#042f2e'}
                strokeWidth="1.8"
              />
            )}

            <DioramaPill
              x={424}
              y={354}
              text={
                tlsBroken
                  ? 'HTTPS หมดอายุ!'
                  : serverBroken
                    ? '502 Server ตาย'
                    : stepIdx === 2
                      ? 'ต่อสาย + เข้ารหัส HTTPS'
                      : 'GET /products'
              }
              tone={tlsBroken || serverBroken ? 'fault' : 'neutral'}
              opacity={pillReveal(mainLinkAlpha)}
            />
          </g>
        )}

        {/* 4. Web Server <-> Database Vault Path (Step 4+) */}
        {showDb && !dnsBroken && !tlsBroken && !serverBroken && dbLinkAlpha > 0.01 && (
          <g>
            <path
              d="M 608 278 Q 658 310 704 280"
              fill="none"
              stroke={dbBroken ? '#fb7185' : '#a78bfa'}
              strokeWidth="2.6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={dbBroken ? '5 5' : '100 100'}
              strokeDashoffset={dbBroken ? 0 : 100 * (1 - dbLinkAlpha)}
            />
            {!dbBroken && dbLinkAlpha >= 0.99 && (
              <circle
                cx={dbPacket.x}
                cy={dbPacket.y}
                r="5.4"
                fill={isOutbound ? '#fbbf24' : '#2dd4bf'}
                stroke={isOutbound ? '#451a03' : '#042f2e'}
                strokeWidth="1.5"
              />
            )}
          </g>
        )}

        {/* Arrival Burst Rings (Designed-to-Scale fx-pop on target port hit) */}
        {frame.bursts.map((burst) => (
          <circle
            key={burst.id}
            cx={burst.x}
            cy={burst.y}
            r="9"
            fill="none"
            stroke={burst.color}
            strokeWidth="2.2"
            className="anim-fx-pop"
          />
        ))}

        {/* ==================== 2.5D PLAYFUL DIORAMA TILES ==================== */}

        {/* TILE 1: Sleek Illustrated Laptop (Always Visible, Pinned Shadow + Spring Drop) */}
        <g transform="translate(186, 286)" opacity={tileOpacity(frame.nodeProg.laptop)}>
          {frame.spotKeys.laptop > 0 && (
            <ellipse
              key={`spot-laptop-${frame.spotKeys.laptop}`}
              cx="0"
              cy="40"
              rx="86"
              ry="34"
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="2"
              className="anim-floor-spot"
            />
          )}
          <ellipse cx="0" cy="40" rx="80" ry="30" style={{ fill: 'var(--diorama-shadow)' }} />
          <g transform={`translate(0, ${-tileLift(frame.nodeProg.laptop)})`}>
            <path d="M -64 4 L -64 14 C -64 20 -58 26 -50 30 L -8 50 C -2 53 2 53 8 50 L 50 30 C 58 26 64 20 64 14 L 64 4 Z" fill="#1e2430" stroke="#2dd4bf" strokeOpacity="0.4" strokeWidth="1.2" />
            <path d="M -56 -2 L -8 -26 C -2 -29 2 -29 8 -26 L 56 -2 C 64 2 64 8 56 12 L 8 36 C 2 39 -2 39 -8 36 L -56 12 C -64 8 -64 2 -56 -2 Z" fill="#283040" stroke="#3b4559" strokeWidth="1.1" />

            {/* Crisp Silver Laptop Base */}
            <path d="M -46 -4 L 4 -29 L 52 -5 L 2 20 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M -46 -4 L 2 20 L 2 25 L -46 1 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.1" />
            <path d="M 52 -5 L 2 20 L 2 25 L 52 0 Z" fill="#64748b" stroke="#334155" strokeWidth="1.1" />
            <path d="M -32 -5 L 2 -22 L 32 -7 L -2 10 Z" fill="#cbd5e1" />
            {[0, 1, 2, 3, 4].map((i) => {
              const x = -25 + i * 6.4;
              const y = -6 - i * 3.2;
              return (
                <g key={i}>
                  <path d={`M ${x} ${y} L ${x + 4.8} ${y - 2.4} L ${x + 9} ${y - 0.3} L ${x + 4.2} ${y + 2.1} Z`} fill="#475569" />
                  <path d={`M ${x + 6} ${y + 3} L ${x + 10.8} ${y + 0.6} L ${x + 15} ${y + 2.7} L ${x + 10.2} ${y + 5.1} Z`} fill="#475569" />
                  <path d={`M ${x + 12} ${y + 6} L ${x + 16.8} ${y + 3.6} L ${x + 21} ${y + 5.7} L ${x + 16.2} ${y + 8.1} Z`} fill="#475569" />
                </g>
              );
            })}
            <path d="M 5 7 L 16 1.5 L 24 5.5 L 13 11 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.7" />

            {/* Open Wide Laptop Display */}
            <path d="M -50 -6 L -50 -62 C -50 -67 -47 -70 -41 -73 L 1 -94 C 6 -96 9 -93 9 -88 L 9 -32 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.4" />
            <path d="M -46 -4 L -46 -59 C -46 -64 -43 -67 -38 -69 L 3 -90 C 6 -91 8 -89 8 -85 L 8 -30 Z" fill="#181c24" />
            <path d="M -41 -10 L -41 -58 L 3 -80 L 3 -32 Z" fill={fault !== 'healthy' ? '#2c1519' : '#ffffff'} />
            <path d="M -41 -58 L 3 -80 L 3 -72 L -41 -50 Z" fill={fault !== 'healthy' ? '#f43f5e' : '#14b8a6'} />
            {fault !== 'healthy' ? (
              <path d="M -32 -39 L -10 -50 M -32 -30 L -18 -37" stroke="#fb7185" strokeWidth="2.8" strokeLinecap="round" />
            ) : showLoadedScreen ? (
              <>
                <path d="M -36 -44 L -2 -61 L -2 -49 L -36 -32 Z" fill="#ccfbf1" />
                <path d="M -36 -27 L -26 -32 L -26 -20 L -36 -15 Z" fill="#fb923c" />
                <path d="M -23 -33 L -13 -38 L -13 -26 L -23 -21 Z" fill="#38bdf8" />
                <path d="M -10 -40 L 0 -45 L 0 -33 L -10 -28 Z" fill="#a78bfa" />
              </>
            ) : (
              <>
                <path d="M -36 -44 L -2 -61 L -2 -50 L -36 -33 Z" fill="#e2e8f0" />
                <path d="M -36 -27 L -16 -37 L -16 -31 L -36 -21 Z" fill="#cbd5e1" />
              </>
            )}
          </g>
        </g>
        <DioramaPill x={184} y={162} text="shop.example" opacity={tileOpacity(frame.nodeProg.laptop)} />

        {/* TILE 2: Marigold DNS Radio Tower Diorama (Step 2+) */}
        {showDns && frame.nodeProg.dns > 0.01 && (
          <g transform="translate(408, 162)" opacity={tileOpacity(frame.nodeProg.dns)}>
            {frame.spotKeys.dns > 0 && (
              <ellipse
                key={`spot-dns-${frame.spotKeys.dns}`}
                cx="0"
                cy="40"
                rx="70"
                ry="30"
                fill="none"
                stroke={dnsBroken ? '#fb7185' : '#fbbf24'}
                strokeWidth="2.2"
                className="anim-floor-spot"
              />
            )}
            <ellipse cx="0" cy="40" rx="64" ry="26" style={{ fill: 'var(--diorama-shadow)' }} />
            <g transform={`translate(0, ${-tileLift(frame.nodeProg.dns)})`}>
              <path
                d="M -54 0 L -54 14 C -54 20 -49 25 -42 29 L -8 45 C -2 48 2 48 8 45 L 42 29 C 49 25 54 20 54 14 L 54 0 Z"
                fill={dnsBroken ? `url(#err-side-${uid})` : `url(#dns-side-${uid})`}
                stroke={dnsBroken ? '#881337' : '#78350f'}
                strokeWidth="1.3"
              />
              <path
                d="M -46 -6 L -8 -25 C -2 -28 2 -28 8 -25 L 46 -6 C 54 -2 54 4 46 8 L 8 27 C 2 30 -2 30 -8 27 L -46 8 C -54 4 -54 -2 -46 -6 Z"
                fill={dnsBroken ? `url(#err-top-${uid})` : `url(#dns-top-${uid})`}
                stroke={dnsBroken ? '#9f1239' : '#92400e'}
                strokeWidth="1.2"
              />
              <path d="M -22 -4 L -22 10 L 0 21 L 22 10 L 22 -4 L 0 7 Z" fill={dnsBroken ? '#e11d48' : '#d97706'} stroke="#451a03" strokeWidth="1" />
              <path d="M -22 -4 L 0 -15 L 22 -4 L 0 7 Z" fill={dnsBroken ? '#fda4af' : '#fef3c7'} stroke="#78350f" strokeWidth="1" />

              <path
                d="M -12 -6 L 0 -64 L 12 -6 M -8 -24 L 8 -24 M -5 -42 L 5 -42 M -10 -12 L 6 -32 M 10 -12 L -6 -32"
                fill="none"
                stroke={dnsBroken ? '#fecdd3' : '#fef08a'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-66" r="4.5" fill={dnsBroken ? '#f43f5e' : '#fef08a'} />
              {!dnsBroken && (
                <>
                  <path d="M -12 -74 A 14 14 0 0 0 -12 -58 M 12 -74 A 14 14 0 0 1 12 -58" fill="none" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
                  <path d="M -20 -80 A 22 22 0 0 0 -20 -52 M 20 -80 A 22 22 0 0 1 20 -52" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
                </>
              )}
              <text x="0" y="64" textAnchor="middle" style={{ fill: dnsBroken ? 'var(--diorama-label-rose)' : 'var(--diorama-label-amber)', stroke: 'var(--diorama-halo)' }} strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                DNS · สมุดโทรศัพท์
              </text>
            </g>
          </g>
        )}

        {/* TILE 3: Cerulean Web Server Tower Diorama (Step 3+) */}
        {showServer && frame.nodeProg.server > 0.01 && (
          <g transform="translate(570, 248)" opacity={tileOpacity(frame.nodeProg.server) * (dnsBroken || tlsBroken ? 0.28 : 1)}>
            {frame.spotKeys.server > 0 && (
              <ellipse
                key={`spot-server-${frame.spotKeys.server}`}
                cx="0"
                cy="48"
                rx="74"
                ry="32"
                fill="none"
                stroke={serverBroken ? '#fb7185' : '#38bdf8'}
                strokeWidth="2.2"
                className="anim-floor-spot"
              />
            )}
            <ellipse cx="0" cy="48" rx="68" ry="28" style={{ fill: 'var(--diorama-shadow)' }} />
            <g transform={`translate(0, ${-tileLift(frame.nodeProg.server)})`}>
              <path
                d="M -58 6 L -58 18 C -58 24 -53 29 -45 33 L -8 51 C -2 54 2 54 8 51 L 45 33 C 53 29 58 24 58 18 L 58 6 Z"
                fill={serverBroken ? '#9f1239' : '#1e40af'}
                stroke={serverBroken ? '#4c0519' : '#172554'}
                strokeWidth="1.2"
              />
              <path
                d="M -50 0 L -8 -21 C -2 -24 2 -24 8 -21 L 50 0 C 58 4 58 10 50 14 L 8 35 C 2 38 -2 38 -8 35 L -50 14 C -58 10 -58 4 -50 0 Z"
                fill={serverBroken ? '#fb7185' : '#38bdf8'}
                stroke={serverBroken ? '#881337' : '#0369a1'}
                strokeWidth="1.2"
              />

              <path d="M -30 -54 L 0 -39 L 0 22 L -30 7 Z" fill={serverBroken ? `url(#err-side-${uid})` : `url(#srv-left-${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M 30 -54 L 0 -39 L 0 22 L 30 7 Z" fill={serverBroken ? '#881337' : `url(#srv-right-${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M -30 -54 L 0 -69 L 30 -54 L 0 -39 Z" fill={serverBroken ? `url(#err-top-${uid})` : `url(#srv-top-${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />

              {[-40, -27, -14, -1].map((y, idx) => (
                <g key={y}>
                  <path d={`M -24 ${y} L -6 ${y + 9}`} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                  <path d={`M -23 ${y + 0.5} L -14 ${y + 5}`} stroke={serverBroken ? '#fda4af' : idx === 0 ? '#2dd4bf' : '#7dd3fc'} strokeWidth="2" strokeLinecap="round" />
                  <circle cx="-9" cy={y + 7.5} r="1.4" fill={serverBroken ? '#fb7185' : '#2dd4bf'} />
                </g>
              ))}
              {[8, 15, 22].map((x) => (
                <line key={x} x1={x} y1={-36 - (24 - x) * 0.45} x2={x} y2={8 - (24 - x) * 0.45} stroke="rgba(186,230,253,0.35)" strokeWidth="1.5" strokeLinecap="round" />
              ))}

              {!dnsBroken && !tlsBroken && (
                <g transform="translate(0, -92)">
                  <rect
                    x="-40"
                    y="-14"
                    width="80"
                    height="28"
                    rx="14"
                    style={{
                      fill: serverBroken ? 'var(--diorama-pill-fault-bg)' : 'var(--diorama-pill-teal-bg)',
                      stroke: serverBroken ? 'var(--diorama-pill-fault-border)' : 'var(--diorama-pill-teal-border)',
                    }}
                    strokeWidth="1.4"
                  />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    style={{
                      fill: serverBroken ? 'var(--diorama-pill-fault-fg)' : 'var(--diorama-pill-teal-fg)',
                    }}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, sans-serif"
                  >
                    {serverBroken ? '502 DOWN' : stepIdx >= 3 ? '⚡ 30%' : '⚡ 14%'}
                  </text>
                </g>
              )}

              <text x="0" y="72" textAnchor="middle" style={{ fill: serverBroken ? 'var(--diorama-label-rose)' : 'var(--diorama-label-blue)', stroke: 'var(--diorama-halo)' }} strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                Web Server
              </text>
            </g>
          </g>
        )}

        {/* TILE 4: Plum-Violet Database Cylinder Vault Diorama (Step 4+) */}
        {showDb && frame.nodeProg.db > 0.01 && (
          <g transform="translate(718, 274)" opacity={tileOpacity(frame.nodeProg.db) * (dnsBroken || tlsBroken || serverBroken ? 0.28 : 1)}>
            {frame.spotKeys.db > 0 && (
              <ellipse
                key={`spot-db-${frame.spotKeys.db}`}
                cx="0"
                cy="40"
                rx="66"
                ry="28"
                fill="none"
                stroke={dbBroken ? '#fb7185' : '#a78bfa'}
                strokeWidth="2.2"
                className="anim-floor-spot"
              />
            )}
            <ellipse cx="0" cy="40" rx="60" ry="24" style={{ fill: 'var(--diorama-shadow)' }} />
            <g transform={`translate(0, ${-tileLift(frame.nodeProg.db)})`}>
              <path
                d="M -52 2 L -52 14 C -52 20 -47 25 -40 28 L -8 44 C -2 47 2 47 8 44 L 40 28 C 47 25 52 20 52 14 L 52 2 Z"
                fill={dbBroken ? '#881337' : '#4c1d95'}
                stroke="#2e1065"
                strokeWidth="1.2"
              />
              <path
                d="M -44 -4 L -8 -22 C -2 -25 2 -25 8 -22 L 44 -4 C 52 0 52 6 44 10 L 8 28 C 2 31 -2 31 -8 28 L -44 10 C -52 6 -52 0 -44 -4 Z"
                fill={dbBroken ? '#fb7185' : '#a855f7'}
                stroke="#581c87"
                strokeWidth="1.2"
              />

              <path
                d="M -30 -44 L -30 4 C -30 14 30 14 30 4 L 30 -44 Z"
                fill={dbBroken ? `url(#err-side-${uid})` : `url(#db-side-${uid})`}
                stroke="#2e1065"
                strokeWidth="1.3"
              />
              <path d="M -30 -28 C -30 -18 30 -18 30 -28" fill="none" stroke="rgba(233,213,255,0.55)" strokeWidth="1.6" />
              <path d="M -30 -12 C -30 -2 30 -2 30 -12" fill="none" stroke="rgba(233,213,255,0.55)" strokeWidth="1.6" />
              <circle cx="-18" cy="-19" r="2" fill={dbBroken ? '#fecdd3' : '#5eead4'} />
              <circle cx="-18" cy="-3" r="2" fill={dbBroken ? '#fecdd3' : '#5eead4'} />
              <ellipse
                cx="0"
                cy="-44"
                rx="30"
                ry="12.5"
                fill={dbBroken ? `url(#err-top-${uid})` : `url(#db-top-${uid})`}
                stroke="#3b0764"
                strokeWidth="1.3"
              />

              {dbBroken && (
                <DioramaPill x={0} y={-76} text="504 · ค้าง 30 วิ" tone="fault" />
              )}

              <text x="0" y="64" textAnchor="middle" style={{ fill: dbBroken ? 'var(--diorama-label-rose)' : 'var(--diorama-label-violet)', stroke: 'var(--diorama-halo)' }} strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                Database · คลังสินค้า
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
