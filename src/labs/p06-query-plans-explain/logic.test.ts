import { describe, expect, it } from 'vitest';
import { computeQueryPlanMetrics, simulateQueryPlan } from './logic';

describe('p06 Reading Query Plans (EXPLAIN ANALYZE) simulation', () => {
  it('shows massive examined-to-returned ratio on Seq Scan compared to Index-Only Scan', () => {
    const seq = computeQueryPlanMetrics('seq_scan', 500);
    const idx = computeQueryPlanMetrics('index_only', 500);

    expect(seq.examToReturnRatio).toBeGreaterThan(10000);
    expect(idx.examToReturnRatio).toBeLessThanOrEqual(2);
    expect(idx.execMs).toBeLessThan(seq.execMs / 50);
  });

  it('flags severe estimated vs actual row divergence on stale statistics', () => {
    const stale = computeQueryPlanMetrics('stale_stats', 500);

    expect(stale.statsMismatch).toBe(true);
    expect(stale.actualExamined).toBeGreaterThan(stale.estimatedRows * 1000);
  });

  it('hides actual runtime in EXPLAIN estimate mode and reveals it with ANALYZE toggle', () => {
    const estOnly = simulateQueryPlan({
      mode: 'stale_stats',
      sliderValue: 500,
      toggleOn: false,
      stepIdx: 2,
    });
    const analyze = simulateQueryPlan({
      mode: 'stale_stats',
      sliderValue: 500,
      toggleOn: true,
      stepIdx: 2,
    });

    expect(estOnly.hud[3]?.value).toBe('—');
    expect(analyze.hud[3]?.value).toContain('ms');
    expect(analyze.scene.nodes.some((n) => n.id === 'planner' && n.fault)).toBe(true);
  });
});
