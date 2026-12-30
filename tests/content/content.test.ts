import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkStory, loadAll, run } from '../../scripts/verify-content';
import { defineStory } from '@/stage/types';

describe('content', () => {
  it('has 61 lessons, 50 practice sets and 13 cheat sheets with no problems', async () => {
    const { errors, stats } = await run();
    expect(errors).toEqual([]);
    expect((await loadAll()).lessons.size).toBe(61);
    expect(stats).toContain('50 practice sets, 13 cheat sheets');
  }, 60_000);

  it('has a share image for every lesson (npx tsx scripts/og.tsx <slug> draws a missing one)', async () => {
    const missing = [...(await loadAll()).lessons.keys()].filter((s) => !existsSync(`public/og/${s}.png`));
    expect(missing).toEqual([]);
  });
});

describe('checkStory', () => {
  it('reports overlapping objects, hidden wire ends and empty steps', () => {
    const story = defineStory({
      cast: {
        a: { kind: 'server', at: [200, 300], label: 'A' },
        b: { kind: 'server', at: [210, 310], label: 'B' },
        c: { kind: 'server', at: [560, 300], label: 'C' },
      },
      wires: { w: { from: 'a', to: 'c' } },
      steps: { clash: { show: ['a', 'b'] }, hidden: { show: ['a'], wires: { w: true } }, none: { show: [] } },
    });
    const text = checkStory('t', story).join('\n');
    expect(text).toMatch(/\[clash\].*overlaps/);
    expect(text).toMatch(/\[hidden\].*hidden object "c"/);
    expect(text).toMatch(/\[none\].*nothing is shown/);
  });
});
