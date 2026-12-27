import { describe, expect, it } from 'vitest';
import { computeRenderingMetrics, simulateRenderingMode } from './logic';

describe('p05 Web Rendering Modes & Hydration simulation', () => {
  it('gives SSG/SSR much faster FCP than CSR with the same JS bundle', () => {
    const csr = computeRenderingMetrics('csr', 300, false);
    const ssr = computeRenderingMetrics('ssr', 300, false);
    const ssg = computeRenderingMetrics('ssg', 300, false);

    expect(ssg.ttfbMs).toBeLessThan(ssr.ttfbMs);
    expect(ssr.fcpMs).toBeLessThan(csr.fcpMs);
    expect(ssg.fcpMs).toBeLessThan(csr.fcpMs);
  });

  it('shrinks shipped JS and hydration gap significantly with Islands architecture', () => {
    const ssg = computeRenderingMetrics('ssg', 400, false);
    const islands = computeRenderingMetrics('islands', 400, false);

    expect(islands.shippedJsKb).toBeLessThan(ssg.shippedJsKb / 3);
    expect(islands.hydrationGapMs).toBeLessThan(ssg.hydrationGapMs / 3);
    expect(islands.ttiMs).toBeLessThan(ssg.ttiMs);
  });

  it('flags hydration mismatch fault and increases TTI penalty on SSR when enabled', () => {
    const clean = computeRenderingMetrics('ssr', 250, false);
    const mismatch = computeRenderingMetrics('ssr', 250, true);
    const sim = simulateRenderingMode({
      mode: 'ssr',
      sliderValue: 250,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(mismatch.mismatchFault).toBe(true);
    expect(mismatch.ttiMs).toBeGreaterThan(clean.ttiMs);
    expect(sim.scene.nodes.some((n) => n.id === 'client' && n.fault)).toBe(true);
  });
});
