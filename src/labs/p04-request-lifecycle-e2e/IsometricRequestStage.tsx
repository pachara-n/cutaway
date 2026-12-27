import { useEffect, useId, useState } from 'react';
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

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function samplePolyline(pts: Pt[], t: number): Pt {
  const clamped = Math.max(0, Math.min(1, t));
  if (pts.length < 2) return pts[0] ?? { x: 0, y: 0 };
  const segs = pts.length - 1;
  const scaled = clamped * segs;
  const idx = Math.min(segs - 1, Math.floor(scaled));
  const localT = scaled - idx;
  return lerpPt(pts[idx]!, pts[idx + 1]!, localT);
}

/**
 * Sculpted Pillow-Beveled 2.5D Isometric Block (soft curved body, thick depth,
 * glossy top rim, NO harsh seams cutting across text, crisp high-contrast ink).
 */
function SculptedIsoNode({
  cx,
  cy,
  bodyGrad,
  topGrad,
  rimHighlight,
  edgeStroke,
  opacity = 1,
  scale = 1,
  children,
}: {
  cx: number;
  cy: number;
  bodyGrad: string;
  topGrad: string;
  rimHighlight: string;
  edgeStroke: string;
  opacity?: number;
  scale?: number;
  children?: React.ReactNode;
}) {
  return (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      style={{
        opacity,
        transition: 'opacity 320ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Soft ambient ground shadow */}
      <ellipse cx="0" cy="56" rx="74" ry="30" fill="rgba(0, 0, 0, 0.42)" />

      {/* Continuous Thick Rounded 3D Extruded Body (no harsh center split seam!) */}
      <path
        d="M -68 -10 L -68 20 C -68 30 -62 37 -52 42 L -12 61 C -4 65 4 65 12 61 L 52 42 C 62 37 68 30 68 20 L 68 -10 Z"
        fill={`url(#${bodyGrad})`}
        stroke={edgeStroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Subtle right-side ambient shade for authentic 3D volume */}
      <path
        d="M 2 30 L 52 7 C 62 2 68 -4 68 -10 L 68 20 C 68 30 62 37 52 42 L 12 61 C 6 64 2 64 2 60 Z"
        fill="rgba(0, 0, 0, 0.14)"
      />

      {/* Broad, Soft-Rounded Isometric Top Cushion Face */}
      <path
        d="M -60 -16 L -12 -40 C -4 -44 4 -44 12 -40 L 60 -16 C 70 -11 70 -1 60 4 L 12 28 C 4 32 -4 32 -12 28 L -60 4 C -70 -1 -70 -11 -60 -16 Z"
        fill={`url(#${topGrad})`}
        stroke={edgeStroke}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Buttery Specular Gloss Rim along Upper Bevel */}
      <path
        d="M -54 -14 L -10 -36 C -3 -39 3 -39 10 -36 L 54 -14"
        fill="none"
        stroke={rimHighlight}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Soft inner front lip highlight */}
      <path
        d="M -56 2 L -10 25 C -3 28 3 28 10 25 L 56 2"
        fill="none"
        stroke="rgba(255, 255, 255, 0.28)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {children}
    </g>
  );
}

