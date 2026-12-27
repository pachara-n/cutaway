import { describe, expect, it } from 'vitest';
import { simulateTwoPointers } from './logic';

describe('p03-two-pointers logic', () => {
  it('reduces comparison count from O(n²) brute force to O(n) with opposite-end pointers', () => {
    const brute = simulateTwoPointers({
      mode: 'brute_nested',
      sliderValue: 1000,
      toggleOn: false,
      stepIdx: 0,
    });
    const opt = simulateTwoPointers({
      mode: 'opposite_end',
      sliderValue: 1000,
      toggleOn: false,
      stepIdx: 1,
    });

    expect(brute.hud[0]?.value).toBe('O(n²)');
    expect(brute.hud[0]?.tone).toBe('fault');
    expect(opt.hud[0]?.value).toBe('O(n)');
    expect(opt.hud[0]?.tone).toBe('hit');
    expect(opt.hud[2]?.value).toBe('O(1)');
  });

  it('flags invariant failure when opposite-end pointers run on unsorted input', () => {
    const pitfall = simulateTwoPointers({
      mode: 'unsorted_pitfall',
      sliderValue: 500,
      toggleOn: false,
      stepIdx: 3,
    });

    expect(pitfall.hud[2]?.tone).toBe('fault');
    expect(pitfall.hud[3]?.tone).toBe('fault');
    expect(pitfall.scene.nodes.some((n) => n.fault)).toBe(true);
  });

  it('uses O(1) space in fast-slow cycle detection without fault', () => {
    const fs = simulateTwoPointers({
      mode: 'fast_slow',
      sliderValue: 1000,
      toggleOn: false,
      stepIdx: 2,
    });

    expect(fs.hud[2]?.value).toBe('O(1)');
    expect(fs.scene.nodes.every((n) => !n.fault)).toBe(true);
    expect(fs.hud.every((h) => h.label.length <= 12)).toBe(true);
  });
});
