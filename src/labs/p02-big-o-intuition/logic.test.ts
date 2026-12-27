import { describe, expect, it } from 'vitest';
import { simulateBigO } from './logic';

describe('p02-big-o-intuition logic', () => {
  it('O(n^2) explodes operations and exceeds budget at large n', () => {
    const quad = simulateBigO('on2', 10_000);
    const lin = simulateBigO('on', 10_000);
    expect(quad.operations).toBe(100_000_000);
    expect(quad.overBudget).toBe(true);
    expect(lin.overBudget).toBe(false);
    expect(lin.operations).toBe(10_000);
  });

  it('O(log n) needs <= 16 steps for 50k items', () => {
    const res = simulateBigO('ologn', 50_000);
    expect(res.operations).toBeLessThanOrEqual(16);
  });
});
