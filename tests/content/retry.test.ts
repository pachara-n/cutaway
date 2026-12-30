import { describe, expect, it } from 'vitest';
import { CAPACITY, DOWN_AT, simulate } from '../../src/lab/retry';

describe('retry lab', () => {
  const outages = [5, 10, 20];

  it('never recovers while everybody retries at the same moment, and does when the waits are spread', () => {
    for (const o of outages) {
      expect(simulate('now', o).recovery).toBeNull();
      expect(simulate('longer', o).recovery).toBeNull();
      expect(simulate('spread', o).recovery).toBeLessThanOrEqual(10);
    }
  });

  it('spreads the crowd: the busiest second gets smaller', () => {
    for (const o of outages) {
      expect(simulate('spread', o).peak).toBeLessThan(simulate('longer', o).peak);
      expect(simulate('longer', o).peak).toBeLessThan(simulate('now', o).peak);
    }
  });

  it('recovers with a limit on tries, but some people get no answer', () => {
    for (const w of ['now', 'longer'] as const) {
      const r = simulate(w, 10, 5);
      expect(r.recovery).not.toBeNull();
      expect(r.gaveUp).toBeGreaterThan(100);
      expect(simulate(w, 10).gaveUp).toBe(0);
    }
  });

  it('answers nobody while down and never more than the capacity', () => {
    const { seconds } = simulate('spread', 10);
    seconds.forEach((s, t) => {
      if (t >= DOWN_AT && t < DOWN_AT + 10) expect(s.served).toBe(0);
      expect(s.served).toBeLessThanOrEqual(Math.min(s.arrivals, CAPACITY));
    });
  });
});
