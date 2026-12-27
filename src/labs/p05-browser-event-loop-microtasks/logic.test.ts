import { describe, expect, it } from 'vitest';
import { computeEventLoopMetrics, simulateEventLoop } from './logic';

describe('p05 Browser Event Loop simulation', () => {
  it('blocks rendering and causes huge INP during microtask starvation', () => {
    const normal = computeEventLoopMetrics('normal', 80);
    const starve = computeEventLoopMetrics('microtask_starve', 80);

    expect(normal.renderBlocked).toBe(false);
    expect(starve.renderBlocked).toBe(true);
    expect(starve.inpMs).toBeGreaterThan(500);
  });

  it('reduces INP dramatically when chunking a heavy task instead of running one long task', () => {
    const longTask = computeEventLoopMetrics('long_task', 180);
    const chunked = computeEventLoopMetrics('chunked', 180);

    expect(longTask.renderBlocked).toBe(true);
    expect(chunked.renderBlocked).toBe(false);
    expect(chunked.inpMs).toBeLessThan(longTask.inpMs / 4);
  });

  it('switches labels to Node libuv when toggle is enabled', () => {
    const sim = simulateEventLoop({
      mode: 'normal',
      sliderValue: 60,
      toggleOn: true,
      stepIdx: 2,
    });

    expect(sim.scene.nodes.some((n) => n.label.includes('nextTick'))).toBe(true);
    expect(sim.hud.some((h) => h.value === 'Node libuv')).toBe(true);
  });
});
