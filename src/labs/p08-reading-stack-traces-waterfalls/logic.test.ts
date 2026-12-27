import { describe, expect, it } from 'vitest';
import { computeTraceWaterfallMetrics, simulateTraceWaterfall } from './logic';

describe('p08 Stack Traces and Network Waterfalls simulation', () => {
  it('reduces inspected stack frames sharply when skipping library noise', () => {
    const noisy = computeTraceWaterfallMetrics('stack_trace', 400, false);
    const filtered = computeTraceWaterfallMetrics('stack_trace', 400, true);

    expect(filtered.framesInspected).toBeLessThan(noisy.framesInspected);
    expect(filtered.bottleneckLabel).toBe('App Frame');
  });

  it('distinguishes backend TTFB bottleneck from payload Download and HTTP/1.1 Queueing', () => {
    const ttfb = computeTraceWaterfallMetrics('wf_ttfb', 200, true);
    const largeDl = computeTraceWaterfallMetrics('wf_queue_dl', 1600, true);
    const h1Queue = computeTraceWaterfallMetrics('wf_queue_dl', 200, false);

    expect(ttfb.ttfbMs).toBeGreaterThan(1000);
    expect(ttfb.bottleneckLabel).toBe('TTFB (BE)');
    expect(largeDl.downloadMs).toBeGreaterThan(ttfb.downloadMs);
    expect(h1Queue.queueMs).toBeGreaterThan(largeDl.queueMs);
  });

  it('returns 4 HUD items and valid diorama scene spec', () => {
    const out = simulateTraceWaterfall({ mode: 'wf_dns_tls', sliderValue: 400, toggleOn: false, stepIdx: 1 });
    expect(out.hud).toHaveLength(4);
    expect(out.scene.nodes.length).toBeGreaterThanOrEqual(4);
    expect(out.codeSnippet).toBeDefined();
  });
});
