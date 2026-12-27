import { describe, expect, it } from 'vitest';
import { computeObsMetrics, simulateObservability } from './logic';

describe('p08 Three Pillars of Observability simulation', () => {
  it('demonstrates that average latency masks severe p99 tail latency at low slow percentages', () => {
    const res = computeObsMetrics('avg_vs_p99', 2, true);

    expect(res.avgMs).toBeLessThan(200);
    expect(res.p99Ms).toBeGreaterThanOrEqual(4000);
    expect(res.avgHidesPain).toBe(true);
  });

  it('tracks all 4 service hops when Correlation ID is enabled and breaks trace when disabled', () => {
    const withId = computeObsMetrics('trace_waterfall', 2, true);
    const withoutId = computeObsMetrics('trace_waterfall', 2, false);

    expect(withId.tracedHops).toBe(4);
    expect(withoutId.tracedHops).toBe(1);
  });

  it('returns 4 HUD metrics and valid scene output', () => {
    const out = simulateObservability({ mode: 'structured_logs', sliderValue: 5, toggleOn: true, stepIdx: 2 });
    expect(out.hud).toHaveLength(4);
    expect(out.scene.nodes.length).toBeGreaterThanOrEqual(5);
    expect(out.codeSnippet).toBeDefined();
  });
});
