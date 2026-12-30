import { describe, expect, it } from 'vitest';
import { load } from '@/lab/page';

const base = { place: 2, together: false, image: 1, repeat: false };

describe('page load', () => {
  it('saves a whole request when data is asked for together', () => {
    expect(load(base).seen - load({ ...base, together: true }).seen).toBeCloseTo(220 + 40 + 2 / 2.5);
  });
  it('is ruled by distance for small data and by size for a camera picture', () => {
    const near = load({ ...base, place: 0 });
    expect(load(base).seen).toBeGreaterThan(near.seen * 4);
    expect(near.done).toBeGreaterThan(1200);
    expect(load({ ...base, place: 0, image: 0 }).done).toBeLessThan(400);
  });
  it('keeps files, not data, for the second visit', () => {
    const again = load({ ...base, repeat: true });
    expect(again.bars.filter((b) => b.kept).map((b) => b.id)).toEqual(['css', 'image']);
  });
});
