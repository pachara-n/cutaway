import type { Actor, Frame, Story, StageStep, TreeNode, Wire } from './types';

export const CANVAS = { w: 720, h: 600 };
export const FONT = { body: 15, label: 16, sub: 13, cap: 12.5 };
export const PAD = 12;
export const ROW = 26;
export const CELL_H = 38;
export const LANE_H = 42;
export const BAR_H = 34;
export const DEVICE_SCALE = 1.12;

export interface Rect { x1: number; y1: number; x2: number; y2: number }
export interface Pt { x: number; y: number }

const isCombining = (c: number) =>
  (c >= 0x0e31 && c <= 0x0e3a && c !== 0x0e32 && c !== 0x0e33) || (c >= 0x0e47 && c <= 0x0e4e);

export function textW(text: string, size: number, mono = true): number {
  let u = 0;
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    if (isCombining(c)) continue;
    u += c >= 0x1f000 ? 1.2 : c > 0x0e00 && c < 0x0e80 ? 0.6 : mono ? 0.605 : 0.56;
  }
  return Math.ceil(u * size);
}

const widest = (xs: string[], size = FONT.body) => xs.reduce((m, x) => Math.max(m, textW(x, size)), 0);

export function cellW(a: Extract<Actor, { kind: 'cells' }>): number {
  return a.cellW ?? Math.max(38, widest(a.cells) + 18);
}

export function colWidths(a: Extract<Actor, { kind: 'table' }>): number[] {
  const raw = a.cols.map((c, i) => widest([c, ...a.rows.map((r) => r[i] ?? '')]) + 20);
  const sum = raw.reduce((x, y) => x + y, 0);
  const target = Math.max(a.w ?? 0, sum);
  return raw.map((r) => (r * target) / sum);
}

export interface PlacedTreeNode { node: TreeNode; x: number; y: number; w: number; parent?: string }

export function placeTree(a: Extract<Actor, { kind: 'tree' }>): { nodes: PlacedTreeNode[]; w: number; h: number } {
  const levels: PlacedTreeNode[] = [];
  const GAP = 16;
  const LEVEL = 78;
  let cursor = 0;
  let depthMax = 0;
  const walk = (n: TreeNode, depth: number, parent?: string): PlacedTreeNode => {
    depthMax = Math.max(depthMax, depth);
    const w = Math.max(40, textW(n.text, FONT.body) + 20);
    const kids = (n.kids ?? []).map((k) => walk(k, depth + 1, n.id));
    let x: number;
    if (kids.length) {
      x = (kids[0]!.x + kids[kids.length - 1]!.x) / 2;
      cursor = Math.max(cursor, x + w / 2 + GAP);
    } else {
      x = cursor + w / 2;
      cursor += w + GAP;
    }
    const placed: PlacedTreeNode = { node: n, x, y: depth * LEVEL + 19, w, parent };
    levels.push(placed);
    return placed;
  };
  walk(a.root, 0);
  const minX = Math.min(...levels.map((l) => l.x - l.w / 2));
  const maxX = Math.max(...levels.map((l) => l.x + l.w / 2));
  const spread = a.w ? Math.max(1, a.w / (maxX - minX)) : 1;
  const mid = (minX + maxX) / 2;
  const h = depthMax * LEVEL + 38;
  return {
    nodes: levels.map((l) => ({ ...l, x: (l.x - mid) * spread, y: l.y - h / 2 })),
    w: (maxX - minX) * spread,
    h,
  };
}

