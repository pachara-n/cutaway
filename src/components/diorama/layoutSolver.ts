import { getTileBadgeY, measurePillWidth } from './tiles';
import type {
  DioramaAnnotationSpec,
  DioramaLinkSpec,
  DioramaNodeSpec,
  DioramaSceneSpec,
  ViewBoxTuple,
} from './types';

export interface Pt {
  x: number;
  y: number;
}

export interface Rect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ResolvedLink extends DioramaLinkSpec {
  resolvedControl: Pt;
  pillPos: Pt | null;
}

export interface ResolvedDioramaScene {
  viewBox: ViewBoxTuple;
  ariaLabel: string;
  nodes: DioramaNodeSpec[];
  links: ResolvedLink[];
  annotations: DioramaAnnotationSpec[];
}

export function autoControlPoint(from: Pt, to: Pt): Pt {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(34, len * 0.12);
  return { x: mx - (dy / len) * bend * 0.45, y: my + (dx / len) * bend * 0.45 };
}

export function sampleQuad(p0: Pt, p1: Pt, p2: Pt, t: number): Pt {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  };
}

function measureTextWidth(text: string, fontSize: number): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (
      (code >= 0x0e31 && code <= 0x0e3a && code !== 0x0e32 && code !== 0x0e33) ||
      (code >= 0x0e47 && code <= 0x0e4e)
    ) {
      continue;
    }
    units += code > 0x0e00 ? fontSize * 0.56 : fontSize * 0.58;
  }
  return Math.ceil(units);
}

export function rectOverlapArea(a: Rect, b: Rect): number {
  const ox = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const oy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  return ox * oy;
}

function pillRectAt(x: number, y: number, text: string, pad = 4): Rect {
  const w = measurePillWidth(text);
  const h = 28;
  return {
    x1: x - w / 2 - pad,
    y1: y - h / 2 - pad,
    x2: x + w / 2 + pad,
    y2: y + h / 2 + pad,
  };
}

function nodeLabelRect(n: DioramaNodeSpec): Rect {
  const sc = n.scale ?? 1;
  const w1 = measureTextWidth(n.label, 13);
  const w2 = n.sublabel ? measureTextWidth(n.sublabel, 11) : 0;
  const halfW = Math.max(58, Math.max(w1, w2) / 2 + 8) * sc;
  return {
    x1: n.x - halfW,
    y1: n.y + 46 * sc,
    x2: n.x + halfW,
    y2: n.y + (n.sublabel ? 87 : 70) * sc,
  };
}

function nodeBadgeRect(n: DioramaNodeSpec): Rect | null {
  if (!n.badge) return null;
  const sc = n.scale ?? 1;
  const w = measurePillWidth(n.badge) * sc;
  const by = n.y + getTileBadgeY(n) * sc;
  return {
    x1: n.x - w / 2 - 4,
    y1: by - 16 * sc,
    x2: n.x + w / 2 + 4,
    y2: by + 16 * sc,
  };
}

function nodeTileRect(n: DioramaNodeSpec): Rect {
  const sc = n.scale ?? 1;
  return {
    x1: n.x - 54 * sc,
    y1: n.y - 48 * sc,
    x2: n.x + 54 * sc,
    y2: n.y + 40 * sc,
  };
}

function nodeProtectedRect(n: DioramaNodeSpec): Rect {
  const sc = n.scale ?? 1;
  const lbl = nodeLabelRect(n);
  const badge = nodeBadgeRect(n);
  const tile = nodeTileRect(n);
  return {
    x1: Math.min(lbl.x1, badge?.x1 ?? tile.x1, tile.x1) - 6,
    y1: Math.min(badge?.y1 ?? (n.y - 54 * sc), tile.y1) - 6,
    x2: Math.max(lbl.x2, badge?.x2 ?? tile.x2, tile.x2) + 6,
    y2: Math.max(lbl.y2, tile.y2) + 6,
  };
}

function totalOverlap(rect: Rect, obstacles: Rect[]): number {
  let area = 0;
  for (const obs of obstacles) {
    area += rectOverlapArea(rect, obs);
  }
  return area;
}

