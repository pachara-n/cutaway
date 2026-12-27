import { describe, expect, it } from 'vitest';
import { computePoolingMetrics, simulatePooling } from './logic';

describe('p06 N+1 Query and Connection Pooling simulation', () => {
  it('scales query count linearly with N in n_plus_one mode while batched_join stays constant', () => {
    const nPlusOne = computePoolingMetrics('n_plus_one', 80, false);
    const batched = computePoolingMetrics('batched_join', 80, false);

    expect(nPlusOne.queryCount).toBe(81);
    expect(batched.queryCount).toBe(2);
    expect(batched.totalLatencyMs).toBeLessThan(nPlusOne.totalLatencyMs / 10);
  });

  it('causes CPU thrashing when pool is oversized without PgBouncer and recovers with PgBouncer', () => {
    const rawOversized = computePoolingMetrics('pool_oversized', 150, false);
    const withPgBouncer = computePoolingMetrics('pool_oversized', 150, true);

    expect(rawOversized.isThrashing).toBe(true);
    expect(rawOversized.dbCpuPct).toBeGreaterThanOrEqual(85);
    expect(withPgBouncer.isThrashing).toBe(false);
    expect(withPgBouncer.poolActive).toBeLessThan(rawOversized.poolActive);
    expect(withPgBouncer.totalLatencyMs).toBeLessThan(rawOversized.totalLatencyMs);
  });

  it('produces 4 concise HUD metrics and valid scene output', () => {
    const out = simulatePooling({ mode: 'pool_starved', sliderValue: 100, toggleOn: false, stepIdx: 2 });
    expect(out.hud).toHaveLength(4);
    expect(out.scene.nodes.length).toBeGreaterThanOrEqual(4);
    expect(out.captionTh.length).toBeGreaterThan(10);
  });
});