/** Outer size of the drawn body (no label, no badge) */
export function bodySize(a: Actor): { w: number; h: number } {
  switch (a.kind) {
    case 'cells': {
      const cw = cellW(a);
      const n = a.cells.length;
      return a.dir === 'col'
        ? { w: cw + 12, h: n * (CELL_H - 4) + 12 }
        : { w: n * cw + 12, h: CELL_H + 12 };
    }
    case 'code':
      return { w: Math.max(a.w ?? 0, widest(a.lines) + 46, a.title ? textW(a.title, FONT.cap) + 70 : 0), h: a.lines.length * ROW + 20 + (a.title ? 26 : 0) };
    case 'table':
      return { w: colWidths(a).reduce((x, y) => x + y, 0), h: (a.rows.length + 1) * ROW + 12 + (a.title ? 26 : 0) };
    case 'tree': {
      const t = placeTree(a);
      return { w: t.w, h: t.h };
    }
    case 'lanes':
      return { w: a.w ?? 520, h: a.lanes.length * LANE_H + 22 };
    case 'bars':
      return { w: a.w ?? 340, h: a.bars.length * BAR_H + 18 + (a.title ? 24 : 0) };
    case 'screen':
      return { w: Math.max(a.w ?? 180, widest(a.lines) + 32, a.button ? textW(a.button, FONT.body) + 60 : 0, a.title ? textW(a.title, FONT.cap) + 80 : 0), h: 28 + a.lines.length * ROW + 18 + (a.button ? 40 : 0) };
    case 'card':
      return { w: Math.max(a.w ?? 0, widest(a.lines) + 30, a.title ? textW(a.title, FONT.cap) + 30 : 0), h: a.lines.length * ROW + 18 + (a.title ? 26 : 0) };
    case 'plot':
      return { w: a.w ?? 340, h: Math.round((a.w ?? 340) * 0.66) };
    default: {
      const s = (a.scale ?? 1) * DEVICE_SCALE;
      return { w: 100 * s, h: 108 * s };
    }
  }
}

export function bodyRect(a: Actor): Rect {
  const { w, h } = bodySize(a);
  const [x, y] = a.at;
  return { x1: x - w / 2, y1: y - h / 2, x2: x + w / 2, y2: y + h / 2 };
}

/** Space used under the body before the label starts (index captions, pointers) */
export function underlay(a: Actor): number {
  if (a.kind !== 'cells') return 0;
  if (a.dir === 'col') return 0;
  return (a.index ? 18 : 0) + (a.pointers && Object.keys(a.pointers).length ? 36 : 0);
}

export function fullRect(a: Actor): Rect {
  const r = bodyRect(a);
  const cx = a.at[0];
  let half = (r.x2 - r.x1) / 2;
  if (a.kind === 'cells' && a.dir === 'col') {
    half += a.index ? 40 : 0;
    half += a.pointers && Object.keys(a.pointers).length ? 60 : 0;
  }
  let y1 = r.y1;
  let y2 = r.y2 + 7 + underlay(a);
  if (a.badge) {
    y1 -= 32;
    half = Math.max(half, textW(a.badge, FONT.sub) / 2 + 14);
  }
  if (a.label) {
    y2 += 24;
    half = Math.max(half, textW(a.label, FONT.label, false) / 2);
  }
  if (a.sub) {
    y2 += 19;
    half = Math.max(half, textW(a.sub, FONT.sub) / 2);
  }
  return { x1: cx - half, y1, x2: cx + half, y2 };
}

/** Rect of an actor or one of its parts ('id' or 'id.part') */
export function anchorRect(actors: Record<string, Actor>, ref: string): Rect | null {
  const dot = ref.indexOf('.');
  const id = dot < 0 ? ref : ref.slice(0, dot);
  const a = actors[id];
  if (!a) return null;
  const r = bodyRect(a);
  if (dot < 0) return r;
  const part = ref.slice(dot + 1);
  const i = Number(part);
  const [x, y] = a.at;
  switch (a.kind) {
    case 'cells': {
      if (!(i >= 0 && i < a.cells.length)) return null;
      const cw = cellW(a);
      if (a.dir === 'col') {
        const top = r.y1 + 6 + i * (CELL_H - 4);
        return { x1: r.x1, x2: r.x2, y1: top, y2: top + CELL_H - 4 };
      }
      const left = r.x1 + 6 + i * cw;
      return { x1: left, x2: left + cw, y1: r.y1, y2: r.y2 };
    }
    case 'table': {
      if (!(i >= 0 && i < a.rows.length)) return null;
      const top = r.y1 + (a.title ? 26 : 0) + 6 + (i + 1) * ROW;
      return { x1: r.x1, x2: r.x2, y1: top, y2: top + ROW };
    }
    case 'code':
    case 'card':
    case 'screen': {
      if (!(i >= 0 && i < a.lines.length)) return null;
      const head = a.kind === 'screen' ? 28 : a.title ? 26 : 0;
      const top = r.y1 + head + 9 + i * ROW;
      return { x1: r.x1, x2: r.x2, y1: top, y2: top + ROW };
    }
    case 'tree': {
      const n = placeTree(a).nodes.find((p) => p.node.id === part);
      if (!n) return null;
      return { x1: x + n.x - n.w / 2, x2: x + n.x + n.w / 2, y1: y + n.y - 19, y2: y + n.y + 19 };
    }
    default:
      return null;
  }
}

