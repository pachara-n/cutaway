export type IndexStrategy = 'none' | 'esr' | 'ers' | 'covering';

export interface IndexQueryInput {
  tableRows: number;
  userSelectivityPct: number;
  rangeWidthPct: number;
  limit: number;
  strategy: IndexStrategy;
  indexCountForWrites: number;
}

export interface IndexQueryMetrics {
  planName: string;
  treeHops: number;
  leafRowsScanned: number;
  heapFetches: number;
  sortRowsInMemory: number;
  estimatedLatencyMs: number;
  writePenaltyMultiplier: number;
  activeBlockIndices: number[];
  esrRows: number;
  ersRows: number;
  winner: 'esr' | 'ers';
}

export function simulateIndexQuery(input: IndexQueryInput): IndexQueryMetrics {
  const rows = Math.max(100, input.tableRows);
  const rangeRatio = Math.max(0.01, Math.min(1, input.rangeWidthPct / 100));
  const userRows = Math.max(input.limit, Math.round(rows * (input.userSelectivityPct / 100)));
  const treeHops = rows <= 5_000 ? 2 : rows <= 200_000 ? 3 : 4;

  const esrRows = Math.min(userRows, Math.ceil(input.limit / rangeRatio));
  const ersRows = Math.max(input.limit, Math.round(userRows * rangeRatio));
  const winner: 'esr' | 'ers' = esrRows <= ersRows ? 'esr' : 'ers';

  const baseWritePenalty = 1 + Math.max(0, input.indexCountForWrites) * 0.35;

  if (input.strategy === 'none') {
    return {
      planName: 'FULL TABLE SCAN',
      treeHops: 0,
      leafRowsScanned: rows,
      heapFetches: rows,
      sortRowsInMemory: ersRows,
      estimatedLatencyMs: +(rows * 0.0042).toFixed(1),
      writePenaltyMultiplier: 1.0,
      activeBlockIndices: Array.from({ length: 16 }, (_, i) => i),
      esrRows,
      ersRows,
      winner,
    };
  }

  if (input.strategy === 'esr') {
    return {
      planName: 'B+TREE INDEX SCAN (ESR)',
      treeHops,
      leafRowsScanned: esrRows,
      heapFetches: input.limit,
      sortRowsInMemory: 0,
      estimatedLatencyMs: +(0.9 + treeHops * 0.25 + esrRows * 0.006).toFixed(1),
      writePenaltyMultiplier: +baseWritePenalty.toFixed(1),
      activeBlockIndices: esrRows <= ersRows ? [9, 10] : [7, 8, 9, 10, 11],
      esrRows,
      ersRows,
      winner,
    };
  }

  if (input.strategy === 'ers') {
    return {
      planName: 'B+TREE INDEX SCAN (ERS)',
      treeHops,
      leafRowsScanned: ersRows,
      heapFetches: ersRows,
      sortRowsInMemory: ersRows,
      estimatedLatencyMs: +(0.9 + treeHops * 0.25 + ersRows * 0.011).toFixed(1),
      writePenaltyMultiplier: +baseWritePenalty.toFixed(1),
      activeBlockIndices: ersRows < esrRows ? [9, 10] : [6, 7, 8, 9, 10, 11, 12],
      esrRows,
      ersRows,
      winner,
    };
  }

  // covering
  return {
    planName: 'INDEX-ONLY SCAN (COVERING)',
    treeHops,
    leafRowsScanned: esrRows,
    heapFetches: 0,
    sortRowsInMemory: 0,
    estimatedLatencyMs: +(0.5 + treeHops * 0.2 + esrRows * 0.003).toFixed(1),
    writePenaltyMultiplier: +(baseWritePenalty + 0.55).toFixed(1),
    activeBlockIndices: [],
    esrRows,
    ersRows,
    winner,
  };
}
