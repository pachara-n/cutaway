import { describe, expect, it } from 'vitest';
import { simulateSeqCache } from './logic';

describe('p02-arrays-linked-lists-cache logic', () => {
  it('contiguous array achieves much higher cache hit rate and lower latency than linked list', () => {
    const arr = simulateSeqCache('array_contiguous', 256);
    const ll = simulateSeqCache('linked_list', 256);
    expect(arr.cacheHitRatePct).toBeGreaterThan(80);
    expect(ll.cacheHitRatePct).toBeLessThan(20);
    expect(arr.traversalNs).toBeLessThan(ll.traversalNs / 5);
  });
});
