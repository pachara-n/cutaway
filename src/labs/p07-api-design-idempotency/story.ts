import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeBaseNodes(opts?: {
  userSublabel?: string;
  userBadge?: string;
  userBadgeTone?: DioramaNodeSpec['badgeTone'];
  apiColor?: DioramaNodeSpec['color'];
  apiLabel?: string;
  apiSublabel?: string;
  apiBadge?: string;
  apiBadgeTone?: DioramaNodeSpec['badgeTone'];
  apiFault?: boolean;
  dbColor?: DioramaNodeSpec['color'];
  dbLabel?: string;
  dbSublabel?: string;
  dbBadge?: string;
  dbBadgeTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
  dbDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'client',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'Client / แอป',
      sublabel: opts?.userSublabel ?? 'POST /payments',
      badge: opts?.userBadge,
      badgeTone: opts?.userBadgeTone,
      visible: true,
    },
    {
      id: 'api',
      x: 370,
      y: 255,
      kind: 'server',
      color: opts?.apiColor ?? 'blue',
      label: opts?.apiLabel ?? 'API Server',
      sublabel: opts?.apiSublabel,
      badge: opts?.apiBadge,
      badgeTone: opts?.apiBadgeTone,
      fault: opts?.apiFault,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.dbColor ?? 'blue',
      label: opts?.dbLabel ?? 'Database',
      sublabel: opts?.dbSublabel,
      badge: opts?.dbBadge,
      badgeTone: opts?.dbBadgeTone,
      fault: opts?.dbFault,
      dimmed: opts?.dbDimmed,
      visible: true,
    },
  ];
}

