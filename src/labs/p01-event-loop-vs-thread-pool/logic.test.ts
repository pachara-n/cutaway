import { describe, expect, it } from 'vitest';
import { simulateServerArch } from './logic';

describe('p01-event-loop-vs-thread-pool logic', () => {
  it('event loop shines on high-concurrency I/O with low RAM', () => {
    const ev = simulateServerArch('event_loop', 'io_heavy', 500);
    const tp = simulateServerArch('thread_pool', 'io_heavy', 500);
    expect(ev.blocked).toBe(false);
    expect(ev.ramUsageMb).toBeLessThan(tp.ramUsageMb);
  });

  it('single CPU spike blocks event loop unless offloaded to worker pool', () => {
    const blocked = simulateServerArch('event_loop', 'cpu_spike', 300);
    const safe = simulateServerArch('event_loop_worker', 'cpu_spike', 300);
    expect(blocked.blocked).toBe(true);
    expect(safe.blocked).toBe(false);
    expect(safe.p99LatencyMs).toBeLessThan(blocked.p99LatencyMs);
  });
});
