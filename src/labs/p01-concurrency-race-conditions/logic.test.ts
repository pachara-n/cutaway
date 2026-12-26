import { describe, expect, it } from 'vitest';
import { simulateDoubleSpend } from './logic';

describe('p01 double-spend concurrency model', () => {
  it('reproduces double-spend when Req B reads before Req A writes (offset 1, no atomic)', () => {
    const res = simulateDoubleSpend({
      initialBalance: 1000, withdrawAmount: 800, reqBOffsetSlots: 1, atomicGuard: false,
    });
    expect(res.reqAApproved).toBe(true);
    expect(res.reqBApproved).toBe(true);
    expect(res.totalPaidOut).toBe(1600);
    expect(res.doubleSpendOccurred).toBe(true);
  });

  it('prevents double-spend under EVERY offset when atomicGuard is enabled', () => {
    for (let offset = 0; offset <= 3; offset++) {
      const res = simulateDoubleSpend({
        initialBalance: 1000, withdrawAmount: 800, reqBOffsetSlots: offset, atomicGuard: true,
      });
      expect(res.doubleSpendOccurred).toBe(false);
      expect(res.totalPaidOut).toBe(800);
      expect(res.finalBalance).toBe(200);
    }
  });
});