const inside = (p: Pt, r: Rect, pad: number) =>
  p.x > r.x1 - pad && p.x < r.x2 + pad && p.y > r.y1 - pad && p.y < r.y2 + pad;

export interface WireGeo { d: string; len: number; label: Pt; end: Pt; angle: number; pts: Pt[] }

/** Where a wire meets one line, row or cell: always on the outer edge, never across its neighbours */
interface Port { p: Pt; axis: 'x' | 'y'; sign: number }

function portOf(actors: Record<string, Actor>, ref: string, other: Pt): Port | null {
  const dot = ref.indexOf('.');
  if (dot < 0) return null;
  const a = actors[ref.slice(0, dot)]!;
  if (a.kind === 'tree') return null;
  const part = anchorRect(actors, ref)!;
  const body = bodyRect(a);
  const mx = (part.x1 + part.x2) / 2;
  const my = (part.y1 + part.y2) / 2;
  const index = a.kind === 'cells' && a.index ? 22 : 0;
  if (a.kind === 'cells' && a.dir !== 'col') {
    const sign = other.y >= (body.y1 + body.y2) / 2 ? 1 : -1;
    // A pointer tag hangs under its cell, so the wire leaves below the tag
    const tag = Object.values(a.pointers ?? {}).includes(Number(ref.slice(dot + 1))) ? 32 : 0;
    return { p: { x: mx, y: sign > 0 ? body.y2 + 8 + index + tag : body.y1 - 6 }, axis: 'y', sign };
  }
  const sign = other.x >= (body.x1 + body.x2) / 2 ? 1 : -1;
  return { p: { x: sign > 0 ? body.x2 + 6 : body.x1 - 6 - index, y: my }, axis: 'x', sign };
}

/** Corners between a free end and a port, ending at the port */
function toPort(a: Pt, port: Port, ra: Rect): Pt[] {
  const { p, axis, sign } = port;
  if (axis === 'y') {
    const beyond = (a.y - p.y) * sign > 10;
    if (beyond && p.x > ra.x1 + 6 && p.x < ra.x2 - 6) return [{ x: p.x, y: a.y }, p];
    if (beyond) return Math.abs(a.x - p.x) < 4 ? [a, p] : [a, { x: p.x, y: a.y }, p];
    const y = p.y + sign * 22;
    return [a, { x: a.x, y }, { x: p.x, y }, p];
  }
  const beyond = (a.x - p.x) * sign > 10;
  if (beyond && p.y > ra.y1 + 6 && p.y < ra.y2 - 6) return [{ x: a.x, y: p.y }, p];
  const dx = Math.abs(a.x - p.x);
  const dy = Math.abs(a.y - p.y);
  if (beyond && dx > dy * 2 + 40) return [a, { x: a.x - sign * dy * 2, y: p.y }, p];
  if (beyond && dx > 30) return [a, { x: a.x, y: p.y }, p];
  const x = p.x + sign * 22;
  return [a, { x, y: a.y }, { x, y: p.y }, p];
}

function betweenPorts(a: Port, b: Port): Pt[] {
  const p = a.p;
  const q = b.p;
  if (a.axis === 'x' && b.axis === 'x') {
    if (Math.abs(p.y - q.y) < 4) return [p, q];
    if (a.sign === b.sign) { const x = a.sign > 0 ? Math.max(p.x, q.x) + 26 : Math.min(p.x, q.x) - 26; return [p, { x, y: p.y }, { x, y: q.y }, q]; }
    const m = (p.x + q.x) / 2;
    const half = Math.min(Math.abs(p.y - q.y), Math.max(0, Math.abs(q.x - p.x) / 2 - 16)) * Math.sign(q.x - p.x);
    return [p, { x: m - half, y: p.y }, { x: m + half, y: q.y }, q];
  }
  if (a.axis === 'y' && b.axis === 'y') {
    if (Math.abs(p.x - q.x) < 4) return [p, q];
    if (a.sign === b.sign) { const y = a.sign > 0 ? Math.max(p.y, q.y) + 24 : Math.min(p.y, q.y) - 24; return [p, { x: p.x, y }, { x: q.x, y }, q]; }
    const y = (p.y + q.y) / 2;
    return [p, { x: p.x, y }, { x: q.x, y }, q];
  }
  return [p, a.axis === 'x' ? { x: q.x, y: p.y } : { x: p.x, y: q.y }, q];
}

