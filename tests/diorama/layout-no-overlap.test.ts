import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  rectOverlapArea,
  resolveDioramaLayout,
  type Rect,
} from '@/components/diorama/layoutSolver';
import { getTileBadgeY, measurePillWidth } from '@/components/diorama/tiles';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

function nodeLabelBox(n: DioramaNodeSpec): Rect {
  const sc = n.scale ?? 1;
  return {
    x1: n.x - 62 * sc,
    y1: n.y + 48 * sc,
    x2: n.x + 62 * sc,
    y2: n.y + (n.sublabel ? 84 : 68) * sc,
  };
}

function nodeBadgeBox(n: DioramaNodeSpec): Rect | null {
  if (!n.badge) return null;
  const sc = n.scale ?? 1;
  const w = measurePillWidth(n.badge) * sc;
  const by = n.y + getTileBadgeY(n) * sc;
  return {
    x1: n.x - w / 2,
    y1: by - 14 * sc,
    x2: n.x + w / 2,
    y2: by + 14 * sc,
  };
}

function pillBox(x: number, y: number, text: string): Rect {
  const w = measurePillWidth(text);
  return { x1: x - w / 2, y1: y - 13, x2: x + w / 2, y2: y + 13 };
}

function findSceneOverlaps(scene: DioramaSceneSpec): string[] {
  const res = resolveDioramaLayout(scene);
  const visNodes = res.nodes.filter((n) => n.visible);
  const issues: string[] = [];

  // 1. Node label vs other node badge
  for (let i = 0; i < visNodes.length; i++) {
    const a = visNodes[i]!;
    const aLbl = nodeLabelBox(a);
    for (let j = 0; j < visNodes.length; j++) {
      if (i === j) continue;
      const b = visNodes[j]!;
      const bBadge = nodeBadgeBox(b);
      if (bBadge && rectOverlapArea(aLbl, bBadge) > 4) {
        issues.push(`node-label(${a.id}) overlaps node-badge(${b.id})`);
      }
    }
  }

  // 2. Link pills vs node labels, node badges, and other link pills
  const placedPills: Array<{ id: string; rect: Rect }> = [];
  for (const l of res.links) {
    if (!l.visible || !l.label || !l.pillPos) continue;
    const pr = pillBox(l.pillPos.x, l.pillPos.y, l.label);

    for (const n of visNodes) {
      if (rectOverlapArea(pr, nodeLabelBox(n)) > 4) {
        issues.push(`link-pill(${l.id}:"${l.label}") overlaps node-label(${n.id})`);
      }
      const nb = nodeBadgeBox(n);
      if (nb && rectOverlapArea(pr, nb) > 4) {
        issues.push(`link-pill(${l.id}:"${l.label}") overlaps node-badge(${n.id})`);
      }
    }

    for (const prev of placedPills) {
      if (rectOverlapArea(pr, prev.rect) > 4) {
        issues.push(`link-pill(${l.id}) overlaps link-pill(${prev.id})`);
      }
    }
    placedPills.push({ id: l.id, rect: pr });
  }

  return issues;
}

describe('Diorama Layout Solver — zero text/badge/pill overlaps across all labs', () => {
  it('resolves zero overlaps across every InteractiveDioramaStudio mode and toggle', async () => {
    const labsDir = path.resolve('src/labs');
    const entries = fs.readdirSync(labsDir, { withFileTypes: true }).filter((d) => d.isDirectory());

    let checkedScenes = 0;
    const allFailures: string[] = [];

    for (const dir of entries) {
      const studioPath = path.join(labsDir, dir.name, 'Studio.tsx');
      const logicPath = path.join(labsDir, dir.name, 'logic.ts');
      if (!fs.existsSync(studioPath) || !fs.existsSync(logicPath)) continue;

      const studioSrc = fs.readFileSync(studioPath, 'utf8');
      const modeMatches = [...studioSrc.matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]!);
      if (modeMatches.length === 0) continue;

      const mod = (await import(pathToFileURL(logicPath).href)) as Record<string, unknown>;
      const simEntry = Object.entries(mod).find(
        ([k, v]) => typeof v === 'function' && /^simulate/i.test(k)
      );
      const simFn = simEntry?.[1] as
        | ((params: { mode: string; sliderValue: number; toggleOn: boolean; stepIdx: number }) => { scene?: DioramaSceneSpec })
        | undefined;
      if (!simFn) continue;

      for (const mode of modeMatches) {
        for (const toggleOn of [false, true]) {
          const out = simFn({ mode, sliderValue: 50, toggleOn, stepIdx: 0 });
          if (!out?.scene?.nodes) continue;
          checkedScenes += 1;
          const issues = findSceneOverlaps(out.scene);
          if (issues.length > 0) {
            allFailures.push(`${dir.name} [mode=${mode}, toggle=${toggleOn}]: ${issues.join('; ')}`);
          }
        }
      }
    }

    expect(allFailures).toEqual([]);
    expect(checkedScenes).toBeGreaterThan(240);
  });
});
