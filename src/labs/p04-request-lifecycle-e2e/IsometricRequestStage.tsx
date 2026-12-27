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
 * Reusable 2.5D Isometric Rounded Hex Block (matching the clean illustrated look
 * of designed-to-scale: flat-shaded pastel top/left/right planes + soft shadow).
 */
function IsoBlock({
  cx,
  cy,
  topGrad,
  leftColor,
  rightColor,
  strokeColor,
  opacity = 1,
  scale = 1,
  children,
}: {
  cx: number;
  cy: number;
  topGrad: string;
  leftColor: string;
  rightColor: string;
  strokeColor: string;
  opacity?: number;
  scale?: number;
  children?: React.ReactNode;
}) {
  return (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      style={{
        opacity,
        transition: 'opacity 360ms ease, transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Ground drop shadow */}
      <ellipse cx="0" cy="48" rx="64" ry="26" fill="rgba(0, 0, 0, 0.34)" />
      {/* Left extruded wall */}
      <path
        d="M -60 -2 L -60 22 Q -60 29 -53 33 L -6 56 Q 0 59 0 54 L 0 26 Z"
        fill={leftColor}
        stroke={strokeColor}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right extruded wall */}
      <path
        d="M 60 -2 L 60 22 Q 60 29 53 33 L 6 56 Q 0 59 0 54 L 0 26 Z"
        fill={rightColor}
        stroke={strokeColor}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Top rounded isometric diamond face */}
      <path
        d="M -54 -6 L -7 -30 Q 0 -33 7 -30 L 54 -6 Q 62 -2 54 3 L 7 27 Q 0 30 -7 27 L -54 3 Q -62 -2 -54 -6 Z"
        fill={`url(#${topGrad})`}
        stroke={strokeColor}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Specular top rim highlight */}
      <path
        d="M -48 -5 L -5 -27 Q 0 -29 5 -27 L 48 -5"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {children}
    </g>
  );
}

