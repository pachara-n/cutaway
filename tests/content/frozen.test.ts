import { describe, expect, it } from 'vitest';
import { burn, explain, longestStall, sayMs, slowest } from '../../src/lab/frozen';

describe('frozen page lab', () => {
  it('finds the longest gap between frames and where it began', () => {
    expect(longestStall([0, 16, 32, 2032, 2048])).toEqual({ stall: 2000, stallAt: 32 });
    expect(longestStall([5])).toEqual({ stall: 0, stallAt: 0 });
  });
  it('reports the slowest answer, or nothing when nobody tapped', () => {
    expect(slowest([{ at: 100, answered: 104 }, { at: 200, answered: 1900 }])).toBe(1700);
    expect(slowest([])).toBe(0);
  });
  it('really keeps the thread busy', () => {
    const from = performance.now();
    burn(30);
    expect(performance.now() - from).toBeGreaterThanOrEqual(30);
  });
  it('asks for another try when nobody tapped during the freeze', () => {
    expect(explain('all', { total: 2000, stall: 2000, stallAt: 0, taps: [] })).toContain('ลองอีกรอบ');
    expect(sayMs(2040)).toBe('2.0 วินาที');
    expect(sayMs(17.4)).toBe('0.02 วินาที');
  });
});
