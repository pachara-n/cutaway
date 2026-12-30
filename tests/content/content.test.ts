import { describe, expect, it } from 'vitest';
import { checkStory, loadAll, run } from '../../scripts/verify-content';
import { defineStory } from '@/stage/types';

describe('content', () => {
  it('has 60 lessons, 40 practice sets and 13 cheat sheets with no problems', async () => {
    const { errors, stats } = await run();
    expect(errors).toEqual([]);
    expect((await loadAll()).lessons.size).toBe(60);
    expect(stats).toContain('40 practice sets, 13 cheat sheets');
  }, 60_000);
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
