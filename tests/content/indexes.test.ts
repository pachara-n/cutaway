import { describe, expect, it } from 'vitest';
import { INDEXES, PAGES, plan, solved, writes, type IndexId } from '../../src/lab/indexes';

const ids = Object.keys(INDEXES) as IndexId[];
const sets = Array.from({ length: 8 }, (_, n) => new Set(ids.filter((_, i) => n & (1 << i))));

describe('index lab', () => {
  it('has exactly one set of indexes that meets every target', () => {
    expect(sets.filter(solved).map((s) => [...s])).toEqual([['date', 'both']]);
  });
  it('reads the whole table without an index, and never more than that with one', () => {
    for (const q of ['mint', 'mintWeek', 'week', 'year'] as const) {
      expect(plan(q, new Set()).total).toBe(PAGES);
      for (const s of sets) expect(plan(q, s).total).toBeLessThanOrEqual(PAGES);
    }
  });
  it('cannot use an index whose first column is not in the question', () => {
    expect(plan('week', new Set(['both'])).index).toBeUndefined();
    expect(plan('mint', new Set(['both'])).index).toBe('both');
    expect(plan('year', new Set(ids)).index).toBeUndefined();
  });
  it('writes to one more place for every index', () => {
    expect(sets.map(writes)).toEqual([1, 2, 2, 3, 2, 3, 3, 4]);
  });
});
