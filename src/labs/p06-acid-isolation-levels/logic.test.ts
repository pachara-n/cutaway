import { describe, expect, it } from 'vitest';
import { computeIsolationMetrics, simulateIsolation } from './logic';

describe('p06 ACID, MVCC & Isolation Levels simulation', () => {
  it('still allows Write Skew under Repeatable Read snapshot isolation', () => {
    const rr = computeIsolationMetrics('repeatable_read', 6, false);

    expect(rr.hasAnomaly).toBe(true);
    expect(rr.onCallDoctorsLeft).toBe(0);
    expect(rr.anomalyRisk).toContain('Write Skew');
  });

  it('prevents Write Skew via FOR UPDATE row locks or Serializable SSI with different trade-offs', () => {
    const lock = computeIsolationMetrics('row_lock', 12, false);
    const ser = computeIsolationMetrics('serializable', 12, false);

    expect(lock.hasAnomaly).toBe(false);
    expect(lock.onCallDoctorsLeft).toBe(1);
    expect(lock.lockWaitMs).toBeGreaterThan(ser.lockWaitMs);

    expect(ser.hasAnomaly).toBe(false);
    expect(ser.onCallDoctorsLeft).toBe(1);
    expect(ser.retryRatePct).toBeGreaterThan(0);
  });

  it('distinguishes PostgreSQL SSI from MySQL InnoDB gap-locking details', () => {
    const pgSim = simulateIsolation({
      mode: 'repeatable_read',
      sliderValue: 6,
      toggleOn: false,
      stepIdx: 2,
    });
    const mysqlSim = simulateIsolation({
      mode: 'repeatable_read',
      sliderValue: 6,
      toggleOn: true,
      stepIdx: 2,
    });

    expect(pgSim.captionTh).toContain('PostgreSQL');
    expect(mysqlSim.captionTh).toContain('MySQL InnoDB');
  });
});
