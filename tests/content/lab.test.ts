import { describe, expect, it } from 'vitest';
import { CACHE, MAX_SERVERS, MISSIONS, run, solved, type Setup } from '@/lab/model';

const all = (m: (typeof MISSIONS)[number]): Setup[] =>
  Array.from({ length: MAX_SERVERS }, (_, n) => n + 1).flatMap((servers) => CACHE.flatMap((_, cache) => [true, false].map((index) => ({ rps: m.start.rps, servers, cache, index }))))
    .filter((s) => (m.allow.includes('index') || s.index === m.start.index) && (m.allow.includes('cache') || s.cache === m.start.cache));

describe('load lab', () => {
  it('starts every mission unsolved, and every mission can be solved', () => {
    for (const m of MISSIONS) {
      expect(solved(m, m.start), m.id).toBe(false);
      expect(all(m).some((s) => solved(m, s)), m.id).toBe(true);
    }
  });
  it('teaches what each mission says it teaches', () => {
    const [shop, news, tickets] = MISSIONS as [(typeof MISSIONS)[0], (typeof MISSIONS)[0], (typeof MISSIONS)[0]];
    expect(all(shop).filter((s) => solved(shop, s)).every((s) => s.index)).toBe(true);
    expect(all(news).filter((s) => solved(news, s)).every((s) => s.servers === 4)).toBe(true);
    expect(all(tickets).filter((s) => solved(tickets, s)).every((s) => s.cache === 2)).toBe(true);
  });
  it('never gets faster with more visitors', () => {
    const at = (rps: number) => run({ rps, servers: 3, cache: 1, index: true }).ms ?? Infinity;
    expect([10, 150, 600, 700, 2000].map(at)).toEqual([10, 150, 600, 700, 2000].map(at).sort((a, b) => a - b));
  });
});
