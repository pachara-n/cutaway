import type { DioramaColor, DioramaNodeSpec, PillTone } from './types';

export interface TilePalette {
  topA: string;
  topB: string;
  leftA: string;
  leftB: string;
  rightA: string;
  rightB: string;
  stroke: string;
  glow: string;
  linkColor: string;
  text: string;
}

export const COLOR_PALETTE: Record<DioramaColor, TilePalette> = {
  teal: {
    topA: '#99f6e4',
    topB: '#14b8a6',
    leftA: '#0d9488',
    leftB: '#115e59',
    rightA: '#0f766e',
    rightB: '#134e4a',
    stroke: '#042f2e',
    glow: '#14b8a6',
    linkColor: 'var(--diorama-link-teal)',
    text: 'var(--diorama-label-teal)',
  },
  amber: {
    topA: '#fde68a',
    topB: '#f59e0b',
    leftA: '#d97706',
    leftB: '#92400e',
    rightA: '#b45309',
    rightB: '#78350f',
    stroke: '#451a03',
    glow: '#f59e0b',
    linkColor: 'var(--diorama-link-amber)',
    text: 'var(--diorama-label-amber)',
  },
  blue: {
    topA: '#bae6fd',
    topB: '#38bdf8',
    leftA: '#3b82f6',
    leftB: '#1d4ed8',
    rightA: '#2563eb',
    rightB: '#1e3a8a',
    stroke: '#0f172a',
    glow: '#38bdf8',
    linkColor: 'var(--diorama-link-blue)',
    text: 'var(--diorama-label-blue)',
  },
  violet: {
    topA: '#e9d5ff',
    topB: '#a855f7',
    leftA: '#9333ea',
    leftB: '#581c87',
    rightA: '#7e22ce',
    rightB: '#3b0764',
    stroke: '#2e1065',
    glow: '#a78bfa',
    linkColor: 'var(--diorama-link-violet)',
    text: 'var(--diorama-label-violet)',
  },
  rose: {
    topA: '#fecdd3',
    topB: '#f43f5e',
    leftA: '#e11d48',
    leftB: '#881337',
    rightA: '#be123c',
    rightB: '#4c0519',
    stroke: '#4c0519',
    glow: '#fb7185',
    linkColor: 'var(--diorama-link-rose)',
    text: 'var(--diorama-label-rose)',
  },
  emerald: {
    topA: '#a7f3d0',
    topB: '#10b981',
    leftA: '#059669',
    leftB: '#065f46',
    rightA: '#047857',
    rightB: '#064e3b',
    stroke: '#022c22',
    glow: '#34d399',
    linkColor: 'var(--diorama-link-emerald)',
    text: 'var(--diorama-label-emerald)',
  },
  slate: {
    topA: '#cbd5e1',
    topB: '#64748b',
    leftA: '#334155',
    leftB: '#1e293b',
    rightA: '#1e293b',
    rightB: '#0f172a',
    stroke: '#0f172a',
    glow: '#64748b',
    linkColor: 'var(--diorama-link-slate)',
    text: 'var(--diorama-label-slate)',
  },
};

export function measurePillWidth(text: string): number {
  let units = 0;
  for (const ch of text) {
    // Thai combining vowels/tone marks take 0 advance width
    const code = ch.charCodeAt(0);
    if (
      (code >= 0x0e31 && code <= 0x0e3a && code !== 0x0e32 && code !== 0x0e33) ||
      (code >= 0x0e47 && code <= 0x0e4e)
    ) {
      continue;
    }
    units += code > 0x0e00 ? 7.1 : 6.9;
  }
  return Math.max(76, Math.ceil(units + 24));
}

