import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type SqlSemanticsMode =
  | 'exec_order'
  | 'left_join_trap'
  | 'null_not_in'
  | 'window_fn';

export interface SqlSemanticsParams {
  mode: SqlSemanticsMode;
  sliderValue: number; // source rows: 100..2000
  toggleOn: boolean; // false = Pitfall, true = Safe SQL
  stepIdx: number;
}

export interface SqlSemanticsMetrics {
  inputRows: number;
  afterJoinRows: number;
  outputRows: number;
  expectedRows: number;
  hasSilentBug: boolean;
  nullTruthState: string;
}

export function computeSqlMetrics(
  mode: SqlSemanticsMode,
  sourceRows: number,
  safeMode: boolean
): SqlSemanticsMetrics {
  const rows = Math.max(100, Math.min(2000, sourceRows));

  if (mode === 'exec_order') {
    const filtered = Math.round(rows * 0.45);
    const groups = Math.max(4, Math.round(filtered / 25));
    return {
      inputRows: rows,
      afterJoinRows: filtered,
      outputRows: safeMode ? groups : 0,
      expectedRows: groups,
      hasSilentBug: !safeMode,
      nullTruthState: safeMode ? 'Valid Alias' : 'Error!',
    };
  }

  if (mode === 'left_join_trap') {
    // Expect all users (rows) including those with 0 orders (35% have no orders)
    const matched = Math.round(rows * 0.65);
    return {
      inputRows: rows,
      afterJoinRows: rows,
      outputRows: safeMode ? rows : matched,
      expectedRows: rows,
      hasSilentBug: !safeMode,
      nullTruthState: safeMode ? 'Keep NULL' : 'NULL Dropped',
    };
  }

  if (mode === 'null_not_in') {
    // 1 NULL inside subquery turns NOT IN into UNKNOWN for every row -> 0 rows!
    const expected = Math.round(rows * 0.72);
    return {
      inputRows: rows,
      afterJoinRows: rows,
      outputRows: safeMode ? expected : 0,
      expectedRows: expected,
      hasSilentBug: !safeMode,
      nullTruthState: safeMode ? 'EXISTS OK' : 'UNKNOWN=0',
    };
  }

  // window_fn: GROUP BY collapses rows vs WINDOW preserves all rows
  const collapsed = Math.max(5, Math.round(rows / 40));
  return {
    inputRows: rows,
    afterJoinRows: rows,
    outputRows: safeMode ? rows : collapsed,
    expectedRows: rows,
    hasSilentBug: !safeMode,
    nullTruthState: safeMode ? 'Keep Rows' : 'Collapsed',
  };
}

