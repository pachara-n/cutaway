import { describe, expect, it } from 'vitest';
import { computeSqlMetrics, simulateSqlSemantics } from './logic';

describe('p06 SQL Semantics, JOIN/NULL & Window Functions simulation', () => {
  it('returns 0 rows silently when NOT IN hits a NULL value, while NOT EXISTS preserves expected rows', () => {
    const pitfall = computeSqlMetrics('null_not_in', 500, false);
    const safe = computeSqlMetrics('null_not_in', 500, true);

    expect(pitfall.outputRows).toBe(0);
    expect(pitfall.hasSilentBug).toBe(true);
    expect(safe.outputRows).toBe(safe.expectedRows);
    expect(safe.outputRows).toBeGreaterThan(300);
  });

  it('drops unmatched rows when LEFT JOIN right-table filter is placed in WHERE instead of ON', () => {
    const inWhere = computeSqlMetrics('left_join_trap', 1000, false);
    const inOn = computeSqlMetrics('left_join_trap', 1000, true);

    expect(inWhere.outputRows).toBeLessThan(inWhere.expectedRows);
    expect(inOn.outputRows).toBe(1000);
    expect(inOn.hasSilentBug).toBe(false);
  });

  it('preserves row granularity with Window Functions versus collapsing with GROUP BY', () => {
    const grouped = computeSqlMetrics('window_fn', 400, false);
    const windowed = computeSqlMetrics('window_fn', 400, true);
    const sim = simulateSqlSemantics({
      mode: 'window_fn',
      sliderValue: 400,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(grouped.outputRows).toBeLessThan(400);
    expect(windowed.outputRows).toBe(400);
    expect(sim.scene.nodes.some((n) => n.id === 'result-out' && !n.fault)).toBe(true);
  });
});
