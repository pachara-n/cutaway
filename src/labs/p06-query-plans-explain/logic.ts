import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type QueryPlanMode = 'seq_scan' | 'filesort' | 'stale_stats' | 'index_only';

export interface QueryPlanParams {
  mode: QueryPlanMode;
  sliderValue: number; // table size in thousands: 50..1000
  toggleOn: boolean; // false = EXPLAIN (estimate only), true = EXPLAIN ANALYZE (actual)
  stepIdx: number;
}

export interface QueryPlanMetrics {
  tableRows: number;
  estimatedRows: number;
  actualExamined: number;
  returnedRows: number;
  examToReturnRatio: number;
  execMs: number;
  usesDiskSort: boolean;
  statsMismatch: boolean;
}

export function computeQueryPlanMetrics(
  mode: QueryPlanMode,
  tableSizeK: number
): QueryPlanMetrics {
  const rows = Math.max(50, Math.min(1000, tableSizeK)) * 1000;
  const returnedRows = 20;

  if (mode === 'seq_scan') {
    const execMs = +(rows * 0.00072).toFixed(1);
    return {
      tableRows: rows,
      estimatedRows: Math.round(rows * 0.04),
      actualExamined: rows,
      returnedRows,
      examToReturnRatio: Math.round(rows / returnedRows),
      execMs,
      usesDiskSort: false,
      statsMismatch: false,
    };
  }

  if (mode === 'filesort') {
    const examined = Math.round(rows * 0.08);
    const execMs = +(12 + examined * 0.0028).toFixed(1);
    return {
      tableRows: rows,
      estimatedRows: examined,
      actualExamined: examined,
      returnedRows,
      examToReturnRatio: Math.round(examined / returnedRows),
      execMs,
      usesDiskSort: true,
      statsMismatch: false,
    };
  }

  if (mode === 'stale_stats') {
    const actualExamined = Math.round(rows * 0.14);
    const execMs = +(25 + actualExamined * 0.0052).toFixed(1);
    return {
      tableRows: rows,
      estimatedRows: 12, // wildly outdated pg_statistic!
      actualExamined,
      returnedRows,
      examToReturnRatio: Math.round(actualExamined / returnedRows),
      execMs,
      usesDiskSort: false,
      statsMismatch: true,
    };
  }

  // index_only
  const examined = 24;
  return {
    tableRows: rows,
    estimatedRows: 22,
    actualExamined: examined,
    returnedRows,
    examToReturnRatio: 1,
    execMs: +(0.8 + Math.log10(rows) * 0.25).toFixed(1),
    usesDiskSort: false,
    statsMismatch: false,
  };
}