export function DioramaPill({
  x,
  y,
  text,
  tone = 'neutral',
  opacity = 1,
}: {
  x: number;
  y: number;
  text: string;
  tone?: PillTone;
  opacity?: number;
}) {
  if (opacity <= 0.01) return null;
  const width = measurePillWidth(text);
  const bg =
    tone === 'fault'
      ? 'var(--diorama-pill-fault-bg)'
      : tone === 'teal'
        ? 'var(--diorama-pill-teal-bg)'
        : tone === 'amber'
          ? 'var(--diorama-pill-amber-bg)'
          : tone === 'violet'
            ? 'var(--diorama-pill-violet-bg)'
            : 'var(--diorama-pill-neutral-bg)';
  const border =
    tone === 'fault'
      ? 'var(--diorama-pill-fault-border)'
      : tone === 'teal'
        ? 'var(--diorama-pill-teal-border)'
        : tone === 'amber'
          ? 'var(--diorama-pill-amber-border)'
          : tone === 'violet'
            ? 'var(--diorama-pill-violet-border)'
            : 'var(--diorama-pill-neutral-border)';
  const fg =
    tone === 'fault'
      ? 'var(--diorama-pill-fault-fg)'
      : tone === 'teal'
        ? 'var(--diorama-pill-teal-fg)'
        : tone === 'amber'
          ? 'var(--diorama-pill-amber-fg)'
          : tone === 'violet'
            ? 'var(--diorama-pill-violet-fg)'
            : 'var(--diorama-pill-neutral-fg)';

  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      <rect x={-width / 2} y={-13} width={width} height={26} rx={9} fill={bg} stroke={border} strokeWidth="1.2" />
      <text
        x="0"
        y="4"
        textAnchor="middle"
        fill={fg}
        fontSize="11.5"
        fontWeight="600"
        fontFamily="JetBrains Mono, Anuphan, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

/** Shared rounded isometric base plinth */
function IsoPlinth({ pal, width = 52 }: { pal: TilePalette; width?: number }) {
  const s = width / 52;
  return (
    <g transform={`scale(${s})`}>
      <path
        d="M -52 2 L -52 14 C -52 20 -47 25 -40 28 L -8 44 C -2 47 2 47 8 44 L 40 28 C 47 25 52 20 52 14 L 52 2 Z"
        fill={pal.rightB}
        stroke={pal.stroke}
        strokeWidth="1.2"
      />
      <path
        d="M -44 -4 L -8 -22 C -2 -25 2 -25 8 -22 L 44 -4 C 52 0 52 6 44 10 L 8 28 C 2 31 -2 31 -8 28 L -44 10 C -52 6 -52 0 -44 -4 Z"
        fill={pal.topB}
        stroke={pal.leftB}
        strokeWidth="1.15"
      />
    </g>
  );
}

/** Returns top anchor Y of the tile graphic so badges always sit cleanly above with zero overlap */
export function getTileBadgeY(node: DioramaNodeSpec): number {
  const slots = node.metaSlots ?? [];
  switch (node.kind) {
    case 'laptop':
      return -102;
    case 'server':
    case 'shield':
    case 'tower':
      return -88;
    case 'stack': {
      const count = Math.max(1, Math.min(4, slots.length));
      return -(22 + count * 20 + 18);
    }
    case 'doc':
      return -76;
    case 'database':
    case 'key':
      return -72;
    case 'bucket':
      return -64;
    case 'cpu':
    case 'heap':
    case 'queue':
    case 'tree':
    case 'disk':
      return -60;
  }
}

export function DioramaTileGraphic({ node }: { node: DioramaNodeSpec }) {
  const pal = node.fault ? COLOR_PALETTE.rose : COLOR_PALETTE[node.color];
  const slots = node.metaSlots ?? [];

  switch (node.kind) {
    case 'laptop':
      return (
        <g>
          <path d="M -56 2 L -56 12 C -56 18 -51 23 -43 27 L -8 45 C -2 48 2 48 8 45 L 43 27 C 51 23 56 18 56 12 L 56 2 Z" fill="#1e2430" stroke={pal.glow} strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M -48 -4 L -8 -24 C -2 -27 2 -27 8 -24 L 48 -4 C 56 0 56 6 48 10 L 8 30 C 2 33 -2 33 -8 30 L -48 10 C -56 6 -56 0 -48 -4 Z" fill="#283040" stroke="#3b4559" strokeWidth="1.1" />
          <path d="M -40 -4 L 4 -26 L 46 -5 L 2 17 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
          <path d="M -40 -4 L 2 17 L 2 22 L -40 1 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1" />
          <path d="M 46 -5 L 2 17 L 2 22 L 46 0 Z" fill="#64748b" stroke="#334155" strokeWidth="1" />
          <path d="M -26 -5 L 2 -19 L 26 -7 L -2 7 Z" fill="#cbd5e1" />
          <path d="M -44 -6 L -44 -56 C -44 -61 -41 -64 -36 -66 L 2 -85 C 6 -87 8 -84 8 -80 L 8 -28 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.3" />
          <path d="M -38 -10 L -38 -53 L 3 -73 L 3 -30 Z" fill={node.fault ? '#2c1519' : '#ffffff'} />
          <path d="M -38 -53 L 3 -73 L 3 -65 L -38 -45 Z" fill={node.fault ? '#f43f5e' : pal.glow} />
          <path d="M -33 -38 L -3 -53 L -3 -43 L -33 -28 Z" fill={node.fault ? '#fb7185' : pal.topA} />
          <path d="M -33 -24 L -13 -34 L -13 -28 L -33 -18 Z" fill={node.fault ? '#9f1239' : '#cbd5e1'} />
        </g>
      );

    case 'server':
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          <path d="M -28 -52 L 0 -38 L 0 20 L -28 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M 28 -52 L 0 -38 L 0 20 L 28 6 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M -28 -52 L 0 -66 L 28 -52 L 0 -38 Z" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          {[-38, -26, -14, -2].map((y, idx) => (
            <g key={y}>
              <path d={`M -22 ${y} L -6 ${y + 8}`} stroke="#0f172a" strokeWidth="4.2" strokeLinecap="round" />
              <path d={`M -21 ${y + 0.5} L -13 ${y + 4.5}`} stroke={node.fault ? '#fda4af' : idx === 0 ? '#2dd4bf' : pal.topA} strokeWidth="2" strokeLinecap="round" />
              <circle cx="-8.5" cy={y + 6.8} r="1.4" fill={node.fault ? '#fb7185' : '#2dd4bf'} />
            </g>
          ))}
        </g>
      );

    case 'database':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <path d="M -28 -44 L -28 4 C -28 14 28 14 28 4 L 28 -44 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.3" />
          <path d="M -28 -28 C -28 -18 28 -18 28 -28" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.5" />
          <path d="M -28 -12 C -28 -2 28 -2 28 -12" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.5" />
          <circle cx="-16" cy="-19" r="2" fill={node.fault ? '#fecdd3' : '#5eead4'} />
          <circle cx="-16" cy="-3" r="2" fill={node.fault ? '#fecdd3' : '#5eead4'} />
          <ellipse cx="0" cy="-44" rx="28" ry="11.5" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" />
        </g>
      );

    case 'tower':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <path d="M -20 -4 L -20 9 L 0 19 L 20 9 L 20 -4 L 0 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1" />
          <path d="M -20 -4 L 0 -14 L 20 -4 L 0 6 Z" fill={pal.topA} stroke={pal.stroke} strokeWidth="1" />
          <path d="M -11 -6 L 0 -62 L 11 -6 M -7 -24 L 7 -24 M -4 -42 L 4 -42" fill="none" stroke={pal.topA} strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="-64" r="4.5" fill={node.fault ? '#f43f5e' : pal.topA} />
          {!node.fault && (
            <>
              <path d="M -12 -72 A 14 14 0 0 0 -12 -56 M 12 -72 A 14 14 0 0 1 12 -56" fill="none" stroke={pal.topA} strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
              <path d="M -20 -78 A 22 22 0 0 0 -20 -50 M 20 -78 A 22 22 0 0 1 20 -50" fill="none" stroke={pal.glow} strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
            </>
          )}
        </g>
      );

    case 'cpu': {
      const chipText = slots[0] ?? '';
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          {/* Silicon IC Chip Package */}
          <path d="M -34 -12 L 0 -29 L 34 -12 L 0 5 Z" fill="#1e293b" stroke={pal.topA} strokeWidth="1.4" />
          <path d="M -34 -12 L 0 5 L 0 15 L -34 -2 Z" fill="#0f172a" stroke={pal.stroke} strokeWidth="1.1" />
          <path d="M 34 -12 L 0 5 L 0 15 L 34 -2 Z" fill="#1e293b" stroke={pal.stroke} strokeWidth="1.1" />
          {/* Glowing Die Center */}
          <path d="M -22 -12 L 0 -23 L 22 -12 L 0 -1 Z" fill={pal.topB} stroke={pal.topA} strokeWidth="1.2" />
          {/* Metallic Pins */}
          {[-20, -10, 0, 10].map((d) => (
            <g key={d}>
              <line x1={-30 + d * 0.6} y1={-4 + d * 0.35} x2={-36 + d * 0.6} y2={-1 + d * 0.35} stroke={pal.topA} strokeWidth="1.6" strokeLinecap="round" />
              <line x1={30 - d * 0.6} y1={-4 + d * 0.35} x2={36 - d * 0.6} y2={-1 + d * 0.35} stroke={pal.topA} strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
          {chipText && (
            <text
              x="0"
              y="-9.5"
              textAnchor="middle"
              fill="#04211e"
              fontSize={chipText.length > 5 ? '7.2' : '8.8'}
              fontWeight="700"
              fontFamily="JetBrains Mono, sans-serif"
            >
              {chipText}
            </text>
          )}
        </g>
      );
    }

    case 'stack': {
      // Crisp non-overlapping front-facing LIFO call-stack plates perched cleanly on isometric plinth
      const frames = slots.length > 0 ? slots.slice(0, 4) : ['frame()'];
      const maxChars = Math.max(...frames.map((f) => f.length), 6);
      const plateW = Math.min(114, Math.max(78, Math.ceil(maxChars * 6.2 + 18)));
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          {frames.map((frame, i) => {
            const yOff = -16 - i * 20;
            const isTop = i === frames.length - 1;
            return (
              <g key={`${frame}-${i}`} transform={`translate(0, ${yOff})`}>
                {/* 3D bottom lip for tactile depth */}
                <rect
                  x={-plateW / 2}
                  y={-5}
                  width={plateW}
                  height={16}
                  rx={5}
                  fill={pal.leftB}
                  stroke={pal.stroke}
                  strokeWidth="1"
                />
                {/* Crisp top card face */}
                <rect
                  x={-plateW / 2}
                  y={-8}
                  width={plateW}
                  height={16}
                  rx={5}
                  fill={isTop ? pal.topA : '#192231'}
                  stroke={isTop ? pal.stroke : pal.glow}
                  strokeWidth={isTop ? '1.2' : '1.1'}
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill={isTop ? '#04211e' : '#e2e8f0'}
                  fontSize="9.2"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, Anuphan, sans-serif"
                >
                  {frame.length > 16 ? `${frame.slice(0, 15)}…` : frame}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'heap': {
      const items = slots.length > 0 ? slots.slice(0, 2) : ['Obj #1', 'Obj #2'];
      return (
        <g>
          <IsoPlinth pal={pal} width={56} />
          {items.map((item, i) => {
            const xOff = items.length === 1 ? 0 : i === 0 ? -24 : 24;
            const yOff = i === 0 ? -20 : -14;
            const w = Math.max(42, Math.min(54, item.length * 6.2 + 12));
            return (
              <g key={`${item}-${i}`} transform={`translate(${xOff}, ${yOff})`}>
                <rect x={-w / 2} y={-8} width={w} height={20} rx={5} fill={pal.leftB} stroke={pal.stroke} strokeWidth="1" />
                <rect x={-w / 2} y={-11} width={w} height={20} rx={5} fill={pal.topA} stroke={pal.stroke} strokeWidth="1.15" />
                <text x="0" y="2" textAnchor="middle" fill="#0b0d12" fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono, Anuphan, sans-serif">
                  {item.length > 8 ? `${item.slice(0, 7)}…` : item}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'queue': {
      const items = slots.length > 0 ? slots.slice(0, 4) : ['R1', 'R2', 'R3'];
      const count = items.length;
      const maxLen = Math.max(...items.map((it) => it.length), 2);
      const cellW = Math.min(34, Math.max(20, Math.ceil(maxLen * 5.8 + 8)));
      const gap = 4;
      const totalW = count * cellW + (count - 1) * gap;
      const startX = -totalW / 2 + cellW / 2;
      return (
        <g>
          <IsoPlinth pal={pal} width={Math.max(58, Math.ceil(totalW / 2 + 12))} />
          <rect
            x={-totalW / 2 - 7}
            y={-24}
            width={totalW + 14}
            height={28}
            rx={7}
            fill="#141925"
            stroke={pal.glow}
            strokeWidth="1.2"
          />
          {items.map((item, i) => {
            const bx = startX + i * (cellW + gap);
            return (
              <g key={`${item}-${i}`} transform={`translate(${bx}, -10)`}>
                <rect
                  x={-cellW / 2}
                  y={-10}
                  width={cellW}
                  height={20}
                  rx={4}
                  fill={i === 0 ? pal.topA : pal.leftA}
                  stroke={pal.stroke}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill={i === 0 ? '#0b0d12' : '#f8fafc'}
                  fontSize={maxLen > 3 ? '7.5' : '8.5'}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, Anuphan, sans-serif"
                >
                  {item}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'bucket': {
      // Auto-sized non-overlapping cells so even multi-char Thai/binary tokens fit cleanly inside!
      const cells = slots.length > 0 ? slots.slice(0, 4) : ['0', '1', '2', '3'];
      const cleanCells = cells.map((c) => ({
        active: c.startsWith('*'),
        text: c.startsWith('*') ? c.slice(1) : c,
      }));
      const maxLen = Math.max(...cleanCells.map((c) => c.text.length), 2);
      const cellW = Math.min(62, Math.max(22, Math.ceil(maxLen * 6.3 + 10)));
      const gap = 5;
      const totalW = cleanCells.length * cellW + (cleanCells.length - 1) * gap;
      const startX = -totalW / 2 + cellW / 2;
      const plinthW = Math.max(56, Math.min(72, Math.ceil(totalW / 2 + 12)));

      return (
        <g>
          <IsoPlinth pal={pal} width={plinthW} />
          {cleanCells.map((cell, i) => {
            const x = startX + i * (cellW + gap);
            return (
              <g key={`${cell.text}-${i}`} transform={`translate(${x}, -22)`}>
                <rect
                  x={-cellW / 2}
                  y={-13}
                  width={cellW}
                  height={26}
                  rx={5}
                  fill={cell.active ? pal.topA : '#171d2a'}
                  stroke={cell.active ? pal.glow : pal.leftA}
                  strokeWidth={cell.active ? '1.7' : '1.25'}
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fill={cell.active ? '#0b0d12' : '#f1f5f9'}
                  fontSize={maxLen > 5 ? '8.5' : '9.2'}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, Anuphan, sans-serif"
                >
                  {cell.text}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'tree': {
      const keys = slots.length > 0 ? slots.slice(0, 3) : ['10', '42', '80'];
      const joined = keys.join(' · ');
      return (
        <g>
          <path d="M -56 -4 L 0 -28 L 56 -4 L 0 20 Z" fill={node.highlight ? pal.topA : pal.topB} stroke={pal.stroke} strokeWidth="1.3" />
          <path d="M -56 -4 L 0 20 L 0 30 L -56 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.2" />
          <path d="M 56 -4 L 0 20 L 0 30 L 56 6 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1.2" />
          <text
            x="0"
            y="-1"
            textAnchor="middle"
            fill="#0b0d12"
            fontSize={joined.length > 10 ? '8.2' : '9.2'}
            fontWeight="700"
            fontFamily="JetBrains Mono, Anuphan, sans-serif"
          >
            {joined}
          </text>
        </g>
      );
    }

    case 'shield':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <path
            d="M 0 -64 L 28 -52 L 28 -24 C 28 -4 14 10 0 18 C -14 10 -28 -4 -28 -24 L -28 -52 Z"
            fill={pal.leftA}
            stroke={pal.topA}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M 0 -54 L 18 -46 L 18 -25 C 18 -11 9 -1 0 6 C -9 -1 -18 -11 -18 -25 L -18 -46 Z"
            fill={pal.topB}
            opacity="0.7"
          />
          <path
            d={node.fault ? 'M -8 -32 L 8 -16 M 8 -32 L -8 -16' : 'M -9 -24 L -2 -17 L 11 -31'}
            fill="none"
            stroke="#0b0d12"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'key':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <rect x="-26" y="-44" width="52" height="44" rx="10" fill={pal.leftA} stroke={pal.topA} strokeWidth="1.8" />
          <circle cx="-6" cy="-22" r="9" fill="none" stroke={pal.topA} strokeWidth="3" />
          <path d="M 3 -22 L 18 -22 M 13 -22 L 13 -15 M 18 -22 L 18 -16" stroke={pal.topA} strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'doc': {
      const lines = slots.length > 0 ? slots.slice(0, 3) : ['{ id: 42 }', 'name: ...'];
      const maxLen = Math.max(...lines.map((l) => l.length), 8);
      const docW = Math.min(118, Math.max(76, Math.ceil(maxLen * 6.2 + 20)));
      return (
        <g>
          <IsoPlinth pal={pal} width={Math.max(54, Math.ceil(docW / 2 + 6))} />
          <rect x={-docW / 2} y="-54" width={docW} height="54" rx="8" fill="#171d2a" stroke={pal.topB} strokeWidth="1.6" />
          <rect x={-docW / 2} y="-54" width={docW} height="12" rx="6" fill={pal.leftA} />
          {lines.map((line, i) => (
            <text
              key={`${line}-${i}`}
              x="0"
              y={-28 + i * 13}
              textAnchor="middle"
              fill={i === 0 ? pal.topA : '#cbd5e1'}
              fontSize="8.8"
              fontWeight="600"
              fontFamily="JetBrains Mono, Anuphan, sans-serif"
            >
              {line.length > 17 ? `${line.slice(0, 16)}…` : line}
            </text>
          ))}
        </g>
      );
    }

    case 'disk': {
      const litCount = Math.min(8, Math.max(1, slots.length));
      return (
        <g>
          <ellipse cx="0" cy="14" rx="74" ry="26" fill={pal.rightB} stroke={pal.stroke} strokeWidth="1.4" />
          <ellipse cx="0" cy="6" rx="74" ry="26" fill="#1f2737" stroke={pal.topB} strokeWidth="1.5" />
          <ellipse cx="0" cy="6" rx="52" ry="18" fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1.2" />
          <ellipse cx="0" cy="6" rx="30" ry="10.5" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
          <ellipse cx="0" cy="6" rx="12" ry="4.5" fill={pal.topA} />
          {Array.from({ length: litCount }, (_, i) => {
            const ang = (i / Math.max(6, litCount)) * Math.PI * 1.4 - 0.5;
            const bx = Math.cos(ang) * 44;
            const by = 6 + Math.sin(ang) * 15;
            return (
              <rect
                key={i}
                x={bx - 5}
                y={by - 3.5}
                width="10"
                height="7"
                rx="2"
                fill={node.fault ? '#fb7185' : pal.topA}
                stroke={pal.stroke}
                strokeWidth="0.9"
              />
            );
          })}
        </g>
      );
    }
  }
}