/** Crisp floating dark/light adaptive pill badge on the isometric stage */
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
  const width = Math.max(88, text.length * 7.4 + (icon ? 36 : 24));
  const bg =
    tone === 'fault'
      ? '#2b1418'
      : tone === 'hit'
        ? '#14291c'
        : tone === 'amber'
          ? '#2a220f'
          : '#141720';
  const border =
    tone === 'fault'
      ? '#ef6a61'
      : tone === 'hit'
        ? '#62d26f'
        : tone === 'amber'
          ? '#e3ae3c'
          : 'rgba(255,255,255,0.28)';
  const fg =
    tone === 'fault'
      ? '#ffb3ac'
      : tone === 'hit'
        ? '#b9efbf'
        : tone === 'amber'
          ? '#f6d58f'
          : '#f2f3f6';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-width / 2}
        y={-15}
        width={width}
        height={30}
        rx={15}
        fill={bg}
        stroke={border}
        strokeWidth="1.35"
      />
      {icon === 'globe' && (
        <g transform={`translate(${-width / 2 + 15}, 0)`} stroke={fg} strokeWidth="1.3" fill="none">
          <circle r="6" />
          <ellipse rx="2.7" ry="6" />
          <line x1="-6" y1="0" x2="6" y2="0" />
        </g>
      )}
      {icon === 'user' && (
        <g transform={`translate(${-width / 2 + 15}, 0)`} stroke={fg} strokeWidth="1.3" fill="none">
          <circle cy="-2.2" r="2.6" />
          <path d="M -5 5 C -4 1.8 4 1.8 5 5" strokeLinecap="round" />
        </g>
      )}
      {icon === 'alert' && (
        <g transform={`translate(${-width / 2 + 15}, 0)`}>
          <circle r="6.5" fill="#ef6a61" />
          <text x="0" y="3.5" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800" fontFamily="monospace">!</text>
        </g>
      )}
      <text
        x={icon ? 8 : 0}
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

  // Progressive visibility by step (1 concept enters per step!)
  const showDns = stepIdx >= 1;
  const showServer = stepIdx >= 2;
  const showDb = stepIdx >= 3;
  const showLoadedScreen = stepIdx >= 3 && fault === 'healthy';

  // Fault states
  const dnsBroken = fault === 'dns_fail';
  const tlsBroken = fault === 'tls_expired';
  const serverBroken = fault === 'bad_gateway_502';
  const dbBroken = fault === 'db_timeout_504';

  // Isometric paths
  const laptopToDns: Pt[] = [
    { x: 266, y: 242 },
    { x: 392, y: 174 },
  ];
  const laptopToServer: Pt[] = [
    { x: 258, y: 318 },
    { x: 378, y: 378 },
    { x: 518, y: 304 },
  ];
  const serverToDb: Pt[] = [
    { x: 615, y: 230 },
    { x: 660, y: 204 },
  ];

  // Animated dot positions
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
        viewBox="55 48 730 365"
        className="w-full h-full max-w-[880px] max-h-[460px]"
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
            <rect x="0" y="0" width="840" height="430" fill={`url(#iso-mask-g-${uid})`} />
          </mask>

          {/* Block Top Gradients */}
          <linearGradient id={`slab-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9da2ad" />
            <stop offset="100%" stopColor="#777c87" />
          </linearGradient>
          <linearGradient id={`dns-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde39b" />
            <stop offset="100%" stopColor="#edb44c" />
          </linearGradient>
          <linearGradient id={`srv-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#badcfa" />
            <stop offset="100%" stopColor="#7bb1e6" />
          </linearGradient>
          <linearGradient id={`db-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d7c9fb" />
            <stop offset="100%" stopColor="#9f89e8" />
          </linearGradient>
          <linearGradient id={`err-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fdb2ab" />
            <stop offset="100%" stopColor="#e56056" />
          </linearGradient>
        </defs>

        {/* Isometric Grid Background */}
        <rect width="840" height="430" fill={`url(#iso-pat-${uid})`} mask={`url(#iso-mask-${uid})`} />

        {/* ==================== CONNECTIONS ==================== */}

        {/* 1. Laptop <-> DNS Link (Step 2+) */}
        {showDns && (
          <g style={{ opacity: stepIdx >= 2 && !dnsBroken ? 0.55 : 1, transition: 'opacity 300ms ease' }}>
            <line
              x1={laptopToDns[0]!.x}
              y1={laptopToDns[0]!.y}
              x2={laptopToDns[1]!.x}
              y2={laptopToDns[1]!.y}
              stroke={dnsBroken ? '#ef6a61' : stepIdx === 1 ? '#e3ae3c' : '#8b909d'}
              strokeWidth={stepIdx === 1 || dnsBroken ? 2.2 : 1.5}
              strokeDasharray="6 6"
            />
            {stepIdx === 1 && !dnsBroken && (
              <circle cx={dnsDot.x} cy={dnsDot.y} r="5" fill="#fde39b" stroke="#221907" strokeWidth="1.5" />
            )}
            <StagePill
              x={338}
              y={214}
              text={dnsBroken ? 'ไม่พบชื่อเว็บ!' : stepIdx === 1 ? 'ถามหาเลข IP' : 'จำไว้ 5 นาที (cached)'}
              tone={dnsBroken ? 'fault' : stepIdx === 1 ? 'amber' : 'neutral'}
              icon={dnsBroken ? 'alert' : undefined}
            />
          </g>
        )}

        {/* 2. Laptop <-> Web Server Link (Step 3+) */}
        {showServer && !dnsBroken && (
          <g style={{ opacity: serverBroken ? 0.85 : 1 }}>
            <polyline
              points={`${laptopToServer[0]!.x},${laptopToServer[0]!.y} ${laptopToServer[1]!.x},${laptopToServer[1]!.y} ${laptopToServer[2]!.x},${laptopToServer[2]!.y}`}
              fill="none"
              stroke={tlsBroken || serverBroken ? '#ef6a61' : '#d5d9e2'}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Arrowheads */}
            <polygon points="520,302 508,303 513,312" fill={tlsBroken || serverBroken ? '#ef6a61' : '#d5d9e2'} />
            <polygon points="256,317 268,318 263,327" fill={tlsBroken || serverBroken ? '#ef6a61' : '#d5d9e2'} />

            {/* Moving Packet Dots */}
            {!tlsBroken && !serverBroken && stepIdx === 2 && (
              <circle cx={reqDot.x} cy={reqDot.y} r="5.5" fill="#f4fbef" stroke="#2f8a43" strokeWidth="2" />
            )}
            {!tlsBroken && !serverBroken && stepIdx >= 3 && (
              <>
                <circle cx={reqDot.x} cy={reqDot.y} r="5.5" fill="#f3b47f" stroke="#2c190a" strokeWidth="1.4" />
                {!dbBroken && (
                  <circle cx={resDot.x} cy={resDot.y} r="5.5" fill="#89e091" stroke="#0d2613" strokeWidth="1.4" />
                )}
              </>
            )}

            <StagePill
              x={430}
              y={376}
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
        )}

        {/* 3. Web Server <-> Database Link (Step 4+) */}
        {showDb && !dnsBroken && !tlsBroken && !serverBroken && (
          <g>
            <line
              x1={serverToDb[0]!.x}
              y1={serverToDb[0]!.y}
              x2={serverToDb[1]!.x}
              y2={serverToDb[1]!.y}
              stroke={dbBroken ? '#ef6a61' : '#b7a6f5'}
              strokeWidth="2.1"
              strokeDasharray={dbBroken ? '5 5' : undefined}
            />
            {!dbBroken && (
              <>
                <circle cx={dbReqDot.x} cy={dbReqDot.y} r="4.5" fill="#f3b47f" stroke="#2c190a" strokeWidth="1.2" />
                <circle cx={dbResDot.x} cy={dbResDot.y} r="4.5" fill="#89e091" stroke="#0d2613" strokeWidth="1.2" />
              </>
            )}
          </g>
        )}

        {/* ==================== 2.5D ISOMETRIC NODES ==================== */}

        {/* NODE 1: User Laptop on Sleek Isometric Slab (Always Visible from Step 1) */}
        <g transform="translate(195, 272)">
          {/* Soft floor shadow */}
          <ellipse cx="0" cy="46" rx="84" ry="34" fill="rgba(0,0,0,0.38)" />
          {/* Rounded Aluminum Base Slab */}
          <path
            d="M -72 0 L -72 15 Q -72 22 -64 26 L -8 54 Q 0 58 8 54 L 64 26 Q 72 22 72 15 L 72 0 Z"
            fill="#565b66"
            stroke="#2a2d35"
            strokeWidth="1.3"
          />
          <path
            d="M -64 -5 L -8 -33 Q 0 -37 8 -33 L 64 -5 Q 72 -1 64 4 L 8 32 Q 0 36 -8 32 L -64 4 Q -72 -1 -64 -5 Z"
            fill={`url(#slab-top-${uid})`}
            stroke="#363a45"
            strokeWidth="1.3"
          />
          <path d="M -56 -4 L -6 -29 Q 0 -32 6 -29 L 56 -4" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.2" />

          {/* Laptop Keyboard Deck */}
          <path
            d="M -42 -2 L -2 -22 L 42 0 L 2 20 Z"
            fill="#dfe2e8"
            stroke="#3b404c"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M -42 -2 L 2 20 L 2 24 L -42 2 Z" fill="#9ca2ae" stroke="#3b404c" strokeWidth="1.1" />
          <path d="M 42 0 L 2 20 L 2 24 L 42 4 Z" fill="#7c828f" stroke="#3b404c" strokeWidth="1.1" />
          {/* Subtle keyboard grid lines */}
          <path d="M -26 -2 L -2 -14 L 22 -2 L -2 10 Z" fill="#b7bcc6" opacity="0.85" />
          <path d="M -18 -2 L 6 10 M -10 -6 L 14 6 M -14 4 L 10 -8 M -6 8 L 18 -4" stroke="#6f7582" strokeWidth="0.9" />
          {/* Trackpad */}
          <path d="M -4 11 L 4 7 L 11 10.5 L 3 14.5 Z" fill="#c6cbd4" stroke="#7d8390" strokeWidth="0.7" />

          {/* Open Laptop Display Lid */}
          <path
            d="M -42 -2 L -42 -58 Q -42 -63 -37 -66 L -4 -82 Q 1 -85 1 -79 L 1 -23 Z"
            fill="#272b34"
            stroke="#15171d"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Inner Screen */}
          <path
            d="M -37 -8 L -37 -56 L -4 -73 L -4 -25 Z"
            fill={fault !== 'healthy' ? '#2c171b' : '#f7f7fb'}
          />
          {/* Screen Browser Top Bar */}
          <path d="M -37 -56 L -4 -73 L -4 -66 L -37 -49 Z" fill={fault !== 'healthy' ? '#ef6a61' : '#e4e7ef'} />
          {/* Screen UI Content (skeleton -> loaded shop cards!) */}
          {fault !== 'healthy' ? (
            <path d="M -28 -36 L -14 -43 M -28 -28 L -18 -33" stroke="#ef6a61" strokeWidth="2.5" strokeLinecap="round" />
          ) : showLoadedScreen ? (
            <>
              <path d="M -33 -44 L -8 -57 L -8 -45 L -33 -32 Z" fill="#9d88e2" opacity="0.72" />
              <path d="M -33 -28 L -22 -34 L -22 -22 L -33 -16 Z" fill="#62d26f" opacity="0.85" />
              <path d="M -19 -35 L -8 -41 L -8 -29 L -19 -23 Z" fill="#5b9fe0" opacity="0.85" />
            </>
          ) : (
            <>
              <path d="M -33 -44 L -8 -57 L -8 -46 L -33 -33 Z" fill="#d4d7e2" />
              <path d="M -33 -28 L -14 -38 L -14 -32 L -33 -22 Z" fill="#e2e5ee" />
            </>
          )}
        </g>

        {/* User Top & Bottom Floating Pills */}
        <StagePill x={182} y={142} text="https://shop.example" icon="globe" />
        <StagePill x={195} y={358} text="คุณ (Browser)" icon="user" />

        {/* NODE 2: Golden DNS Resolver Block (Step 2+) */}
        {showDns && (
          <IsoBlock
            cx={455}
            cy={124}
            topGrad={dnsBroken ? `err-top-${uid}` : `dns-top-${uid}`}
            leftColor={dnsBroken ? '#c94c43' : '#d89b37'}
            rightColor={dnsBroken ? '#a63830' : '#b87d21'}
            strokeColor={dnsBroken ? '#7c221b' : '#7a5214'}
          >
            {/* Globe Icon */}
            <g transform="translate(0, -14)" stroke={dnsBroken ? '#3d0e0b' : '#3a2505'} strokeWidth="1.6" fill="none">
              <circle r="9.5" />
              <ellipse rx="4.2" ry="9.5" />
              <line x1="-9.5" y1="0" x2="9.5" y2="0" />
            </g>
            <text x="0" y="9" textAnchor="middle" fill={dnsBroken ? '#3d0e0b' : '#2e1d04'} fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
              DNS
            </text>
            <text x="0" y="21" textAnchor="middle" fill={dnsBroken ? '#521410' : '#4f3309'} fontSize="9.5" fontWeight="600" fontFamily="Anuphan, sans-serif">
              สมุดโทรศัพท์
            </text>
          </IsoBlock>
        )}

        {/* NODE 3: Sky-Blue Web Server Block (Step 3+) */}
        {showServer && (
          <>
            <IsoBlock
              cx={565}
              cy={256}
              topGrad={serverBroken ? `err-top-${uid}` : `srv-top-${uid}`}
              leftColor={serverBroken ? '#c94c43' : '#5c93cc'}
              rightColor={serverBroken ? '#a63830' : '#4074ab'}
              strokeColor={serverBroken ? '#7c221b' : '#254a73'}
              opacity={dnsBroken || tlsBroken ? 0.28 : 1}
            >
              {/* Server Rack Icon */}
              <g transform="translate(0, -14)" stroke={serverBroken ? '#3d0e0b' : '#102845'} strokeWidth="1.5" fill="none">
                <rect x="-11" y="-8" width="22" height="7" rx="1.8" />
                <rect x="-11" y="1.5" width="22" height="7" rx="1.8" />
                <circle cx="-7" cy="-4.5" r="1" fill="currentColor" />
                <circle cx="-7" cy="5" r="1" fill="currentColor" />
              </g>
              <text x="0" y="10" textAnchor="middle" fill={serverBroken ? '#3d0e0b' : '#0d223b'} fontSize="12.5" fontWeight="800" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                Web Server
              </text>
              <text x="0" y="21" textAnchor="middle" fill={serverBroken ? '#521410' : '#1b3d63'} fontSize="9.5" fontWeight="600" fontFamily="Anuphan, sans-serif">
                รับคำขอ &amp; ประมวลผล
              </text>
            </IsoBlock>

            {/* Mini Live Load Gauge Pill above Web Server */}
            {!dnsBroken && !tlsBroken && (
              <g transform="translate(565, 198)">
                <rect
                  x="-54"
                  y="-12"
                  width="108"
                  height="24"
                  rx="12"
                  fill="#141720"
                  stroke={serverBroken ? '#ef6a61' : 'rgba(255,255,255,0.24)'}
                  strokeWidth="1.25"
                />
                {serverBroken ? (
                  <text x="0" y="4" textAnchor="middle" fill="#ffb3ac" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
                    502 · OFFLINE
                  </text>
                ) : (
                  <>
                    <rect x="-40" y="-3.5" width="44" height="7" rx="3.5" fill="#262b38" />
                    <rect x="-40" y="-3.5" width={stepIdx >= 3 ? 22 : 12} height="7" rx="3.5" fill="#62d26f" />
                    <text x="27" y="4" textAnchor="middle" fill="#f2f3f6" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
                      {stepIdx >= 3 ? '30%' : '14%'}
                    </text>
                  </>
                )}
              </g>
            )}
          </>
        )}

        {/* NODE 4: Violet Database Block (Step 4+) */}
        {showDb && (
          <>
            <IsoBlock
              cx={706}
              cy={170}
              topGrad={dbBroken ? `err-top-${uid}` : `db-top-${uid}`}
              leftColor={dbBroken ? '#c94c43' : '#7e67cf'}
              rightColor={dbBroken ? '#a63830' : '#634db3'}
              strokeColor={dbBroken ? '#7c221b' : '#3d2c7a'}
              opacity={dnsBroken || tlsBroken || serverBroken ? 0.28 : 1}
              scale={0.94}
            >
              {/* Database Cylinder Icon */}
              <g transform="translate(0, -14)" stroke={dbBroken ? '#3d0e0b' : '#20134d'} strokeWidth="1.5" fill="none">
                <ellipse cx="0" cy="-6" rx="10" ry="3.8" />
                <path d="M -10 -6 L -10 5 C -10 7.5 10 7.5 10 5 L 10 -6" />
                <path d="M -10 -0.5 C -10 2 10 2 10 -0.5" />
              </g>
              <text x="0" y="10" textAnchor="middle" fill={dbBroken ? '#3d0e0b' : '#1c1142'} fontSize="12.5" fontWeight="800" fontFamily="Plus Jakarta Sans, Anuphan, sans-serif">
                Database
              </text>
              <text x="0" y="21" textAnchor="middle" fill={dbBroken ? '#521410' : '#2e1d6b'} fontSize="9.5" fontWeight="600" fontFamily="Anuphan, sans-serif">
                คลังสินค้า
              </text>
            </IsoBlock>

            {dbBroken && (
              <StagePill x={706} y={108} text="504 · ค้นช้าเกิน 30 วิ" tone="fault" icon="alert" />
            )}
          </>
        )}
      </svg>
    </div>
  );
}
