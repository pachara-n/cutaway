import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeCallerNodes(opts?: {
  billingBadge?: string;
  billingTone?: DioramaNodeSpec['badgeTone'];
  shippingBadge?: string;
  shippingTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'checkout',
      x: 135,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'Checkout',
      sublabel: 'หน้าจ่ายเงิน',
      visible: true,
    },
    {
      id: 'billing',
      x: 135,
      y: 68,
      kind: 'doc',
      color: opts?.fault ? 'rose' : 'violet',
      label: 'Billing',
      sublabel: 'ออกใบเสร็จ',
      badge: opts?.billingBadge,
      badgeTone: opts?.billingTone,
      fault: opts?.fault,
      visible: true,
    },
    {
      id: 'shipping',
      x: 625,
      y: 68,
      kind: 'queue',
      color: opts?.fault ? 'rose' : 'amber',
      label: 'Shipping',
      sublabel: 'จัดส่งสินค้า',
      badge: opts?.shippingBadge,
      badgeTone: opts?.shippingTone,
      fault: opts?.fault,
      visible: true,
    },
  ];
}

export function renderModularityStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'god_file': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'โค้ด SQL อีเมล และตัดบัตรเครดิตถูกยัดรวมไว้ในไฟล์ยักษ์ไฟล์เดียว',
        nodes: [
          {
            id: 'caller',
            x: 135,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'Checkout',
            sublabel: 'เรียกใช้',
            visible: true,
          },
          {
            id: 'god',
            x: 375,
            y: 220,
            kind: 'server',
            color: 'rose',
            label: 'OrderHelper.ts',
            sublabel: '3,200 บรรทัด!',
            badge: 'SQL + Mail + Pay',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['SQL Query', 'Send Email', 'Stripe Charge'],
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'Database',
            sublabel: 'ผูกติดแน่น',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-g',
            from: { x: 192, y: 255 },
            to: { x: 315, y: 228 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'g-db',
            from: { x: 435, y: 228 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            label: 'แก้เมลชนโค้ดจ่ายเงิน',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COHESION', value: 'ต่ำมาก', tone: 'fault', icon: 'alert' },
          { label: 'COUPLING', value: 'แน่นมาก', tone: 'fault', icon: 'zap' },
          { label: 'ไฟล์ที่แก้', value: '10 ไฟล์', tone: 'fault', icon: 'db' },
          { label: 'ความเสี่ยง', value: 'สูง', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'god-file-note',
          icon: 'flag',
          title: 'Low Cohesion',
          rows: [
            { label: 'SQL + อีเมล + ตัดบัตร', value: 'ปนกันหมด', accent: 'rose' },
            { label: 'อยากแก้เรื่องเดียว', value: 'เสียวพังทั้งไฟล์', accent: 'amber' },
          ],
          footnote: 'ของที่ไม่เกี่ยวกันไม่ควรอยู่บ้านเดียวกัน',
        },
      };
    }

    case 'tight_coupling': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หลายโมดูลแอบล้วงไส้ในของ OrderService ข้ามไฟล์ ทำให้แก้ตัวแปรเดียวพังลาม',
        nodes: [
          ...makeCallerNodes({
            billingBadge: 'ต้องแก้ด้วย!',
            billingTone: 'fault',
            shippingBadge: 'ต้องแก้ด้วย!',
            shippingTone: 'fault',
            fault: true,
          }),
          {
            id: 'core',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'OrderService',
            sublabel: 'เปลี่ยนชื่อฟิลด์',
            badge: 'พังลาม!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'admin',
            x: 625,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'Admin Panel',
            sublabel: 'ล้วง state ตรงๆ',
            badge: 'ต้องแก้ด้วย!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'ch-c',
            from: { x: 192, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'bi-c',
            from: { x: 175, y: 118 },
            to: { x: 332, y: 215 },
            visible: true,
            color: 'rose',
            label: 'อ่านไส้ใน',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.3 },
          },
          {
            id: 'sh-c',
            from: { x: 582, y: 118 },
            to: { x: 420, y: 215 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.3 },
          },
          {
            id: 'ad-c',
            from: { x: 568, y: 255 },
            to: { x: 432, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COHESION', value: 'ต่ำ', tone: 'fault', icon: 'alert' },
          { label: 'COUPLING', value: 'Tight', tone: 'fault', icon: 'zap' },
          { label: 'ไฟล์ที่แก้', value: '10 ไฟล์', tone: 'fault', icon: 'db' },
          { label: 'อาการ', value: 'ลามพัง', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'shotgun-surgery',
          icon: 'bolt',
          title: 'Shotgun Surgery',
          rows: [
            { label: 'เปลี่ยนชื่อฟิลด์ 1 จุด', value: '→ กระทบ 10 ไฟล์', accent: 'rose' },
            { label: 'เหตุผล', value: 'ทุกที่รู้ไส้ในกันหมด', accent: 'amber' },
          ],
          footnote: 'Tight Coupling = ดึงเส้นเดียวกระตุกทั้งบ้าน',
        },
      };
    }

    case 'premature_dry': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'โค้ดใบเสร็จกับใบคืนเงินหน้าตาคล้ายกันแค่ 2 ที่ จึงถูกรีบยุบเข้าฟังก์ชันกลางเดียวกัน',
        nodes: [
          {
            id: 'invoice',
            x: 150,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'ใบเสร็จ',
            sublabel: 'Invoice',
            visible: true,
          },
          {
            id: 'shared',
            x: 375,
            y: 68,
            kind: 'bucket',
            color: 'amber',
            label: 'processDoc()',
            sublabel: 'รีบรวบเข้าด้วยกัน',
            badge: 'ซ้ำแค่ 2 ที่',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'refund',
            x: 610,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: 'คืนเงิน',
            sublabel: 'Refund',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-s',
            from: { x: 185, y: 215 },
            to: { x: 332, y: 122 },
            visible: true,
            color: 'amber',
            label: 'ดูคล้ายกัน',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'r-s',
            from: { x: 572, y: 215 },
            to: { x: 418, y: 122 },
            visible: true,
            color: 'amber',
            label: 'เลยรีบ DRY!',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ซ้ำกี่ที่', value: '2 ที่', tone: 'warn', icon: 'db' },
          { label: 'BOOLEAN', value: '1 flag', tone: 'warn', icon: 'zap' },
          { label: 'ความเสี่ยง', value: 'เริ่มก่อตัว', tone: 'warn', icon: 'alert' },
          { label: 'สถานะ', value: 'รีบรวบ', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'premature-dry-note',
          icon: 'flag',
          title: 'คล้ายวันนี้ ≠ เหมือนวันหน้า',
          rows: [
            { label: 'วันนี้', value: 'โค้ดต่างกัน 2 บรรทัด', accent: 'amber' },
            { label: '6 เดือนหน้า', value: 'กฎภาษีแยกคนละทาง', accent: 'rose' },
          ],
          footnote: 'อย่ารีบยุบตั้งแต่เห็นซ้ำแค่ 2 ที่',
        },
      };
    }

    case 'boolean_flags': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ฟังก์ชันกลางบวมไปด้วย boolean flags หลายตัวเพราะรวบโค้ดคนละโดเมนเข้าด้วยกัน',
        nodes: [
          {
            id: 'invoice',
            x: 135,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'Invoice',
            sublabel: 'true, false, true',
            visible: true,
          },
          {
            id: 'shared',
            x: 375,
            y: 220,
            kind: 'server',
            color: 'rose',
            label: 'processDoc()',
            sublabel: 'if ซ้อน 5 ชั้น!',
            badge: 'Wrong Abstraction',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['isRefund', 'skipVat', 'useLegacy'],
            visible: true,
          },
          {
            id: 'refund',
            x: 620,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'Refund',
            sublabel: 'false, true, true',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-s',
            from: { x: 192, y: 255 },
            to: { x: 315, y: 232 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.3 },
          },
          {
            id: 'r-s',
            from: { x: 562, y: 255 },
            to: { x: 435, y: 232 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BOOLEAN', value: '6 flags', tone: 'fault', icon: 'alert' },
          { label: 'ทางแยก IF', value: 'ซ้อน 5 ชั้น', tone: 'fault', icon: 'zap' },
          { label: 'แก้ 1 เคส', value: 'เสียวพังอีกเคส', tone: 'fault', icon: 'shield' },
          { label: 'สถานะ', value: 'รวบผิด', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'wrong-abstraction-note',
          icon: 'bolt',
          title: 'สัญญาณรวบผิดที่',
          rows: [
            { label: 'isRefund / skipVat', value: 'งอกเพิ่มเรื่อยๆ', accent: 'rose' },
            { label: 'ทางแก้จริง', value: 'กล้า Inline แยกกลับ', accent: 'teal' },
          ],
          footnote: 'โค้ดซ้ำเล็กน้อยถูกกว่า Wrong Abstraction เสมอ',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'กลิ่น Wrong Abstraction: ฟังก์ชันกลางเต็มไปด้วย boolean flags',
          code: `// ❌ รวบผิดที่: อ่านแล้วต้องเดาว่า true/false แต่ละตัวแปลว่าอะไร
processDoc(order, true, false, true, false);

// ✅ แยกฟังก์ชันตามโดเมน: อ่านชื่อก็รู้เลยว่าทำอะไร
issueInvoice(order);
createRefundNote(order);`,
        },
      };
    }

    case 'high_cohesion': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จัดกลุ่มโค้ดใหม่ตามโดเมนให้ Payment และ Notification แยกบ้านกันชัดเจน',
        nodes: [
          {
            id: 'checkout',
            x: 135,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'Checkout',
            sublabel: 'ผู้เรียก',
            visible: true,
          },
          {
            id: 'payment',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'Payment',
            sublabel: 'รวมทุกเรื่องจ่ายเงิน',
            badge: 'แก้จบ 1 โมดูล',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'notify',
            x: 625,
            y: 255,
            kind: 'queue',
            color: 'teal',
            label: 'Notification',
            sublabel: 'ส่งอีเมล/SMS',
            badge: 'แยกบ้านแล้ว',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-p',
            from: { x: 192, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'teal',
            label: 'charge()',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'p-n',
            from: { x: 435, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'blue',
            dashed: true,
            label: 'OrderPaid event',
            labelTone: 'neutral',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COHESION', value: 'สูง (High)', tone: 'hit', icon: 'shield' },
          { label: 'COUPLING', value: 'หลวม', tone: 'hit', icon: 'zap' },
          { label: 'ไฟล์ที่แก้', value: '1 โมดูล', tone: 'hit', icon: 'db' },
          { label: 'ความเสี่ยง', value: 'ต่ำ', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'high-cohesion-note',
          icon: 'shield',
          title: 'High Cohesion',
          rows: [
            { label: 'Payment Module', value: 'แก้กฎจ่ายเงินจบที่นี่', accent: 'teal' },
            { label: 'Notification', value: 'รับ Event ไปส่งเมลเอง', accent: 'teal' },
          ],
          footnote: 'สิ่งที่เปลี่ยนด้วยเหตุผลเดียวกัน ให้อยู่บ้านเดียวกัน',
        },
      };
    }

    case 'narrow_api': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ซ่อนไส้ในของโมดูลไว้หลัง Public API แคบๆ เพื่อไม่ให้โมดูลอื่นผูกติดรายละเอียดภายใน',
        nodes: [
          {
            id: 'checkout',
            x: 135,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'Checkout',
            sublabel: 'เรียกเฉพาะ API',
            visible: true,
          },
          {
            id: 'api',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'Public API',
            sublabel: 'charge(orderId, amt)',
            badge: 'สัญญาแคบ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'internal',
            x: 375,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Payment ไส้ใน',
            sublabel: 'ซ่อน DB/SDK ไว้',
            badge: 'รื้อเปลี่ยนได้',
            badgeTone: 'teal',
            dimmed: true,
            visible: true,
          },
          {
            id: 'billing',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'Billing',
            sublabel: 'ไม่รู้โครงสร้างภายใน',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 170, y: 215 },
            to: { x: 332, y: 120 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'a-i',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'emerald',
            label: 'ซ่อนไส้ใน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.8 },
          },
          {
            id: 'b-a',
            from: { x: 585, y: 215 },
            to: { x: 420, y: 120 },
            visible: true,
            color: 'blue',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COHESION', value: 'สูง', tone: 'hit', icon: 'shield' },
          { label: 'COUPLING', value: 'Loose', tone: 'hit', icon: 'zap' },
          { label: 'PUBLIC API', value: '2 เมธอด', tone: 'flow', icon: 'db' },
          { label: 'REFACTOR', value: 'ปลอดภัย', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'info-hiding-note',
          icon: 'shield',
          title: 'Information Hiding',
          rows: [
            { label: 'เปิดให้ภายนอกเห็น', value: 'charge() / refund()', accent: 'teal' },
            { label: 'ซ่อนไว้ข้างใน', value: 'ชื่อตาราง / Stripe SDK', accent: 'amber' },
          ],
          footnote: 'รื้อไส้ในใหม่ได้สบาย ตราบใดที่สัญญาหน้าบ้านไม่เปลี่ยน',
        },
      };
    }

    case 'rule_of_three': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กฎ Rule of Three ให้รอเห็นรูปแบบซ้ำจริง 3 ครั้งก่อนสกัดเป็นฟังก์ชันกลาง',
        nodes: [
          {
            id: 'dup1',
            x: 135,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'ครั้งที่ 1',
            sublabel: 'เขียนตรงๆ',
            visible: true,
          },
          {
            id: 'dup2',
            x: 375,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'ครั้งที่ 2',
            sublabel: 'ยอมซ้ำเล็กน้อย',
            badge: 'อย่าเพิ่งรีบ DRY',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'dup3',
            x: 625,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'ครั้งที่ 3',
            sublabel: 'เห็นแกนร่วมชัด',
            badge: 'ค่อยสกัด!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'd1-d2',
            from: { x: 192, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'd2-d3',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'กติกา', value: 'Rule of 3', tone: 'flow', icon: 'shield' },
          { label: 'ซ้ำ 2 ที่', value: 'รอไปก่อน', tone: 'warn', icon: 'clock' },
          { label: 'ซ้ำ 3 ที่', value: 'ค่อยยุบ', tone: 'hit', icon: 'zap' },
          { label: 'ผลลัพธ์', value: 'ไม่บวม', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'rule-of-three-note',
          icon: 'clock',
          title: 'จังหวะที่ควร DRY',
          rows: [
            { label: 'ซ้ำ 2 ที่', value: 'ดูทิศทางก่อน', accent: 'amber' },
            { label: 'ซ้ำ 3 ที่เหมือนกันจริง', value: 'สกัดแกนร่วมได้', accent: 'teal' },
          ],
          footnote: 'ถ้าเผลอยุบผิดไปแล้ว ให้กล้าแยกกลับออกมา',
        },
      };
    }

    case 'di_ports': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Order Core คุยผ่าน PaymentPort Interface ทำให้สลับ Stripe เป็น PromptPay หรือ Fake Test ได้ทันที',
        nodes: [
          {
            id: 'core',
            x: 150,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Order Core',
            sublabel: 'แก้ 0 บรรทัด!',
            badge: 'Domain บริสุทธิ์',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'port',
            x: 375,
            y: 255,
            kind: 'key',
            color: 'violet',
            label: 'PaymentPort',
            sublabel: 'Interface ปลั๊ก',
            badge: 'ขอบเขตนอก',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'stripe',
            x: 615,
            y: 68,
            kind: 'server',
            color: 'blue',
            label: 'Stripe Adapter',
            sublabel: 'Production',
            visible: true,
          },
          {
            id: 'fake',
            x: 615,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Fake Adapter',
            sublabel: 'Unit Test 1 ms',
            badge: 'สลับได้เลย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-p',
            from: { x: 208, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'violet',
            label: 'เรียก Interface',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 's-p',
            from: { x: 572, y: 118 },
            to: { x: 420, y: 215 },
            visible: true,
            color: 'blue',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#a78bfa', speed: 0.8 },
          },
          {
            id: 'f-p',
            from: { x: 558, y: 255 },
            to: { x: 432, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'แก้ CORE', value: '0 บรรทัด', tone: 'hit', icon: 'shield' },
          { label: 'สลับเจ้า', value: 'ง่ายมาก', tone: 'hit', icon: 'zap' },
          { label: 'UNIT TEST', value: '1 ms', tone: 'hit', icon: 'clock' },
          { label: 'COUPLING', value: 'Loose', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'di-note',
          icon: 'shield',
          title: 'Ports & Adapters',
          rows: [
            { label: 'Production', value: 'เสียบ Stripe / PromptPay', accent: 'teal' },
            { label: 'Unit Test', value: 'เสียบ Fake ไม่ต่อเน็ต', accent: 'violet' },
          ],
          footnote: 'วางปลั๊กตรงขอบเขตนอก ไม่ต้องแก้ Domain Core',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Dependency Inversion: Core รู้จักแค่ Interface ไม่ผูก Stripe SDK ตรงๆ',
          code: `interface PaymentPort {
  charge(orderId: string, amount: number): Promise<{ txId: string }>;
}
// Production เสียบ StripeAdapter, ตอนเทสเสียบ FakePaymentAdapter
async function checkout(order: Order, pay: PaymentPort) {
  return pay.charge(order.id, order.total);
}`,
        },
      };
    }

    case 'pragmatic_di': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วาง Interface เฉพาะขอบเขตภายนอกที่เปลี่ยนหรือต้อง Fake แต่ไม่ห่อฟังก์ชัน Pure Logic จนรก',
        nodes: [
          {
            id: 'pure',
            x: 150,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Pure Logic',
            sublabel: 'calcDiscount()',
            badge: 'ไม่ต้องห่อ',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'boundary',
            x: 390,
            y: 255,
            kind: 'key',
            color: 'violet',
            label: 'ขอบเขตนอก',
            sublabel: 'Payment · Email · DB',
            badge: 'วาง Interface',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'ext',
            x: 625,
            y: 255,
            kind: 'database',
            color: 'blue',
            label: 'External I/O',
            sublabel: 'ช้า / พัง / เปลี่ยนได้',
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-b',
            from: { x: 208, y: 255 },
            to: { x: 332, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'b-e',
            from: { x: 448, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#38bdf8', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PURE LOGIC', value: 'เรียกตรง', tone: 'hit', icon: 'cpu' },
          { label: 'EXTERNAL', value: 'วาง Port', tone: 'flow', icon: 'shield' },
          { label: 'OVER-ENG', value: 'ไม่มี', tone: 'hit', icon: 'zap' },
          { label: 'อ่านง่าย', value: 'มาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'pragmatic-di-note',
          icon: 'clock',
          title: 'พอดี ไม่เยอะเกิน',
          rows: [
            { label: 'Payment / Email / Clock', value: 'ควรมี Interface', accent: 'teal' },
            { label: 'ฟังก์ชันบวกเลข / Tax', value: 'เรียกตรงๆ ได้เลย', accent: 'amber' },
          ],
          footnote: 'Abstraction มีต้นทุน ใช้เฉพาะจุดที่ได้ประโยชน์จริง',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปสถาปัตยกรรมโมดูลที่ High Cohesion และ Loose Coupling',
        nodes: [
          {
            id: 'checkout',
            x: 135,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'Checkout',
            visible: true,
          },
          {
            id: 'api',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'Public API แคบ',
            sublabel: 'ซ่อนไส้ใน',
            badge: 'Loose Coupling',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'payment',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'Payment',
            sublabel: 'High Cohesion',
            badge: 'แก้ 1 โมดูล',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'notify',
            x: 625,
            y: 255,
            kind: 'queue',
            color: 'violet',
            label: 'Notification',
            sublabel: 'Ports & Adapters',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 170, y: 215 },
            to: { x: 332, y: 120 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'a-p',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.8 },
          },
          {
            id: 'p-n',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COHESION', value: 'สูง', tone: 'hit', icon: 'shield' },
          { label: 'COUPLING', value: 'หลวม', tone: 'hit', icon: 'zap' },
          { label: 'DRY', value: 'Rule of 3', tone: 'flow', icon: 'db' },
          { label: 'DI', value: 'เฉพาะขอบ', tone: 'hit', icon: 'cpu' },
        ],
      };
    }
  }
}
