import type { DeviceKind, Tone } from './types';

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

export const COLOR_PALETTE: Record<Tone, TilePalette> = {
  teal: {
    topA: '#c9fff3',
    topB: '#4be3cd',
    leftA: '#22c9b3',
    leftB: '#128a7c',
    rightA: '#14a08f',
    rightB: '#0d6f65',
    stroke: '#07453f',
    glow: '#14b8a6',
    linkColor: 'var(--diorama-link-teal)',
    text: 'var(--diorama-label-teal)',
  },
  amber: {
    topA: '#fff0c2',
    topB: '#ffcf5c',
    leftA: '#f9b233',
    leftB: '#c47a0c',
    rightA: '#e0931a',
    rightB: '#9c5d08',
    stroke: '#5c3503',
    glow: '#f59e0b',
    linkColor: 'var(--diorama-link-amber)',
    text: 'var(--diorama-label-amber)',
  },
  blue: {
    topA: '#d6ebff',
    topB: '#7cc0ff',
    leftA: '#4d9dff',
    leftB: '#2b6fdd',
    rightA: '#2f7af0',
    rightB: '#1f55b8',
    stroke: '#123a7d',
    glow: '#38bdf8',
    linkColor: 'var(--diorama-link-blue)',
    text: 'var(--diorama-label-blue)',
  },
  violet: {
    topA: '#ecdfff',
    topB: '#bd9bff',
    leftA: '#9b72f5',
    leftB: '#6a43c4',
    rightA: '#7e54de',
    rightB: '#4f2f9c',
    stroke: '#2f1a63',
    glow: '#a78bfa',
    linkColor: 'var(--diorama-link-violet)',
    text: 'var(--diorama-label-violet)',
  },
  rose: {
    topA: '#ffdbe1',
    topB: '#ff93a5',
    leftA: '#f8607a',
    leftB: '#bb2f4b',
    rightA: '#dd4361',
    rightB: '#8f1f38',
    stroke: '#560d1f',
    glow: '#fb7185',
    linkColor: 'var(--diorama-link-rose)',
    text: 'var(--diorama-label-rose)',
  },
  emerald: {
    topA: '#cdfbe0',
    topB: '#63e6a6',
    leftA: '#2fcf87',
    leftB: '#178f5b',
    rightA: '#1fae70',
    rightB: '#10704a',
    stroke: '#064030',
    glow: '#34d399',
    linkColor: 'var(--diorama-link-emerald)',
    text: 'var(--diorama-label-emerald)',
  },
  slate: {
    topA: '#eef3fa',
    topB: '#b3c0d4',
    leftA: '#8595ad',
    leftB: '#56647c',
    rightA: '#6b7b94',
    rightB: '#414d62',
    stroke: '#232b3a',
    glow: '#64748b',
    linkColor: 'var(--diorama-link-slate)',
    text: 'var(--diorama-label-slate)',
  },
};

/** Neutral plate every device stands on, so the coloured object is what stands out */
function IsoPlinth({ pal, width = 52 }: { pal: TilePalette; width?: number }) {
  const s = width / 52;
  return (
    <g transform={`scale(${s})`}>
      <path
        d="M -52 2 L -52 14 C -52 20 -47 25 -40 28 L -8 44 C -2 47 2 47 8 44 L 40 28 C 47 25 52 20 52 14 L 52 2 Z"
        className="st-plate-side"
      />
      <path
        d="M -44 -4 L -8 -22 C -2 -25 2 -25 8 -22 L 44 -4 C 52 0 52 6 44 10 L 8 28 C 2 31 -2 31 -8 28 L -44 10 C -52 6 -52 0 -44 -4 Z"
        className="st-plate"
        stroke={pal.topB}
      />
    </g>
  );
}

export const DEVICE_KINDS: ReadonlySet<string> = new Set<DeviceKind>([
  'laptop', 'phone', 'person', 'server', 'database', 'tower', 'cpu', 'shield', 'key', 'disk', 'box', 'clock', 'cloud', 'gear', 'inbox', 'robot',
]);

