import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeStackNode(opts?: {
  x?: number;
  y?: number;
  color?: DioramaNodeSpec['color'];
  label?: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
  highlight?: boolean;
  metaSlots?: string[];
}): DioramaNodeSpec {
  return {
    id: 'stack',
    x: opts?.x ?? 185,
    y: opts?.y ?? 245,
    kind: 'stack',
    color: opts?.color ?? 'teal',
    label: opts?.label ?? 'Stack',
    sublabel: opts?.sublabel ?? 'เข้าทีหลัง ออกก่อน (LIFO)',
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    fault: opts?.fault,
    highlight: opts?.highlight,
    metaSlots: opts?.metaSlots ?? ['main()', 'fn()'],
    visible: true,
  };
}

function makeHeapNode(opts?: {
  id?: string;
  x?: number;
  y?: number;
  color?: DioramaNodeSpec['color'];
  label?: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
  highlight?: boolean;
  dimmed?: boolean;
  metaSlots?: string[];
}): DioramaNodeSpec {
  return {
    id: opts?.id ?? 'heap-a',
    x: opts?.x ?? 560,
    y: opts?.y ?? 245,
    kind: 'heap',
    color: opts?.color ?? 'violet',
    label: opts?.label ?? 'Heap #0x4A',
    sublabel: opts?.sublabel ?? 'Object ก้อนใหญ่',
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    fault: opts?.fault,
    highlight: opts?.highlight,
    dimmed: opts?.dimmed,
    metaSlots: opts?.metaSlots ?? ['0x4A', '500฿'],
    visible: true,
  };
}