/** Crisp High-Contrast Floating Pill Badge (always 100% legible, never washed out) */
function StagePill({
  x,
  y,
  text,
  tone = 'neutral',
  icon,
}: {
  x: number;
  y: number;
  text: string;
  tone?: 'neutral' | 'fault' | 'hit' | 'amber';
  icon?: 'globe' | 'user' | 'alert';
}) {
  const width = Math.max(96, text.length * 7.8 + (icon ? 40 : 28));
  const bg =
    tone === 'fault'
      ? '#2b1317'
      : tone === 'hit'
        ? '#12261a'
        : tone === 'amber'
          ? '#261e0c'
          : '#11141c';
  const border =
    tone === 'fault'
      ? '#f87171'
      : tone === 'hit'
        ? '#62d26f'
        : tone === 'amber'
          ? '#f0bd52'
          : 'rgba(255, 255, 255, 0.36)';
  const fg =
    tone === 'fault'
      ? '#fecaca'
      : tone === 'hit'
        ? '#bbf7d0'
        : tone === 'amber'
          ? '#fde68a'
          : '#f8fafc';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-width / 2}
        y={-16}
        width={width}
        height={32}
        rx={16}
        fill={bg}
        stroke={border}
        strokeWidth="1.45"
      />
      {icon === 'globe' && (
        <g transform={`translate(${-width / 2 + 16}, 0)`} stroke={fg} strokeWidth="1.5" fill="none">
          <circle r="6.5" />
          <ellipse rx="2.9" ry="6.5" />
          <line x1="-6.5" y1="0" x2="6.5" y2="0" />
        </g>
      )}
      {icon === 'user' && (
        <g transform={`translate(${-width / 2 + 16}, 0)`} stroke={fg} strokeWidth="1.5" fill="none">
          <circle cy="-2.4" r="2.8" />
          <path d="M -5.4 5.4 C -4.2 2 4.2 2 5.4 5.4" strokeLinecap="round" />
        </g>
      )}
      {icon === 'alert' && (
        <g transform={`translate(${-width / 2 + 16}, 0)`}>
          <circle r="7" fill="#ef4444" />
          <text x="0" y="3.8" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800" fontFamily="monospace">!</text>
        </g>
      )}
      <text
        x={icon ? 9 : 0}
        y="4.5"
        textAnchor="middle"
        fill={fg}
        fontSize="12.5"
        fontWeight="600"
        fontFamily="JetBrains Mono, Anuphan, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

