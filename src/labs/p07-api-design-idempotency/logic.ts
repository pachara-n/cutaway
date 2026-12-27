import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type ApiIdempotencyMode =
  | 'double_charge'
  | 'idempotency_key'
  | 'offset_drift'
  | 'cursor_tiebreaker';

export interface ApiIdempotencyParams {
  mode: ApiIdempotencyMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx: number;
}

export function simulateApiIdempotency({ mode, sliderValue }: ApiIdempotencyParams): StudioSimOutput {
  const depth = Math.max(1000, sliderValue || 50000);
  const isFault = mode === 'double_charge' || mode === 'offset_drift';

  const dbSlots =
    mode === 'double_charge'
      ? ['TX1 -500', 'TX2 -500', 'ตัดซ้ำ!!']
      : mode === 'idempotency_key'
        ? ['KEY: u91', 'UNIQUE', 'ผลเดิม']
        : mode === 'offset_drift'
          ? ['อ่านทิ้ง', `${Math.round(depth / 1000)}k แถว`, 'ซ้ำ/หาย!']
          : ['INDEX', '(ts, id)', '20 แถว!'];

  const ledgerSlots =
    mode === 'double_charge'
      ? ['POST x2', 'ไร้ Key', '200 x2!']
      : mode === 'idempotency_key'
        ? ['Idem-Key', 'Hashเช็ก', '409 แก้']
        : mode === 'offset_drift'
          ? ['OFFSET', 'ซ้ำ/หาย', 'ช้า O(N)']
          : ['cursor', 'ORDER ts', 'id คู่ts'];

  const offsetMs = Math.round(18 + depth * 0.0045);

  const scene: StudioSimOutput['scene'] = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ 2.5 มิติแสดงการกันตัดเงินซ้ำด้วย Idempotency-Key และเทียบ Offset กับ Cursor Pagination',
    nodes: [
      {
        id: 'client-app',
        x: 145,
        y: 220,
        kind: 'laptop',
        color: isFault ? 'rose' : 'teal',
        label: 'แอป / Client',
        sublabel:
          mode === 'double_charge'
            ? 'เน็ตหลุดหลังตัดเงิน → ยิง Retry ซ้ำ!'
            : mode === 'idempotency_key'
              ? 'แนบ Idempotency-Key เดิมตอน Retry'
              : mode === 'offset_drift'
                ? `ขอหน้าลึก OFFSET ${depth.toLocaleString()}`
                : 'ส่ง Cursor (created_at, id) หน้าก่อน',
        badge:
          mode === 'double_charge'
            ? 'Retry ยิงซ้ำ!'
            : mode === 'idempotency_key'
              ? 'Key: idem_u91'
              : mode === 'offset_drift'
                ? 'หน้าเลื่อนซ้ำ!'
                : 'ไม่ซ้ำไม่หาย',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: mode === 'double_charge',
      },
      {
        id: 'api-server',
        x: 405,
        y: 120,
        kind: 'server',
        color: isFault ? 'rose' : mode === 'cursor_tiebreaker' ? 'emerald' : 'blue',
        label:
          mode === 'double_charge'
            ? 'POST /payments (ไร้ Key)'
            : mode === 'idempotency_key'
              ? 'Idempotency Guard'
              : mode === 'offset_drift'
                ? 'GET /orders?offset=...'
                : 'Cursor + Tie-Breaker',
        sublabel:
          mode === 'double_charge'
            ? 'แยกไม่ออกว่าคำขอใหม่หรือ Retry!'
            : mode === 'idempotency_key'
              ? 'ล็อก Key ด้วย DB UNIQUE Constraint'
              : mode === 'offset_drift'
                ? 'มีแถวใหม่แทรก → หน้าถัดไปเห็นของซ้ำ'
                : 'ใช้ Index กระโดดตรง + id กันเวลาเท่ากัน',
        badge: isFault ? 'พังเมื่อใช้งานจริง' : 'ทนมือ 100%',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
        highlight: !isFault,
      },
      {
        id: 'database',
        x: 660,
        y: 220,
        kind: 'database',
        color: isFault ? 'rose' : 'emerald',
        label: 'Database (SQL)',
        sublabel:
          mode === 'double_charge'
            ? 'บันทึกตัดเงิน 2 รอบ!'
            : mode === 'idempotency_key'
              ? 'UNIQUE(user_id, idem_key)'
              : mode === 'offset_drift'
                ? `ต้องสแกนทิ้ง ${depth.toLocaleString()} แถว`
                : 'Index Seek อ่านแค่ 20 แถว (~4ms)',
        badge: mode === 'offset_drift' ? `${offsetMs} ms` : mode === 'cursor_tiebreaker' ? '4 ms' : 'ACID Tx',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
        metaSlots: dbSlots,
      },
      {
        id: 'contract-doc',
        x: 405,
        y: 325,
        kind: 'doc',
        color: isFault ? 'amber' : 'violet',
        label:
          mode === 'double_charge' || mode === 'idempotency_key'
            ? 'Idempotency & Error Contract'
            : 'Pagination Contract',
        sublabel:
          mode === 'idempotency_key'
            ? 'Key ซ้ำ+Payload เดิม → 200 เดิม · Payload เปลี่ยน → 422/409'
            : mode === 'cursor_tiebreaker'
              ? 'WHERE (created_at, id) < ($ts, $id) LIMIT 20'
              : 'Error ควรมี code ชัดเจน (RFC 9457 / Problem Details)',
        badge: isFault ? 'จุดอ่อน API' : 'API แข็งแกร่ง',
        badgeTone: isFault ? 'fault' : 'violet',
        visible: true,
        scale: 0.9,
        metaSlots: ledgerSlots,
      },
    ],
    links: [
      {
        id: 'client-to-api',
        from: { x: 205, y: 196 },
        to: { x: 345, y: 140 },
        visible: true,
        color: isFault ? 'rose' : 'teal',
        label: mode === 'double_charge' ? 'Retry POST ซ้ำ!' : mode === 'idempotency_key' ? 'แนบ Idem-Key' : 'ขอหน้าถัดไป',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: isFault ? 1.6 : 1.2 },
      },
      {
        id: 'api-to-db',
        from: { x: 465, y: 140 },
        to: { x: 600, y: 196 },
        visible: true,
        color: isFault ? 'rose' : 'emerald',
        dashed: mode === 'offset_drift',
        label:
          mode === 'double_charge'
            ? 'INSERT ซ้ำ 2 รอบ!'
            : mode === 'idempotency_key'
              ? 'เช็ก UNIQUE + Replay'
              : mode === 'offset_drift'
                ? `Scan ทิ้ง ${depth.toLocaleString()} แถว`
                : 'Index Seek 20 แถว',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399', speed: mode === 'offset_drift' ? 0.5 : 1.3 },
      },
    ],
  };

  if (mode === 'double_charge') {
    return {
      scene,
      hud: [
        { label: 'ตัดเงินซ้ำ', value: 'โดน 2 รอบ!', tone: 'fault' },
        { label: 'Idempotency', value: 'ไม่มี Key', tone: 'fault' },
        { label: 'สาเหตุ', value: 'Timeout+Retry', tone: 'fault' },
        { label: 'สถานะลูกค้า', value: 'โวยวายแน่!', tone: 'fault' },
      ],
      captionTh: 'ฝันร้ายของระบบจ่ายเงิน! Server ตัดเงินไปแล้วแต่เน็ตลูกค้าหลุดก่อนได้รับคำตอบ 200 OK แอปเลยยิง POST /payments ซ้ำอีกรอบ กลายเป็นตัดเงินลูกค้าเบิ้ล 2 ครั้ง!',
      codeSnippet: {
        language: 'http',
        caption: 'POST ไม่มี Idempotency-Key: Retry เมื่อไร = ทำซ้ำเมื่อนั้น',
        code: `# Request 1: Server ตัดเงินสำเร็จ แต่ Response หายกลางทาง (Timeout)
POST /v1/payments  { "orderId": "ord_9", "amount": 500 }

# Request 2 (Retry): Server คิดว่าเป็นคำสั่งใหม่ -> ตัดเงินอีก 500!
POST /v1/payments  { "orderId": "ord_9", "amount": 500 }`,
      },
    };
  }

  if (mode === 'idempotency_key') {
    return {
      scene,
      hud: [
        { label: 'ตัดเงินซ้ำ', value: '0% (ปลอดภัย)', tone: 'hit' },
        { label: 'ตัวล็อกจริง', value: 'DB UNIQUE', tone: 'hit' },
        { label: 'แก้ Body', value: '409/422 Error', tone: 'flow' },
        { label: 'ยิงซ้ำ', value: 'คืนผลเดิม', tone: 'hit' },
      ],
      captionTh: 'Idempotency-Key + DB UNIQUE Constraint: Client สร้าง UUID แนบไปใน Header Server จอง Key ใน DB แบบ Atomic (กัน Race Condition ตอนยิงพร้อมกัน 2 เส้น!) ถ้า Retry เข้ามาด้วย Key เดิมและ Payload เดิม จะคืนผลลัพธ์เดิมโดยไม่ตัดเงินซ้ำ!',
      codeSnippet: {
        language: 'sql',
        caption: 'บังคับ Idempotency ที่ชั้น DB ด้วย UNIQUE Constraint',
        code: `CREATE TABLE idempotency_keys (
  user_id      TEXT NOT NULL,
  idem_key     TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  response_json JSONB,
  created_at   TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, idem_key) -- กันยิงชนกันพร้อมๆ กัน!
);`,
      },
    };
  }

  if (mode === 'offset_drift') {
    return {
      scene,
      hud: [
        { label: 'สแกน DB', value: `${depth.toLocaleString()} แถว`, tone: 'fault' },
        { label: 'ความเร็ว', value: `${offsetMs} ms`, tone: 'fault' },
        { label: 'ข้อมูลเลื่อน', value: 'ซ้ำ / หาย!', tone: 'fault' },
        { label: 'เวลา Big-O', value: 'O(offset+k)', tone: 'fault' },
      ],
      captionTh: `กับดัก Offset Pagination: ยิ่งเปิดหน้าลึก (${depth.toLocaleString()} แถว) DB ยิ่งต้องอ่านแล้วโยนทิ้งจนช้าลงเรื่อยๆ แถมถ้ามีโพสต์ใหม่แทรกเข้ามาตอนกำลังกดหน้าถัดไป แถวทั้งหมดจะเลื่อนลงทำให้เห็นข้อมูลซ้ำหรือข้ามหาย!`,
      codeSnippet: {
        language: 'sql',
        caption: 'Offset Pagination: ยิ่งหน้าลึก DB ยิ่งสแกนทิ้งเยอะ + ข้อมูลเลื่อน',
        code: `-- DB ต้องอ่านและเรียงตั้ง 50,020 แถว เพื่อโยนทิ้ง 50,000 แถวแรก!
SELECT id, created_at, total
FROM orders
ORDER BY created_at DESC
LIMIT 20 OFFSET 50000;`,
      },
    };
  }

  return {
    scene,
    hud: [
      { label: 'สแกน DB', value: '20 แถวคงที่', tone: 'hit' },
      { label: 'ความเร็ว', value: '4 ms คงที่', tone: 'hit' },
      { label: 'ข้อมูลเลื่อน', value: 'ไม่ซ้ำไม่หาย', tone: 'hit' },
      { label: 'Tie-Breaker', value: '(ts, id)', tone: 'flow' },
    ],
    captionTh: 'Cursor (Keyset) Pagination + Composite Tie-Breaker: ใช้ Index กระโดดไปต่อจากแถวสุดท้ายของหน้าก่อนตรงๆ ใช้เวลา O(log n) คงที่ทุกหน้า! และต้องใส่ id พ่วงกับ created_at เสมอเพื่อกันข้ามแถวที่เวลาเท่ากันเป๊ะ!',
    codeSnippet: {
      language: 'sql',
      caption: 'Cursor Pagination พร้อม Composite Index (created_at, id)',
      code: `-- สร้าง Composite Index: (created_at DESC, id DESC)
SELECT id, created_at, total
FROM orders
WHERE (created_at, id) < ($cursor_ts, $cursor_id)
ORDER BY created_at DESC, id DESC
LIMIT 20; -- อ่านแค่ 20 แถว ไม่ว่าจะอยู่หน้าไหน!`,
    },
  };
}