export function wireGeometry(actors: Record<string, Actor>, w: Wire): WireGeo | null {
  const ra = anchorRect(actors, w.from);
  const rb = anchorRect(actors, w.to);
  if (!ra || !rb) return null;
  const a: Pt = { x: (ra.x1 + ra.x2) / 2, y: (ra.y1 + ra.y2) / 2 };
  const b: Pt = { x: (rb.x1 + rb.x2) / 2, y: (rb.y1 + rb.y2) / 2 };
  const pa = portOf(actors, w.from, b);
  const pb = portOf(actors, w.to, a);
  let raw: Pt[];
  if (w.straight) raw = [pa?.p ?? a, pb?.p ?? b];
  else if (pa && pb) raw = betweenPorts(pa, pb);
  else if (pb) raw = toPort(a, pb, ra);
  else if (pa) raw = toPort(b, pa, rb).reverse();
  else {
    // Overlapping spans connect straight across instead of bending
    const ox = Math.min(ra.x2, rb.x2) - Math.max(ra.x1, rb.x1);
    const oy = Math.min(ra.y2, rb.y2) - Math.max(ra.y1, rb.y1);
    if (oy > 16 && ox < 0) { const y = (Math.max(ra.y1, rb.y1) + Math.min(ra.y2, rb.y2)) / 2; a.y = y; b.y = y; }
    else if (ox > 16 && oy < 0) { const x = (Math.max(ra.x1, rb.x1) + Math.min(ra.x2, rb.x2)) / 2; a.x = x; b.x = x; }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    raw = [a, b];
    if (Math.abs(dx) > 26 && Math.abs(dy) > 16) {
      let corner: Pt;
      if (Math.abs(dy) <= Math.abs(dx) / 2) {
        // Two isometric (2:1) runs
        const sx = Math.sign(dx);
        const along = (Math.abs(dx) / 2 + dy) / 2;
        const down = { x: a.x + sx * 2 * along, y: a.y + along };
        const up = { x: a.x + sx * (Math.abs(dx) - 2 * along), y: a.y - (Math.abs(dx) / 2 - along) };
        corner = (dy > 0) !== Boolean(w.flip) ? down : up;
      } else {
        corner = w.flip ? { x: a.x, y: b.y } : { x: b.x, y: a.y };
      }
      raw = [a, corner, b];
    }
  }
  // Dense polyline, rounded at the corners, clipped by both boxes
  const dense: Pt[] = [];
  const seg = (p: Pt, q: Pt) => {
    const n = Math.max(2, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 3));
    for (let i = 0; i < n; i++) dense.push({ x: p.x + ((q.x - p.x) * i) / n, y: p.y + ((q.y - p.y) * i) / n });
  };
  let from = raw[0]!;
  for (let k = 1; k < raw.length - 1; k++) {
    const p = raw[k - 1]!;
    const c = raw[k]!;
    const q = raw[k + 1]!;
    const l1 = Math.hypot(c.x - p.x, c.y - p.y) || 1;
    const l2 = Math.hypot(q.x - c.x, q.y - c.y) || 1;
    const r = Math.min(18, l1 / 2, l2 / 2);
    const c1 = { x: c.x + ((p.x - c.x) * r) / l1, y: c.y + ((p.y - c.y) * r) / l1 };
    const c2 = { x: c.x + ((q.x - c.x) * r) / l2, y: c.y + ((q.y - c.y) * r) / l2 };
    seg(from, c1);
    for (let i = 0; i < 8; i++) {
      const t = i / 8;
      dense.push({
        x: (1 - t) ** 2 * c1.x + 2 * (1 - t) * t * c.x + t * t * c2.x,
        y: (1 - t) ** 2 * c1.y + 2 * (1 - t) * t * c.y + t * t * c2.y,
      });
    }
    from = c2;
  }
  seg(from, raw[raw.length - 1]!);
  dense.push(raw[raw.length - 1]!);
  // Leave below the caption, not through it
  const clipA = w.from.includes('.') ? ra : { ...ra, y2: fullRect(actors[w.from]!).y2 };
  const clipB = w.to.includes('.') ? rb : { ...rb, y2: fullRect(actors[w.to]!).y2 };
  let s = 0;
  while (!pa && s < dense.length - 2 && inside(dense[s]!, clipA, 5)) s++;
  let e = dense.length - 1;
  while (!pb && e > s + 1 && inside(dense[e]!, clipB, 7)) e--;
  const pts = dense.slice(s, e + 1);
  if (pts.length < 2) return null;
  let len = 0;
  const acc = [0];
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
    acc.push(len);
  }
  const target = len * (w.labelT ?? 0.5);
  const li = acc.findIndex((v) => v >= target);
  const last = pts[pts.length - 1]!;
  const prev = pts[Math.max(0, pts.length - 4)]!;
  const f = (n: number) => n.toFixed(1);
  // Keep the path short: drop collinear points
  const slim = pts.filter((p, i) => {
    if (i === 0 || i === pts.length - 1) return true;
    const q = pts[i - 1]!;
    const n = pts[i + 1]!;
    return Math.abs((p.x - q.x) * (n.y - p.y) - (p.y - q.y) * (n.x - p.x)) > 0.02;
  });
  return {
    d: 'M' + slim.map((p) => `${f(p.x)} ${f(p.y)}`).join('L'),
    len,
    label: pts[Math.max(0, li)]!,
    end: last,
    angle: (Math.atan2(last.y - prev.y, last.x - prev.x) * 180) / Math.PI,
    pts,
  };
}

