import type { ReactNode } from 'react';
import { BAR_H, CELL_H, FONT, LANE_H, ROW, bodySize, cellW, colWidths, placeTree, textW } from './geometry';
import type { Actor, Tone } from './types';

const tone = (t: Tone | undefined) => `var(--diorama-link-${t ?? 'slate'})`;

function T({ x, y, children, size = FONT.body, anchor = 'start', cls = 'st-ink', weight = 500 }: {
  x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; cls?: string; weight?: number;
}) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} className={cls} fontWeight={weight}>
      {children}
    </text>
  );
}

/** Slab with visible thickness: the shared 2.5D body of every panel */
function Slab({ k, w, h, r = 11, children }: { k: string; w: number; h: number; r?: number; children?: ReactNode }) {
  return (
    <g data-k={k}>
      <rect x={-w / 2 + 5} y={-h / 2 + 15} width={w - 10} height={h} rx={r + 3} className="st-cast" />
      <rect x={-w / 2} y={-h / 2 + 7} width={w} height={h} rx={r} className="st-slab-edge" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} className="st-slab" />
      <path d={`M ${-w / 2 + r} ${-h / 2 + 1.2} H ${w / 2 - r}`} className="st-lit" />
      {children}
    </g>
  );
}

function Title({ w, h, text }: { w: number; h: number; text: string }) {
  return (
    <>
      <path d={`M ${-w / 2 + 1} ${-h / 2 + 26} V ${-h / 2 + 11} Q ${-w / 2 + 1} ${-h / 2 + 1} ${-w / 2 + 11} ${-h / 2 + 1} H ${w / 2 - 11} Q ${w / 2 - 1} ${-h / 2 + 1} ${w / 2 - 1} ${-h / 2 + 11} V ${-h / 2 + 26} Z`} className="st-head" />
      <T x={-w / 2 + 14} y={-h / 2 + 18} size={FONT.cap} cls="st-accent-ink" weight={600}>{text}</T>
    </>
  );
}

const rowState = (i: number, a: { hot?: number[]; bad?: number[] }) =>
  a.bad?.includes(i) ? 'bad' : a.hot?.includes(i) ? 'hot' : undefined;