export function DeviceArt({ kind, color, fault = false }: { kind: DeviceKind; color: Tone; fault?: boolean }) {
  const pal = fault ? COLOR_PALETTE.rose : COLOR_PALETTE[color];
  switch (kind) {
    case 'laptop':
      return (
        <g>
          <path d="M -56 2 L -56 12 C -56 18 -51 23 -43 27 L -8 45 C -2 48 2 48 8 45 L 43 27 C 51 23 56 18 56 12 L 56 2 Z" className="st-plate-side" />
          <path d="M -48 -4 L -8 -24 C -2 -27 2 -27 8 -24 L 48 -4 C 56 0 56 6 48 10 L 8 30 C 2 33 -2 33 -8 30 L -48 10 C -56 6 -56 0 -48 -4 Z" className="st-plate" stroke={pal.topB} />
          <path d="M -40 -4 L 4 -26 L 46 -5 L 2 17 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
          <path d="M -40 -4 L 2 17 L 2 22 L -40 1 Z" fill="#94a3b8" stroke="#334155" strokeWidth="1" />
          <path d="M 46 -5 L 2 17 L 2 22 L 46 0 Z" fill="#64748b" stroke="#334155" strokeWidth="1" />
          <path d="M -26 -5 L 2 -19 L 26 -7 L -2 7 Z" fill="#cbd5e1" />
          <path d="M -44 -6 L -44 -56 C -44 -61 -41 -64 -36 -66 L 2 -85 C 6 -87 8 -84 8 -80 L 8 -28 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.3" />
          <path d="M -38 -10 L -38 -53 L 3 -73 L 3 -30 Z" fill={fault ? '#2c1519' : '#ffffff'} />
          <path d="M -38 -53 L 3 -73 L 3 -65 L -38 -45 Z" fill={fault ? '#f43f5e' : pal.glow} />
          <path d="M -33 -38 L -3 -53 L -3 -43 L -33 -28 Z" fill={fault ? '#fb7185' : pal.topA} />
          <path d="M -33 -24 L -13 -34 L -13 -28 L -33 -18 Z" fill={fault ? '#9f1239' : '#cbd5e1'} />
        </g>
      );

    case 'server':
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          <path d="M -28 -52 L 0 -38 L 0 20 L -28 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M 28 -52 L 0 -38 L 0 20 L 28 6 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M -28 -52 L 0 -66 L 28 -52 L 0 -38 Z" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M -26 -51 L 0 -38 L 0 18" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.1" strokeLinejoin="round" />
          {[-38, -26, -14, -2].map((y, idx) => (
            <g key={y}>
              <path d={`M -22 ${y} L -6 ${y + 8}`} stroke="#0f172a" strokeWidth="4.2" strokeLinecap="round" />
              <path d={`M -21 ${y + 0.5} L -13 ${y + 4.5}`} stroke={fault ? '#fda4af' : idx === 0 ? '#2dd4bf' : pal.topA} strokeWidth="2" strokeLinecap="round" />
              <circle cx="-8.5" cy={y + 6.8} r="1.4" fill={fault ? '#fb7185' : '#2dd4bf'} />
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
          <circle cx="-16" cy="-19" r="2" fill={fault ? '#fecdd3' : '#5eead4'} />
          <circle cx="-16" cy="-3" r="2" fill={fault ? '#fecdd3' : '#5eead4'} />
          <path d="M -28 -44 L -28 4 C -28 8 -24 10 -18 11 L -18 -36 Z" fill="#fff" opacity="0.16" />
          <ellipse cx="0" cy="-44" rx="28" ry="11.5" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" />
          <ellipse cx="0" cy="-44" rx="17" ry="6.5" fill="none" stroke={pal.leftB} strokeOpacity="0.5" strokeWidth="1.4" />
        </g>
      );

    case 'tower':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <path d="M -20 -4 L -20 9 L 0 19 L 20 9 L 20 -4 L 0 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1" />
          <path d="M -20 -4 L 0 -14 L 20 -4 L 0 6 Z" fill={pal.topA} stroke={pal.stroke} strokeWidth="1" />
          <path d="M -11 -6 L 0 -62 L 11 -6 M -7 -24 L 7 -24 M -4 -42 L 4 -42" fill="none" stroke={pal.topA} strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="-64" r="4.5" fill={fault ? '#f43f5e' : pal.topA} />
          {!fault && (
            <>
              <path d="M -12 -72 A 14 14 0 0 0 -12 -56 M 12 -72 A 14 14 0 0 1 12 -56" fill="none" stroke={pal.topA} strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
              <path d="M -20 -78 A 22 22 0 0 0 -20 -50 M 20 -78 A 22 22 0 0 1 20 -50" fill="none" stroke={pal.glow} strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
            </>
          )}
        </g>
      );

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
            d={fault ? 'M -8 -32 L 8 -16 M 8 -32 L -8 -16' : 'M -9 -24 L -2 -17 L 11 -31'}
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

    case 'cpu': {
      return (
        <g>
          <IsoPlinth pal={pal} width={54} />
          {/* Silicon IC Chip Package */}
          <path d="M -34 -12 L 0 -29 L 34 -12 L 0 5 Z" fill="#33405a" stroke={pal.topA} strokeWidth="1.4" />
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
        </g>
      );
    }

    case 'disk': {
      const litCount = 6;
      return (
        <g>
          <ellipse cx="0" cy="14" rx="74" ry="26" fill={pal.rightB} stroke={pal.stroke} strokeWidth="1.4" />
          <ellipse cx="0" cy="6" rx="74" ry="26" fill={pal.leftB} stroke={pal.topA} strokeWidth="1.5" />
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
                fill={fault ? '#fb7185' : pal.topA}
                stroke={pal.stroke}
                strokeWidth="0.9"
              />
            );
          })}
        </g>
      );
    }

    case 'phone':
      return (
        <g>
          <IsoPlinth pal={pal} width={44} />
          <path d="M -17 -66 L 11 -78 C 15 -79 17 -77 17 -73 L 17 -8 C 17 -4 15 -2 11 0 L -11 9 C -15 10 -17 8 -17 4 Z" fill="#1e293b" stroke={pal.topA} strokeWidth="1.6" />
          <path d="M -12 -56 L 12 -66 L 12 -12 L -12 -2 Z" fill="#f8fafc" />
          <path d="M -12 -56 L 12 -66 L 12 -56 L -12 -46 Z" fill={pal.topB} />
          <path d="M -8 -38 L 8 -45 M -8 -29 L 4 -34" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'person':
      return (
        <g>
          <IsoPlinth pal={pal} width={44} />
          <path d="M -22 8 C -22 -18 -14 -28 0 -28 C 14 -28 22 -18 22 8 C 14 16 -14 16 -22 8 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.3" />
          <circle cx="0" cy="-46" r="16" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" />
          <path d="M -16 -48 C -14 -66 14 -66 16 -48 C 8 -56 -6 -56 -16 -48 Z" fill={pal.rightB} />
          <circle cx="-5" cy="-44" r="1.8" fill="#0f172a" />
          <circle cx="6" cy="-44" r="1.8" fill="#0f172a" />
        </g>
      );

    case 'box':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <path d="M -36 -34 L 0 -16 L 0 24 L -36 6 Z" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M 36 -34 L 0 -16 L 0 24 L 36 6 Z" fill={pal.rightA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M -36 -34 L 0 -52 L 36 -34 L 0 -16 Z" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M -18 -43 L 18 -25 L 18 -16 L 9 -11 L 9 -21 L -27 -39 Z" fill={pal.topB} opacity="0.75" />
        </g>
      );

    case 'clock':
      return (
        <g>
          <IsoPlinth pal={pal} width={48} />
          <circle cx="3" cy="-28" r="33" fill={pal.leftB} stroke={pal.stroke} strokeWidth="1.2" />
          <circle cx="0" cy="-31" r="33" fill={pal.topA} stroke={pal.leftB} strokeWidth="2" />
          <circle cx="0" cy="-31" r="25" fill="#f8fafc" />
          <path d="M 0 -48 L 0 -31 L 12 -24" fill="none" stroke="#0f172a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          {[0, 90, 180, 270].map((d) => (
            <line key={d} x1="0" y1="-53" x2="0" y2="-50" stroke="#64748b" strokeWidth="2" transform={`rotate(${d} 0 -31)`} />
          ))}
        </g>
      );

    case 'cloud':
      return (
        <g>
          <IsoPlinth pal={pal} width={50} />
          <path d="M -30 -8 C -50 -8 -50 -38 -28 -38 C -26 -64 10 -68 18 -46 C 42 -50 50 -12 28 -8 Z" fill={pal.leftB} transform="translate(3 5)" />
          <path d="M -30 -8 C -50 -8 -50 -38 -28 -38 C -26 -64 10 -68 18 -46 C 42 -50 50 -12 28 -8 Z" fill={pal.topA} stroke={pal.leftA} strokeWidth="1.6" />
        </g>
      );

    case 'gear':
      return (
        <g>
          <IsoPlinth pal={pal} width={48} />
          <g transform="translate(0 -28)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <rect key={d} x="-6" y="-34" width="12" height="16" rx="3" fill={pal.topB} stroke={pal.stroke} strokeWidth="1" transform={`rotate(${d})`} />
            ))}
            <circle r="24" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" />
            <circle r="9" fill={pal.leftB} />
          </g>
        </g>
      );

    case 'inbox':
      return (
        <g>
          <IsoPlinth pal={pal} width={52} />
          {[0, 1, 2].map((i) => (
            <path key={i} d="M -34 -8 L 0 -25 L 34 -8 L 0 9 Z" transform={`translate(0 ${-i * 15})`} fill={i === 2 ? pal.topA : pal.topB} stroke={pal.stroke} strokeWidth="1.2" strokeLinejoin="round" />
          ))}
          <path d="M -12 -41 L 8 -31 M -4 -45 L 14 -36" stroke={pal.leftB} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'robot':
      return (
        <g>
          <IsoPlinth pal={pal} width={48} />
          <rect x="-24" y="-20" width="48" height="30" rx="9" fill={pal.leftA} stroke={pal.stroke} strokeWidth="1.3" />
          <line x1="0" y1="-60" x2="0" y2="-72" stroke={pal.topA} strokeWidth="3" />
          <circle cx="0" cy="-74" r="4.5" fill={pal.topB} />
          <rect x="-28" y="-60" width="56" height="38" rx="12" fill={pal.topA} stroke={pal.stroke} strokeWidth="1.3" />
          <rect x="-20" y="-52" width="40" height="21" rx="8" fill="#0f172a" />
          <circle cx="-9" cy="-42" r="4" fill={fault ? '#fb7185' : '#5eead4'} />
          <circle cx="9" cy="-42" r="4" fill={fault ? '#fb7185' : '#5eead4'} />
        </g>
      );
  }
}
