import { FONT, bodyRect, fullRect, overlap, pillRect, textW, wireGeometry, type Rect } from './geometry';
import type { Actor, Frame, Wire } from './types';

export interface View { w: number; h: number; pad: number; top: number; bottom: number; max: number }

/** Scale that fits these rects into the view */
export function scaleFor(rs: Rect[], v: View): number {
  const w = Math.max(...rs.map((r) => r.x2)) - Math.min(...rs.map((r) => r.x1)) + v.pad * 2;
  const h = Math.max(...rs.map((r) => r.y2)) - Math.min(...rs.map((r) => r.y1)) + v.pad * 2;
  return Math.min(v.w / Math.max(w, 330), (v.h - v.top - v.bottom) / Math.max(h, 200), v.max);
}

const actorOf = (ref: string) => ref.split('.')[0]!;

/** Boxes are often drawn wider than their text to line up on a wide canvas. On a phone that spare width only makes the text smaller */
export function trimFrame(frame: Frame): Frame {
  const trim = (a: Actor): Actor => {
    // A table sizes itself by its columns only, so its title needs a minimum
    if (a.kind === 'table') return { ...a, w: a.title ? Math.min(a.w ?? Infinity, textW(a.title, FONT.cap) + 34) : undefined };
    return a.kind === 'code' || a.kind === 'card' || a.kind === 'screen' ? { ...a, w: undefined } : a;
  };
  const actors = Object.fromEntries(Object.entries(frame.actors).map(([id, a]) => [id, trim(a)]));
  return { ...frame, actors };
}

/** The story's own rows, read left to right */
function rowsOf(frame: Frame): string[][] {
  const items = frame.show.map((id) => ({ id, r: fullRect(frame.actors[id]!), x: frame.actors[id]!.at[0] }));
  items.sort((a, b) => a.r.y1 + a.r.y2 - (b.r.y1 + b.r.y2));
  const rows: Array<{ y1: number; y2: number; items: typeof items }> = [];
  for (const it of items) {
    const row = rows.at(-1);
    const shared = row ? Math.min(row.y2, it.r.y2) - Math.max(row.y1, it.r.y1) : 0;
    if (row && shared > 0.5 * Math.min(row.y2 - row.y1, it.r.y2 - it.r.y1)) {
      row.items.push(it);
      row.y1 = Math.min(row.y1, it.r.y1);
      row.y2 = Math.max(row.y2, it.r.y2);
    } else rows.push({ y1: it.r.y1, y2: it.r.y2, items: [it] });
  }
  return rows.map((r) => r.items.sort((a, b) => a.x - b.x).map((i) => i.id));
}

/** Put the objects in lines no wider than `limit`, leaving room for the wires between them */
function pack(frame: Frame, rows: string[][], limit: number): Record<string, Actor> {
  const wires = Object.values(frame.wires);
  const between = (as: string[], bs: string[]) => wires.filter((w) => {
    const f = actorOf(w.from);
    const t = actorOf(w.to);
    return (as.includes(f) && bs.includes(t)) || (as.includes(t) && bs.includes(f));
  });
  const size = (id: string) => {
    const a = frame.actors[id]!;
    const r = fullRect(a);
    return { w: r.x2 - r.x1, h: r.y2 - r.y1, dy: a.at[1] - r.y1 };
  };
  const gapX = (a: string, b: string) => {
    const ws = between([a], [b]);
    return ws.length ? Math.max(52, ...ws.map((w) => (w.label ? textW(w.label, FONT.sub) + 58 : 52))) : 26;
  };
  const lines: string[][] = [];
  for (const row of rows) {
    let line: string[] = [];
    let used = 0;
    for (const id of row) {
      const extra = line.length ? gapX(line.at(-1)!, id) + size(id).w : size(id).w;
      if (line.length && used + extra > limit) {
        lines.push(line);
        line = [id];
        used = size(id).w;
      } else {
        line.push(id);
        used += extra;
      }
    }
    lines.push(line);
  }
  const actors = { ...frame.actors };
  let y = 0;
  lines.forEach((line, i) => {
    if (i > 0) {
      const ws = between(lines[i - 1]!, line);
      y += ws.some((w) => w.label) ? 74 : ws.length ? 50 : 30;
    }
    const total = line.reduce((s, id, k) => s + size(id).w + (k ? gapX(line[k - 1]!, id) : 0), 0);
    const h = Math.max(...line.map((id) => size(id).h));
    let x = -total / 2;
    line.forEach((id, k) => {
      const s = size(id);
      if (k) x += gapX(line[k - 1]!, id);
      actors[id] = { ...frame.actors[id]!, at: [x + s.w / 2, y + (h - s.h) / 2 + s.dy] } as Actor;
      x += s.w;
    });
    y += h;
  });
  return actors;
}