export function PanelArt({ actor: a, onPart }: { actor: Actor; onPart?: (part: string) => void }) {
  const { w, h } = bodySize(a);
  const part = (p: string | number) =>
    onPart ? { onClick: (e: { stopPropagation(): void }) => { e.stopPropagation(); onPart(String(p)); }, className: 'st-part' } : {};

  switch (a.kind) {
    case 'cells': {
      const cw = cellW(a);
      const col = a.dir === 'col';
      const step = col ? CELL_H - 4 : cw;
      const n = a.cells.length;
      const cx = (i: number) => (col ? 0 : -w / 2 + 6 + cw * (i + 0.5));
      const cy = (i: number) => (col ? -h / 2 + 6 + step * (i + 0.5) : 0);
      const ch = col ? CELL_H - 10 : CELL_H - 4;
      const pointers = Object.entries(a.pointers ?? {});
      return (
        <Slab k={a.kind} w={w} h={h}>
          {a.cells.map((c, i) => {
            const s = a.bad?.includes(i) ? 'bad' : a.hot?.includes(i) ? 'hot' : a.ok?.includes(i) ? 'ok' : a.dim?.includes(i) ? 'dim' : c === '' ? 'empty' : undefined;
            const caption = Array.isArray(a.index) ? a.index[i] : a.index ? String(i) : undefined;
            return (
              <g key={i} data-s={s} {...part(i)}>
                <rect x={cx(i) - cw / 2 + 2} y={cy(i) - ch / 2} width={cw - 4} height={ch} rx={6} className="st-cell" />
                <text key={c} x={cx(i)} y={cy(i) + 5} textAnchor="middle" fontSize={FONT.body} fontWeight={600} className="st-cell-ink st-swap">{c}</text>
                {caption !== undefined && (col
                  ? <T x={-w / 2 - 9} y={cy(i) + 4} size={FONT.cap} anchor="end" cls="st-muted">{caption}</T>
                  : <T x={cx(i)} y={h / 2 + 22} size={FONT.cap} anchor="middle" cls="st-muted">{caption}</T>)}
              </g>
            );
          })}
          {pointers.map(([name, at], k) => {
            if (at < 0 || at >= n) return null;
            const same = pointers.filter(([, v], j) => v === at && j < k).length;
            const pw = textW(name, FONT.cap) + 14;
            const x = col ? w / 2 + 16 + pw / 2 : cx(at) + same * (pw + 4);
            const y = col ? cy(at) : h / 2 + 12 + (a.index ? 18 : 0);
            return (
              <g key={name} className="st-move" style={{ transform: `translate(${x}px, ${y}px)` }}>
                {col
                  ? <path d={`M ${-pw / 2 - 9} 0 l 8 -5 v 10 z`} className="st-pointer" />
                  : same === 0 && <path d="M 0 0 l -6 9 h 12 z" className="st-pointer" />}
                <rect x={-pw / 2} y={col ? -11 : 8} width={pw} height={21} rx={6} className="st-pointer" />
                <T x={0} y={col ? 4 : 23} size={FONT.cap} anchor="middle" cls="st-pointer-ink" weight={700}>{name}</T>
              </g>
            );
          })}
        </Slab>
      );
    }

    case 'code':
    case 'card':
    case 'screen': {
      const screen = a.kind === 'screen';
      const code = a.kind === 'code';
      const head = screen ? 28 : a.title ? 26 : 0;
      const top = -h / 2 + head + 9;
      const button = a.kind === 'screen' ? a.button : undefined;
      return (
        <Slab k={a.kind} w={w} h={h}>
          {screen ? (
            <>
              <path d={`M ${-w / 2} ${-h / 2 + 28} H ${w / 2}`} className="st-rule" />
              {[0, 1, 2].map((i) => <circle key={i} cx={-w / 2 + 15 + i * 12} cy={-h / 2 + 14} r={3.6} fill={['#fb7185', '#fbbf24', '#34d399'][i]} />)}
              {a.title && <T x={-w / 2 + 56} y={-h / 2 + 18.5} size={FONT.cap} cls="st-muted">{a.title}</T>}
            </>
          ) : a.title ? <Title w={w} h={h} text={a.title} /> : null}
          {a.lines.map((line, i) => (
            <g key={i} data-s={rowState(i, a)} {...part(i)}>
              <rect x={-w / 2 + 5} y={top + i * ROW} width={w - 10} height={ROW} rx={5} className="st-row" />
              {code && <T x={-w / 2 + 24} y={top + i * ROW + 16.5} size={11.5} anchor="end" cls="st-muted">{i + 1}</T>}
              <text key={line} x={-w / 2 + (code ? 34 : 15)} y={top + i * ROW + 17} fontSize={FONT.body} fontWeight={500} className="st-row-ink st-swap" style={{ whiteSpace: 'pre' }}>{line}</text>
            </g>
          ))}
          {button && (
            <g>
              <rect x={-w / 2 + 14} y={h / 2 - 43} width={w - 28} height={30} rx={8} className="st-button" />
              <T x={0} y={h / 2 - 23} anchor="middle" cls="st-button-ink" weight={700}>{button}</T>
            </g>
          )}
        </Slab>
      );
    }

    case 'table': {
      const cols = colWidths(a);
      const xs = cols.map((_, i) => -w / 2 + cols.slice(0, i).reduce((p, c) => p + c, 0));
      const top = -h / 2 + (a.title ? 26 : 0) + 6;
      return (
        <Slab k={a.kind} w={w} h={h}>
          {a.title && <Title w={w} h={h} text={a.title} />}
          {a.cols.map((c, i) => <T key={i} x={xs[i]! + 11} y={top + 16.5} size={FONT.cap} cls="st-muted" weight={600}>{c}</T>)}
          <path d={`M ${-w / 2 + 8} ${top + ROW - 1} H ${w / 2 - 8}`} className="st-rule" />
          {a.rows.map((r, ri) => (
            <g key={ri} data-s={rowState(ri, a) ?? (a.dim?.includes(ri) ? 'dim' : undefined)} {...part(ri)}>
              <rect x={-w / 2 + 5} y={top + (ri + 1) * ROW} width={w - 10} height={ROW} rx={5} className="st-row" />
              {r.map((v, ci) => <text key={ci + v} x={xs[ci]! + 11} y={top + (ri + 1) * ROW + 17} fontSize={FONT.body} fontWeight={500} className="st-row-ink st-swap">{v}</text>)}
            </g>
          ))}
        </Slab>
      );
    }

    case 'tree': {
      const { nodes } = placeTree(a);
      const by = new Map(nodes.map((n) => [n.node.id, n]));
      return (
        <>
          {nodes.map((n) => {
            const p = n.parent ? by.get(n.parent) : undefined;
            if (!p) return null;
            const lit = a.hot?.includes(n.node.id) && a.hot.includes(p.node.id);
            return <path key={n.node.id} d={`M ${p.x} ${p.y + 19} C ${p.x} ${p.y + 46} ${n.x} ${n.y - 46} ${n.x} ${n.y - 19}`} className="st-branch" data-s={lit ? 'hot' : undefined} />;
          })}
          {nodes.map((n) => (
            <g key={n.node.id} data-s={a.bad?.includes(n.node.id) ? 'bad' : a.hot?.includes(n.node.id) ? 'hot' : undefined} {...part(n.node.id)}>
              <rect x={n.x - n.w / 2} y={n.y - 14} width={n.w} height={38} rx={9} className="st-slab-edge" />
              <rect x={n.x - n.w / 2} y={n.y - 19} width={n.w} height={38} rx={9} className="st-cell st-cell-solid" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={FONT.body} fontWeight={600} className="st-cell-ink">{n.node.text}</text>
            </g>
          ))}
        </>
      );
    }

    case 'lanes': {
      const nameW = Math.max(...a.lanes.map((l) => textW(l.name, FONT.sub))) + 22;
      const x0 = -w / 2 + nameW;
      const unit = (w - nameW - 14) / a.span;
      return (
        <Slab k={a.kind} w={w} h={h}>
          {a.lanes.map((l, li) => {
            const y = -h / 2 + 11 + li * LANE_H;
            return (
              <g key={l.name}>
                <T x={-w / 2 + 12} y={y + 26} size={FONT.sub} weight={600}>{l.name}</T>
                <rect x={x0} y={y + 4} width={a.span * unit} height={LANE_H - 8} rx={6} className="st-lane" />
                {l.items.map((it, ii) => (
                  <g key={`${ii}-${it.text}`} className="st-swap">
                    <rect x={x0 + it.at * unit + 1.5} y={y + 7} width={Math.max(4, it.len * unit - 3)} height={LANE_H - 14} rx={5} fill={tone(it.tone)} className="st-item" />
                    <T x={x0 + (it.at + it.len / 2) * unit} y={y + 26} size={FONT.sub} anchor="middle" cls="st-item-ink" weight={600}>{it.text}</T>
                  </g>
                ))}
              </g>
            );
          })}
          {a.cursor !== undefined && (
            <g className="st-move" style={{ transform: `translate(${x0 + a.cursor * unit}px, 0px)` }}>
              <path d={`M 0 ${-h / 2 + 4} V ${h / 2 - 4}`} className="st-cursor" />
              <circle cx={0} cy={-h / 2 + 4} r={5} className="st-pointer" />
            </g>
          )}
        </Slab>
      );
    }

    case 'bars': {
      const max = a.max ?? Math.max(...a.bars.map((b) => b.value), 1);
      const nameW = Math.max(...a.bars.map((b) => textW(b.label, FONT.sub))) + 22;
      const valW = Math.max(...a.bars.map((b) => textW(b.text, FONT.sub))) + 18;
      const full = Math.max(20, w - nameW - valW - 6);
      const top = -h / 2 + (a.title ? 24 : 0) + 9;
      return (
        <Slab k={a.kind} w={w} h={h}>
          {a.title && <Title w={w} h={h} text={a.title} />}
          {a.bars.map((b, i) => {
            const y = top + i * BAR_H;
            const bw = Math.max(4, (Math.min(b.value, max) / max) * full);
            return (
              <g key={b.label}>
                <T x={-w / 2 + 12} y={y + 21} size={FONT.sub} weight={600}>{b.label}</T>
                <rect x={-w / 2 + nameW} y={y + 7} width={full} height={18} rx={5} className="st-lane" />
                <rect x={-w / 2 + nameW} y={y + 7} width={bw} height={18} rx={5} fill={tone(b.tone ?? a.color)} className="st-bar" />
                <g className="st-move" style={{ transform: `translate(${-w / 2 + nameW + bw + 8}px, ${y + 21}px)` }}>
                  <T x={0} y={0} size={FONT.sub} weight={600}>{b.text}</T>
                </g>
              </g>
            );
          })}
        </Slab>
      );
    }

    case 'plot': {
      const px = -w / 2 + 28;
      const py = h / 2 - 30;
      const pw = w - 110;
      const ph = h - 58;
      const max = Math.max(...a.series.flatMap((s) => s.points), 1);
      return (
        <Slab k={a.kind} w={w} h={h}>
          <path d={`M ${px} ${py - ph} V ${py} H ${px + pw}`} className="st-axis" />
          {a.yLabel && <T x={px + 4} y={-h / 2 + 18} size={FONT.cap} cls="st-muted">{a.yLabel}</T>}
          {a.xLabel && <T x={px + pw} y={py + 20} size={FONT.cap} anchor="end" cls="st-muted">{a.xLabel}</T>}
          {a.series.map((s) => {
            const pts = s.points.map((v, i) => [px + (i / Math.max(1, s.points.length - 1)) * pw, py - (Math.min(v, max) / max) * ph] as const);
            const last = pts[pts.length - 1]!;
            return (
              <g key={s.name}>
                <path d={'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')} fill="none" stroke={tone(s.tone)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={last[0]} cy={last[1]} r={4.5} fill={tone(s.tone)} />
                <text x={last[0] + 9} y={last[1] + 5} fontSize={FONT.sub} fontWeight={700} fill={`var(--diorama-label-${s.tone ?? 'slate'})`}>{s.name}</text>
              </g>
            );
          })}
        </Slab>
      );
    }
  }
  return null;
}
