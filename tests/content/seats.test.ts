import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { LABS } from '@/data/labs';
import { move, orders, start, waiting } from '@/lab/seats';

describe('last seat', () => {
  it('sells the seat twice in four of the six orders when reading and writing are apart', () => {
    const all = orders('naive');
    expect(all).toHaveLength(6);
    expect(all.filter((o) => o.sold === 2).map((o) => o.order.join(''))).toEqual(['abab', 'abba', 'baab', 'baba']);
  });
  it('sells it exactly once in every order with one statement or with a lock', () => {
    for (const way of ['atomic', 'lock'] as const) { expect(orders(way)).toHaveLength(2); expect(orders(way).every((o) => o.sold === 1)).toBe(true); }
  });
  it('makes the second person wait while the row is held', () => {
    const w = move('lock', start(), 'a');
    expect(waiting('lock', w, 'b')).toBe(true);
    expect(move('lock', w, 'b')).toBe(w);
  });
});

it('offers labs only at the end of lessons that exist', () => {
  for (const slug of Object.keys(LABS)) expect(existsSync(`src/content/lessons/${slug.slice(0, 3)}/${slug}.yaml`), slug).toBe(true);
});
