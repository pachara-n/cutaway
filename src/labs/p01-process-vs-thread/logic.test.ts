import { describe, expect, it } from 'vitest';
import { simulateOsScheduling } from './logic';

describe('p01-process-vs-thread logic', () => {
  it('multi_process uses more RAM but isolates crashes', () => {
    const proc = simulateOsScheduling('multi_process', 4, 4);
    const thr = simulateOsScheduling('multi_thread', 4, 4);
    expect(proc.memoryMb).toBeGreaterThan(thr.memoryMb);
    expect(proc.isolatedCrash).toBe(true);
    expect(thr.isolatedCrash).toBe(false);
  });

  it('thrashing drops effective throughput sharply due to context switch overhead', () => {
    const healthy = simulateOsScheduling('multi_thread', 4, 4);
    const thrash = simulateOsScheduling('thrashing', 48, 4);
    expect(thrash.contextSwitchOverheadPct).toBeGreaterThan(50);
    expect(thrash.effectiveThroughput).toBeLessThan(healthy.effectiveThroughput);
  });
});