export function simulateSqlSemantics({
  mode,
  sliderValue,
  toggleOn,
}: SqlSemanticsParams): StudioSimOutput {
  const rows = Math.max(100, Math.min(2000, sliderValue || 500));
  const safe = toggleOn;
  const m = computeSqlMetrics(mode, rows, safe);

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'source-tbl',
      x: 140,
      y: 230,
      kind: 'database',
      color: 'blue',
      label: mode === 'null_not_in' ? 'users + bans' : 'users + orders',
      sublabel: `ข้อมูลตั้งต้น ${m.inputRows.toLocaleString()} แถว`,
      badge: `${m.inputRows} rows`,
      badgeTone: 'neutral',
      visible: true,
    },
    {
      id: 'join-stage',
      x: 320,
      y: 155,
      kind: 'bucket',
      color: mode === 'left_join_trap' && !safe ? 'amber' : 'teal',
      label: mode === 'window_fn' ? 'PARTITION BY' : '1. FROM / JOIN',
      sublabel:
        mode === 'left_join_trap'
          ? safe
            ? 'กรองตารางขวาใน ON'
            : 'จับคู่แล้วมี NULL ติดมา'
          : mode === 'window_fn'
            ? 'แบ่งกลุ่มโดยไม่ยุบแถว'
            : 'รวมตารางก่อนเพื่อนเสมอ',
      badge: mode === 'left_join_trap' && safe ? 'ON Filter' : 'Step 1',
      badgeTone: safe ? 'teal' : 'amber',
      visible: true,
      metaSlots:
        mode === 'left_join_trap'
          ? ['u1:ord', 'u2:NULL']
          : mode === 'null_not_in'
            ? ['ban:1', 'ban:NULL']
            : ['FROM', 'JOIN'],
    },
    {
      id: 'filter-stage',
      x: 495,
      y: 155,
      kind: 'shield',
      color: m.hasSilentBug ? 'rose' : 'violet',
      label:
        mode === 'window_fn'
          ? safe
            ? 'OVER () Window'
            : 'GROUP BY (ยุบ)'
          : mode === 'null_not_in'
            ? safe
              ? 'NOT EXISTS'
              : 'NOT IN (NULL!)'
            : '2. WHERE / GROUP',
      sublabel:
        mode === 'exec_order'
          ? safe
            ? 'รันก่อน SELECT'
            : 'อ้าง Alias จาก SELECT ไม่ได้!'
          : mode === 'left_join_trap'
            ? safe
              ? 'ไม่แตะแถว NULL ฝั่งขวา'
              : 'WHERE ตัด NULL ทิ้งเกลี้ยง!'
            : mode === 'null_not_in'
              ? safe
                ? 'ข้าม NULL ได้แม่นยำ'
                : 'x != NULL ได้ UNKNOWN!'
              : safe
                ? 'เติมคอลัมน์ยอดรวมให้ทุกแถว'
                : 'ยุบรายละเอียดแถวทิ้งหมด',
      badge: m.hasSilentBug ? 'กับดัก!' : 'ปลอดภัย',
      badgeTone: m.hasSilentBug ? 'fault' : 'teal',
      visible: true,
      fault: m.hasSilentBug,
    },
    {
      id: 'result-out',
      x: 655,
      y: 265,
      kind: 'doc',
      color: m.hasSilentBug ? 'rose' : 'teal',
      label: 'ผลลัพธ์ SELECT',
      sublabel: `ได้ ${m.outputRows.toLocaleString()} / ควรได้ ${m.expectedRows.toLocaleString()} แถว`,
      badge: m.hasSilentBug ? 'ข้อมูลเพี้ยน!' : `${m.outputRows} rows`,
      badgeTone: m.hasSilentBug ? 'fault' : 'teal',
      visible: true,
      fault: m.hasSilentBug,
      metaSlots: m.hasSilentBug
        ? [`${m.outputRows} rows`, 'BUG!']
        : [`${m.outputRows} rows`, 'EXACT'],
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'src-join',
      from: { x: 192, y: 205 },
      to: { x: 265, y: 172 },
      visible: true,
      color: 'blue',
      label: 'Read Rows',
      packet: { mode: 'forward', outboundColor: '#38bdf8' },
    },
    {
      id: 'join-filter',
      from: { x: 378, y: 155 },
      to: { x: 440, y: 155 },
      visible: true,
      color: m.hasSilentBug ? 'rose' : 'violet',
      fault: m.hasSilentBug,
      label: mode === 'null_not_in' && !safe ? 'มี NULL 1 ค่า' : 'Pass Rows',
      labelTone: m.hasSilentBug ? 'fault' : 'violet',
      packet: { mode: 'forward', outboundColor: m.hasSilentBug ? '#fb7185' : '#a78bfa' },
    },
    {
      id: 'filter-out',
      from: { x: 545, y: 190 },
      to: { x: 615, y: 238 },
      visible: true,
      color: m.hasSilentBug ? 'rose' : 'teal',
      fault: m.hasSilentBug,
      label: m.hasSilentBug ? `เหลือ ${m.outputRows} แถว!` : 'Output ครบ',
      labelTone: m.hasSilentBug ? 'fault' : 'teal',
      packet: { mode: 'forward', outboundColor: m.hasSilentBug ? '#fb7185' : '#2dd4bf' },
    },
  ];

  const captionByMode: Record<SqlSemanticsMode, string> = {
    exec_order: safe
      ? 'SQL รัน FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY จึงต้องใช้เงื่อนไขจริงใน WHERE และใช้ HAVING หลัง GROUP BY'
      : 'อ้างชื่อ Alias ที่ตั้งใน SELECT ไปใส่ใน WHERE จะ Error ทันที เพราะ WHERE ถูกรันก่อน SELECT!',
    left_join_trap: safe
      ? `ย้ายเงื่อนไขตารางขวาไปไว้ใน ON ทำให้ลูกค้าที่ยังไม่เคยสั่งซื้อยังคงอยู่ครบทั้ง ${m.outputRows.toLocaleString()} แถว`
      : `เอา o.status = 'paid' ไปใส่ใน WHERE ทำให้แถวที่ o เป็น NULL ถูกคัดทิ้ง เหลือแค่ ${m.outputRows.toLocaleString()} แถว (กลายเป็น INNER JOIN โดยไม่รู้ตัว!)`,
    null_not_in: safe
      ? `เปลี่ยนไปใช้ NOT EXISTS ไม่ติดกับดัก 3-Valued Logic ของ NULL ได้ผลลัพธ์ตรงเป๊ะ ${m.outputRows.toLocaleString()} แถว`
      : 'Subquery ของ NOT IN มีค่า NULL ปนแค่ 1 แถว ทำให้เงื่อนไขกลายเป็น UNKNOWN ทุกแถว และคืนค่า 0 แถวเงียบๆ!',
    window_fn: safe
      ? `ใช้ SUM() OVER (PARTITION BY user_id) คำนวณยอดรวมและอันดับได้ครบโดยคงรายละเอียดทั้ง ${m.outputRows.toLocaleString()} แถวไว้ครบ`
      : `ใช้ GROUP BY ยุบข้อมูล ${rows.toLocaleString()} แถวเหลือแค่ ${m.outputRows.toLocaleString()} แถว ทำให้แสดงรายออเดอร์คู่กับยอดรวมไม่ได้`,
  };

  const codeByMode: Record<SqlSemanticsMode, { caption: string; code: string }> = {
    exec_order: {
      caption: safe ? 'ลำดับรันจริงของ SQL' : 'อ้าง SELECT Alias ใน WHERE จะ Error',
      code: safe
        ? `-- ลำดับรันจริง: 1.FROM -> 2.WHERE -> 3.GROUP BY -> 4.HAVING -> 5.SELECT -> 6.ORDER BY
SELECT user_id, SUM(total) AS spend
FROM orders
WHERE status = 'paid'
GROUP BY user_id
HAVING SUM(total) > 1000
ORDER BY spend DESC;`
        : `-- พัง: WHERE รันก่อน SELECT จึงยังไม่รู้จักชื่อ spend!
SELECT user_id, total * 1.07 AS net_total
FROM orders
WHERE net_total > 1000; -- Column "net_total" does not exist`,
    },
    left_join_trap: {
      caption: safe ? 'กรองตารางขวาใน ON เพื่อคงแถว LEFT JOIN' : 'กรองตารางขวาใน WHERE ทำ LEFT JOIN พัง',
      code: safe
        ? `-- ถูก: กรองเงื่อนไขตารางขวาใน ON เพื่อให้ลูกค้าที่ไม่มีออเดอร์ยังอยู่ครบ
SELECT u.id, o.id AS order_id
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id AND o.status = 'paid';`
        : `-- พัง: WHERE o.status = 'paid' ตัดแถวที่ o.status เป็น NULL ทิ้งหมด!
SELECT u.id, o.id AS order_id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.status = 'paid'; -- กลายเป็น INNER JOIN เงียบๆ`,
    },
    null_not_in: {
      caption: safe ? 'ใช้ NOT EXISTS ปลอดภัยจาก NULL 100%' : 'NOT IN + NULL คืนค่า 0 แถวเงียบๆ',
      code: safe
        ? `-- ถูก: NOT EXISTS ไม่สนใจค่า NULL ในตาราง bans
SELECT u.id FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM bans b WHERE b.user_id = u.id
);`
        : `-- พัง: ถ้า bans.user_id มี NULL แค่ 1 แถว -> คืน 0 แถว!
-- เพราะ (id != 1 AND id != NULL) = UNKNOWN
SELECT id FROM users
WHERE id NOT IN (SELECT user_id FROM bans);`,
    },
    window_fn: {
      caption: safe ? 'Window Function คงแถวเดิม + เพิ่มยอดรวม/อันดับ' : 'GROUP BY ยุบแถวรายละเอียดหายหมด',
      code: safe
        ? `-- ดี: เห็นทุกออเดอร์พร้อมยอดสะสมและอันดับของลูกค้ารายนั้น
SELECT id, user_id, total,
  SUM(total) OVER (PARTITION BY user_id) AS user_total,
  ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
FROM orders;`
        : `-- GROUP BY ยุบหลายออเดอร์เหลือ 1 แถวต่อคน ดู order.id รายชิ้นไม่ได้
SELECT user_id, SUM(total) AS user_total
FROM orders
GROUP BY user_id;`,
    },
  };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: `จำลอง SQL Semantics โหมด ${mode}`,
      nodes,
      links,
    },
    hud: [
      {
        label: 'แถวต้นทาง',
        value: `${m.inputRows.toLocaleString()}`,
        tone: 'flow',
      },
      {
        label: 'ผลลัพธ์จริง',
        value: `${m.outputRows.toLocaleString()} แถว`,
        tone: m.hasSilentBug ? 'fault' : 'hit',
      },
      {
        label: 'ควรได้',
        value: `${m.expectedRows.toLocaleString()} แถว`,
        tone: 'flow',
      },
      {
        label: 'สถานะตรรกะ',
        value: m.nullTruthState,
        tone: m.hasSilentBug ? 'fault' : 'hit',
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