export function renderApiIdempotencyStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'double_charge': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Client Retry หลังเน็ตหลุด ทำให้ API ตัดเงินลูกค้าซ้ำ 2 รอบ',
        nodes: makeBaseNodes({
          userSublabel: 'ยิงซ้ำครั้งที่ 2',
          userBadge: 'Timeout → Retry!',
          userBadgeTone: 'fault',
          apiColor: 'rose',
          apiBadge: 'แยกไม่ออก',
          apiBadgeTone: 'fault',
          apiFault: true,
          dbColor: 'rose',
          dbSublabel: 'TX#1 -500 · TX#2 -500',
          dbBadge: 'ตัดเบิ้ล 1,000 ฿!',
          dbBadgeTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: 'POST ซ้ำ ×2',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'INSERT ซ้ำ 2 แถว',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'การตัดเงิน', value: '2 ครั้ง!', tone: 'fault', icon: 'alert' },
          { label: 'ยอดหักจริง', value: '1,000 ฿', tone: 'fault', icon: 'db' },
          { label: 'IDEMPOTENT', value: 'ไม่มี', tone: 'fault', icon: 'shield' },
          { label: 'สถานะ', value: 'เสี่ยงสูง', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'double-charge-brief',
          icon: 'flag',
          title: 'เกิดอะไรขึ้น',
          rows: [
            { label: 'ครั้งที่ 1: Server ตัดเงิน', value: '-500 ฿ สำเร็จ', accent: 'amber' },
            { label: 'เน็ตหลุดก่อนตอบกลับ', value: 'Client เห็น Timeout', accent: 'rose' },
            { label: 'ครั้งที่ 2: แอป Retry', value: 'โดนอีก -500 ฿!', accent: 'rose' },
          ],
          footnote: 'POST ไม่ได้ปลอดภัยตอนยิงซ้ำเหมือน GET หรือ PUT',
        },
      };
    }

    case 'timeout_ambiguity': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Timeout เกิดได้ทั้งขาไปและขากลับ Client ไม่มีทางแยกออกเอง',
        nodes: makeBaseNodes({
          userSublabel: 'เห็นแค่ Timeout',
          userBadge: 'ไม่รู้ผลจริง',
          userBadgeTone: 'amber',
          apiColor: 'amber',
          apiSublabel: 'ตัดบัตรแล้ว!',
          apiBadge: 'ตอบไม่ถึง',
          apiBadgeTone: 'amber',
          dbColor: 'emerald',
          dbSublabel: 'TX#1 -500 ฿',
          dbBadge: 'บันทึกแล้ว',
          dbBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'คำตอบหายกลางทาง',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ทำเสร็จแล้ว',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'Client เห็น', value: 'Timeout', tone: 'warn', icon: 'clock' },
          { label: 'Server ทำ', value: 'สำเร็จแล้ว', tone: 'hit', icon: 'db' },
          { label: 'ความมั่นใจ', value: 'ไม่รู้!', tone: 'fault', icon: 'alert' },
          { label: 'วิธีแก้', value: 'Key กันซ้ำ', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'timeout-cases',
          icon: 'pulse',
          title: 'Timeout = 2 กรณี',
          rows: [
            { label: '1. ตายขาไป', value: 'Server ยังไม่ได้ทำ', accent: 'amber' },
            { label: '2. ตายขากลับ', value: 'Server ทำเสร็จแล้ว!', accent: 'rose' },
          ],
          footnote: 'Client แยกเองไม่ได้ ต้องให้ Server จำคำขอเดิม',
        },
      };
    }

    case 'idempotency_key': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Client แนบ Idempotency-Key เพื่อให้ Server คืนผลเดิมเมื่อยิงซ้ำ',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'แนบ Key: abc-123',
            userBadge: 'Retry ปลอดภัย',
            userBadgeTone: 'teal',
            apiColor: 'teal',
            apiBadge: 'เช็ก Key ก่อน',
            apiBadgeTone: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'TX#1 -500 ฿',
            dbBadge: 'ตัดแค่ครั้งเดียว',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'key-box',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'teal',
            label: 'Idempotency-Key',
            sublabel: 'abc-123 → 200 OK',
            badge: 'จำคำตอบเดิม',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Header: abc-123',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'api-key',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            label: 'เจอ Key เดิม → Replay',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'การตัดเงิน', value: '1 ครั้ง', tone: 'hit', icon: 'shield' },
          { label: 'ยอดหักจริง', value: '500 ฿', tone: 'hit', icon: 'db' },
          { label: 'คำขอซ้ำ', value: 'คืนผลเดิม', tone: 'hit', icon: 'zap' },
          { label: 'HEADER', value: 'UUID ใหม่', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'idem-key-flow',
          icon: 'shield',
          title: 'กติกา Idempotency-Key',
          rows: [
            { label: 'กดจ่ายครั้งใหม่', value: 'Client สร้าง UUID ใหม่', accent: 'teal' },
            { label: 'Retry คำขอเดิม', value: 'ส่ง UUID เดิมซ้ำ', accent: 'teal' },
          ],
          footnote: 'Server หยิบคำตอบเก่าคืนให้ ไม่ตัดบัตรซ้ำ',
        },
        codeSnippet: {
          language: 'http',
          caption: 'Client ส่ง UUID ประจำการกดจ่ายครั้งนี้แนบมากับ Header',
          code: `POST /api/payments HTTP/1.1
Idempotency-Key: 7f3e9c12-4a8b-4d0e-9b21-8c1a2b3c4d5e
Content-Type: application/json

{ "orderId": "ORD-901", "amount": 500 }`,
        },
      };
    }

    case 'race_unique': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ UNIQUE Constraint ใน Database ล็อก Idempotency-Key แบบ Atomic กัน Race Condition',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'กดรัว 2 เส้นพร้อมกัน',
            apiColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'UNIQUE(user_id, key)',
            dbBadge: 'Atomic Lock!',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'shield',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'DB UNIQUE',
            sublabel: 'ชนะแค่ 1 เส้น',
            badge: 'กัน Race',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ยิงชนกัน 2 เส้น',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.4 },
          },
          {
            id: 'api-shield',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'เส้น 2 ชน UNIQUE',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'เส้น 1 ตัดเงิน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'RACE CONDITION', value: 'ปิดแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'ล็อกระดับ', value: 'DB UNIQUE', tone: 'hit', icon: 'db' },
          { label: 'การตัดเงิน', value: '1 ครั้ง', tone: 'hit', icon: 'zap' },
          { label: 'SELECT ก่อน', value: 'ห้ามใช้!', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'unique-vs-select',
          icon: 'shield',
          title: 'ทำไม SELECT ไม่พอ',
          rows: [
            { label: 'SELECT-then-INSERT', value: '2 เส้นเห็นว่างพร้อมกัน', accent: 'rose' },
            { label: 'DB UNIQUE Constraint', value: 'เข้าได้แค่ 1 เส้นเป๊ะ', accent: 'teal' },
          ],
          footnote: 'บังคับความไม่ซ้ำที่ฐานข้อมูลเท่านั้นถึงจะ Atomic',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'จอง Idempotency-Key ด้วย UNIQUE Constraint กัน Race Condition',
          code: `CREATE TABLE idempotency_keys (
  user_id      BIGINT NOT NULL,
  idem_key     TEXT   NOT NULL,
  request_hash TEXT   NOT NULL,
  response_json JSONB,
  UNIQUE (user_id, idem_key)
);`,
        },
      };
    }

    case 'payload_hash': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตรวจ Request Payload Hash ถ้าส่ง Key เดิมแต่แก้ยอดเงิน ต้องตอบ 409/422',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'Key เดิม · แก้ยอด 900!',
            userBadge: 'Payload ไม่ตรง',
            userBadgeTone: 'amber',
            apiColor: 'amber',
            apiBadge: 'ดีด 409/422',
            apiBadgeTone: 'fault',
            dbColor: 'emerald',
            dbSublabel: 'TX#1 = 500 ฿',
            dbBadge: 'ไม่ถูกแตะ',
            dbBadgeTone: 'teal',
            dbDimmed: true,
          }),
          {
            id: 'hash-check',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'violet',
            label: 'Payload Hash',
            sublabel: 'hash(500) ≠ hash(900)',
            badge: '409 Conflict',
            badgeTone: 'fault',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ตอบ 409 Conflict',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'api-hash',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'เทียบ SHA-256',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#fb7185', speed: 0.9 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'KEY', value: 'ซ้ำเดิม', tone: 'warn', icon: 'alert' },
          { label: 'AMOUNT', value: '500 → 900', tone: 'fault', icon: 'zap' },
          { label: 'HASH CHECK', value: 'ไม่ตรง!', tone: 'fault', icon: 'shield' },
          { label: 'HTTP STATUS', value: '409 / 422', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'hash-mismatch',
          icon: 'bolt',
          title: 'กันรีไซเคิล Key ผิดงาน',
          rows: [
            { label: 'Key เดิม + Body เดิม', value: '→ คืน 200 ของเดิม', accent: 'teal' },
            { label: 'Key เดิม + Body เปลี่ยน', value: '→ ดีด 409 / 422', accent: 'rose' },
          ],
          footnote: 'ห้ามคืน 200 ของยอด 500 ให้คำขอที่ส่ง 900 มา',
        },
      };
    }

    case 'offset_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Offset Pagination บังคับ Database อ่านแถวทิ้งทั้งหมดจนถึงหน้าที่ขอ',
        nodes: makeBaseNodes({
          userSublabel: 'GET ?page=5000',
          apiColor: 'amber',
          apiSublabel: 'LIMIT 20 OFFSET 100k',
          dbColor: 'rose',
          dbSublabel: 'สแกนทิ้ง 100,000 แถว',
          dbBadge: 'ช้า 420 ms!',
          dbBadgeTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ขอหน้า 5,000',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 0.8 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'อ่าน 100,020 → ทิ้ง 100k',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความลึกหน้า', value: '100,000', tone: 'warn', icon: 'db' },
          { label: 'แถวที่อ่าน', value: '100,020', tone: 'fault', icon: 'cpu' },
          { label: 'COMPLEXITY', value: 'O(offset)', tone: 'fault', icon: 'alert' },
          { label: 'เวลาตอบ', value: '420 ms', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'offset-cost',
          icon: 'clock',
          title: 'ทำไม Offset ช้าลงเรื่อยๆ',
          rows: [
            { label: 'หน้า 1 (OFFSET 0)', value: 'อ่าน 20 แถว (~2 ms)', accent: 'teal' },
            { label: 'หน้า 5000 (OFFSET 100k)', value: 'อ่าน 100,020 แถว!', accent: 'rose' },
          ],
          footnote: 'ยิ่งตารางใหญ่ ยิ่งหน้าลึก DB ยิ่งเหนื่อยแบบเส้นตรง',
        },
      };
    }

    case 'offset_drift': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อมีแถวใหม่แทรกเข้าหัวตาราง Offset Pagination จะทำข้อมูลซ้ำหรือหายข้ามหน้า',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'กด "หน้าถัดไป"',
            userBadge: 'เห็นรายการซ้ำ!',
            userBadgeTone: 'fault',
            apiColor: 'rose',
            dbColor: 'amber',
            dbSublabel: 'มี INSERT ใหม่ +2',
            dbBadge: 'แถวเลื่อน!',
            dbBadgeTone: 'fault',
            dbFault: true,
          }),
          {
            id: 'new-row',
            x: 625,
            y: 68,
            kind: 'doc',
            color: 'amber',
            label: 'ออเดอร์ใหม่',
            sublabel: 'แทรกหัวตาราง',
            badge: 'Row Drift!',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: 'OFFSET 20',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ได้แถวหน้า 1 ซ้ำ!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fb7185', speed: 1.1 },
          },
          {
            id: 'new-db',
            from: { x: 625, y: 148 },
            to: { x: 625, y: 202 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'ดันแถวเก่าลง',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'INSERT ใหม่', value: '+2 แถว', tone: 'warn', icon: 'db' },
          { label: 'ผลลัพธ์', value: 'แถวซ้ำ!', tone: 'fault', icon: 'alert' },
          { label: 'ถ้ามีการลบ', value: 'แถวหาย!', tone: 'fault', icon: 'zap' },
          { label: 'อาการ', value: 'Row Drift', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'drift-example',
          icon: 'pulse',
          title: 'แถวเลื่อนตอนเปลี่ยนหน้า',
          rows: [
            { label: 'ตอนอ่านหน้า 1', value: 'เห็น [A, B, C, D]', accent: 'teal' },
            { label: 'มี [X] แทรกด้านบน', value: 'ตำแหน่งทุกแถวเลื่อน +1', accent: 'amber' },
            { label: 'เปิดหน้า 2 (OFFSET 4)', value: 'เจอ [D] โผล่ซ้ำ!', accent: 'rose' },
          ],
          footnote: 'ฟีดที่มีข้อมูลใหม่ตลอดเวลาจะพังทันทีถ้าใช้ OFFSET',
        },
      };
    }

    case 'cursor_seek': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Cursor Pagination กระโดดผ่าน Index ไปตำแหน่งแถวล่าสุด อ่านคงที่แค่ 20 แถว',
        nodes: makeBaseNodes({
          userSublabel: 'GET ?cursor=...',
          userBadge: 'ไม่ซ้ำ ไม่ช้า',
          userBadgeTone: 'teal',
          apiColor: 'teal',
          apiSublabel: 'ส่ง nextCursor กลับ',
          dbColor: 'emerald',
          dbSublabel: 'Index Seek · 20 แถว',
          dbBadge: '4 ms คงที่!',
          dbBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'cursor ตำแหน่งล่าสุด',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Index Seek 20 แถว',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'แถวที่อ่าน', value: '20 แถว', tone: 'hit', icon: 'db' },
          { label: 'COMPLEXITY', value: 'O(log n)', tone: 'hit', icon: 'zap' },
          { label: 'เวลาตอบ', value: '4 ms คงที่', tone: 'hit', icon: 'clock' },
          { label: 'ROW DRIFT', value: 'ไม่มี!', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'cursor-vs-offset',
          icon: 'bolt',
          title: 'เทียบที่ 100,000 แถว',
          rows: [
            { label: 'Offset', value: '420 ms · อ่าน 100,020', accent: 'rose' },
            { label: 'Cursor (Keyset)', value: '4 ms · อ่าน 20 แถว', accent: 'teal' },
          ],
          footnote: 'แลกกับการกระโดดไปหน้าเลขสุ่มอย่าง "หน้า 47" ไม่ได้',
        },
      };
    }

    case 'tie_breaker': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Composite Tie-Breaker (created_at, id) พร้อม Index ป้องกันแถวหายเมื่อเวลาชนกัน',
        nodes: [
          ...makeBaseNodes({
            apiColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'INDEX (created_at, id)',
            dbBadge: 'ไม่ข้ามแถว!',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'index-tree',
            x: 625,
            y: 68,
            kind: 'tree',
            color: 'emerald',
            label: 'Composite Index',
            sublabel: '(created_at, id)',
            badge: 'Tie-Breaker',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: '($ts, $id)',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'WHERE (ts,id) < (...)',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'db-idx',
            from: { x: 625, y: 202 },
            to: { x: 625, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'Seek ตรงลำดับ',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TIE-BREAKER', value: '(ts, id)', tone: 'hit', icon: 'shield' },
          { label: 'TIMESTAMP ชน', value: 'ไม่หาย!', tone: 'hit', icon: 'db' },
          { label: 'INDEX', value: 'ตรง ORDER BY', tone: 'hit', icon: 'zap' },
          { label: 'เวลาตอบ', value: '4 ms', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'tie-breaker-why',
          icon: 'shield',
          title: 'ทำไมต้องพ่วง id',
          rows: [
            { label: 'แค่ created_at < $ts', value: 'แถวเวลาเดียวกันหาย!', accent: 'rose' },
            { label: '(created_at, id) < ...', value: 'เรียงขาดทุกแถว 100%', accent: 'teal' },
          ],
          footnote: 'อย่าลืมสร้าง Index เรียงตรงกับ ORDER BY DESC',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'Keyset Pagination ที่ถูกต้องด้วย Composite Tie-Breaker + Index',
          code: `CREATE INDEX idx_orders_feed ON orders (created_at DESC, id DESC);

SELECT id, created_at, total
FROM orders
WHERE (created_at, id) < ($cursor_ts, $cursor_id)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
        },
      };
    }

    case 'error_contract': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ออกแบบ Error Contract มาตรฐานเพื่อให้ Client แยกออกว่าอะไร Retry ได้หรือไม่ได้',
        nodes: makeBaseNodes({
          userSublabel: 'อ่าน code อัตโนมัติ',
          userBadge: 'Retry ถูกตัว',
          userBadgeTone: 'teal',
          apiColor: 'violet',
          apiLabel: 'API Contract',
          apiSublabel: 'status + code + detail',
          apiBadge: 'RFC 9457',
          apiBadgeTone: 'violet',
          dbColor: 'emerald',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            label: '409 / 422 / 503',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: '409 / 422', value: 'ห้าม Retry', tone: 'warn', icon: 'alert' },
          { label: '503 / 429', value: 'Retry ได้', tone: 'hit', icon: 'zap' },
          { label: 'FORMAT', value: 'RFC 9457', tone: 'flow', icon: 'shield' },
          { label: 'ERROR CODE', value: 'คงที่', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'error-rules',
          icon: 'flag',
          title: 'คืน Error ให้โค้ดอ่านง่าย',
          rows: [
            { label: '409 CONFLICT', value: 'Key ซ้ำแต่ Body ต่าง', accent: 'rose' },
            { label: '422 UNPROCESSABLE', value: 'ข้อมูลผิดเงื่อนไข', accent: 'amber' },
            { label: '503 / Timeout', value: 'Retry ด้วย Key เดิม', accent: 'teal' },
          ],
          footnote: 'อย่าส่ง HTTP 200 พร้อม { ok: false }',
        },
        codeSnippet: {
          language: 'json',
          caption: 'ตัวอย่าง Error Contract แบบ machine-readable (RFC 9457)',
          code: `{
  "type": "https://api.example.com/errors/idempotency-mismatch",
  "title": "Idempotency key reused with different payload",
  "status": 409,
  "code": "IDEMPOTENCY_PAYLOAD_MISMATCH",
  "retryable": false
}`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปสถาปัตยกรรม API ที่ทนต่อการ Retry และการแบ่งหน้าขนาดใหญ่',
        nodes: [
          ...makeBaseNodes({
            apiColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'UNIQUE + (ts, id)',
            dbBadge: 'ปลอดภัย & เร็ว',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'shield',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'Idempotent API',
            sublabel: 'Key + Hash + Contract',
            badge: 'Production Ready',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'api-shield',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'การตัดซ้ำ', value: '0%', tone: 'hit', icon: 'shield' },
          { label: 'ล็อกระดับ', value: 'DB UNIQUE', tone: 'hit', icon: 'db' },
          { label: 'CURSOR', value: '4 ms คงที่', tone: 'hit', icon: 'clock' },
          { label: 'ROW DRIFT', value: 'ไม่มี!', tone: 'hit', icon: 'zap' },
        ],
      };
    }
  }
}