export function simulateQueryPlan({
  mode,
  sliderValue,
  toggleOn,
}: QueryPlanParams): StudioSimOutput {
  const sizeK = Math.max(50, Math.min(1000, sliderValue || 500));
  const m = computeQueryPlanMetrics(mode, sizeK);
  const showActual = toggleOn;

  const isSeq = mode === 'seq_scan';
  const isSort = mode === 'filesort';
  const isStale = mode === 'stale_stats';
  const isFast = mode === 'index_only';

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'planner',
      x: 140,
      y: 220,
      kind: 'cpu',
      color: isStale ? 'rose' : 'blue',
      label: 'Query Optimizer',
      sublabel: isStale ? 'สถิติเก่ามาก (Est=12)' : `เดา ${m.estimatedRows.toLocaleString()} แถว`,
      badge: showActual ? 'ANALYZE จริง' : 'EXPLAIN เดา',
      badgeTone: isStale && showActual ? 'fault' : showActual ? 'teal' : 'amber',
      visible: true,
      fault: isStale && showActual,
      metaSlots: [isStale ? 'Est:12' : 'Planner'],
    },
    {
      id: 'access',
      x: 335,
      y: 155,
      kind: isSeq ? 'disk' : 'tree',
      color: isSeq ? 'rose' : isFast ? 'teal' : 'amber',
      label: isSeq ? 'Seq Scan (เต็มตาราง)' : isFast ? 'Index-Only Scan' : 'Index Scan',
      sublabel: showActual
        ? `อ่านจริง ${m.actualExamined.toLocaleString()} แถว`
        : 'ยังไม่รันจริง (เปิด ANALYZE)',
      badge: isSeq ? 'Full Scan!' : isFast ? '0 Heap Fetch' : isStale ? 'Nested Loop!' : 'B+Tree',
      badgeTone: isSeq || (isStale && showActual) ? 'fault' : isFast ? 'teal' : 'amber',
      visible: true,
      fault: isSeq || (isStale && showActual),
      metaSlots: isSeq ? ['100%Tbl'] : isFast ? ['IdxOnly'] : ['B+Tree'],
    },
    {
      id: 'sort-op',
      x: 520,
      y: 155,
      kind: 'stack',
      color: isSort ? 'rose' : isFast ? 'slate' : 'violet',
      label: isSort ? 'External Disk Sort' : isStale ? 'Nested Loop Join' : 'Filter & Limit',
      sublabel: isSort
        ? 'RAM ไม่พอ! เทลงดิสก์'
        : isStale
          ? 'วนซ้อนหลายหมื่นรอบ'
          : isFast
            ? 'เรียงมาแล้วจาก Index'
            : 'คัดทิ้ง 99.9% ของแถว',
      badge: isSort ? 'Filesort!' : isFast ? 'No Sort' : 'Filter',
      badgeTone: isSort || (isStale && showActual) ? 'fault' : isFast ? 'teal' : 'violet',
      visible: true,
      dimmed: isFast,
      fault: isSort || (isStale && showActual),
      metaSlots: isSort ? ['Sort', 'Disk!'] : isFast ? ['LIMIT20'] : ['Filter'],
    },
    {
      id: 'result',
      x: 660,
      y: 280,
      kind: 'doc',
      color: isFast ? 'teal' : 'amber',
      label: 'Execution Result',
      sublabel: `คืนกลับแค่ ${m.returnedRows} แถว`,
      badge: showActual ? `${m.execMs} ms` : 'Est Only',
      badgeTone: !showActual ? 'neutral' : isFast ? 'teal' : 'fault',
      visible: true,
      metaSlots: [`Out:${m.returnedRows}`, showActual ? `${m.execMs}ms` : 'Est'],
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'plan-access',
      from: { x: 195, y: 198 },
      to: { x: 278, y: 168 },
      visible: true,
      color: isStale ? 'rose' : 'blue',
      label: isStale ? 'แผนผิด!' : 'Choose Plan',
      labelTone: isStale ? 'fault' : 'neutral',
      packet: { mode: 'forward', outboundColor: isStale ? '#fb7185' : '#38bdf8' },
    },
    {
      id: 'access-sort',
      from: { x: 392, y: 155 },
      to: { x: 462, y: 155 },
      visible: true,
      color: isSeq || isSort || isStale ? 'rose' : 'teal',
      fault: isSeq || isSort || (isStale && showActual),
      label: showActual ? `${m.actualExamined.toLocaleString()} แถว` : `Est ${m.estimatedRows}`,
      labelTone: isFast ? 'teal' : 'fault',
      packet: { mode: 'forward', outboundColor: isFast ? '#2dd4bf' : '#fb7185' },
    },
    {
      id: 'sort-result',
      from: { x: 565, y: 195 },
      to: { x: 625, y: 245 },
      visible: true,
      color: isFast ? 'teal' : 'amber',
      label: `คืน ${m.returnedRows} แถว`,
      labelTone: isFast ? 'teal' : 'amber',
      packet: { mode: 'forward', outboundColor: isFast ? '#2dd4bf' : '#f59e0b' },
    },
  ];

  const captionByMode: Record<QueryPlanMode, string> = {
    seq_scan: `สัญญาณอันตราย: กวาดอ่านทั้งตาราง ${m.actualExamined.toLocaleString()} แถวเพื่อคืนกลับแค่ ${m.returnedRows} แถว (สัดส่วน ${m.examToReturnRatio.toLocaleString()}:1)`,
    filesort: `ถึงจะใช้ Index แต่ไม่ได้เรียงตาม ORDER BY จึงต้องดึง ${m.actualExamined.toLocaleString()} แถวมาทำ External Merge Sort ลงดิสก์`,
    stale_stats: showActual
      ? `จับโป๊ะด้วย EXPLAIN ANALYZE! Planner เดาแค่ 12 แถวแต่จริงมี ${m.actualExamined.toLocaleString()} แถวเพราะสถิติเก่า ต้องรัน ANALYZE อัปเดตสถิติ`
      : 'โหมด EXPLAIN เฉยๆ เห็นแค่ Est=12 แถวจึงดูเหมือนเร็ว! ลองกดสลับเป็น ANALYZE (รันจริง) เพื่อดูของจริง',
    index_only: `แผนในฝัน: Index-Only Scan อ่านแค่ ${m.actualExamined} แถวเพื่อคืน ${m.returnedRows} แถว (1:1), ไม่ต้อง Sort และจบใน ${m.execMs} ms`,
  };

  const codeByMode: Record<QueryPlanMode, { caption: string; code: string }> = {
    seq_scan: {
      caption: 'EXPLAIN ANALYZE จับ Seq Scan + Rows Removed by Filter มหาศาล',
      code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders WHERE user_id = 42 LIMIT 20;
-- Seq Scan on orders (actual rows=20 loops=1)
--   Filter: (user_id = 42)
--   Rows Removed by Filter: 499980  <-- กวาดทั้งตาราง!`,
    },
    filesort: {
      caption: 'จับ External Merge Sort บนดิสก์ (MySQL เรียก Using filesort)',
      code: `-- Sort (actual time=124.2..124.3 rows=20)
--   Sort Key: created_at DESC
--   Sort Method: external merge  Disk: 6420kB  <-- เทลงดิสก์!
-- แก้: เพิ่ม created_at DESC ต่อท้ายใน Composite Index`,
    },
    stale_stats: {
      caption: 'Est vs Actual ต่างกันเป็นพันเท่า — แก้ด้วยคำสั่ง ANALYZE',
      code: `-- Nested Loop (rows=12) (actual time=... rows=70000 loops=1)
--              ^^^^^^^                    ^^^^^^^^^^
-- สถิติตารางเก่ามากจน Optimizer เลือก Nested Loop แทน Hash Join!
ANALYZE orders; -- อัปเดตสถิติให้ Planner เลือกแผนใหม่ทันที`,
    },
    index_only: {
      caption: 'Index-Only Scan + BUFFERS — 0 Heap Fetch, 0 Disk Sort',
      code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders
WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;
-- Index Only Scan using idx_orders_user_created_inc
--   Heap Fetches: 0 | Buffers: shared hit=4 | Execution Time: 1.5 ms`,
    },
  };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: `จำลองการอ่าน Query Plan โหมด ${mode}`,
      nodes,
      links,
    },
    hud: [
      {
        label: 'สัดส่วนอ่าน',
        value: showActual ? `${m.examToReturnRatio.toLocaleString()}:1` : 'รอ ANALYZE',
        tone: !showActual ? 'warn' : m.examToReturnRatio <= 3 ? 'hit' : 'fault',
      },
      {
        label: 'Est / Actual',
        value: showActual
          ? `${m.estimatedRows}/${m.actualExamined.toLocaleString()}`
          : `Est ${m.estimatedRows}`,
        tone: m.statsMismatch && showActual ? 'fault' : 'flow',
      },
      {
        label: 'Disk Sort',
        value: m.usesDiskSort ? 'YES (ช้า)' : 'ไม่มี',
        tone: m.usesDiskSort ? 'fault' : 'hit',
      },
      {
        label: 'เวลารันจริง',
        value: showActual ? `${m.execMs} ms` : '—',
        tone: !showActual ? 'flow' : m.execMs <= 5 ? 'hit' : 'fault',
      },
    ],
    captionTh: captionByMode[mode],
    codeSnippet: {
      language: 'sql',
      caption: codeByMode[mode].caption,
      code: codeByMode[mode].code,
    },
  };
}
