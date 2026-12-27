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
    text: '#99f6e4',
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
    text: '#fde68a',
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
    text: '#bae6fd',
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
    text: '#ddd6fe',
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
    text: '#fda4af',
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
    text: '#a7f3d0',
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
    text: '#e2e8f0',
  },
};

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
  const width = Math.max(82, text.length * 7.2 + 24);
  const bg =
    tone === 'fault'
      ? '#2d1419'
      : tone === 'teal'
        ? '#0f2928'
        : tone === 'amber'
          ? '#2a200e'
          : tone === 'violet'
            ? '#221736'
            : 'rgba(22, 26, 36, 0.95)';
  const border =
    tone === 'fault'
      ? '#fb7185'
      : tone === 'teal'
        ? '#2dd4bf'
        : tone === 'amber'
          ? '#f59e0b'
          : tone === 'violet'
            ? '#a78bfa'
            : 'rgba(148, 163, 184, 0.3)';
  const fg =
    tone === 'fault'
      ? '#fecdd3'
      : tone === 'teal'
        ? '#5eead4'
        : tone === 'amber'
          ? '#fde68a'
          : tone === 'violet'
            ? '#ddd6fe'
            : '#f1f5f9';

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

    case 'cpu':
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          {/* Silicon IC Chip Package */}
          <path d="M -32 -12 L 0 -28 L 32 -12 L 0 4 Z" fill="#1e293b" stroke={pal.topA} strokeWidth="1.4" />
          <path d="M -32 -12 L 0 4 L 0 14 L -32 -2 Z" fill="#0f172a" stroke={pal.stroke} strokeWidth="1.1" />
          <path d="M 32 -12 L 0 4 L 0 14 L 32 -2 Z" fill="#1e293b" stroke={pal.stroke} strokeWidth="1.1" />
          {/* Glowing Die Center */}
          <path d="M -18 -12 L 0 -21 L 18 -12 L 0 -3 Z" fill={pal.topB} stroke={pal.topA} strokeWidth="1.2" />
          {/* Metallic Pins */}
          {[-20, -10, 0, 10].map((d) => (
            <g key={d}>
              <line x1={-28 + d * 0.6} y1={-4 + d * 0.35} x2={-34 + d * 0.6} y2={-1 + d * 0.35} stroke={pal.topA} strokeWidth="1.6" strokeLinecap="round" />
              <line x1={28 - d * 0.6} y1={-4 + d * 0.35} x2={34 - d * 0.6} y2={-1 + d * 0.35} stroke={pal.topA} strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
          {slots.length > 0 && (
            <text x="0" y="-9" textAnchor="middle" fill="#04211e" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
              {slots[0]}
            </text>
          )}
        </g>
      );

    case 'stack': {
      const frames = slots.length > 0 ? slots.slice(0, 4) : ['frame()'];
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          {frames.map((frame, i) => {
            const yOff = -8 - i * 16;
            const isTop = i === frames.length - 1;
            return (
              <g key={`${frame}-${i}`} transform={`translate(0, ${yOff})`}>
                <path d="M -34 -6 L 0 -22 L 34 -6 L 0 10 Z" fill={isTop ? pal.topA : pal.topB} stroke={pal.stroke} strokeWidth="1.2" />
                <path d="M -34 -6 L 0 10 L 0 18 L -34 2 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.1" />
                <path d="M 34 -6 L 0 10 L 0 18 L 34 2 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1.1" />
                <text x="0" y="-3" textAnchor="middle" fill="#0b0d12" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, Anuphan, sans-serif">
                  {frame.length > 10 ? `${frame.slice(0, 9)}…` : frame}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'heap': {
      const items = slots.length > 0 ? slots.slice(0, 3) : ['Obj #1', 'Obj #2'];
      return (
        <g>
          <IsoPlinth pal={pal} width={58} />
          {items.map((item, i) => {
            const pos = [
              { x: -18, y: -14 },
              { x: 18, y: -8 },
              { x: -2, y: -32 },
            ][i] ?? { x: 0, y: -16 };
            return (
              <g key={`${item}-${i}`} transform={`translate(${pos.x}, ${pos.y})`}>
                <path d="M -18 -5 L 0 -14 L 18 -5 L 0 4 Z" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.1" />
                <path d="M -18 -5 L 0 4 L 0 13 L -18 4 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1" />
                <path d="M 18 -5 L 0 4 L 0 13 L 18 4 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1" />
                <text x="0" y="-2" textAnchor="middle" fill="#0b0d12" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
                  {item}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'queue': {
      const items = slots.length > 0 ? slots.slice(0, 4) : ['Req 1', 'Req 2', 'Req 3'];
      return (
        <g>
          <IsoPlinth pal={pal} width={60} />
          <path d="M -46 -4 L 46 -4 L 46 8 L -46 8 Z" fill="#181d28" stroke={pal.glow} strokeWidth="1.2" rx="4" />
          {items.map((item, i) => {
            const bx = -32 + i * 22;
            return (
              <g key={`${item}-${i}`} transform={`translate(${bx}, -12)`}>
                <rect x="-9" y="-9" width="18" height="18" rx="4" fill={i === 0 ? pal.topA : pal.leftA} stroke={pal.stroke} strokeWidth="1.1" />
                <text x="0" y="3" textAnchor="middle" fill={i === 0 ? '#0b0d12' : '#f8fafc'} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, sans-serif">
                  {item}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'bucket': {
      const cells = slots.length > 0 ? slots.slice(0, 4) : ['0', '1', '2', '3'];
      return (
        <g>
          <IsoPlinth pal={pal} width={58} />
          {cells.map((cell, i) => {
            const x = -34 + i * 22;
            const active = cell.startsWith('*');
            const clean = active ? cell.slice(1) : cell;
            return (
              <g key={`${cell}-${i}`} transform={`translate(${x}, -22)`}>
                <rect
                  x="-10"
                  y="-14"
                  width="20"
                  height="28"
                  rx="4"
                  fill={active ? pal.topA : '#1a202e'}
                  stroke={active ? pal.glow : pal.leftA}
                  strokeWidth={active ? '1.8' : '1.2'}
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill={active ? '#0b0d12' : '#e2e8f0'}
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, sans-serif"
                >
                  {clean}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    case 'tree': {
      const keys = slots.length > 0 ? slots.slice(0, 3) : ['10', '42', '80'];
      return (
        <g>
          <path d="M -54 -4 L 0 -28 L 54 -4 L 0 20 Z" fill={node.highlight ? pal.topA : pal.topB} stroke={pal.stroke} strokeWidth="1.3" />
          <path d="M -54 -4 L 0 20 L 0 30 L -54 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.2" />
          <path d="M 54 -4 L 0 20 L 0 30 L 54 6 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1.2" />
          <text
            x="0"
            y="-1"
            textAnchor="middle"
            fill="#0b0d12"
            fontSize="9"
            fontWeight="700"
            fontFamily="JetBrains Mono, Anuphan, sans-serif"
          >
            {keys.join(' · ')}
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
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          <rect x="-34" y="-54" width="68" height="54" rx="8" fill="#171d2a" stroke={pal.topB} strokeWidth="1.6" />
          <rect x="-34" y="-54" width="68" height="12" rx="6" fill={pal.leftA} />
          {lines.map((line, i) => (
            <text
              key={`${line}-${i}`}
              x="-26"
              y={-28 + i * 12}
              fill={i === 0 ? pal.topA : '#cbd5e1'}
              fontSize="8.5"
              fontWeight="600"
              fontFamily="JetBrains Mono, Anuphan, sans-serif"
            >
              {line}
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
          {/* Glowing lit disk blocks */}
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