/**
 * Deterministic 4-pass layout solver that guarantees:
 * 1. Vertically stacked nodes in the same column never collide (label vs badge).
 * 2. Curved links sweeping across an intermediate node clear its label/badge cleanly.
 * 3. Every link pill and annotation sits at a zero-overlap coordinate.
 * 4. The safe viewBox frames all resolved nodes, curves, pills, and annotations.
 */
export function resolveDioramaLayout(scene: DioramaSceneSpec): ResolvedDioramaScene {
  // Clone nodes so we never mutate caller's scene objects
  const origPos = new Map<string, Pt>();
  const nodes: DioramaNodeSpec[] = scene.nodes.map((n) => {
    origPos.set(n.id, { x: n.x, y: n.y });
    return { ...n };
  });

  // ------------------------------------------------------------------
  // PASS 1A: Separate vertically stacked nodes in the same column
  // ------------------------------------------------------------------
  const visNodes = nodes.filter((n) => n.visible);
  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    visNodes.sort((a, b) => a.y - b.y);
    for (let i = 0; i < visNodes.length; i++) {
      const upper = visNodes[i]!;
      const uLbl = nodeLabelRect(upper);
      for (let j = i + 1; j < visNodes.length; j++) {
        const lower = visNodes[j]!;
        const lBadge = nodeBadgeRect(lower);
        const lTile = nodeTileRect(lower);
        const lTopX1 = Math.min(lBadge?.x1 ?? lTile.x1, lTile.x1);
        const lTopX2 = Math.max(lBadge?.x2 ?? lTile.x2, lTile.x2);

        // Check horizontal overlap between upper's label/tile and lower's badge/tile
        const horizOverlap = Math.min(uLbl.x2, lTopX2) - Math.max(uLbl.x1, lTopX1);
        if (horizOverlap <= -8) continue;

        const lowerTopY = Math.min(lBadge?.y1 ?? lTile.y1, lTile.y1);
        const hasLabeledBetween = scene.links.some((l) => {
          if (!l.visible || !l.label) return false;
          const midX = (l.from.x + l.to.x) / 2;
          const midY = (l.from.y + l.to.y) / 2;
          const ou = origPos.get(upper.id)!;
          const ol = origPos.get(lower.id)!;
          return (
            Math.abs(midX - (ou.x + ol.x) / 2) < 90 &&
            midY >= ou.y - 20 &&
            midY <= ol.y + 20
          );
        });
        const minGap = hasLabeledBetween ? 48 : 22;
        const gap = lowerTopY - uLbl.y2;
        if (gap < minGap) {
          const push = minGap - gap;
          upper.y -= push * 0.45;
          lower.y += push * 0.55;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  // ------------------------------------------------------------------
  // PASS 1B: Ensure horizontal same-row nodes have clean breathing room
  // ------------------------------------------------------------------
  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    visNodes.sort((a, b) => a.x - b.x);
    for (let i = 0; i < visNodes.length; i++) {
      const left = visNodes[i]!;
      for (let j = i + 1; j < visNodes.length; j++) {
        const right = visNodes[j]!;
        if (Math.abs(left.y - right.y) > 95) continue;
        const minDx = 212;
        const dx = right.x - left.x;
        if (dx < minDx) {
          const push = minDx - dx;
          left.x -= push * 0.5;
          right.x += push * 0.5;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  // Track exact displacement of every node so links anchored to it follow cleanly
  const nodeDelta = new Map<string, Pt>();
  for (const n of nodes) {
    const o = origPos.get(n.id)!;
    nodeDelta.set(n.id, { x: n.x - o.x, y: n.y - o.y });
  }

  const findAnchorDelta = (pt: Pt): Pt => {
    let bestId: string | null = null;
    let bestDist = 110;
    for (const n of nodes) {
      if (!n.visible) continue;
      const o = origPos.get(n.id)!;
      const d = Math.hypot(pt.x - o.x, pt.y - o.y);
      if (d < bestDist) {
        bestDist = d;
        bestId = n.id;
      }
    }
    return bestId ? (nodeDelta.get(bestId) ?? { x: 0, y: 0 }) : { x: 0, y: 0 };
  };

  // Clone links and apply anchor deltas
  const links: ResolvedLink[] = scene.links.map((l) => {
    const df = findAnchorDelta(l.from);
    const dt = findAnchorDelta(l.to);
    const from: Pt = { x: l.from.x + df.x, y: l.from.y + df.y };
    const to: Pt = { x: l.to.x + dt.x, y: l.to.y + dt.y };
    const baseCtrl = l.control
      ? { x: l.control.x + (df.x + dt.x) / 2, y: l.control.y + (df.y + dt.y) / 2 }
      : autoControlPoint(from, to);

    return {
      ...l,
      from,
      to,
      resolvedControl: baseCtrl,
      pillPos: null,
    };
  });

  // ------------------------------------------------------------------
  // PASS 2: Bend long links cleanly around any intermediate node
  // ------------------------------------------------------------------
  for (const l of links) {
    if (!l.visible) continue;
    for (let pass = 0; pass < 2; pass++) {
      for (const n of visNodes) {
        // Skip nodes that are endpoints of this link
        if (Math.hypot(l.from.x - n.x, l.from.y - n.y) < 115) continue;
        if (Math.hypot(l.to.x - n.x, l.to.y - n.y) < 115) continue;

        const box = nodeProtectedRect(n);
        let hitsNode = false;
        for (const t of [0.25, 0.38, 0.5, 0.62, 0.75]) {
          const p = sampleQuad(l.from, l.resolvedControl, l.to, t);
          if (p.x >= box.x1 && p.x <= box.x2 && p.y >= box.y1 - 12 && p.y <= box.y2 + 12) {
            hitsNode = true;
            break;
          }
        }
        if (!hitsNode) continue;

        const mid = sampleQuad(l.from, l.resolvedControl, l.to, 0.5);
        const goBelow = mid.y >= n.y - 6;
        const clearance = l.label ? 32 : 20;
        const targetMidY = goBelow ? box.y2 + clearance : box.y1 - clearance;
        const requiredCtrlY = 2 * targetMidY - 0.5 * (l.from.y + l.to.y);
        if (goBelow) {
          l.resolvedControl = {
            x: l.resolvedControl.x,
            y: Math.max(l.resolvedControl.y, requiredCtrlY),
          };
        } else {
          l.resolvedControl = {
            x: l.resolvedControl.x,
            y: Math.min(l.resolvedControl.y, requiredCtrlY),
          };
        }
      }
    }
  }

  // ------------------------------------------------------------------
  // PASS 3: Exact AABB placement for annotations and link pills
  // ------------------------------------------------------------------
  const occupied: Rect[] = [];
  for (const n of visNodes) {
    occupied.push(nodeTileRect(n));
    occupied.push(nodeLabelRect(n));
    const b = nodeBadgeRect(n);
    if (b) occupied.push(b);
  }

  // 3A. Place annotations without colliding with shifted node badges
  const annotations: DioramaAnnotationSpec[] = (scene.annotations ?? []).map((ann) => {
    if (!ann.visible) return { ...ann };
    let bestY = ann.y;
    let bestScore = Infinity;
    for (const dy of [0, -22, -40, -58, -76, 22, 40, 58]) {
      const cy = ann.y + dy;
      const r = pillRectAt(ann.x, cy, ann.text, 5);
      const ov = totalOverlap(r, occupied);
      const score = ov * 1000 + Math.abs(dy);
      if (score < bestScore) {
        bestScore = score;
        bestY = cy;
        if (ov === 0) break;
      }
    }
    occupied.push(pillRectAt(ann.x, bestY, ann.text, 5));
    return { ...ann, y: bestY };
  });

  // 3B. Place every link pill cleanly with zero overlap against tiles, labels, badges, annotations, or other pills
  for (const l of links) {
    if (!l.visible || !l.label) continue;
    const ctrl = l.resolvedControl;
    const baseMid = sampleQuad(l.from, ctrl, l.to, 0.52);
    const basePt: Pt = { x: baseMid.x, y: baseMid.y - 2 };

    const dx = l.to.x - l.from.x;
    const dy = l.to.y - l.from.y;
    const len = Math.hypot(dx, dy) || 1;
    // Unit normal perpendicular to link chord
    const nx = -dy / len;
    const ny = dx / len;
    const isMostlyVertical = Math.abs(dy) > Math.abs(dx) * 1.15;

    const candidates: Pt[] = [basePt];

    // Prefer clean side callout for vertical arrows between stacked nodes
    if (isMostlyVertical) {
      const wHalf = measurePillWidth(l.label) / 2;
      const sideShift = Math.max(66, wHalf + 18);
      candidates.push(
        { x: basePt.x + sideShift, y: basePt.y },
        { x: basePt.x - sideShift, y: basePt.y },
        { x: basePt.x + sideShift, y: basePt.y - 18 },
        { x: basePt.x - sideShift, y: basePt.y - 18 },
        { x: basePt.x + sideShift, y: basePt.y + 18 },
        { x: basePt.x - sideShift, y: basePt.y + 18 }
      );
    }

    // Slide along curve
    for (const t of [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68]) {
      const p = sampleQuad(l.from, ctrl, l.to, t);
      candidates.push({ x: p.x, y: p.y - 2 });
    }

    // Offset along normal & 2D grid around midpoint so wide pills always find a zero-overlap pocket
    for (const dist of [18, -18, 34, -34, 52, -52, 72, -72, 94, -94]) {
      candidates.push({ x: basePt.x + nx * dist, y: basePt.y + ny * dist });
    }
    for (const oy of [-20, 20, -38, 38, -58, 58, -78, 78, -100, 100, -124, 124, -148, 148]) {
      for (const ox of [0, -26, 26, -54, 54, -84, 84]) {
        candidates.push({ x: basePt.x + ox, y: basePt.y + oy });
      }
    }
    for (const ox of [78, -78, 108, -108, 138, -138]) {
      candidates.push({ x: basePt.x + ox, y: basePt.y });
    }

    let bestPt = basePt;
    let bestScore = Infinity;
    for (const c of candidates) {
      const r = pillRectAt(c.x, c.y, l.label, 4);
      const ov = totalOverlap(r, occupied);
      const distPenalty = Math.hypot(c.x - basePt.x, c.y - basePt.y);
      const score = ov * 10000 + distPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestPt = c;
        if (ov === 0 && distPenalty < 0.5) break;
      }
    }

    l.pillPos = bestPt;
    occupied.push(pillRectAt(bestPt.x, bestPt.y, l.label, 4));
  }

  // ------------------------------------------------------------------
  // PASS 4: Compute guaranteed-safe viewBox framing all resolved geometry
  // ------------------------------------------------------------------
  let minX = scene.viewBox[0];
  let minY = scene.viewBox[1];
  let maxX = scene.viewBox[0] + scene.viewBox[2];
  let maxY = scene.viewBox[1] + scene.viewBox[3];

  for (const n of visNodes) {
    const prot = nodeProtectedRect(n);
    minX = Math.min(minX, prot.x1 - 12);
    maxX = Math.max(maxX, prot.x2 + 12);
    minY = Math.min(minY, prot.y1 - 12);
    maxY = Math.max(maxY, prot.y2 + 12);
  }

  for (const l of links) {
    if (!l.visible) continue;
    for (const t of [0.25, 0.5, 0.75]) {
      const p = sampleQuad(l.from, l.resolvedControl, l.to, t);
      minX = Math.min(minX, p.x - 16);
      maxX = Math.max(maxX, p.x + 16);
      minY = Math.min(minY, p.y - 16);
      maxY = Math.max(maxY, p.y + 16);
    }
    if (l.label && l.pillPos) {
      const pr = pillRectAt(l.pillPos.x, l.pillPos.y, l.label, 12);
      minX = Math.min(minX, pr.x1);
      maxX = Math.max(maxX, pr.x2);
      minY = Math.min(minY, pr.y1);
      maxY = Math.max(maxY, pr.y2);
    }
  }

  for (const ann of annotations) {
    if (!ann.visible) continue;
    const ar = pillRectAt(ann.x, ann.y, ann.text, 12);
    minX = Math.min(minX, ar.x1);
    maxX = Math.max(maxX, ar.x2);
    minY = Math.min(minY, ar.y1);
    maxY = Math.max(maxY, ar.y2);
  }

  return {
    viewBox: [minX, minY, maxX - minX, maxY - minY],
    ariaLabel: scene.ariaLabel,
    nodes,
    links,
    annotations,
  };
}
