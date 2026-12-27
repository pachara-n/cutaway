import { useEffect, useId, useState, type CSSProperties } from 'react';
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
  return lerpPt(pts[idx]!, pts[idx + 1]!, scaled - idx);
}

/** Floating dark frosted pill badge for diorama labels */
function DioramaPill({
  x,
  y,
  text,
  tone = 'neutral',
}: {
  x: number;
  y: number;
  text: string;
  tone?: 'neutral' | 'fault' | 'teal' | 'amber';
}) {
  const width = Math.max(88, text.length * 7.6 + 26);
  const bg =
    tone === 'fault'
      ? '#2d1419'
      : tone === 'teal'
        ? '#0f2928'
        : tone === 'amber'
          ? '#2a200e'
          : 'rgba(24, 28, 38, 0.94)';
  const border =
    tone === 'fault'
      ? '#fb7185'
      : tone === 'teal'
        ? '#2dd4bf'
        : tone === 'amber'
          ? '#f59e0b'
          : '#384052';
  const fg =
    tone === 'fault'
      ? '#fecdd3'
      : tone === 'teal'
        ? '#5eead4'
        : tone === 'amber'
          ? '#fde68a'
          : '#f1f5f9';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-width / 2} y={-14} width={width} height={28} rx={9} fill={bg} stroke={border} strokeWidth="1.25" />
      <text
        x="0"
        y="4.5"
        textAnchor="middle"
        fill={fg}
        fontSize="12"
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

  // Smooth cinematic camera glide as diorama grows from Step 1 -> Step 4
  const cameraTransform =
    stepIdx === 0
      ? 'translate(185px, 6px) scale(1.12)'
      : stepIdx === 1
        ? 'translate(86px, 16px) scale(1.06)'
        : stepIdx === 2
          ? 'translate(36px, 4px) scale(1.02)'
          : 'translate(0px, 0px) scale(1)';

  const revealStyle = (visible: boolean, targetOpacity = 1): CSSProperties => ({
    opacity: visible ? targetOpacity : 0,
    transform: visible ? 'translateY(0px) scale(1)' : 'translateY(-18px) scale(0.93)',
    transformBox: 'fill-box',
    transformOrigin: 'center',
    pointerEvents: visible ? 'auto' : 'none',
    transition: 'opacity 480ms cubic-bezier(0.22, 1, 0.36, 1), transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
  });

  // Flowing diorama paths
  const laptopToDns: Pt[] = [
    { x: 245, y: 242 },
    { x: 315, y: 205 },
    { x: 382, y: 176 },
  ];
  const dnsToServer: Pt[] = [
    { x: 446, y: 168 },
    { x: 505, y: 192 },
    { x: 540, y: 222 },
  ];
  const laptopToServer: Pt[] = [
    { x: 242, y: 306 },
    { x: 342, y: 356 },
    { x: 442, y: 326 },
    { x: 536, y: 274 },
  ];
  const serverToDb: Pt[] = [
    { x: 608, y: 278 },
    { x: 660, y: 304 },
    { x: 704, y: 280 },
  ];

  const dnsBead = samplePolyline(laptopToDns, phase < 0.5 ? phase * 2 : (1 - phase) * 2);
  const reqBead = samplePolyline(laptopToServer, phase);
  const resBead = samplePolyline([...laptopToServer].reverse(), (phase + 0.5) % 1);
  const dbReqBead = samplePolyline(serverToDb, (phase * 1.25) % 1);
  const dbResBead = samplePolyline([...serverToDb].reverse(), (phase * 1.25 + 0.5) % 1);

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      style={{ background: '#101218' }}
    >
      <svg
        viewBox="46 36 760 390"
        className="w-full h-full max-w-[920px] max-h-[480px]"
        role="img"
        aria-label="แผนภาพ Diorama 2.5 มิติแสดงการเดินทางของคำขอจากเครื่องผู้ใช้ผ่านเสาสัญญาณ DNS, ตึก Web Server และคลังข้อมูล Database"
      >
        <defs>
          {/* Ambient Spotlight Glow Halos (Concept D plain matte stage — zero grid lines!) */}
          <radialGradient id={`glow-teal-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-amber-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-blue-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-violet-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`glow-red-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.36" />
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

          {/* Path Neon-Pastel Gradients */}
          <linearGradient id={`path-teal-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={`path-amber-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        {/* Smoothly Panning & Zooming World Stage Layer */}
        <g
          style={{
            transform: cameraTransform,
            transformOrigin: '425px 230px',
            transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Subtle Ambient Spotlight Pools on Matte Floor */}
          <ellipse cx="195" cy="295" rx="115" ry="62" fill={`url(#glow-teal-${uid})`} />
          <ellipse
            cx="408"
            cy="168"
            rx="105"
            ry="62"
            fill={dnsBroken ? `url(#glow-red-${uid})` : `url(#glow-amber-${uid})`}
            style={{ opacity: showDns ? 1 : 0, transition: 'opacity 500ms ease' }}
          />
          <ellipse
            cx="572"
            cy="248"
            rx="115"
            ry="68"
            fill={serverBroken ? `url(#glow-red-${uid})` : `url(#glow-blue-${uid})`}
            style={{ opacity: showServer ? 1 : 0, transition: 'opacity 500ms ease' }}
          />
          <ellipse
            cx="718"
            cy="275"
            rx="100"
            ry="60"
            fill={dbBroken ? `url(#glow-red-${uid})` : `url(#glow-violet-${uid})`}
            style={{ opacity: showDb ? 1 : 0, transition: 'opacity 500ms ease' }}
          />

          {/* ==================== FLOWING CONNECTOR PATHS ==================== */}

          {/* 1. Laptop <-> DNS Path */}
          <g style={revealStyle(showDns)}>
            <path
              d="M 245 242 Q 305 202 375 178"
              fill="none"
              stroke={dnsBroken ? '#fb7185' : stepIdx === 1 ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)'}
              strokeWidth={stepIdx === 1 || dnsBroken ? 2.6 : 1.7}
              strokeDasharray="6 6"
            />
            {showDns && stepIdx === 1 && !dnsBroken && (
              <circle cx={dnsBead.x} cy={dnsBead.y} r="5.5" fill="#fde68a" stroke="#451a03" strokeWidth="1.5" />
            )}
            <DioramaPill
              x={318}
              y={236}
              text={dnsBroken ? 'ไม่พบชื่อเว็บ!' : stepIdx === 1 ? 'ถามหาเลข IP' : 'จำไว้ 5 นาที'}
              tone={dnsBroken ? 'fault' : stepIdx === 1 ? 'amber' : 'neutral'}
            />
          </g>

          {/* 2. Subtle DNS -> Server Arc (Step 3+) */}
          <g style={revealStyle(showServer && !dnsBroken, 0.72)}>
            <path
              d="M 448 168 Q 498 184 534 218"
              fill="none"
              stroke={`url(#path-amber-${uid})`}
              strokeWidth="2.2"
            />
            <circle cx={dnsToServer[1]!.x} cy={dnsToServer[1]!.y - 2} r="3.8" fill="#fbbf24" />
          </g>

          {/* 3. Main Laptop <-> Web Server Glowing Path (Step 3+) */}
          <g style={revealStyle(showServer && !dnsBroken)}>
            <path
              d="M 242 306 Q 342 362 438 326 L 536 274"
              fill="none"
              stroke={tlsBroken || serverBroken ? '#fb7185' : `url(#path-teal-${uid})`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Arrowheads */}
            <polygon points="539,272 526,272 531,282" fill={tlsBroken || serverBroken ? '#fb7185' : '#38bdf8'} />

            {showServer && !dnsBroken && !tlsBroken && !serverBroken && stepIdx === 2 && (
              <circle cx={reqBead.x} cy={reqBead.y} r="6" fill="#f0fdfa" stroke="#0d9488" strokeWidth="2.2" />
            )}
            {showServer && !dnsBroken && !tlsBroken && !serverBroken && stepIdx >= 3 && (
              <>
                <circle cx={reqBead.x} cy={reqBead.y} r="6" fill="#fbbf24" stroke="#451a03" strokeWidth="1.5" />
                {!dbBroken && (
                  <circle cx={resBead.x} cy={resBead.y} r="6" fill="#2dd4bf" stroke="#042f2e" strokeWidth="1.5" />
                )}
              </>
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
            />
          </g>

          {/* 4. Web Server <-> Database Vault Path (Step 4+) */}
          <g style={revealStyle(showDb && !dnsBroken && !tlsBroken && !serverBroken)}>
            <path
              d="M 608 278 Q 658 310 704 280"
              fill="none"
              stroke={dbBroken ? '#fb7185' : '#a78bfa'}
              strokeWidth="2.6"
              strokeDasharray={dbBroken ? '5 5' : undefined}
            />
            {showDb && !dnsBroken && !tlsBroken && !serverBroken && !dbBroken && (
              <>
                <circle cx={dbReqBead.x} cy={dbReqBead.y} r="5" fill="#fbbf24" stroke="#451a03" strokeWidth="1.3" />
                <circle cx={dbResBead.x} cy={dbResBead.y} r="5" fill="#2dd4bf" stroke="#042f2e" strokeWidth="1.3" />
              </>
            )}
          </g>

          {/* ==================== 2.5D PLAYFUL DIORAMA TILES ==================== */}

          {/* TILE 1: Sleek Illustrated Laptop (Always Visible from Step 1) */}
          <g transform="translate(186, 286)">
            <ellipse cx="0" cy="40" rx="80" ry="30" fill="rgba(0,0,0,0.48)" />
            {/* Sleek dark-teal glow plinth */}
            <path d="M -64 4 L -64 14 C -64 20 -58 26 -50 30 L -8 50 C -2 53 2 53 8 50 L 50 30 C 58 26 64 20 64 14 L 64 4 Z" fill="#1e2430" stroke="#2dd4bf" strokeOpacity="0.4" strokeWidth="1.2" />
            <path d="M -56 -2 L -8 -26 C -2 -29 2 -29 8 -26 L 56 -2 C 64 2 64 8 56 12 L 8 36 C 2 39 -2 39 -8 36 L -56 12 C -64 8 -64 2 -56 -2 Z" fill="#283040" stroke="#3b4559" strokeWidth="1.1" />

            {/* Crisp Silver Laptop Base */}
            <path d="M -46 -4 L 4 -29 L 52 -5 L 2 20 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M -46 -4 L 2 20 L 2 25 L -46 1 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.1" />
            <path d="M 52 -5 L 2 20 L 2 25 L 52 0 Z" fill="#64748b" stroke="#334155" strokeWidth="1.1" />
            {/* Keyboard keys */}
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
            {/* Mini Webshop Cards on Screen */}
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
          <DioramaPill x={244} y={248} text="shop.example" />

          {/* TILE 2: Marigold DNS Radio Tower Diorama (Step 2+) */}
          <g style={revealStyle(showDns)}>
            <g transform="translate(408, 162)">
              <ellipse cx="0" cy="40" rx="64" ry="26" fill="rgba(0,0,0,0.42)" />
              {/* Marigold Isometric Base Tile */}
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
              {/* Miniature Base Building Block */}
              <path d="M -22 -4 L -22 10 L 0 21 L 22 10 L 22 -4 L 0 7 Z" fill={dnsBroken ? '#e11d48' : '#d97706'} stroke="#451a03" strokeWidth="1" />
              <path d="M -22 -4 L 0 -15 L 22 -4 L 0 7 Z" fill={dnsBroken ? '#fda4af' : '#fef3c7'} stroke="#78350f" strokeWidth="1" />

              {/* Iconic Radio Lattice Tower Spire + Glowing Beacon Waves */}
              <path
                d="M -12 -6 L 0 -64 L 12 -6 M -8 -24 L 8 -24 M -5 -42 L 5 -42 M -10 -12 L 6 -32 M 10 -12 L -6 -32"
                fill="none"
                stroke={dnsBroken ? '#fecdd3' : '#fef08a'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Glowing Signal Beacon + Concentric Wave Arcs */}
              <circle cx="0" cy="-66" r="4.5" fill={dnsBroken ? '#f43f5e' : '#fef08a'} />
              {!dnsBroken && (
                <>
                  <path d="M -12 -74 A 14 14 0 0 0 -12 -58 M 12 -74 A 14 14 0 0 1 12 -58" fill="none" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
                  <path d="M -20 -80 A 22 22 0 0 0 -20 -52 M 20 -80 A 22 22 0 0 1 20 -52" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
                </>
              )}
              {/* Label cleanly below tile */}
              <text x="0" y="64" textAnchor="middle" fill={dnsBroken ? '#fda4af' : '#fde68a'} fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                DNS · สมุดโทรศัพท์
              </text>
            </g>
          </g>

          {/* TILE 3: Cerulean Web Server Tower Diorama (Step 3+) */}
          <g style={revealStyle(showServer, dnsBroken || tlsBroken ? 0.28 : 1)}>
            <g transform="translate(570, 248)">
              <ellipse cx="0" cy="48" rx="68" ry="28" fill="rgba(0,0,0,0.46)" />
              {/* Cerulean Isometric Plinth */}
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

              {/* Tall Sculpted Server Rack Building */}
              <path d="M -30 -54 L 0 -39 L 0 22 L -30 7 Z" fill={serverBroken ? `url(#err-side-${uid})` : `url(#srv-left-${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M 30 -54 L 0 -39 L 0 22 L 30 7 Z" fill={serverBroken ? '#881337' : `url(#srv-right-${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M -30 -54 L 0 -69 L 30 -54 L 0 -39 Z" fill={serverBroken ? `url(#err-top-${uid})` : `url(#srv-top-${uid})`} stroke="#0f172a" strokeWidth="1.3" strokeLinejoin="round" />

              {/* Glowing Server Blade Slots on Left Face */}
              {[-40, -27, -14, -1].map((y, idx) => (
                <g key={y}>
                  <path d={`M -24 ${y} L -6 ${y + 9}`} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                  <path d={`M -23 ${y + 0.5} L -14 ${y + 5}`} stroke={serverBroken ? '#fda4af' : idx === 0 ? '#2dd4bf' : '#7dd3fc'} strokeWidth="2" strokeLinecap="round" />
                  <circle cx="-9" cy={y + 7.5} r="1.4" fill={serverBroken ? '#fb7185' : '#2dd4bf'} />
                </g>
              ))}
              {/* Vertical Vent Lines on Right Face */}
              {[8, 15, 22].map((x) => (
                <line key={x} x1={x} y1={-36 - (24 - x) * 0.45} x2={x} y2={8 - (24 - x) * 0.45} stroke="rgba(186,230,253,0.35)" strokeWidth="1.5" strokeLinecap="round" />
              ))}

              {/* Floating Green/Teal 30% Gauge Pill above Server Tower */}
              {!dnsBroken && !tlsBroken && (
                <g transform="translate(0, -92)">
                  <rect
                    x="-40"
                    y="-14"
                    width="80"
                    height="28"
                    rx="14"
                    fill={serverBroken ? '#2d1419' : '#0f2928'}
                    stroke={serverBroken ? '#fb7185' : '#2dd4bf'}
                    strokeWidth="1.4"
                  />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fill={serverBroken ? '#fecdd3' : '#5eead4'}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, sans-serif"
                  >
                    {serverBroken ? '502 DOWN' : stepIdx >= 3 ? '⚡ 30%' : '⚡ 14%'}
                  </text>
                </g>
              )}

              <text x="0" y="72" textAnchor="middle" fill={serverBroken ? '#fda4af' : '#bae6fd'} fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                Web Server
              </text>
            </g>
          </g>

          {/* TILE 4: Plum-Violet Database Cylinder Vault Diorama (Step 4+) */}
          <g style={revealStyle(showDb, dnsBroken || tlsBroken || serverBroken ? 0.28 : 1)}>
            <g transform="translate(718, 274)">
              <ellipse cx="0" cy="40" rx="60" ry="24" fill="rgba(0,0,0,0.45)" />
              {/* Vault Isometric Base Plinth */}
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

              {/* Stacked Glossy Database Cylinder Vault */}
              <path
                d="M -30 -44 L -30 4 C -30 14 30 14 30 4 L 30 -44 Z"
                fill={dbBroken ? `url(#err-side-${uid})` : `url(#db-side-${uid})`}
                stroke="#2e1065"
                strokeWidth="1.3"
              />
              {/* Cylinder Ring Grooves + Glowing Status Dots */}
              <path d="M -30 -28 C -30 -18 30 -18 30 -28" fill="none" stroke="rgba(233,213,255,0.55)" strokeWidth="1.6" />
              <path d="M -30 -12 C -30 -2 30 -2 30 -12" fill="none" stroke="rgba(233,213,255,0.55)" strokeWidth="1.6" />
              <circle cx="-18" cy="-19" r="2" fill={dbBroken ? '#fecdd3' : '#5eead4'} />
              <circle cx="-18" cy="-3" r="2" fill={dbBroken ? '#fecdd3' : '#5eead4'} />
              {/* Glossy Top Ellipse */}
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

              <text x="0" y="64" textAnchor="middle" fill={dbBroken ? '#fda4af' : '#ddd6fe'} fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                Database · คลังสินค้า
              </text>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
