import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type PoolingMode = 'n_plus_one' | 'batched_join' | 'pool_starved' | 'pool_oversized';

export interface PoolingSimInput {
  mode: PoolingMode;
  sliderValue: number; // N items (10..200)
  toggleOn: boolean; // PgBouncer transaction pooling enabled
  stepIdx: number;
}

export interface PoolingMetrics {
  queryCount: number;
  poolActive: number;
  poolLimit: number;
  queueWaiters: number;
  dbCpuPct: number;
  totalLatencyMs: number;
  isStarved: boolean;
  isThrashing: boolean;
}

export function computePoolingMetrics(
  mode: PoolingMode,
  itemCount: number,
  pgBouncerOn: boolean
): PoolingMetrics {
  const n = Math.max(10, Math.min(200, Math.round(itemCount)));

  if (mode === 'n_plus_one') {
    const queryCount = 1 + n;
    const totalLatencyMs = Math.round(4 + n * 4.8);
    const dbCpuPct = Math.min(96, Math.round(18 + n * 0.36));
    return {
      queryCount,
      poolActive: Math.min(20, Math.max(4, Math.round(n / 12))),
      poolLimit: 20,
      queueWaiters: n > 120 ? Math.round((n - 120) / 4) : 0,
      dbCpuPct,
      totalLatencyMs,
      isStarved: false,
      isThrashing: false,
    };
  }

  if (mode === 'batched_join') {
    const queryCount = 2;
    const totalLatencyMs = Math.round(6 + n * 0.04);
    const dbCpuPct = Math.min(35, Math.round(10 + n * 0.06));
    return {
      queryCount,
      poolActive: 2,
      poolLimit: 20,
      queueWaiters: 0,
      dbCpuPct,
      totalLatencyMs,
      isStarved: false,
      isThrashing: false,
    };
  }

  if (mode === 'pool_starved') {
    const poolLimit = pgBouncerOn ? 20 : 8;
    const incoming = Math.round(18 + n * 0.45);
    const queueWaiters = Math.max(0, incoming - poolLimit);
    const totalLatencyMs = pgBouncerOn
      ? Math.round(28 + queueWaiters * 5.2)
      : Math.round(95 + queueWaiters * 24);
    const dbCpuPct = pgBouncerOn ? 58 : 74;
    return {
      queryCount: pgBouncerOn ? 2 : Math.round(1 + n * 0.4),
      poolActive: poolLimit,
      poolLimit,
      queueWaiters,
      dbCpuPct,
      totalLatencyMs,
      isStarved: queueWaiters > 15,
      isThrashing: false,
    };
  }

  // pool_oversized
  const rawConns = Math.max(80, Math.round(n * 1.6));
  if (pgBouncerOn) {
    return {
      queryCount: 2,
      poolActive: 16,
      poolLimit: 16,
      queueWaiters: Math.max(0, Math.round(rawConns / 12)),
      dbCpuPct: 48,
      totalLatencyMs: Math.round(16 + n * 0.09),
      isStarved: false,
      isThrashing: false,
    };
  }

  const dbCpuPct = Math.min(99, Math.round(78 + rawConns * 0.08));
  const totalLatencyMs = Math.round(240 + rawConns * 3.1);
  return {
    queryCount: 2,
    poolActive: rawConns,
    poolLimit: rawConns,
    queueWaiters: 0,
    dbCpuPct,
    totalLatencyMs,
    isStarved: false,
    isThrashing: true,
  };
}

