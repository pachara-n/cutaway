import { describe, expect, it } from 'vitest';
import { simulateIndexQuery } from './logic';

describe('p06 B+Tree ESR vs ERS simulation model', () => {
  it('scans entire table when strategy is none', () => {
    const res = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'none', indexCountForWrites: 0,
    });
    expect(res.treeHops).toBe(0);
    expect(res.leafRowsScanned).toBe(100_000);
    expect(res.heapFetches).toBe(100_000);
  });

  it('makes ESR beat ERS when range is wide (60%) with LIMIT 20', () => {
    const esr = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'esr', indexCountForWrites: 1,
    });
    const ers = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'ers', indexCountForWrites: 1,
    });
    expect(esr.leafRowsScanned).toBeLessThan(ers.leafRowsScanned);
    expect(esr.sortRowsInMemory).toBe(0);
    expect(ers.sortRowsInMemory).toBeGreaterThan(0);
    expect(esr.winner).toBe('esr');
  });

  it('makes ERS beat ESR when range is very narrow (2%) — honest trade-off!', () => {
    const esr = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 2, limit: 20, strategy: 'esr', indexCountForWrites: 1,
    });
    const ers = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 2, limit: 20, strategy: 'ers', indexCountForWrites: 1,
    });
    expect(ers.leafRowsScanned).toBeLessThan(esr.leafRowsScanned);
    expect(ers.winner).toBe('ers');
  });

  it('eliminates heap fetches on covering index while increasing write penalty', () => {
    const cov = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'covering', indexCountForWrites: 4,
    });
    expect(cov.heapFetches).toBe(0);
    expect(cov.writePenaltyMultiplier).toBeGreaterThan(2.0);
  });
});