export function renderMemoryStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'mystery': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ส่งตัวแปรเข้าฟังก์ชันแล้วบางทีค่าข้างนอกเปลี่ยนตาม บางทีไม่เปลี่ยน',
        nodes: [
          makeStackNode({
            color: 'amber',
            label: 'main() → fn()',
            sublabel: 'price: 500 · cart: ?',
            badge: 'ทำไมต่างกัน?',
            badgeTone: 'amber',
            metaSlots: ['price=500', 'cart=0x4A'],
            highlight: true,
          }),
          makeHeapNode({
            color: 'rose',
            label: 'Heap · Object',
            sublabel: 'cart.total เปลี่ยนตาม!',
            badge: 'โดนแก้!',
            badgeTone: 'fault',
            metaSlots: ['0x4A', '400฿'],
            fault: true,
          }),
        ],
        links: [
          {
            id: 'ref',
            from: { x: 248, y: 245 },
            to: { x: 494, y: 245 },
            visible: true,
            color: 'rose',
            label: 'แก้ไส้ในกระทบตัวนอก',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PRIMITIVE', value: 'ไม่เปลี่ยน', tone: 'hit', icon: 'shield' },
          { label: 'OBJECT', value: 'เปลี่ยนตาม!', tone: 'fault', icon: 'alert' },
          { label: 'STACK', value: '2 เฟรม', tone: 'flow', icon: 'cpu' },
          { label: 'HEAP', value: '1 ก้อน', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'mem-mystery',
          icon: 'flag',
          title: 'อาการชวนงง',
          rows: [
            { label: 'ส่งตัวเลข price', value: 'ข้างนอกไม่เปลี่ยน', accent: 'teal' },
            { label: 'ส่ง Object cart', value: 'ข้างนอกเปลี่ยนตาม', accent: 'rose' },
          ],
          footnote: 'คำตอบอยู่ที่การแบ่ง RAM เป็น 2 โซน',
        },
      };
    }

    case 'two_zones': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หน่วยความจำ RAM แบ่งเป็น 2 โซนหลัก คือ Stack และ Heap',
        nodes: [
          makeStackNode({
            color: 'teal',
            label: 'Stack',
            sublabel: 'เร็ว · ขนาดเล็ก 1–8 MB',
            badge: 'ตัวแปรชั่วคราว',
            badgeTone: 'teal',
            metaSlots: ['x = 500', 'ref:0x4A'],
            highlight: true,
          }),
          makeHeapNode({
            color: 'violet',
            label: 'Heap',
            sublabel: 'กว้าง · ยืดหยุ่นตามขนาด',
            badge: 'Object / Array',
            badgeTone: 'violet',
            metaSlots: ['0x4A', 'Cart{}'],
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'ptr',
            from: { x: 248, y: 245 },
            to: { x: 494, y: 245 },
            visible: true,
            color: 'teal',
            dashed: true,
            label: 'เก็บป้ายชี้ 0x4A',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK', value: '1–8 MB', tone: 'hit', icon: 'zap' },
          { label: 'HEAP', value: 'ขนาดยืดหยุ่น', tone: 'flow', icon: 'db' },
          { label: 'ความเร็ว', value: 'Stack ไวสุด', tone: 'hit', icon: 'clock' },
          { label: 'ตัวเชื่อม', value: '0x4A', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'two-zones-note',
          icon: 'pulse',
          title: '2 โซนของ RAM',
          rows: [
            { label: 'Stack (กองจาน)', value: 'คืนทันทีที่จบฟังก์ชัน', accent: 'teal' },
            { label: 'Heap (โกดัง)', value: 'GC คอยเก็บกวาด', accent: 'violet' },
          ],
          footnote: 'Stack ไม่เก็บของใหญ่ แต่เก็บแค่ป้ายชี้ที่อยู่',
        },
      };
    }

    case 'stack_lifo': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Stack ทำงานแบบกองจานซ้อน LIFO เรียกเพิ่มทีละชั้น จบแล้วดึงออกทันที',
        nodes: [
          makeStackNode({
            x: 370,
            y: 245,
            color: 'teal',
            label: 'Stack · LIFO',
            sublabel: 'เข้าทีหลัง ออกก่อน',
            badge: '3 เฟรมซ้อน',
            badgeTone: 'teal',
            metaSlots: ['main()', 'checkout()', 'applyTax()'],
            highlight: true,
          }),
          makeHeapNode({
            x: 615,
            y: 245,
            color: 'slate',
            label: 'Heap #0x4A',
            sublabel: 'Cart: 500฿',
            dimmed: true,
            metaSlots: ['0x4A', '500฿'],
          }),
        ],
        links: [
          {
            id: 'stack-ref',
            from: { x: 432, y: 245 },
            to: { x: 552, y: 245 },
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
          { label: 'STACK เฟรม', value: '3 ชั้น', tone: 'hit', icon: 'cpu' },
          { label: 'ลำดับคืน', value: 'LIFO', tone: 'flow', icon: 'clock' },
          { label: 'GC', value: 'ไม่ต้องใช้', tone: 'hit', icon: 'zap' },
          { label: 'HEAP', value: '1 ก้อน', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'stack-lifo-note',
          icon: 'bolt',
          title: 'ลำดับกองจาน (LIFO)',
          rows: [
            { label: '1. main() เข้า', value: 'ชั้นล่างสุด', accent: 'teal' },
            { label: '2. applyTax() เข้า', value: 'ชั้นบนสุด', accent: 'teal' },
            { label: '3. จบ applyTax()', value: 'เด้งออกก่อน', accent: 'amber' },
          ],
          footnote: 'แค่ขยับ Stack Pointer จึงจอง/คืนไวมาก',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ทุกครั้งที่เรียกฟังก์ชัน โปรแกรมจะซ้อน Stack Frame เพิ่ม 1 ชั้น',
          code: `function applyTax(price: number) {
  return price * 1.07; // จบบรรทัดนี้ เฟรมเด้งออกทันที
}
function checkout() {
  const total = applyTax(500); // เฟรม applyTax ซ้อนบน checkout
}`,
        },
      };
    }

    case 'heap_warehouse': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Heap เก็บ Object ก้อนใหญ่ที่ต้องอยู่ต่อแม้ฟังก์ชันสร้างจบไปแล้ว',
        nodes: [
          makeStackNode({
            color: 'teal',
            label: 'Stack · main()',
            sublabel: 'ถือแค่ป้าย 0x4A',
            badge: 'ป้ายชี้ 8B',
            badgeTone: 'teal',
            metaSlots: ['main()', 'cart → 0x4A'],
          }),
          makeHeapNode({
            color: 'violet',
            label: 'Heap · Cart #0x4A',
            sublabel: 'อยู่ต่อข้ามฟังก์ชันได้',
            badge: '500 ฿',
            badgeTone: 'violet',
            metaSlots: ['0x4A', 'items[]', '500฿'],
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'stack-to-heap',
            from: { x: 248, y: 245 },
            to: { x: 494, y: 245 },
            visible: true,
            color: 'violet',
            label: 'ชี้ไปโกดัง 0x4A',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK เฟรม', value: '1 ชั้น', tone: 'flow', icon: 'cpu' },
          { label: 'ก้อนบน HEAP', value: '1 ก้อน', tone: 'hit', icon: 'db' },
          { label: 'ยอดตะกร้า', value: '500 ฿', tone: 'hit', icon: 'zap' },
          { label: 'ผู้เก็บกวาด', value: 'GC', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'heap-note',
          icon: 'shield',
          title: 'ทำไมต้องมี Heap',
          rows: [
            { label: 'Array / Object', value: 'ขนาดโต-หดได้', accent: 'violet' },
            { label: 'อายุข้อมูล', value: 'อยู่ข้ามฟังก์ชันได้', accent: 'violet' },
          ],
          footnote: 'เมื่อไม่มีป้ายชี้มาที่ 0x4A แล้ว GC จะมาลบทิ้ง',
        },
      };
    }

    case 'call_sharing': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Call by Sharing ส่งสำเนาป้ายชี้ 0x4A ให้ฟังก์ชัน discount()',
        nodes: [
          makeStackNode({
            color: 'teal',
            label: 'main() + discount()',
            sublabel: 'ถือป้าย 0x4A ทั้งคู่!',
            badge: 'สำเนาป้ายชี้',
            badgeTone: 'amber',
            metaSlots: ['main:0x4A', 'disc:0x4A'],
            highlight: true,
          }),
          makeHeapNode({
            color: 'violet',
            label: 'Heap · Cart #0x4A',
            sublabel: 'มีก้อนเดียวเท่านั้น',
            badge: 'Shared Object',
            badgeTone: 'violet',
            metaSlots: ['0x4A', '500฿'],
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'main-ref',
            from: { x: 248, y: 230 },
            to: { x: 494, y: 230 },
            visible: true,
            color: 'teal',
            label: 'main → 0x4A',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'disc-ref',
            from: { x: 248, y: 262 },
            to: { x: 494, y: 262 },
            visible: true,
            color: 'amber',
            label: 'discount → 0x4A',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK เฟรม', value: '2 ชั้น', tone: 'flow', icon: 'cpu' },
          { label: 'ก้อนบน HEAP', value: '1 ก้อน', tone: 'warn', icon: 'db' },
          { label: 'ยอดตัวนอก', value: '500 ฿', tone: 'hit', icon: 'zap' },
          { label: 'ป้ายที่ส่ง', value: '0x4A ซ้ำ', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'sharing-note',
          icon: 'flag',
          title: 'Call by Sharing',
          rows: [
            { label: 'ไม่ได้ก๊อปปี้', value: 'Object ก้อนใหญ่', accent: 'teal' },
            { label: 'แต่ก๊อปปี้', value: 'ป้ายชี้ 0x4A', accent: 'amber' },
          ],
          footnote: 'ทั้งสองฟังก์ชันเลยมองเห็นของก้อนเดียวกัน',
        },
      };
    }

    case 'mutate_prop': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แก้ cart.total = 400 ในฟังก์ชัน จะไปแก้ก้อน 0x4A เดียวกันบน Heap',
        nodes: [
          makeStackNode({
            color: 'amber',
            label: 'main() + discount()',
            sublabel: 'main เห็น 400 ฿ ไปด้วย!',
            badge: 'กระทบตัวนอก',
            badgeTone: 'fault',
            metaSlots: ['main:0x4A', 'disc:0x4A'],
            fault: true,
          }),
          makeHeapNode({
            color: 'amber',
            label: 'Heap · Cart #0x4A',
            sublabel: 'โดนแก้ 500 → 400 ฿',
            badge: '400 ฿!',
            badgeTone: 'amber',
            metaSlots: ['0x4A', '400฿'],
            fault: true,
          }),
        ],
        links: [
          {
            id: 'mutate-link',
            from: { x: 248, y: 245 },
            to: { x: 494, y: 245 },
            visible: true,
            color: 'amber',
            label: 'cart.total = 400',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fbbf24', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK เฟรม', value: '2 ชั้น', tone: 'flow', icon: 'cpu' },
          { label: 'ก้อนบน HEAP', value: '1 ก้อน', tone: 'warn', icon: 'db' },
          { label: 'ยอดตัวนอก', value: '400 ฿', tone: 'fault', icon: 'alert' },
          { label: 'ยอดในฟังก์ชัน', value: '400 ฿', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'mutate-note',
          icon: 'bolt',
          title: 'ผลข้างเคียง (Mutation)',
          rows: [
            { label: 'เดิม 0x4A.total', value: '500 ฿', accent: 'teal' },
            { label: 'หลังแก้ข้างใน', value: '400 ฿ ทั้งคู่', accent: 'rose' },
          ],
          footnote: 'แก้ผ่านป้ายชี้ = แก้ของจริงบนโกดัง Heap',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'แก้ property ตรงๆ กระทบตัวนอก เพราะชี้ก้อน 0x4A เดียวกัน',
          code: `function discount(cart: { total: number }) {
  cart.total = 400; // วิ่งตามป้าย 0x4A ไปแก้ของจริง!
}
const myCart = { total: 500 };
discount(myCart);
console.log(myCart.total); // ได้ 400 (เปลี่ยนตาม!)`,
        },
      };
    }

    case 'reassign_ref': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สั่ง cart = { total: 0 } สร้างก้อนใหม่ 0x9F และสลับป้ายชี้เฉพาะในฟังก์ชัน',
        nodes: [
          makeStackNode({
            color: 'teal',
            label: 'main() & reset()',
            sublabel: 'คนละป้ายชี้แล้ว!',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            metaSlots: ['main:0x4A', 'reset:0x9F'],
            highlight: true,
          }),
          makeHeapNode({
            id: 'heap-old',
            x: 560,
            y: 68,
            color: 'violet',
            label: 'Heap #0x4A (เดิม)',
            sublabel: 'main ยังเห็น 500 ฿',
            badge: '500 ฿ ไม่เปลี่ยน',
            badgeTone: 'teal',
            metaSlots: ['0x4A', '500฿'],
          }),
          makeHeapNode({
            id: 'heap-new',
            x: 560,
            y: 255,
            color: 'blue',
            label: 'Heap #0x9F (ใหม่)',
            sublabel: 'reset ชี้มาที่ก้อนนี้',
            badge: '0 ฿ แยกก้อน',
            badgeTone: 'neutral',
            metaSlots: ['0x9F', '0฿'],
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'main-0x4a',
            from: { x: 248, y: 222 },
            to: { x: 494, y: 112 },
            visible: true,
            color: 'teal',
            label: 'main → 0x4A',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa', speed: 0.85 },
          },
          {
            id: 'reset-0x9f',
            from: { x: 248, y: 255 },
            to: { x: 494, y: 255 },
            visible: true,
            color: 'blue',
            label: 'reset → 0x9F',
            labelTone: 'neutral',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK เฟรม', value: '2 ชั้น', tone: 'flow', icon: 'cpu' },
          { label: 'ก้อนบน HEAP', value: '2 ก้อน', tone: 'hit', icon: 'db' },
          { label: 'ยอดตัวนอก', value: '500 ฿', tone: 'hit', icon: 'shield' },
          { label: 'ยอดในฟังก์ชัน', value: '0 ฿', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'reassign-note',
          icon: 'shield',
          title: 'Reassign (= ก้อนใหม่)',
          rows: [
            { label: 'main() ถือป้าย', value: '0x4A (500 ฿)', accent: 'teal' },
            { label: 'reset() สลับป้าย', value: '0x9F (0 ฿)', accent: 'amber' },
          ],
          footnote: 'ตัวแปรข้างนอกปลอดภัย ไม่โดนแตะเลย',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'สั่ง = ก้อนใหม่ เป็นแค่การสลับป้ายชี้เฉพาะในเฟรมของ reset()',
          code: `function reset(cart: { total: number }) {
  cart = { total: 0 }; // สร้าง 0x9F ใหม่ แล้วสลับป้ายตัวเอง
}
const myCart = { total: 500 };
reset(myCart);
console.log(myCart.total); // ยังเป็น 500!`,
        },
      };
    }

    case 'shallow_copy': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Shallow Copy สร้างเปลือกนอกใหม่ แต่ Array ชั้นในยังชี้ก้อนเดิมบน Heap',
        nodes: [
          makeStackNode({
            color: 'amber',
            label: '{ ...cart }',
            sublabel: 'ก๊อปปี้แค่เปลือกนอก!',
            badge: 'Shallow Copy',
            badgeTone: 'amber',
            metaSlots: ['copy:0x9F', 'items:0x7C'],
          }),
          makeHeapNode({
            id: 'heap-inner',
            x: 560,
            y: 68,
            color: 'rose',
            label: 'items[] #0x7C',
            sublabel: 'ยังแชร์ก้อนเดิม!',
            badge: 'ชนกันชั้นใน!',
            badgeTone: 'fault',
            metaSlots: ['0x7C', 'shared!'],
            fault: true,
          }),
          makeHeapNode({
            id: 'heap-outer',
            x: 560,
            y: 255,
            color: 'teal',
            label: 'copy #0x9F',
            sublabel: 'เปลือกนอกคนละก้อน',
            badge: 'total แยกแล้ว',
            badgeTone: 'teal',
            metaSlots: ['0x9F', 'shell'],
          }),
        ],
        links: [
          {
            id: 'copy-outer',
            from: { x: 248, y: 255 },
            to: { x: 494, y: 255 },
            visible: true,
            color: 'teal',
            label: 'เปลือกนอกใหม่',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'shared-inner',
            from: { x: 248, y: 222 },
            to: { x: 494, y: 112 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'items[] ชี้ที่เดิม!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เปลือกนอก', value: 'แยกแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'ชั้นใน', value: 'ยังแชร์!', tone: 'fault', icon: 'alert' },
          { label: 'ก้อนบน HEAP', value: '3 ก้อน', tone: 'warn', icon: 'db' },
          { label: 'ทางแก้', value: 'Deep Copy', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'shallow-note',
          icon: 'flag',
          title: 'กับดัก { ...obj }',
          rows: [
            { label: 'copy.total = 0', value: 'ไม่กระทบตัวเก่า', accent: 'teal' },
            { label: 'copy.items.push()', value: 'กระทบตัวเก่าด้วย!', accent: 'rose' },
          ],
          footnote: 'ถ้าข้อมูลซ้อนกัน ใช้ structuredClone(obj)',
        },
      };
    }

    case 'stack_overflow': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เรียกฟังก์ชันซ้อนไม่รู้จบจน Stack เต็มพื้นที่และเด้ง Stack Overflow',
        nodes: [
          makeStackNode({
            x: 370,
            y: 245,
            color: 'rose',
            label: 'Stack Overflow!',
            sublabel: 'เต็มพื้นที่ ~1–8 MB',
            badge: 'CRASH!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['recurse(1)', 'recurse(2)', 'recurse(3)', 'OVERFLOW!'],
          }),
          makeHeapNode({
            x: 615,
            y: 245,
            color: 'slate',
            label: 'Heap #0x4A',
            sublabel: 'ยังเหลือที่ว่าง',
            dimmed: true,
            metaSlots: ['0x4A', '500฿'],
          }),
        ],
        links: [
          {
            id: 'dead-link',
            from: { x: 432, y: 245 },
            to: { x: 552, y: 245 },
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
          { label: 'STACK เฟรม', value: 'ล้นเพดาน!', tone: 'fault', icon: 'alert' },
          { label: 'ขนาด STACK', value: '~1–8 MB', tone: 'warn', icon: 'cpu' },
          { label: 'HEAP', value: '1 ก้อน', tone: 'flow', icon: 'db' },
          { label: 'สถานะ', value: 'CRASH', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'overflow-note',
          icon: 'bolt',
          title: 'ทำไม Stack เต็ม',
          rows: [
            { label: 'สาเหตุหลัก', value: 'ลืม Base Case', accent: 'rose' },
            { label: 'ทางแก้', value: 'เงื่อนไขหยุด / Loop', accent: 'teal' },
          ],
          footnote: 'Loop ธรรมดาใช้พื้นที่ Stack คงที่ O(1)',
        },
      };
    }

    default: {
      // recap
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปความต่างระหว่าง Stack กับ Heap และ Call by Sharing',
        nodes: [
          makeStackNode({
            color: 'teal',
            label: 'Stack · LIFO',
            sublabel: 'ไว · เก็บเฟรม & ป้ายชี้',
            badge: 'Auto Free',
            badgeTone: 'teal',
            metaSlots: ['main()', 'ref:0x4A'],
            highlight: true,
          }),
          makeHeapNode({
            color: 'violet',
            label: 'Heap · Objects',
            sublabel: 'กว้าง · GC เก็บกวาด',
            badge: 'Shared Ref',
            badgeTone: 'violet',
            metaSlots: ['0x4A', 'Cart{}'],
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'recap-link',
            from: { x: 248, y: 245 },
            to: { x: 494, y: 245 },
            visible: true,
            color: 'teal',
            label: 'Call by Sharing',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK', value: 'LIFO · ไว', tone: 'hit', icon: 'zap' },
          { label: 'HEAP', value: 'GC · ยืดหยุ่น', tone: 'flow', icon: 'db' },
          { label: 'MUTATE', value: 'กระทบตัวนอก', tone: 'warn', icon: 'alert' },
          { label: 'REASSIGN', value: 'ปลอดภัย', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
