import { describe, expect, it } from 'vitest';
import { simulateHashTable } from './logic';

describe('p02-hash-tables-collisions logic', () => {
  it('healthy hash table hits in 1 probe while worst-case collision degrades to O(n)', () => {
    const healthy = simulateHashTable('healthy_o1');
    const worst = simulateHashTable('dos_worst_case');
    expect(healthy.avgProbes).toBe(1);
    expect(healthy.degraded).toBe(false);
    expect(worst.degraded).toBe(true);
    expect(worst.worstProbes).toBe(16);
  });
});