export function pillRect(p: Pt, text: string): Rect {
  const w = textW(text, FONT.sub) + 20;
  return { x1: p.x - w / 2, x2: p.x + w / 2, y1: p.y - 13, y2: p.y + 13 };
}

export function overlap(a: Rect, b: Rect): number {
  return Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) * Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
}

function flatten(story: Story, key: string, seen: string[] = []): StageStep {
  const step = story.steps[key];
  if (!step) throw new Error(`Story step "${key}" not found`);
  if (!step.like) return step;
  if (seen.includes(key)) throw new Error(`Story step "${key}" inherits from itself`);
  const base = flatten(story, step.like, [...seen, key]);
  const set: StageStep['set'] = { ...base.set };
  for (const [id, patch] of Object.entries(step.set ?? {})) set[id] = { ...set[id], ...patch };
  const wires: NonNullable<StageStep['wires']> = { ...base.wires };
  for (const [id, w] of Object.entries(step.wires ?? {})) {
    const old = wires[id];
    const inherited = old && typeof old === 'object' ? old : undefined;
    wires[id] = w === false ? false : w === true ? (inherited ?? true) : { ...inherited, ...w };
  }
  return {
    show: step.show ?? base.show,
    focus: step.focus ?? base.focus,
    set,
    wires,
    hud: step.hud ?? base.hud,
  };
}

export function resolveFrame(story: Story, key: string): Frame {
  const step = flatten(story, key);
  const actors: Record<string, Actor> = {};
  for (const [id, a] of Object.entries(story.cast)) actors[id] = { ...a, ...(step.set?.[id] ?? {}) } as Actor;
  const wires: Record<string, Wire> = {};
  for (const [id, w] of Object.entries(step.wires ?? {})) {
    if (w === false) continue;
    const base = story.wires?.[id];
    const merged = { ...base, ...(w === true ? {} : w) } as Wire;
    if (!merged.from || !merged.to) throw new Error(`Wire "${id}" in step "${key}" has no from/to`);
    wires[id] = merged;
  }
  return { actors, show: step.show ?? Object.keys(story.cast), focus: step.focus ?? [], wires, hud: step.hud ?? [] };
}