export function IsometricRequestStage({
  stepIdx,
  fault,
  isPaused,
  replayNonce,
}: IsometricRequestStageProps) {
  const uid = useId().replace(/:/g, '');
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    setPhase(0);
  }, [stepIdx, fault, replayNonce]);

  useEffect(() => {
    const reduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';
    if (reduced) {
      setPhase(0.5);
      return;
    }
    if (isPaused) return;

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.34) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused]);

  const showDns = stepIdx >= 1;
  const showServer = stepIdx >= 2;
  const showDb = stepIdx >= 3;
  const showLoadedScreen = stepIdx >= 3 && fault === 'healthy';

  const dnsBroken = fault === 'dns_fail';
  const tlsBroken = fault === 'tls_expired';
  const serverBroken = fault === 'bad_gateway_502';
  const dbBroken = fault === 'db_timeout_504';

  // Smooth cinematic camera framing as architecture grows Step 1 -> Step 4
  const cameraTransform =
    stepIdx === 0
      ? 'translate(178px, 10px) scale(1.12)'
      : stepIdx === 1
        ? 'translate(76px, 24px) scale(1.06)'
        : stepIdx === 2
          ? 'translate(34px, 4px) scale(1.02)'
          : 'translate(0px, 0px) scale(1)';

  const revealStyle = (visible: boolean, targetOpacity = 1): React.CSSProperties => ({
    opacity: visible ? targetOpacity : 0,
    transform: visible ? 'translateY(0px) scale(1)' : 'translateY(-18px) scale(0.94)',
    transformBox: 'fill-box',
    transformOrigin: 'center',
    pointerEvents: visible ? 'auto' : 'none',
    transition: 'opacity 480ms cubic-bezier(0.22, 1, 0.36, 1), transform 540ms cubic-bezier(0.22, 1, 0.36, 1)',
  });

  // Clean isometric routing paths
  const laptopToDns: Pt[] = [
    { x: 268, y: 242 },
    { x: 392, y: 178 },
  ];
  const laptopToServer: Pt[] = [
    { x: 256, y: 318 },
    { x: 382, y: 382 },
    { x: 506, y: 318 },
  ];
  const serverToDb: Pt[] = [
    { x: 618, y: 240 },
    { x: 662, y: 217 },
  ];

  const dnsDot = samplePolyline(laptopToDns, phase < 0.5 ? phase * 2 : (1 - phase) * 2);
  const reqDot = samplePolyline(laptopToServer, phase);
  const resDot = samplePolyline([...laptopToServer].reverse(), (phase + 0.5) % 1);
  const dbReqDot = samplePolyline(serverToDb, (phase * 1.3) % 1);
  const dbResDot = samplePolyline([...serverToDb].reverse(), (phase * 1.3 + 0.5) % 1);

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      style={{ background: 'var(--stage-bg)' }}
    >
      <svg
        viewBox="42 42 758 378"
        className="w-full h-full max-w-[900px] max-h-[470px]"
        role="img"
        aria-label="แผนภาพ 2.5 มิติแสดงการเดินทางของคำขอจากเครื่องผู้ใช้ผ่าน DNS, Web Server และ Database"
      >
        <defs>
          {/* Isometric Diamond Lattice */}
          <pattern id={`iso-pat-${uid}`} patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
            <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="var(--iso-stroke)" strokeWidth="0.85" />
          </pattern>
          <radialGradient id={`iso-mask-g-${uid}`} cx="50%" cy="52%" r="54%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="52%" stopColor="white" stopOpacity="0.88" />
            <stop offset="85%" stopColor="white" stopOpacity="0.22" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`iso-mask-${uid}`}>
            <rect x="0" y="0" width="840" height="440" fill={`url(#iso-mask-g-${uid})`} />
          </mask>

          {/* Aluminum Slab Gradients */}
          <linearGradient id={`slab-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b0b5c0" />
            <stop offset="55%" stopColor="#8c919e" />
            <stop offset="100%" stopColor="#727785" />
          </linearGradient>
          <linearGradient id={`slab-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#666b78" />
            <stop offset="55%" stopColor="#525662" />
            <stop offset="100%" stopColor="#3d404a" />
          </linearGradient>

          {/* DNS Warm Golden Cushion Gradients */}
          <linearGradient id={`dns-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffebb0" />
            <stop offset="55%" stopColor="#f9cf74" />
            <stop offset="100%" stopColor="#eab148" />
          </linearGradient>
          <linearGradient id={`dns-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#dfa33c" />
            <stop offset="60%" stopColor="#c98b26" />
            <stop offset="100%" stopColor="#aa7119" />
          </linearGradient>

          {/* Web Server Sky-Blue Cushion Gradients */}
          <linearGradient id={`srv-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#cfe8ff" />
            <stop offset="55%" stopColor="#99c8f6" />
            <stop offset="100%" stopColor="#72aae4" />
          </linearGradient>
          <linearGradient id={`srv-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#659dd8" />
            <stop offset="60%" stopColor="#4c84c2" />
            <stop offset="100%" stopColor="#396ca6" />
          </linearGradient>

          {/* Database Soft Violet Cushion Gradients */}
          <linearGradient id={`db-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e4d9ff" />
            <stop offset="55%" stopColor="#baa6f7" />
            <stop offset="100%" stopColor="#977ee8" />
          </linearGradient>
          <linearGradient id={`db-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8970d9" />
            <stop offset="60%" stopColor="#7158c2" />
            <stop offset="100%" stopColor="#5b43a8" />
          </linearGradient>

          {/* Fault Coral-Red Cushion Gradients */}
          <linearGradient id={`err-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffc5be" />
            <stop offset="55%" stopColor="#f88f86" />
            <stop offset="100%" stopColor="#e56056" />
          </linearGradient>
          <linearGradient id={`err-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d64f46" />
            <stop offset="60%" stopColor="#bc3c34" />
            <stop offset="100%" stopColor="#992b24" />
          </linearGradient>
        </defs>

        {/* Isometric Grid Background */}
        <rect x="0" y="0" width="840" height="440" fill={`url(#iso-pat-${uid})`} mask={`url(#iso-mask-${uid})`} />

        {/* Smoothly Panning & Zooming World Stage Layer */}
        <g
          style={{
            transform: cameraTransform,
            transformOrigin: '420px 230px',
            transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
        {/* ==================== CONNECTIONS ==================== */}

        {/* 1. Laptop <-> DNS Link (Step 2+) */}
        <g style={revealStyle(showDns)}>
          <line
            x1={laptopToDns[0]!.x}
            y1={laptopToDns[0]!.y}
            x2={laptopToDns[1]!.x}
            y2={laptopToDns[1]!.y}
            stroke={dnsBroken ? '#ef6a61' : stepIdx === 1 ? '#f0bd52' : 'rgba(180, 188, 204, 0.48)'}
            strokeWidth={stepIdx === 1 || dnsBroken ? 2.4 : 1.7}
            strokeDasharray="6 6"
          />
          {showDns && stepIdx === 1 && !dnsBroken && (
            <circle cx={dnsDot.x} cy={dnsDot.y} r="5.5" fill="#ffebb0" stroke="#291b04" strokeWidth="1.6" />
          )}
          <StagePill
            x={338}
            y={214}
            text={dnsBroken ? 'ไม่พบชื่อเว็บ!' : stepIdx === 1 ? 'ถามหาเลข IP' : 'จำไว้ 5 นาที (cached)'}
            tone={dnsBroken ? 'fault' : stepIdx === 1 ? 'amber' : 'neutral'}
            icon={dnsBroken ? 'alert' : undefined}
          />
        </g>

        {/* 2. Laptop <-> Web Server Link (Step 3+) */}
        <g style={revealStyle(showServer && !dnsBroken)}>
          <polyline
            points={`${laptopToServer[0]!.x},${laptopToServer[0]!.y} ${laptopToServer[1]!.x},${laptopToServer[1]!.y} ${laptopToServer[2]!.x},${laptopToServer[2]!.y}`}
            fill="none"
            stroke={tlsBroken || serverBroken ? '#f87171' : '#e2e8f0'}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <polygon points="509,316 496,317 501,326" fill={tlsBroken || serverBroken ? '#f87171' : '#e2e8f0'} />
          <polygon points="253,316 266,317 261,326" fill={tlsBroken || serverBroken ? '#f87171' : '#e2e8f0'} />

          {showServer && !dnsBroken && !tlsBroken && !serverBroken && stepIdx === 2 && (
            <circle cx={reqDot.x} cy={reqDot.y} r="6" fill="#f4fbef" stroke="#2f8a43" strokeWidth="2.2" />
          )}
          {showServer && !dnsBroken && !tlsBroken && !serverBroken && stepIdx >= 3 && (
            <>
              <circle cx={reqDot.x} cy={reqDot.y} r="6" fill="#f6b272" stroke="#2c1706" strokeWidth="1.6" />
              {!dbBroken && (
                <circle cx={resDot.x} cy={resDot.y} r="6" fill="#8be895" stroke="#0d2613" strokeWidth="1.6" />
              )}
            </>
          )}

          <StagePill
            x={426}
            y={386}
            text={
              tlsBroken
                ? 'HTTPS หมดอายุ (ถูกบล็อก)'
                : serverBroken
                  ? '502 Server ไม่ตอบสนอง'
                  : stepIdx === 2
                    ? 'ต่อสาย + เข้ารหัส HTTPS'
                    : 'GET /products'
            }
            tone={tlsBroken || serverBroken ? 'fault' : 'neutral'}
            icon={tlsBroken || serverBroken ? 'alert' : undefined}
          />
        </g>

        {/* 3. Web Server <-> Database Link (Step 4+) */}
        <g style={revealStyle(showDb && !dnsBroken && !tlsBroken && !serverBroken)}>
          <line
            x1={serverToDb[0]!.x}
            y1={serverToDb[0]!.y}
            x2={serverToDb[1]!.x}
            y2={serverToDb[1]!.y}
            stroke={dbBroken ? '#f87171' : '#c4b5fd'}
            strokeWidth="2.4"
            strokeDasharray={dbBroken ? '5 5' : undefined}
          />
          {showDb && !dnsBroken && !tlsBroken && !serverBroken && !dbBroken && (
            <>
              <circle cx={dbReqDot.x} cy={dbReqDot.y} r="5" fill="#f6b272" stroke="#2c1706" strokeWidth="1.4" />
              <circle cx={dbResDot.x} cy={dbResDot.y} r="5" fill="#8be895" stroke="#0d2613" strokeWidth="1.4" />
            </>
          )}
        </g>

        {/* ==================== 2.5D SCULPTED ISOMETRIC NODES ==================== */}

        {/* NODE 1: Sculpted Aluminum Pedestal + Detailed 2.5D Isometric Laptop */}
        <g transform="translate(194, 272)">
          {/* Soft floor shadow */}
          <ellipse cx="0" cy="52" rx="92" ry="38" fill="rgba(0,0,0,0.44)" />

          {/* Thick Smooth Rounded Pedestal Slab (no sharp center line!) */}
          <path
            d="M -78 0 L -78 18 C -78 26 -72 33 -62 38 L -12 62 C -4 66 4 66 12 62 L 62 38 C 72 33 78 26 78 18 L 78 0 Z"
            fill={`url(#slab-body-${uid})`}
            stroke="#272a33"
            strokeWidth="1.5"
          />
          <path
            d="M -68 -6 L -12 -34 C -4 -38 4 -38 12 -34 L 68 -6 C 78 -1 78 7 68 12 L 12 40 C 4 44 -4 44 -12 40 L -68 12 C -78 7 -78 -1 -68 -6 Z"
            fill={`url(#slab-top-${uid})`}
            stroke="#363b47"
            strokeWidth="1.3"
          />
          <path d="M -60 -5 L -10 -30 C -3 -33 3 -33 10 -30 L 60 -5" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.8" strokeLinecap="round" />

          {/* Laptop Unibody Base (clean ivory-silver chassis) */}
          <path
            d="M -48 -2 L 4 -28 L 54 -3 L 2 23 Z"
            fill="#eef0f5"
            stroke="#323744"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Front thickness of laptop base */}
          <path d="M -48 -2 L 2 23 L 2 28 L -48 3 Z" fill="#b4bac6" stroke="#323744" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M 54 -3 L 2 23 L 2 28 L 54 2 Z" fill="#89909e" stroke="#323744" strokeWidth="1.2" strokeLinejoin="round" />

          {/* Recessed Keyboard Well + Crisp Isometric Keycap Rows */}
          <path d="M -34 -3 L 2 -21 L 34 -5 L -2 13 Z" fill="#cfd4df" stroke="#9aa1b0" strokeWidth="0.9" />
          {/* Row 1 keys */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = -27 + i * 6.8;
            const y = -4 - i * 3.4;
            return <path key={`r1-${i}`} d={`M ${x} ${y} L ${x + 5} ${y - 2.5} L ${x + 9.5} ${y - 0.2} L ${x + 4.5} ${y + 2.3} Z`} fill="#f8f9fc" stroke="#858c9c" strokeWidth="0.65" />;
          })}
          {/* Row 2 keys */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = -20.5 + i * 6.8;
            const y = -0.8 - i * 3.4;
            return <path key={`r2-${i}`} d={`M ${x} ${y} L ${x + 5} ${y - 2.5} L ${x + 9.5} ${y - 0.2} L ${x + 4.5} ${y + 2.3} Z`} fill="#f8f9fc" stroke="#858c9c" strokeWidth="0.65" />;
          })}
          {/* Row 3 keys */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = -14 + i * 6.8;
            const y = 2.5 - i * 3.4;
            return <path key={`r3-${i}`} d={`M ${x} ${y} L ${x + 5} ${y - 2.5} L ${x + 9.5} ${y - 0.2} L ${x + 4.5} ${y + 2.3} Z`} fill="#f8f9fc" stroke="#858c9c" strokeWidth="0.65" />;
          })}
          {/* Trackpad */}
          <path d="M 6 9 L 18 3 L 26 7 L 14 13 Z" fill="#dfe3ec" stroke="#8e95a5" strokeWidth="0.8" />

          {/* Wide 16:10 Open Laptop Display Lid (with brushed outer shell) */}
          <path
            d="M -52 -4 L -52 -59 C -52 -65 -49 -68 -43 -71 L 0 -92 C 5 -95 8 -92 8 -86 L 8 -30 Z"
            fill="#c7ccd7"
            stroke="#272b36"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M -48 -2 L -48 -56 C -48 -61 -45 -64 -40 -67 L 2 -88 C 6 -90 8 -88 8 -83 L 8 -28 Z"
            fill="#1f232c"
            stroke="#151820"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          {/* Bright Crisp Display Screen */}
          <path
            d="M -43 -8 L -43 -56 L 3 -79 L 3 -31 Z"
            fill={fault !== 'healthy' ? '#2c1519' : '#fbfbfe'}
          />
          {/* Browser Chrome Header Strip */}
          <path d="M -43 -56 L 3 -79 L 3 -71 L -43 -48 Z" fill={fault !== 'healthy' ? '#ef4444' : '#e6e9f2'} />
          {/* Tiny window dots */}
          <circle cx="-38" cy="-54" r="1.4" fill="#f87171" />
          <circle cx="-33" cy="-56.5" r="1.4" fill="#fbbf24" />
          <circle cx="-28" cy="-59" r="1.4" fill="#4ade80" />

          {/* Webshop Page Inside Screen */}
          {fault !== 'healthy' ? (
            <>
              <path d="M -34 -37 L -10 -49" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
              <path d="M -34 -28 L -18 -36" stroke="#fca5a5" strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : showLoadedScreen ? (
            <>
              {/* Hero purple banner + 2 crisp shop cards */}
              <path d="M -38 -43 L -2 -61 L -2 -48 L -38 -30 Z" fill="#a78bfa" />
              <path d="M -38 -25 L -22 -33 L -22 -20 L -38 -12 Z" fill="#4ade80" />
              <path d="M -18 -35 L -2 -43 L -2 -30 L -18 -22 Z" fill="#60a5fa" />
            </>
          ) : (
            <>
              {/* Clean initial page skeleton (matching designed-to-scale laptop screen!) */}
              <path d="M -38 -43 L -2 -61 L -2 -49 L -38 -31 Z" fill="#c4b5fd" opacity="0.85" />
              <path d="M -38 -25 L -16 -36 L -16 -31 L -38 -20 Z" fill="#cbd5e1" />
              <path d="M -38 -17 L -22 -25 L -22 -20 L -38 -12 Z" fill="#e2e8f0" />
            </>
          )}
        </g>

        {/* User Floating Pills */}
        <StagePill x={182} y={134} text="https://shop.example" icon="globe" />
        <StagePill x={194} y={366} text="คุณ (Browser)" icon="user" />

        {/* NODE 2: Sculpted Warm Golden DNS Block (Step 2+) */}
        <g style={revealStyle(showDns)}>
          <SculptedIsoNode
            cx={454}
            cy={138}
            bodyGrad={dnsBroken ? `err-body-${uid}` : `dns-body-${uid}`}
            topGrad={dnsBroken ? `err-top-${uid}` : `dns-top-${uid}`}
            rimHighlight={dnsBroken ? 'rgba(255,220,215,0.65)' : 'rgba(255,250,220,0.72)'}
            edgeStroke={dnsBroken ? '#7c1d18' : '#855512'}
          >
            <g transform="translate(0, -19)" stroke={dnsBroken ? '#380907' : '#261703'} strokeWidth="1.9" fill="none">
              <circle r="10.5" />
              <ellipse rx="4.6" ry="10.5" />
              <line x1="-10.5" y1="0" x2="10.5" y2="0" />
            </g>
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill={dnsBroken ? '#2a0605' : '#1e1202'}
              fontSize="16"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, Anuphan, sans-serif"
            >
              DNS
            </text>
            <text
              x="0"
              y="21"
              textAnchor="middle"
              fill={dnsBroken ? '#420d0a' : '#3d2506'}
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Anuphan, sans-serif"
            >
              สมุดโทรศัพท์
            </text>
          </SculptedIsoNode>
        </g>

        {/* NODE 3: Sculpted Sky-Blue Web Server Block (Step 3+) */}
        <g style={revealStyle(showServer, dnsBroken || tlsBroken ? 0.28 : 1)}>
          <SculptedIsoNode
            cx={562}
            cy={268}
            bodyGrad={serverBroken ? `err-body-${uid}` : `srv-body-${uid}`}
            topGrad={serverBroken ? `err-top-${uid}` : `srv-top-${uid}`}
            rimHighlight={serverBroken ? 'rgba(255,220,215,0.65)' : 'rgba(235,248,255,0.75)'}
            edgeStroke={serverBroken ? '#7c1d18' : '#204570'}
          >
            <g transform="translate(0, -19)" stroke={serverBroken ? '#380907' : '#0a1f38'} strokeWidth="1.85" fill="none">
              <rect x="-12" y="-9" width="24" height="7.5" rx="2" />
              <rect x="-12" y="1.5" width="24" height="7.5" rx="2" />
              <circle cx="-7.5" cy="-5.2" r="1.2" fill="currentColor" />
              <circle cx="-7.5" cy="5.2" r="1.2" fill="currentColor" />
            </g>
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill={serverBroken ? '#2a0605' : '#07172b'}
              fontSize="15"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, Anuphan, sans-serif"
            >
              Web Server
            </text>
            <text
              x="0"
              y="21"
              textAnchor="middle"
              fill={serverBroken ? '#420d0a' : '#123154'}
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Anuphan, sans-serif"
            >
              เซิร์ฟเวอร์ร้าน
            </text>
          </SculptedIsoNode>

          {!dnsBroken && !tlsBroken && (
            <g transform="translate(562, 198)">
              <rect
                x="-58"
                y="-14"
                width="116"
                height="28"
                rx="14"
                fill="#11141c"
                stroke={serverBroken ? '#f87171' : 'rgba(255,255,255,0.34)'}
                strokeWidth="1.35"
              />
              {serverBroken ? (
                <text x="0" y="4.5" textAnchor="middle" fill="#fecaca" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
                  502 · OFFLINE
                </text>
              ) : (
                <>
                  <circle cx="-41" cy="0" r="4" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
                  <circle cx="-41" cy="0" r="1.4" fill="#94a3b8" />
                  <rect x="-31" y="-4" width="46" height="8" rx="4" fill="#232836" />
                  <rect
                    x="-31"
                    y="-4"
                    width={stepIdx >= 3 ? 23 : 12}
                    height="8"
                    rx="4"
                    fill="#62d26f"
                    style={{ transition: 'width 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <text x="34" y="4.5" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
                    {stepIdx >= 3 ? '30%' : '14%'}
                  </text>
                </>
              )}
            </g>
          )}
        </g>

        {/* NODE 4: Sculpted Soft-Violet Database Block (Step 4+) */}
        <g style={revealStyle(showDb, dnsBroken || tlsBroken || serverBroken ? 0.28 : 1)}>
          <SculptedIsoNode
            cx={714}
            cy={178}
            bodyGrad={dbBroken ? `err-body-${uid}` : `db-body-${uid}`}
            topGrad={dbBroken ? `err-top-${uid}` : `db-top-${uid}`}
            rimHighlight={dbBroken ? 'rgba(255,220,215,0.65)' : 'rgba(245,240,255,0.75)'}
            edgeStroke={dbBroken ? '#7c1d18' : '#3a2678'}
            scale={0.96}
          >
            <g transform="translate(0, -19)" stroke={dbBroken ? '#380907' : '#1b0e47'} strokeWidth="1.85" fill="none">
              <ellipse cx="0" cy="-6.5" rx="11" ry="4" />
              <path d="M -11 -6.5 L -11 5.5 C -11 8 11 8 11 5.5 L 11 -6.5" />
              <path d="M -11 -0.5 C -11 2 11 2 11 -0.5" />
            </g>
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill={dbBroken ? '#2a0605' : '#150a38'}
              fontSize="15"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, Anuphan, sans-serif"
            >
              Database
            </text>
            <text
              x="0"
              y="21"
              textAnchor="middle"
              fill={dbBroken ? '#420d0a' : '#2a1863'}
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Anuphan, sans-serif"
            >
              คลังสินค้า
            </text>
          </SculptedIsoNode>

          {dbBroken && (
            <StagePill x={714} y={108} text="504 · ค้นช้าเกิน 30 วิ" tone="fault" icon="alert" />
          )}
        </g>
        </g>
      </svg>
    </div>
  );
}