/** Route every wire clear of the other objects and of the other labels, or give up */
function route(frame: Frame, actors: Record<string, Actor>): { wires: Record<string, Wire>; extent: Rect[] } | null {
  const boxes = frame.show.map((id) => ({ id, r: fullRect(actors[id]!) }));
  const pills: Rect[] = [];
  const extent: Rect[] = [];
  const out: Record<string, Wire> = {};
  for (const [id, w] of Object.entries(frame.wires)) {
    if (!frame.show.includes(actorOf(w.from)) || !frame.show.includes(actorOf(w.to))) { out[id] = w; continue; }
    // A wire may touch its own two objects at the edge, but not run across them
    const own = [actorOf(w.from), actorOf(w.to)].filter((a) => actors[a]!.kind !== 'tree').map((a) => bodyRect(actors[a]!));
    const others = boxes.filter((b) => b.id !== actorOf(w.from) && b.id !== actorOf(w.to));
    let found: { wire: Wire; pill?: Rect; path: Rect } | undefined;
    search: for (const flip of [Boolean(w.flip), !w.flip]) {
      for (const labelT of w.label ? [w.labelT ?? 0.5, 0.5, 0.35, 0.65, 0.2, 0.8] : [w.labelT]) {
        const wire = { ...w, flip, labelT };
        const geo = wireGeometry(actors, wire);
        if (!geo || geo.len < 16) continue;
        if (geo.pts.some((p) => others.some(({ r }) => p.x > r.x1 - 3 && p.x < r.x2 + 3 && p.y > r.y1 - 3 && p.y < r.y2 + 3))) continue;
        if (geo.pts.some((p) => own.some((r) => p.x > r.x1 + 4 && p.x < r.x2 - 4 && p.y > r.y1 + 4 && p.y < r.y2 - 4))) continue;
        const pill = w.label ? pillRect(geo.label, w.label) : undefined;
        if (pill && (boxes.some(({ r }) => overlap(pill, r) > 0) || pills.some((q) => overlap(pill, q) > 0))) continue;
        const xs = geo.pts.map((p) => p.x);
        const ys = geo.pts.map((p) => p.y);
        found = { wire, pill, path: { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) } };
        break search;
      }
    }
    if (!found) return null;
    out[id] = found.wire;
    extent.push(found.path);
    if (found.pill) {
      pills.push(found.pill);
      extent.push(found.pill);
    }
  }
  return { wires: out, extent };
}

/**
 * Stories are drawn for a wide canvas. On a phone that leaves the text unreadable, so the same objects
 * are stacked into fewer columns. Returns null when no arrangement is clearly larger with clean wires.
 */
export function stackFrame(frame: Frame, view: View, atLeast: number): { frame: Frame; rects: Rect[] } | null {
  if (frame.show.length < 2) return null;
  const rows = rowsOf(frame);
  let best: { frame: Frame; rects: Rect[]; k: number } | null = null;
  for (const limit of [330, 380, 430, 480, 540, 600]) {
    const actors = pack(frame, rows, limit);
    const good = (k: number) => k > atLeast && (!best || k > best.k * 1.02);
    const boxes = frame.show.map((id) => fullRect(actors[id]!));
    if (!good(scaleFor(boxes, view))) continue;
    const routed = route(frame, actors);
    if (!routed) continue;
    const rects = [...boxes, ...routed.extent];
    const k = scaleFor(rects, view);
    if (good(k)) best = { frame: { ...frame, actors, wires: routed.wires }, rects, k };
  }
  return best;
}
