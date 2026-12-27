import { describe, expect, it } from 'vitest';
import { simulateBinarySearch } from './logic';

describe('p03-binary-search-and-answer logic', () => {
  it('reduces checks logarithmically compared to linear scan', () => {
    const linear = simulateBinarySearch({
      mode: 'linear_scan',
      sliderValue: 1000000,
      toggleOn: false,
      stepIdx: 0,
    });
    const bisect = simulateBinarySearch({
      mode: 'classic_bisect',
      sliderValue: 1000000,
      toggleOn: false,
      stepIdx: 1,
    });

    expect(linear.hud[0]?.value).toBe('O(n)');
    expect(linear.hud[0]?.tone).toBe('fault');
    expect(bisect.hud[0]?.value).toBe('O(log n)');
    expect(bisect.hud[1]?.value).toBe('≤ 20 ก้าว');
  });

  it('surfaces infinite loop fault when lo = mid pairs with floor division', () => {
    const bug = simulateBinarySearch({
      mode: 'infinite_loop_bug',
      sliderValue: 100000,
      toggleOn: false,
      stepIdx: 3,
    });

    expect(bug.hud[3]?.tone).toBe('fault');
    expect(bug.hud[3]?.value).toContain('Infinite');
    expect(bug.scene.nodes.some((n) => n.fault)).toBe(true);
  });

  it('supports binary search on answer with concise HUD labels and metaSlots', () => {
    const ans = simulateBinarySearch({
      mode: 'answer_space',
      sliderValue: 100000,
      toggleOn: false,
      stepIdx: 2,
    });

    expect(ans.hud[0]?.value).toBe('O(n log R)');
    expect(ans.hud.every((h) => h.label.length <= 12)).toBe(true);
    for (const node of ans.scene.nodes) {
      for (const slot of node.metaSlots ?? []) {
        expect(slot.length).toBeLessThanOrEqual(8);
      }
    }
  });
});
