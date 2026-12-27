import { describe, expect, it } from 'vitest';
import { computeRenderMetrics, simulateRenderPipeline } from './logic';

describe('p05 Browser Rendering Pipeline simulation', () => {
  it('keeps GPU composite fast with zero layout and paint work', () => {
    const comp = computeRenderMetrics('composite', 200, false);
    const reflow = computeRenderMetrics('reflow', 200, false);

    expect(comp.layoutRuns).toBe(0);
    expect(comp.paintRuns).toBe(0);
    expect(comp.droppedFrame).toBe(false);
    expect(comp.frameMs).toBeLessThan(reflow.frameMs);
  });

  it('triggers multiple forced layouts and frame drops during layout thrashing', () => {
    const thrash = computeRenderMetrics('thrashing', 160, false);
    const sim = simulateRenderPipeline({
      mode: 'thrashing',
      sliderValue: 160,
      toggleOn: false,
      stepIdx: 3,
    });

    expect(thrash.layoutRuns).toBeGreaterThan(10);
    expect(thrash.droppedFrame).toBe(true);
    expect(thrash.fps).toBeLessThan(60);
    expect(sim.scene.nodes.some((n) => n.id === 'layout' && n.fault)).toBe(true);
  });

  it('tightens frame budget at 120Hz so moderate reflow drops frames earlier', () => {
    const hz60 = computeRenderMetrics('reflow', 120, false);
    const hz120 = computeRenderMetrics('reflow', 120, true);

    expect(hz120.budgetMs).toBeLessThan(hz60.budgetMs);
    expect(hz60.droppedFrame).toBe(false);
    expect(hz120.droppedFrame).toBe(true);
  });
});