export function simulatePooling({
  mode,
  sliderValue,
  toggleOn,
}: PoolingSimInput): StudioSimOutput {
  const n = Math.max(10, Math.min(200, Math.round(sliderValue || 50)));
  const m = computePoolingMetrics(mode, n, toggleOn);

  const isNPlusOne = mode === 'n_plus_one';
  const isBatched = mode === 'batched_join';
  const isStarved = mode === 'pool_starved';
  const isOversized = mode === 'pool_oversized';
  const isBadOversized = isOversized && !toggleOn;

  const poolSlots = isBatched
    ? ['2/20 OK', 'Wait:0', 'Fast']
    : isNPlusOne
      ? [`${m.queryCount} Qry`, 'Loop N', 'Slow']
      : isStarved
        ? [`${m.poolActive}/${m.poolLimit}`, `Q:${m.queueWaiters}`, m.isStarved ? 'Timeout' : 'Busy']
        : toggleOn
          ? ['Mux 16', 'PgBncr', 'Safe']
          : [`${m.poolActive} Con`, 'No Mux', 'Thrash'];

  const cpuSlots = isBadOversized
    ? ['CtxSw!', `${m.dbCpuPct}%`, '4 Core']
    : isNPlusOne
      ? ['Parse N', `${m.dbCpuPct}%`, '4 Core']
      : isStarved
        ? ['HoldTx', `${m.dbCpuPct}%`, '4 Core']
        : ['Smooth', `${m.dbCpuPct}%`, '4 Core'];

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'client',
      x: 112,
      y: 225,
      kind: 'laptop',
      color: 'blue',
      label: 'API Request',
      sublabel: `ดึงออเดอร์ ${n} รายการ`,
      badge: `${m.totalLatencyMs} ms`,
      badgeTone: m.totalLatencyMs > 200 ? 'fault' : m.totalLatencyMs > 60 ? 'amber' : 'teal',
      visible: true,
      highlight: isBatched,
      fault: m.totalLatencyMs > 300,
    },
    {
      id: 'app',
      x: 278,
      y: 155,
      kind: 'server',
      color: isNPlusOne ? 'rose' : 'teal',
      label: 'App + ORM',
      sublabel: isNPlusOne ? 'วนลูปยิงทีละแถว' : isBatched ? 'รวบด้วย IN / JOIN' : 'หลาย Pod รุมยิง',
      badge: `${m.queryCount} Qry`,
      badgeTone: isNPlusOne ? 'fault' : 'teal',
      visible: true,
      fault: isNPlusOne,
      highlight: isBatched,
    },
    {
      id: 'pool',
      x: 442,
      y: 252,
      kind: 'queue',
      color: isStarved ? 'amber' : isBadOversized ? 'rose' : toggleOn ? 'emerald' : 'violet',
      label: toggleOn ? 'PgBouncer Pool' : 'Conn Pool',
      sublabel: toggleOn ? 'สลับใช้ท่อร่วมกัน' : isStarved ? 'คิวรอท่อล้น' : isBadOversized ? 'เปิดท่อตรงทะลุเพดาน' : 'พักท่อพร้อมใช้',
      badge: m.queueWaiters > 0 ? `รอ ${m.queueWaiters}` : `${m.poolActive} ท่อ`,
      badgeTone: m.isStarved || isBadOversized ? 'fault' : toggleOn ? 'teal' : 'neutral',
      visible: true,
      fault: m.isStarved || isBadOversized,
      highlight: toggleOn || isStarved,
      metaSlots: poolSlots,
    },
    {
      id: 'db_cpu',
      x: 618,
      y: 145,
      kind: 'cpu',
      color: m.dbCpuPct >= 85 ? 'rose' : m.dbCpuPct >= 60 ? 'amber' : 'emerald',
      label: 'DB CPU (4 Core)',
      sublabel: isBadOversized ? 'สลับ Context จนค้าง' : 'ประมวลผลคิวรี',
      badge: `CPU ${m.dbCpuPct}%`,
      badgeTone: m.dbCpuPct >= 85 ? 'fault' : m.dbCpuPct >= 60 ? 'amber' : 'teal',
      visible: true,
      fault: isBadOversized || m.dbCpuPct >= 90,
      highlight: isBadOversized,
      metaSlots: cpuSlots,
    },
    {
      id: 'db',
      x: 618,
      y: 300,
      kind: 'database',
      color: isBadOversized || isNPlusOne ? 'rose' : 'teal',
      label: 'PostgreSQL',
      sublabel: isBadOversized ? 'RAM หมดจากโปรเซส' : 'เก็บตาราง Orders/Users',
      badge: isBadOversized ? 'Thrash!' : isBatched ? '2 Trips' : 'Busy',
      badgeTone: isBadOversized || isNPlusOne ? 'fault' : 'teal',
      visible: true,
      fault: isBadOversized,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'client-app',
      from: { x: 152, y: 205 },
      to: { x: 236, y: 170 },
      visible: true,
      color: 'blue',
      arrow: true,
      label: 'GET /orders',
      packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
    },
    {
      id: 'app-pool',
      from: { x: 318, y: 180 },
      to: { x: 400, y: 230 },
      visible: true,
      color: isNPlusOne || isBadOversized ? 'rose' : isStarved ? 'amber' : 'teal',
      arrow: true,
      fault: isNPlusOne || m.isStarved,
      label: isNPlusOne ? `วนยิง ${m.queryCount} รอบ` : isBatched ? 'ยิงรวม 2 รอบ' : `${m.poolActive} conns`,
      labelTone: isNPlusOne || m.isStarved ? 'fault' : 'teal',
      packet: {
        mode: 'bounce',
        outboundColor: isNPlusOne ? '#fb7185' : '#2dd4bf',
        returnColor: '#f59e0b',
        speed: isNPlusOne ? 1.8 : 0.85,
      },
    },
    {
      id: 'pool-cpu',
      from: { x: 486, y: 222 },
      to: { x: 576, y: 165 },
      visible: true,
      color: isBadOversized ? 'rose' : 'amber',
      arrow: true,
      fault: isBadOversized,
      label: isBadOversized ? 'แย่ง CPU สลับงาน' : toggleOn ? 'คุม 16 ท่อ' : 'Execute',
      labelTone: isBadOversized ? 'fault' : 'amber',
      packet: {
        mode: 'forward',
        outboundColor: isBadOversized ? '#fb7185' : '#f59e0b',
        speed: isBadOversized ? 1.7 : 0.9,
      },
    },
    {
      id: 'cpu-db',
      from: { x: 618, y: 192 },
      to: { x: 618, y: 252 },
      visible: true,
      color: isBadOversized ? 'rose' : 'teal',
      arrow: true,
      fault: isBadOversized,
      packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8', speed: 1.0 },
    },
  ];

  const captionTh = isNPlusOne
    ? `N+1 Query: ดึงรายการหลัก 1 รอบ แล้ว ORM วนยิงหาเจ้าของอีก ${n} รอบ รวม ${m.queryCount} เที่ยว จนเวลารวมพุ่งเป็น ${m.totalLatencyMs} ms`
    : isBatched
      ? `Batch / JOIN: รวบดึงข้อมูลครบในแค่ ${m.queryCount} เที่ยว ไม่ว่าข้อมูลจะเพิ่มเป็น ${n} แถว เวลารวมก็นิ่งอยู่ที่ ~${m.totalLatencyMs} ms`
      : isStarved
        ? toggleOn
          ? `เปิด PgBouncer ช่วยสลับใช้ท่อระหว่าง Transaction ทำให้คิวรอเหลือ ${m.queueWaiters} และไม่หลุด Timeout`
          : `Pool ขาดท่อ: คิวรีช้ายึดท่อครบ ${m.poolLimit} เส้น คำขอใหม่ ${m.queueWaiters} รายการต้องต่อคิวรอจนลูกค้าเจอ Timeout`
        : toggleOn
          ? `PgBouncer รวมท่อจาก App ทั้งหมดให้เหลือแค่ 16 ท่อจริงฝั่ง DB ช่วยลด CPU จาก 95%+ เหลือ ${m.dbCpuPct}%`
          : `กับดัก Pool ใหญ่เกิน: เปิด ${m.poolActive} ท่อตรงเข้า DB 4 คอร์ ทำให้ CPU เสียเวลาสลับ Context และกิน RAM จนระบบช้าลงกว่าเดิม!`;

  const codeSnippet = isNPlusOne
    ? {
        language: 'ts' as const,
        caption: 'กับดัก N+1 ใน ORM: ลูปยิง DB ทีละแถว',
        code: `// ช้ามาก: 1 query + N queries ตามจำนวนออเดอร์
const orders = await db.orders.findMany({ take: ${n} });
for (const order of orders) {
  order.customer = await db.users.findUnique({ where: { id: order.userId } });
}`,
      }
    : isBatched
      ? {
          language: 'sql' as const,
          caption: 'แก้ N+1 ด้วย Batch IN หรือ JOIN เหลือ 1-2 เที่ยว',
          code: `-- รวบ user_id ทั้งหมดยิงครั้งเดียว (หรือใช้ JOIN / eager include)
SELECT * FROM orders ORDER BY created_at DESC LIMIT ${n};
SELECT id, name FROM users WHERE id IN (101, 102, 103, ...);`,
        }
      : isStarved
        ? {
            language: 'ts' as const,
            caption: 'อย่าถือ DB Connection ค้างระหว่างรอ External HTTP API',
            code: `// ปล่อย Connection คืน Pool ก่อนเรียกบริการนอก
const order = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
const receipt = await paymentApi.charge(order); // นอก Transaction!
await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', id]);`,
          }
        : {
            language: 'bash' as const,
            caption: 'สูตรตั้ง Pool และใช้ PgBouncer Transaction Pooling',
            code: `# DB 4 CPU cores ไม่ควรรับท่อ Active ตรงเกิน ~16-24 ท่อ
# ถ้ามี App 10 Pods ให้ตั้ง PgBouncer (pool_mode = transaction) คั่นกลาง
default_pool_size = 16
max_client_conn = 400`,
          };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพจำลอง N+1 Query และ Connection Pooling',
      nodes,
      links,
    },
    hud: [
      { label: 'จำนวน Query', value: `${m.queryCount} Qry`, tone: m.queryCount > 5 ? 'fault' : 'hit' },
      { label: 'ท่อเชื่อมต่อ', value: `${m.poolActive}/${m.poolLimit}`, tone: isBadOversized || m.isStarved ? 'fault' : 'flow' },
      { label: 'DB CPU', value: `${m.dbCpuPct}%`, tone: m.dbCpuPct >= 85 ? 'fault' : m.dbCpuPct >= 60 ? 'warn' : 'hit' },
      { label: 'เวลารวม', value: `${m.totalLatencyMs} ms`, tone: m.totalLatencyMs > 200 ? 'fault' : m.totalLatencyMs > 60 ? 'warn' : 'hit' },
    ],
    captionTh,
    codeSnippet,
  };
}
