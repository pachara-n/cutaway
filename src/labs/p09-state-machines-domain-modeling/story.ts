import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeOrderDb(opts?: {
  color?: DioramaNodeSpec['color'];
  sublabel?: string;
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
  metaSlots?: string[];
}): DioramaNodeSpec {
  return {
    id: 'db',
    x: 620,
    y: 255,
    kind: 'database',
    color: opts?.color ?? 'blue',
    label: 'Orders DB',
    sublabel: opts?.sublabel,
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    fault: opts?.fault,
    metaSlots: opts?.metaSlots,
    visible: true,
  };
}

export function renderStateMachineStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'boolean_soup': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตารางออเดอร์เก็บสถานะด้วยคอลัมน์ boolean แยกกันหลายตัว',
        nodes: [
          {
            id: 'app',
            x: 150,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'Order API',
            sublabel: 'อัปเดตทีละธง',
            visible: true,
          },
          {
            id: 'flags',
            x: 380,
            y: 225,
            kind: 'doc',
            color: 'rose',
            label: 'Boolean Soup',
            sublabel: 'แยกกัน 4–5 ตัว',
            badge: 'ปนกันได้!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['isPaid', 'isShipped', 'isCancelled'],
            visible: true,
          },
          makeOrderDb({
            color: 'rose',
            sublabel: 'isShipped=true',
            badge: 'isCancelled=true!',
            badgeTone: 'fault',
            fault: true,
          }),
        ],
        links: [
          {
            id: 'a-f',
            from: { x: 208, y: 255 },
            to: { x: 320, y: 232 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'f-d',
            from: { x: 440, y: 232 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'หลุดลง DB เฉย!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BOOLEAN', value: '5 ตัว', tone: 'fault', icon: 'alert' },
          { label: 'ชุดค่าผสม', value: '32 แบบ', tone: 'fault', icon: 'zap' },
          { label: 'สถานะจริง', value: '5 แบบ', tone: 'flow', icon: 'db' },
          { label: 'สถานะผี', value: '27 แบบ!', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'soup-note',
          icon: 'flag',
          title: 'ตัวอย่างสถานะผี',
          rows: [
            { label: 'isShipped = true', value: 'ส่งของแล้ว', accent: 'amber' },
            { label: 'isCancelled = true', value: 'แต่ยกเลิกแล้ว?!', accent: 'rose' },
          ],
          footnote: 'คอมไพเลอร์ช่วยจับบั๊กนี้ให้เราไม่ได้เลย',
        },
      };
    }

    case 'state_explosion': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จำนวนชุดค่าผสมของ boolean พุ่งขึ้นเป็น 2 ยกกำลัง N ทำให้เต็มไปด้วยสถานะที่เป็นไปไม่ได้',
        nodes: [
          {
            id: 'b2',
            x: 135,
            y: 255,
            kind: 'stack',
            color: 'blue',
            label: '2 ธง',
            sublabel: '2² = 4 แบบ',
            visible: true,
          },
          {
            id: 'b4',
            x: 375,
            y: 255,
            kind: 'stack',
            color: 'amber',
            label: '4 ธง',
            sublabel: '2⁴ = 16 แบบ',
            badge: 'เริ่มงง',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'b6',
            x: 620,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: '6 ธง',
            sublabel: '2⁶ = 64 แบบ!',
            badge: 'คุมไม่อยู่',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            label: '×4',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'l2',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            arrow: true,
            label: '×4 อีก!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สูตรโต', value: '2^N', tone: 'fault', icon: 'zap' },
          { label: '5 ธง', value: '32 แบบ', tone: 'warn', icon: 'db' },
          { label: '6 ธง', value: '64 แบบ', tone: 'fault', icon: 'alert' },
          { label: 'if-else', value: 'บวมตาม', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'explosion-note',
          icon: 'pulse',
          title: 'State Explosion',
          rows: [
            { label: 'เพิ่มธงแค่ 1 ตัว', value: '→ ชุดค่าผสม ×2', accent: 'rose' },
            { label: 'Unit Test', value: 'ไล่เขียนไม่ครบ', accent: 'amber' },
          ],
          footnote: 'ยิ่งเติมฟีเจอร์ บั๊กสถานะผียิ่งซ่อนเนียนขึ้น',
        },
      };
    }

    case 'single_status': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ยุบธงทั้งหมดเหลือคอลัมน์ status เดียว ทำให้เป็นได้แค่ 1 สถานะในหนึ่งเวลา',
        nodes: [
          {
            id: 'pending',
            x: 135,
            y: 255,
            kind: 'bucket',
            color: 'amber',
            label: 'PENDING',
            sublabel: 'รอจ่ายเงิน',
            visible: true,
          },
          {
            id: 'paid',
            x: 375,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'PAID',
            sublabel: 'จ่ายแล้ว',
            badge: '1 สถานะเท่านั้น',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'shipped',
            x: 620,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'SHIPPED',
            sublabel: 'ส่งแล้ว',
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-pa',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'PAY',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'pa-s',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            label: 'SHIP',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'คอลัมน์', value: 'status เดียว', tone: 'hit', icon: 'db' },
          { label: 'สถานะซ้อน', value: '0 แบบ', tone: 'hit', icon: 'shield' },
          { label: 'โมเดล', value: 'FSM', tone: 'flow', icon: 'cpu' },
          { label: 'อ่านง่าย', value: 'มาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'fsm-single-note',
          icon: 'shield',
          title: 'Finite State Machine',
          rows: [
            { label: 'ก่อนแก้', value: '5 boolean (32 แบบ)', accent: 'rose' },
            { label: 'หลังแก้', value: '1 status (4 แบบ)', accent: 'teal' },
          ],
          footnote: 'อยู่ได้ทีละ 1 สถานะ ไม่มีทางเป็นทั้งส่งแล้วและยกเลิก',
        },
      };
    }

    case 'transition_table': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตาราง Whitelist Transition ปฏิเสธคำสั่ง CANCEL หลังออเดอร์ส่งของแล้วด้วย 409',
        nodes: [
          {
            id: 'shipped',
            x: 150,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'SHIPPED',
            sublabel: 'สถานะปัจจุบัน',
            visible: true,
          },
          {
            id: 'guard',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Transition Table',
            sublabel: 'Whitelist กฎ',
            badge: 'บล็อกข้ามขั้น!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'cancel',
            x: 620,
            y: 255,
            kind: 'bucket',
            color: 'rose',
            label: 'CANCELLED',
            sublabel: 'ไม่อนุญาต!',
            badge: '409 Conflict',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 's-g',
            from: { x: 208, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            label: 'สั่ง CANCEL?',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'g-c',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: '✕ ดีด 409',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กฎเปลี่ยน', value: 'Whitelist', tone: 'hit', icon: 'shield' },
          { label: 'ข้ามขั้น', value: '409', tone: 'hit', icon: 'zap' },
          { label: 'สถานะผี', value: '0', tone: 'hit', icon: 'db' },
          { label: 'ปลอดภัย', value: 'สูง', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'table-note',
          icon: 'shield',
          title: 'ตารางอนุญาต',
          rows: [
            { label: 'PENDING →', value: 'PAID | CANCELLED', accent: 'teal' },
            { label: 'PAID →', value: 'SHIPPED | CANCELLED', accent: 'teal' },
            { label: 'SHIPPED →', value: 'DELIVERED เท่านั้น', accent: 'amber' },
          ],
          footnote: 'เส้นทางไหนไม่อยู่ในตาราง = ปฏิเสธทันที',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Whitelist Transition Table: อ่านง่ายกว่า if-else ยาวๆ และคุมเส้นทางครบ',
          code: `const TRANSITIONS: Record<Status, readonly Status[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};`,
        },
      };
    }

    case 'discriminated_union': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Discriminated Union ผูกฟิลด์เฉพาะของแต่ละสถานะไว้ตั้งแต่ตอนคอมไพล์',
        nodes: [
          {
            id: 'pending',
            x: 135,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'PENDING',
            sublabel: 'มี expiresAt',
            metaSlots: ['status: PENDING', 'expiresAt: Date'],
            visible: true,
          },
          {
            id: 'shipped',
            x: 375,
            y: 255,
            kind: 'doc',
            color: 'emerald',
            label: 'SHIPPED',
            sublabel: 'บังคับ trackingNo',
            badge: 'ห้ามเป็น null!',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['status: SHIPPED', 'trackingNo: string'],
            visible: true,
          },
          {
            id: 'compiler',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: 'TypeScript',
            sublabel: 'ตรวจตอนคอมไพล์',
            badge: 'จับได้ก่อนรัน',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-s',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 's-c',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TYPE CHECK', value: 'Compile', tone: 'hit', icon: 'shield' },
          { label: 'NULL BUG', value: 'ลดฮวบ', tone: 'hit', icon: 'zap' },
          { label: 'ฟิลด์เฉพาะ', value: 'ผูกติด', tone: 'flow', icon: 'db' },
          { label: 'RUNTIME', value: 'เบาใจ', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'union-note',
          icon: 'shield',
          title: 'Illegal = เขียนไม่ได้',
          rows: [
            { label: 'PENDING', value: 'มีแค่ expiresAt', accent: 'amber' },
            { label: 'SHIPPED', value: 'บังคับมี trackingNo', accent: 'teal' },
          ],
          footnote: 'SHIPPED แต่ไม่มีเลขพัสดุจะคอมไพล์ไม่ผ่านเลย',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Discriminated Union: ทำให้สถานะที่ผิดกฎเขียนขึ้นมาไม่ได้ตั้งแต่ต้น',
          code: `type Order =
  | { status: 'PENDING'; expiresAt: Date }
  | { status: 'PAID'; paidAt: Date }
  | { status: 'SHIPPED'; trackingNo: string } // ห้ามลืมเลขพัสดุ
  | { status: 'CANCELLED'; reason: string };`,
        },
      };
    }

    case 'never_check': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Exhaustiveness Check ด้วย type never บังคับให้คอมไพเลอร์เตือนทุก switch ที่ลืมรองรับสถานะใหม่',
        nodes: [
          {
            id: 'newstate',
            x: 150,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: 'เพิ่มสถานะใหม่',
            sublabel: 'REFUNDED',
            visible: true,
          },
          {
            id: 'switch',
            x: 375,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'switch (status)',
            sublabel: 'ลืมใส่ case!',
            badge: 'default: never',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'err',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Compiler ฟ้อง!',
            sublabel: 'ชี้บรรทัดที่ลืมแก้',
            badge: 'ไม่หลุดขึ้น Prod',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'n-s',
            from: { x: 208, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 's-e',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ตัวช่วย', value: 'never', tone: 'flow', icon: 'shield' },
          { label: 'ลืม CASE', value: 'ฟ้องทันที', tone: 'hit', icon: 'zap' },
          { label: 'REFACTOR', value: 'มั่นใจ', tone: 'hit', icon: 'cpu' },
          { label: 'BUG หลุด', value: '0', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'never-note',
          icon: 'bolt',
          title: 'Exhaustiveness Check',
          rows: [
            { label: 'เพิ่ม REFUNDED', value: 'ในอนาคต', accent: 'violet' },
            { label: 'switch ที่ลืมแก้', value: '→ แดงตอน build', accent: 'teal' },
          ],
          footnote: 'ให้คอมไพเลอร์ช่วยไล่เช็กแทนความจำคน',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ใส่ assertNever ใน default: ลืมเคสเมื่อไร TypeScript ฟ้องทันที',
          code: `function assertNever(x: never): never {
  throw new Error(\`Unhandled status: \${String(x)}\`);
}
switch (order.status) {
  case 'PENDING': return 'รอชำระ';
  case 'PAID': return 'ชำระแล้ว';
  case 'SHIPPED': return \`ส่งแล้ว \${order.trackingNo}\`;
  case 'CANCELLED': return 'ยกเลิกแล้ว';
  default: return assertNever(order); // ลืมเคสใหม่เมื่อไร = Compile Error
}`,
        },
      };
    }

    case 'memory_race': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สองคำขอคือ Dispatch และ Cancel วิ่งเข้ามาพร้อมกัน เห็นสถานะ PAID แล้วเขียนทับกันใน DB',
        nodes: [
          {
            id: 'staff',
            x: 135,
            y: 68,
            kind: 'laptop',
            color: 'amber',
            label: 'พนักงาน',
            sublabel: 'กด Dispatch',
            visible: true,
          },
          {
            id: 'cust',
            x: 135,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'ลูกค้า',
            sublabel: 'กด Cancel',
            visible: true,
          },
          {
            id: 'api',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'Order API',
            sublabel: 'SELECT เห็น PAID คู่',
            badge: 'ทับกัน!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          makeOrderDb({
            color: 'rose',
            sublabel: 'ส่งของ + คืนเงิน!',
            badge: 'Race Condition!',
            badgeTone: 'fault',
            fault: true,
          }),
        ],
        links: [
          {
            id: 'st-a',
            from: { x: 175, y: 118 },
            to: { x: 332, y: 215 },
            visible: true,
            color: 'amber',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.4 },
          },
          {
            id: 'cu-a',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'a-d',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ทั้งคู่ชนะ!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'RACE', value: 'เกิดได้!', tone: 'fault', icon: 'alert' },
          { label: 'FSM ในโค้ด', value: 'ไม่พอ', tone: 'warn', icon: 'cpu' },
          { label: 'ผลลัพธ์', value: 'ส่ง+คืนเงิน', tone: 'fault', icon: 'zap' },
          { label: 'ความเสียหาย', value: 'เสียของ', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'race-note',
          icon: 'bolt',
          title: 'กับดัก SELECT แล้ว UPDATE',
          rows: [
            { label: 'พนักงาน SELECT', value: 'เห็น PAID ✓', accent: 'amber' },
            { label: 'ลูกค้า SELECT', value: 'เห็น PAID ✓', accent: 'rose' },
          ],
          footnote: 'แค่เช็ก if ในหน่วยความจำกันสองคำขอวิ่งชนไม่ได้',
        },
      };
    }

    case 'atomic_cas': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Atomic Compare-And-Swap ใน SQL ให้ชนะได้แค่คำขอเดียว ส่วนอีกเส้นได้ 409',
        nodes: [
          {
            id: 'staff',
            x: 135,
            y: 68,
            kind: 'laptop',
            color: 'teal',
            label: 'Dispatch',
            sublabel: 'เข้าก่อน 1 ms',
            badge: 'ชนะ (row=1)',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'cust',
            x: 135,
            y: 255,
            kind: 'laptop',
            color: 'amber',
            label: 'Cancel',
            sublabel: 'เข้าตาม 1 ms',
            badge: '409 Conflict',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'db',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Atomic SQL',
            sublabel: 'WHERE status=PAID',
            badge: 'ชนะได้แค่ 1',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          makeOrderDb({
            color: 'emerald',
            sublabel: 'status = SHIPPED',
            badge: 'ข้อมูลตรง 100%',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'st-db',
            from: { x: 175, y: 118 },
            to: { x: 332, y: 215 },
            visible: true,
            color: 'emerald',
            label: 'rowCount = 1',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'cu-db',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'rowCount = 0',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 0.9 },
          },
          {
            id: 's-o',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'RACE', value: 'ปิดขาด', tone: 'hit', icon: 'shield' },
          { label: 'ผู้ชนะ', value: '1 เส้น', tone: 'hit', icon: 'zap' },
          { label: 'ผู้แพ้', value: '409', tone: 'flow', icon: 'clock' },
          { label: 'ATOMIC', value: '100%', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'cas-note',
          icon: 'shield',
          title: 'Compare-And-Swap',
          rows: [
            { label: 'Dispatch', value: 'rowCount = 1 (สำเร็จ)', accent: 'teal' },
            { label: 'Cancel', value: 'rowCount = 0 (ดีด 409)', accent: 'amber' },
          ],
          footnote: 'บังคับเงื่อนไขสถานะเดิมไว้ใน WHERE ของ SQL เสมอ',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'Atomic Transition: เงื่อนไข status อยู่ใน WHERE และเช็ก rowCount === 1',
          code: `UPDATE orders
SET status = 'SHIPPED', tracking_no = $2
WHERE id = $1 AND status = 'PAID'; -- ถ้าไม่ใช่ PAID แล้วจะได้ 0 แถว`,
        },
      };
    }

    case 'terminal_states': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Terminal State อย่าง DELIVERED และ CANCELLED ไม่มีทางออกไปยังสถานะอื่นได้อีก',
        nodes: [
          {
            id: 'ship',
            x: 145,
            y: 255,
            kind: 'bucket',
            color: 'blue',
            label: 'SHIPPED',
            sublabel: 'ระหว่างทาง',
            visible: true,
          },
          {
            id: 'delivered',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'DELIVERED',
            sublabel: 'Terminal State',
            badge: 'จบวงจร',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'cancelled',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'slate',
            label: 'CANCELLED',
            sublabel: 'Terminal State',
            badge: 'ห้ามย้อนกลับ',
            badgeTone: 'neutral',
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Audit Log',
            sublabel: 'เก็บประวัติแยก',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-del',
            from: { x: 185, y: 215 },
            to: { x: 332, y: 120 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'del-db',
            from: { x: 420, y: 120 },
            to: { x: 580, y: 215 },
            visible: true,
            color: 'teal',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.7 },
          },
          {
            id: 'c-db',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TERMINAL', value: 'ล็อกถาวร', tone: 'hit', icon: 'shield' },
          { label: 'ย้อนสถานะ', value: 'ไม่ได้', tone: 'hit', icon: 'zap' },
          { label: 'AUDIT LOG', value: 'ครบ', tone: 'flow', icon: 'db' },
          { label: 'rowCount', value: 'เช็กเสมอ', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'terminal-note',
          icon: 'clock',
          title: 'สถานะปลายทาง',
          rows: [
            { label: 'DELIVERED / CANCELLED', value: 'ไม่มีทางออกต่อ', accent: 'teal' },
            { label: 'ถ้าต้องคืนเงินภายหลัง', value: 'สร้าง Event ใหม่', accent: 'violet' },
          ],
          footnote: 'ห้ามแอบแก้ย้อนหลังทับสถานะเดิม เก็บประวัติให้ไล่ตรวจได้',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป Finite State Machine, Discriminated Union และ Atomic SQL Transition',
        nodes: [
          {
            id: 'fsm',
            x: 140,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'FSM',
            sublabel: 'Whitelist กฎ',
            visible: true,
          },
          {
            id: 'union',
            x: 375,
            y: 68,
            kind: 'doc',
            color: 'violet',
            label: 'Union + never',
            sublabel: 'จับตอนคอมไพล์',
            badge: 'Compile-time',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'cas',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Atomic CAS',
            sublabel: 'WHERE status=...',
            badge: 'กัน Race',
            badgeTone: 'teal',
            visible: true,
          },
          makeOrderDb({
            color: 'emerald',
            sublabel: '0 สถานะผี',
            badge: 'ปลอดภัย 100%',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'f-c',
            from: { x: 196, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'u-c',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.8 },
          },
          {
            id: 'c-d',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สถานะผี', value: '0 แบบ', tone: 'hit', icon: 'shield' },
          { label: 'TYPE SAFE', value: 'never', tone: 'flow', icon: 'cpu' },
          { label: 'RACE', value: 'Atomic CAS', tone: 'hit', icon: 'zap' },
          { label: 'ข้ามขั้น', value: '409', tone: 'hit', icon: 'db' },
        ],
      };
    }
  }
}
