import { describe, expect, it } from 'vitest';
import { comparisons, explain, makeCodes, race, sayTime, type Method, type Outcome } from '../../src/lab/growth';

const methods: Method[] = ['pairs', 'sort', 'set'];
const quiet = () => {};
const o = (ms: number, done = 1): Outcome => ({ ms, found: false, done });

describe('growth lab', () => {
  it('makes shuffled codes with no repeats', () => {
    const codes = makeCodes(1000);
    expect(new Set(codes).size).toBe(1000);
    expect(codes).not.toEqual([...codes].sort((a, b) => a - b));
  });
  it('gives the same answer whichever way is used', () => {
    const codes = makeCodes(300);
    for (const m of methods) {
      expect(race(m, codes, 1e9, quiet).found).toBe(false);
      expect(race(m, [...codes, codes[7]!], 1e9, quiet).found).toBe(true);
    }
  });
  it('gives up on the slow way and says how far it got', () => {
    const r = race('pairs', makeCodes(60000), 70, quiet);
    expect(r.done).toBeGreaterThan(0);
    expect(r.done).toBeLessThan(1);
    expect(sayTime(r)).toBe('เกิน 10 วินาที');
  });
  it('explains with measured growth', () => {
    expect(comparisons(4)).toBe(6);
    expect(explain(100, { pairs: o(0.1), sort: o(0.1), set: o(0.1) })).toContain('ทุกวิธีเร็ว');
    expect(explain(100000, { pairs: o(3200), sort: o(20), set: o(8) }, o(32))).toContain('ราว 100 เท่า');
  });
});
