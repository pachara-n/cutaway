import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import yaml from 'js-yaml';
import { ROOMS } from '@/data/labs';
import { FEATURES } from '@/data/plan';

const root = 'src/content/lessons';
const steps = new Map(
  readdirSync(root).flatMap((d) =>
    readdirSync(join(root, d)).map((f): [string, string[]] => [
      f.replace('.yaml', ''),
      (yaml.load(readFileSync(join(root, d, f), 'utf8')) as { steps: Array<{ id: string }> }).steps.map((s) => s.id),
    ])
  )
);

describe('plan page', () => {
  it('links every question to a step and a lab that exist', () => {
    for (const q of FEATURES.flatMap((f) => f.questions)) {
      if (q.link) expect(steps.get(q.link.lesson), `${q.link.lesson}#${q.link.step}`).toContain(q.link.step);
      if (q.lab) expect(ROOMS.map((r) => r.href as string)).toContain(q.lab);
    }
  });

  it('keeps each feature short, ordered from the screen down, and without repeated questions', () => {
    const depth = ['screen', 'network', 'server', 'data', 'machine'];
    for (const f of FEATURES) {
      expect(f.questions.length).toBeGreaterThanOrEqual(5);
      expect(f.questions.length).toBeLessThanOrEqual(6);
      const d = f.questions.map((q) => depth.indexOf(q.layer));
      expect(d).toEqual([...d].sort((a, b) => a - b));
      expect(new Set(f.questions.map((q) => q.askTh)).size).toBe(f.questions.length);
    }
    expect(new Set(FEATURES.map((f) => f.id)).size).toBe(FEATURES.length);
  });
});
