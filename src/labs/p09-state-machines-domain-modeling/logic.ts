import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

export type FsmMode =
  | 'boolean_soup'
  | 'explicit_fsm'
  | 'discriminated_union'
  | 'atomic_transition';

export interface FsmSimParams {
  mode: FsmMode;
  sliderValue: number; // Number of boolean flags (2..6) -> 2^N combos
  toggleOn: boolean; // Toggle: Simulate illegal event / concurrent race!
  stepIdx: number;
}

export function simulateStateMachine({
  mode,
  sliderValue,
  toggleOn: badEvent,
}: FsmSimParams): StudioSimOutput {
  const flags = Math.max(2, Math.min(6, sliderValue || 4));
  const totalCombos = Math.pow(2, flags);
  const validStates = Math.min(totalCombos, flags + 1);
  const illegalCombos = Math.max(0, totalCombos - validStates);

  if (mode === 'boolean_soup') {
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพปัญหา Boolean Flags Soup ที่เปิดช่องให้เกิดสถานะที่เป็นไปไม่ได้',
      nodes: [
        {
          id: 'flags',
          x: 135,
          y: 230,
          kind: 'doc',
          color: 'rose',
          label: `กอง Boolean ${flags} ตัว`,
          sublabel: 'isPaid, isShipped, isCancelled...',
          badge: `${totalCombos} แบบ (2^${flags})!`,
          badgeTone: 'fault',
          metaSlots: ['paid:T', 'cancel:T'],
          visible: true,
          fault: true,
        },
        {
          id: 'bug',
          x: 410,
          y: 230,
          kind: 'cpu',
          color: 'rose',
          label: 'สถานะผี (Illegal State!)',
          sublabel: badEvent ? 'จ่ายแล้ว + ยกเลิกแล้ว + กำลังส่ง!' : `มีสถานะเพี้ยนซ่อน ${illegalCombos} แบบ`,
          badge: badEvent ? 'บั๊กโผล่ Production!' : 'TypeScript เตือนไม่ได้',
          badgeTone: 'fault',
          metaSlots: ['SHIPPED', 'CANCEL!'],
          visible: true,
          fault: true,
        },
        {
          id: 'db',
          x: 665,
          y: 230,
          kind: 'database',
          color: 'rose',
          label: 'Orders Table (เพี้ยน!)',
          sublabel: 'ลูกค้าได้ทั้งของและเงินคืน!',
          badge: 'ข้อมูลขัดแย้งกันเอง',
          badgeTone: 'fault',
          visible: true,
          fault: true,
        },
      ],
      links: [
        {
          id: 'f-b',
          from: { x: 198, y: 230 },
          to: { x: 348, y: 230 },
          visible: true,
          color: 'rose',
          label: 'flag อิสระต่อกัน',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
        {
          id: 'b-db',
          from: { x: 472, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: 'rose',
          label: 'เซฟสถานะประหลาดลง DB!',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'จำนวน Flags', value: `${flags} ตัว`, tone: 'warn' },
        { label: 'สถานะทั้งหมด', value: `${totalCombos} แบบ`, tone: 'fault' },
        { label: 'สถานะผี', value: `${illegalCombos} แบบ!`, tone: 'fault' },
        { label: 'การกันผิด', value: 'ต้องจำ if เอง', tone: 'fault' },
      ],
      captionTh: `Boolean Soup: มีธงแค่ ${flags} ตัวก็เกิดชุดค่าผสมถึง ${totalCombos} แบบ โดยเป็น "สถานะที่เป็นไปไม่ได้" ถึง ${illegalCombos} แบบ (เช่น isShipped=true และ isCancelled=true พร้อมกัน) ซึ่งคอมไพเลอร์ช่วยเตือนไม่ได้เลย!`,
      codeSnippet: {
        language: 'ts',
        caption: 'กับดัก Boolean Flags: แทนสถานะประหลาดได้อย่างถูกไวยากรณ์!',
        code: `// สถานะนี้ไม่ควรมีอยู่จริง แต่โค้ดนี้คอมไพล์ผ่านฉลุย!
const order = {
  isPaid: false,
  isShipped: true,   // ยังไม่จ่ายแต่ส่งของแล้ว?!
  isCancelled: true, // แถมยกเลิกไปแล้วด้วย?!
};`,
      },
    };
  }

  if (mode === 'explicit_fsm') {
    const blocked = badEvent;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ Finite State Machine (FSM) ที่กำหนดสถานะและเส้นทางเปลี่ยนสถานะที่อนุญาตไว้ชัดเจน',
      nodes: [
        {
          id: 'pending',
          x: 115,
          y: 230,
          kind: 'doc',
          color: 'blue',
          label: 'PENDING',
          sublabel: 'รอชำระเงิน',
          badge: 'Start',
          badgeTone: 'neutral',
          metaSlots: ['PENDING'],
          visible: true,
        },
        {
          id: 'paid',
          x: 345,
          y: 145,
          kind: 'shield',
          color: 'teal',
          label: 'PAID',
          sublabel: 'ชำระแล้ว -> ส่งได้',
          badge: 'Valid Next',
          badgeTone: 'teal',
          metaSlots: ['PAID'],
          visible: true,
          highlight: !blocked,
        },
        {
          id: 'shipped',
          x: 635,
          y: 145,
          kind: 'server',
          color: blocked ? 'rose' : 'emerald',
          label: 'SHIPPED',
          sublabel: blocked ? 'ห้าม CANCEL หลังส่ง!' : 'กำลังจัดส่ง',
          badge: blocked ? '409 บล็อกข้ามขั้น!' : 'Terminal / Next',
          badgeTone: blocked ? 'fault' : 'teal',
          metaSlots: blocked ? ['REJECT!', '409'] : ['SHIPPED'],
          visible: true,
          fault: blocked,
          highlight: !blocked,
        },
        {
          id: 'cancelled',
          x: 485,
          y: 320,
          kind: 'bucket',
          color: blocked ? 'rose' : 'amber',
          label: 'CANCELLED',
          sublabel: 'ยกเลิกได้เฉพาะก่อนส่ง',
          badge: blocked ? 'เส้นทางต้องห้าม!' : 'Terminal State',
          badgeTone: blocked ? 'fault' : 'amber',
          metaSlots: ['CANCEL'],
          visible: true,
        },
      ],
      links: [
        {
          id: 'p-paid',
          from: { x: 175, y: 205 },
          to: { x: 282, y: 158 },
          visible: true,
          color: 'teal',
          label: 'PAY_OK',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'paid-ship',
          from: { x: 408, y: 145 },
          to: { x: 572, y: 145 },
          visible: true,
          color: 'emerald',
          label: 'DISPATCH',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#34d399' },
        },
        {
          id: 'p-cancel',
          from: { x: 175, y: 255 },
          to: { x: 422, y: 312 },
          visible: true,
          color: 'amber',
          label: 'CANCEL (อนุญาต)',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'ship-cancel',
          from: { x: 602, y: 195 },
          to: { x: 525, y: 275 },
          visible: true,
          color: blocked ? 'rose' : 'slate',
          dashed: true,
          label: blocked ? 'X ไม่อนุญาต CANCEL!' : 'ไม่มีเส้นทาง',
          labelTone: blocked ? 'fault' : 'neutral',
          fault: blocked,
          packet: { mode: 'none' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'จำนวนสถานะ', value: '4 สถานะชัด', tone: 'hit' },
        { label: 'สถานะซ้อนกัน', value: '0 แบบ!', tone: 'hit' },
        { label: 'กดข้ามขั้น', value: blocked ? 'ดีด 409 ทันที' : 'ตรวจ Transition', tone: blocked ? 'warn' : 'hit' },
        { label: 'กฎเปลี่ยนค่า', value: 'Whitelist ชัด', tone: 'hit' },
      ],
      captionTh: blocked
        ? 'Finite State Machine (FSM): มีสถานะเดียวในหนึ่งเวลาและมีตาราง Transition ชัดเจน! เมื่อมีคำขอสั่ง CANCEL ออเดอร์ที่อยู่สถานะ SHIPPED ระบบดีด 409 Invalid Transition ทันที!'
        : 'Finite State Machine แทนที่กอง boolean ด้วยสถานะเดียวที่ชัดเจน (PENDING -> PAID -> SHIPPED) พร้อมระบุว่าจากแต่ละสถานะรับ Event อะไรได้บ้าง',
      codeSnippet: {
        language: 'ts',
        caption: 'Transition Table แบบ Whitelist: อนุญาตเฉพาะเส้นทางที่ถูกต้อง',
        code: `const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['SHIPPED', 'REFUNDED'],
  SHIPPED: ['DELIVERED'], // ไม่อนุญาตให้ย้อนไป CANCELLED!
  CANCELLED: [],
};`,
      },
    };
  }

  if (mode === 'discriminated_union') {
    const typeErrorCaught = badEvent;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ Discriminated Union ที่ผูกข้อมูลเฉพาะสถานะเพื่อทำให้ Illegal States Unrepresentable',
      nodes: [
        {
          id: 'pending',
          x: 130,
          y: 145,
          kind: 'doc',
          color: 'blue',
          label: "status: 'PENDING'",
          sublabel: '{ expiresAt: Date }',
          badge: 'ไม่มี trackingNo',
          badgeTone: 'neutral',
          metaSlots: ['PENDING', 'expAt'],
          visible: true,
        },
        {
          id: 'shipped',
          x: 130,
          y: 315,
          kind: 'doc',
          color: 'emerald',
          label: "status: 'SHIPPED'",
          sublabel: '{ trackingNo: string }',
          badge: 'บังคับมี trackingNo!',
          badgeTone: 'teal',
          metaSlots: ['SHIPPED', 'trackNo'],
          visible: true,
        },
        {
          id: 'compiler',
          x: 420,
          y: 230,
          kind: 'shield',
          color: typeErrorCaught ? 'amber' : 'teal',
          label: 'Type Checker (Compile-time)',
          sublabel: typeErrorCaught ? 'ดักตั้งแต่ก่อนรันโค้ด!' : 'Discriminated Union',
          badge: typeErrorCaught ? 'Compile Error จับได้!' : '0 Illegal States',
          badgeTone: typeErrorCaught ? 'amber' : 'teal',
          metaSlots: typeErrorCaught ? ['TS ERR!', 'CAUGHT'] : ['EXHAUST', 'SAFE'],
          visible: true,
          highlight: true,
        },
        {
          id: 'prod',
          x: 670,
          y: 230,
          kind: 'server',
          color: 'teal',
          label: 'Production Runtime',
          sublabel: 'ไม่มี null trackingNo!',
          badge: 'Unrepresentable!',
          badgeTone: 'teal',
          visible: true,
        },
      ],
      links: [
        {
          id: 'p-c',
          from: { x: 192, y: 158 },
          to: { x: 358, y: 215 },
          visible: true,
          color: 'blue',
          label: 'ห้ามอ่าน trackingNo',
          labelTone: 'neutral',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
        {
          id: 's-c',
          from: { x: 192, y: 302 },
          to: { x: 358, y: 245 },
          visible: true,
          color: 'emerald',
          label: 'การันตีมี trackingNo',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#34d399' },
        },
        {
          id: 'c-p',
          from: { x: 482, y: 230 },
          to: { x: 608, y: 230 },
          visible: true,
          color: 'teal',
          label: 'Exhaustive switch + never',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'สถานะผี', value: '0 แบบ!', tone: 'hit' },
        { label: 'จับบั๊กตอน', value: 'Compile-time', tone: 'hit' },
        { label: 'ฟิลด์เฉพาะ', value: 'ผูกตาม Variant', tone: 'hit' },
        { label: 'เช็กครบเคส', value: 'never เตือน!', tone: 'hit' },
      ],
      captionTh: 'Make Illegal States Unrepresentable: ใช้ Discriminated Union ผูกข้อมูลเฉพาะของแต่ละสถานะ เช่น สถานะ SHIPPED บังคับต้องมี trackingNo ส่วน PENDING ไม่มีทางอ่าน trackingNo ได้ — จับบั๊กตั้งแต่ตอนคอมไพล์ก่อนขึ้นเว็บ!',
      codeSnippet: {
        language: 'ts',
        caption: 'Discriminated Union ใน TypeScript ผูกฟิลด์ให้ตรงกับสถานะจริง 100%',
        code: `type Order =
  | { status: 'PENDING'; expiresAt: Date }
  | { status: 'PAID'; paidAt: Date; receiptId: string }
  | { status: 'SHIPPED'; paidAt: Date; trackingNo: string }
  | { status: 'CANCELLED'; reason: string };
// ไม่มีทางสร้าง Order ที่ SHIPPED แต่ไม่มี trackingNo ได้เลย!`,
      },
    };
  }

  // atomic_transition
  const raceActive = badEvent;
  const scene: DioramaSceneSpec = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ Atomic State Transition (Compare-And-Swap) ในฐานข้อมูลกัน Race Condition',
    nodes: [
      {
        id: 'reqA',
        x: 120,
        y: 145,
        kind: 'laptop',
        color: 'teal',
        label: 'Worker ส่งของ (DISPATCH)',
        sublabel: 'WHERE status = PAID',
        badge: 'ชนะ -> SHIPPED!',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'reqB',
        x: 120,
        y: 315,
        kind: 'laptop',
        color: raceActive ? 'rose' : 'amber',
        label: 'ลูกค้ากดยกเลิก (CANCEL)',
        sublabel: 'WHERE status = PAID',
        badge: raceActive ? 'rowCount=0 -> 409!' : 'วิ่งชนพร้อมกัน!',
        badgeTone: raceActive ? 'amber' : 'neutral',
        visible: true,
      },
      {
        id: 'guard',
        x: 410,
        y: 230,
        kind: 'key',
        color: 'teal',
        label: 'Atomic CAS Guard (DB)',
        sublabel: 'SET status=... WHERE status=PAID',
        badge: 'ชนะได้แค่ 1 เส้น!',
        badgeTone: 'teal',
        metaSlots: ['CAS', 'ATOMIC'],
        visible: true,
        highlight: true,
      },
      {
        id: 'db',
        x: 665,
        y: 230,
        kind: 'database',
        color: 'emerald',
        label: 'Orders DB (สะอาด 100%)',
        sublabel: 'status = SHIPPED เท่านั้น',
        badge: 'ไม่เกิดทั้งส่งทั้งคืนเงิน!',
        badgeTone: 'teal',
        metaSlots: ['SHIPPED', '1 WINNER'],
        visible: true,
      },
    ],
    links: [
      {
        id: 'a-g',
        from: { x: 182, y: 158 },
        to: { x: 348, y: 215 },
        visible: true,
        color: 'teal',
        label: '1. UPDATE (rowCount=1)',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf' },
      },
      {
        id: 'b-g',
        from: { x: 182, y: 302 },
        to: { x: 348, y: 245 },
        visible: true,
        color: raceActive ? 'rose' : 'amber',
        label: '2. UPDATE (rowCount=0 -> 409)',
        labelTone: raceActive ? 'fault' : 'amber',
        packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fbbf24' },
      },
      {
        id: 'g-db',
        from: { x: 472, y: 230 },
        to: { x: 602, y: 230 },
        visible: true,
        color: 'emerald',
        label: 'Commit เดียวที่ถูกต้อง',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#34d399' },
      },
    ],
  };

  return {
    scene,
    hud: [
      { label: 'คำขอวิ่งชน', value: '2 เส้นพร้อมกัน', tone: 'warn' },
      { label: 'คำสั่งที่ชนะ', value: '1 เส้นเท่านั้น', tone: 'hit' },
      { label: 'คำสั่งที่แพ้', value: '409 Conflict', tone: 'warn' },
      { label: 'ผลใน DB', value: 'Atomic 100%', tone: 'hit' },
    ],
    captionTh: 'Atomic State Transition (Compare-And-Swap): แค่เช็ก FSM ใน Node.js ยังไม่พอกัน Race Condition! ต้องบังคับเงื่อนไขสถานะเดิมในคำสั่ง UPDATE ... WHERE status = \'PAID\' ระดับฐานข้อมูลด้วย เพื่อให้ชนะได้แค่เส้นเดียว!',
    codeSnippet: {
      language: 'sql',
      caption: 'บังคับ Atomic State Transition ใน DB ด้วยเงื่อนไข WHERE สถานะเดิม',
      code: `UPDATE orders
SET status = 'CANCELLED', cancelled_at = NOW()
WHERE id = $1 AND status = 'PAID'
RETURNING id;
-- ถ้าไม่คืนแถว (rowCount === 0) แปลว่าโดนเปลี่ยนเป็น SHIPPED ไปแล้ว -> ตอบ 409 Conflict!`,
    },
  };
}
