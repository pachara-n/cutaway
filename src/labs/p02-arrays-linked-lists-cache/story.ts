import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function cpuNode(opts?: {
  color?: DioramaNodeSpec['color'];
  sublabel?: string;
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  highlight?: boolean;
}): DioramaNodeSpec {
  return {
    id: 'cpu',
    x: 135,
    y: 255,
    kind: 'cpu',
    color: opts?.color ?? 'amber',
    label: 'CPU + L1 Cache',
    sublabel: opts?.sublabel ?? 'ดึงทีละ 64B',
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    highlight: opts?.highlight,
    metaSlots: ['L1 64B'],
    visible: true,
  };
}

export function renderArraysCacheStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'same_bigo_puzzle': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ทั้ง Array และ Linked List มี Big-O O(n) เท่ากัน แต่ในงานจริง Array เร็วกว่าเกือบ 10 เท่า',
        nodes: [
          cpuNode({ sublabel: 'วนอ่าน 256 ช่อง' }),
          {
            id: 'arr',
            x: 375,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'Array',
            sublabel: '2,800 ns (เร็ว)',
            badge: 'O(n) เร็ว 10x',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['[0]', '[1]', '[2]', '[3]'],
            visible: true,
          },
          {
            id: 'll',
            x: 620,
            y: 255,
            kind: 'heap',
            color: 'rose',
            label: 'Linked List',
            sublabel: '24,000 ns (ช้า)',
            badge: 'O(n) ช้า!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['→0x9F', '→0x3C'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-arr',
            from: { x: 192, y: 255 },
            to: { x: 316, y: 255 },
            visible: true,
            color: 'teal',
            label: 'O(n) ไวมาก',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'arr-ll',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            label: 'ช้ากว่า ~9x!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BIG-O ทั้งคู่', value: 'O(n)', tone: 'flow', icon: 'cpu' },
          { label: 'ARRAY', value: '2.8 µs', tone: 'hit', icon: 'zap' },
          { label: 'LINKED LIST', value: '24 µs', tone: 'fault', icon: 'alert' },
          { label: 'ต่างกัน', value: '~9 เท่า', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'bigo-tie',
          icon: 'flag',
          title: 'ปริศนาที่สัมภาษณ์ชอบถาม',
          rows: [
            { label: 'Array วนอ่าน', value: 'O(n) · 2.8 µs', accent: 'teal' },
            { label: 'Linked List วนอ่าน', value: 'O(n) · 24 µs', accent: 'rose' },
          ],
          footnote: 'คำตอบซ่อนอยู่ระดับฮาร์ดแวร์ ไม่ใช่แค่ Big-O',
        },
      };
    }

    case 'array_contiguous': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Array วางข้อมูลเรียงชิดติดกันใน RAM ทำให้เข้าถึงช่องไหนก็ได้ใน O(1)',
        nodes: [
          cpuNode({
            color: 'teal',
            sublabel: 'base + i × size',
            badge: 'เปิดตรงช่อง!',
            badgeTone: 'teal',
            highlight: true,
          }),
          {
            id: 'arr',
            x: 420,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Array เรียงติดกัน',
            sublabel: '0x10 · 0x14 · 0x18 · 0x1C',
            badge: 'Random O(1)',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['*[0]', '*[1]', '*[2]', '*[3]'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-arr',
            from: { x: 192, y: 255 },
            to: { x: 358, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'กระโดดตรง index ใน 1 ก้าว',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เข้าถึงช่อง i', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'การวางใน RAM', value: 'ติดกัน', tone: 'hit', icon: 'db' },
          { label: 'พื้นที่เพิ่ม', value: '0 B/ช่อง', tone: 'hit', icon: 'cpu' },
          { label: 'รูปแบบ', value: 'Array', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'address-math',
          icon: 'bolt',
          title: 'สูตรคำนวณที่อยู่',
          rows: [
            { label: 'base + (index × size)', value: 'O(1)', accent: 'teal' },
            { label: 'ไม่ต้องนับจากช่อง [0]', value: 'เปิดได้เลย', accent: 'teal' },
          ],
          footnote: 'เหมือนตู้ล็อกเกอร์ที่มีเลขห้องเรียงติดกัน',
        },
      };
    }

    case 'ram_vs_l1': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบความเร็วการหยิบข้อมูลจาก L1 Cache ประมาณ 1 นาโนวินาที กับการเดินไปหยิบที่ RAM 100 นาโนวินาที',
        nodes: [
          cpuNode({
            color: 'emerald',
            sublabel: 'L1 Cache ~1 ns',
            badge: 'บนโต๊ะทำงาน',
            badgeTone: 'teal',
            highlight: true,
          }),
          {
            id: 'l1-note',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Cache Hit',
            sublabel: 'ใช้แค่ ~1 ns',
            badge: 'เร็ว 100x',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'ram',
            x: 625,
            y: 255,
            kind: 'disk',
            color: 'amber',
            label: 'RAM หลัก',
            sublabel: 'ใช้ ~100 ns',
            badge: 'ไกลกว่ามาก',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-l1',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            label: '1 ns',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.5 },
          },
          {
            id: 'l1-ram',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: '100 ns (ช้า!)',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#f59e0b', speed: 0.45 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'L1 CACHE', value: '~1 ns', tone: 'hit', icon: 'zap' },
          { label: 'RAM หลัก', value: '~100 ns', tone: 'warn', icon: 'clock' },
          { label: 'ส่วนต่าง', value: '100 เท่า', tone: 'warn', icon: 'cpu' },
          { label: 'CACHE LINE', value: '64 B', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'l1-ram-gap',
          icon: 'clock',
          title: 'ความห่างของเวลา',
          rows: [
            { label: 'L1 Cache (ใน CPU)', value: '~1 ns', accent: 'teal' },
            { label: 'RAM (ต้องเดินไปหยิบ)', value: '~100 ns', accent: 'amber' },
          ],
          footnote: 'ยิ่งหยิบจาก L1 ได้มาก โค้ดยิ่งวิ่งฉิว',
        },
      };
    }

    case 'cache_line_hit': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'CPU ดึงข้อมูลครั้งละ 64 ไบต์เข้า L1 Cache ทำให้อ่านช่องถัดไปของ Array เกิด Cache Hit ต่อเนื่อง',
        nodes: [
          cpuNode({
            color: 'teal',
            sublabel: 'ดึง 1 รอบ ได้ 8 ช่อง',
            badge: 'Cache Hit 88%!',
            badgeTone: 'teal',
            highlight: true,
          }),
          {
            id: 'cache-line',
            x: 375,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'L1 Cache Line (64B)',
            sublabel: 'ติดมือมาพร้อมกัน!',
            badge: 'Spatial Locality',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['[0]', '[1]', '[2]', '[3]'],
            visible: true,
          },
          {
            id: 'arr',
            x: 375,
            y: 255,
            kind: 'bucket',
            color: 'blue',
            label: 'Array ใน RAM',
            sublabel: '256 ช่อง → ดึง RAM 32 รอบ',
            badge: 'ประหยัด 8x',
            badgeTone: 'teal',
            metaSlots: ['[0..7]', '[8..15]'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-arr',
            from: { x: 192, y: 255 },
            to: { x: 316, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Prefetch ล่วงหน้า',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'arr-l1',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'ยกก้อน 64B',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CACHE HIT', value: '88%', tone: 'hit', icon: 'zap' },
          { label: 'รอบดึง RAM', value: '32 ครั้ง', tone: 'hit', icon: 'db' },
          { label: 'เวลารวม', value: '2,800 ns', tone: 'hit', icon: 'clock' },
          { label: 'จำนวนช่อง', value: '256', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'spatial-locality',
          icon: 'pulse',
          title: 'Spatial Locality',
          rows: [
            { label: 'อ่านช่อง [0]', value: 'ดึง [1]..[7] ติดมา', accent: 'teal' },
            { label: 'อ่านช่อง [1]..[7]', value: 'L1 Hit ทันที', accent: 'teal' },
          ],
          footnote: 'วางของติดกัน = ลดรอบเดินไป RAM 8 เท่า',
        },
      };
    }

    case 'linked_list_miss': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Linked List วางโหนดกระจายคนละมุมของ Heap ทำให้ CPU เกิด Cache Miss แทบทุกก้าว',
        nodes: [
          cpuNode({
            color: 'rose',
            sublabel: 'เดาตำแหน่งไม่ได้',
            badge: 'Cache Hit 8%!',
            badgeTone: 'fault',
          }),
          {
            id: 'node-1',
            x: 375,
            y: 68,
            kind: 'heap',
            color: 'rose',
            label: 'Node #1 (0x9F)',
            sublabel: 'มุมหนึ่งของ Heap',
            badge: 'Miss ~100 ns',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['val:A', '→0x3C'],
            visible: true,
          },
          {
            id: 'node-2',
            x: 375,
            y: 255,
            kind: 'heap',
            color: 'rose',
            label: 'Node #2 (0x3C)',
            sublabel: 'กระโดดข้าม RAM',
            badge: 'Miss อีกแล้ว!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['val:B', '→0x7A'],
            visible: true,
          },
          {
            id: 'node-3',
            x: 625,
            y: 255,
            kind: 'heap',
            color: 'rose',
            label: 'Node #3 (0x7A)',
            sublabel: 'พก Pointer +8B',
            fault: true,
            metaSlots: ['val:C', '→...'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-n2',
            from: { x: 192, y: 255 },
            to: { x: 316, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'Miss รัวๆ',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'n2-n1',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'n2-n3',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'กระโดด Pointer',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CACHE HIT', value: '8%', tone: 'fault', icon: 'alert' },
          { label: 'รอบดึง RAM', value: '236 ครั้ง', tone: 'fault', icon: 'db' },
          { label: 'เวลารวม', value: '24,000 ns', tone: 'fault', icon: 'clock' },
          { label: 'Pointer', value: '+8 B/โหนด', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'pointer-chasing',
          icon: 'flag',
          title: 'ปัญหา Pointer Chasing',
          rows: [
            { label: 'โหนดกระจายใน Heap', value: 'Prefetch ไม่ได้', accent: 'rose' },
            { label: 'Cache Line 64B ที่ดึงมา', value: 'ใช้ได้แค่ช่องเดียว', accent: 'rose' },
          ],
          footnote: 'แม้ Big-O จะ O(n) แต่ช้ากว่า Array เกือบ 9 เท่า',
        },
      };
    }

    case 'dynamic_resize': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Dynamic Array เมื่อพื้นที่เต็มจะจองก้อนใหม่ใหญ่ขึ้น 2 เท่าแล้วย้ายของเดิมไปวาง',
        nodes: [
          {
            id: 'old-arr',
            x: 155,
            y: 255,
            kind: 'bucket',
            color: 'amber',
            label: 'Array เดิม (เต็ม 4)',
            sublabel: 'ความจุไม่พอแล้ว',
            metaSlots: ['0', '1', '2', '3'],
            visible: true,
          },
          {
            id: 'new-arr',
            x: 425,
            y: 255,
            kind: 'bucket',
            color: 'blue',
            label: 'Array ใหม่ (จุ 8)',
            sublabel: 'ขยายขนาด 2 เท่า',
            badge: 'Amortized O(1)',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['0..3', 'ว่าง', 'ว่าง', 'ว่าง'],
            visible: true,
          },
          {
            id: 'future',
            x: 640,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'push() ต่อไป',
            sublabel: 'วางท้ายแถว O(1)',
            visible: true,
          },
        ],
        links: [
          {
            id: 'copy-link',
            from: { x: 215, y: 255 },
            to: { x: 365, y: 255 },
            visible: true,
            color: 'blue',
            label: 'ขยาย 2x แล้วย้าย',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'push-link',
            from: { x: 485, y: 255 },
            to: { x: 582, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'O(1)',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ขยายทีละ', value: '2 เท่า', tone: 'flow', icon: 'db' },
          { label: 'PUSH ท้ายแถว', value: 'Avg O(1)', tone: 'hit', icon: 'zap' },
          { label: 'CACHE HIT', value: '88%', tone: 'hit', icon: 'cpu' },
          { label: 'ตัวอย่าง', value: 'JS Array', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'geometric-growth',
          icon: 'pulse',
          title: 'ทำไมต้องขยาย 2x',
          rows: [
            { label: 'ขยายทีละ +1', value: 'ก๊อปปี้ทุกรอบ O(n²)', accent: 'rose' },
            { label: 'ขยายทีละ 2x', value: 'เฉลี่ยยังเป็น O(1)', accent: 'teal' },
          ],
          footnote: 'JS Array, Python List, Rust Vec ใช้หลักเดียวกัน',
        },
      };
    }

    case 'shift_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การเรียก array.shift() หรือแทรกหัวแถวต้องขยับข้อมูลที่เหลือทุกตัวมาทางซ้ายเป็น O(n)',
        nodes: [
          {
            id: 'head',
            x: 155,
            y: 255,
            kind: 'queue',
            color: 'rose',
            label: 'ลบหัวแถว .shift()',
            sublabel: 'ช่อง [0] ว่างลง',
            badge: 'ต้องเลื่อนทั้งหมด!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['X', '←', '←', '←'],
            visible: true,
          },
          {
            id: 'arr',
            x: 420,
            y: 255,
            kind: 'bucket',
            color: 'amber',
            label: 'ข้อมูลที่เหลือ N-1 ตัว',
            sublabel: 'ย้ายซ้ายทีละช่อง O(n)',
            badge: 'คิวใหญ่ = ช้า!',
            badgeTone: 'amber',
            metaSlots: ['[1]→0', '[2]→1', '[3]→2'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'shift-arr',
            from: { x: 360, y: 255 },
            to: { x: 215, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เลื่อนซ้าย O(n)',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PUSH / POP ท้าย', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'SHIFT หัวแถว', value: 'O(n)', tone: 'fault', icon: 'alert' },
          { label: 'ในลูป N รอบ', value: 'O(n²)', tone: 'fault', icon: 'clock' },
          { label: 'ทางแก้', value: 'Deque', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'shift-warning',
          icon: 'flag',
          title: 'กับดักคิวบน Array',
          rows: [
            { label: 'array.shift()', value: 'เลื่อนของทั้งแถว O(n)', accent: 'rose' },
            { label: 'ทางแก้', value: 'Index Pointer / Deque', accent: 'teal' },
          ],
          footnote: 'AI ชอบเขียน queue.shift() ใน BFS ซึ่งช้ามากเมื่อคิวใหญ่',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'เลี่ยง .shift() ในลูปใหญ่ ด้วยการขยับ index head แทน',
          code: `// แทนที่จะใช้ queue.shift() (O(n) ทุกรอบ)
let head = 0;
while (head < queue.length) {
  const item = queue[head++]; // O(1) ไม่ต้องเลื่อนข้อมูล!
}`,
        },
      };
    }

    case 'lru_cache': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'LRU Cache จับคู่ HashMap กับ Doubly Linked List เพื่อย้ายโหนดที่ใช้ล่าสุดไปหัวแถวใน O(1)',
        nodes: [
          {
            id: 'map',
            x: 155,
            y: 255,
            kind: 'key',
            color: 'violet',
            label: 'HashMap',
            sublabel: 'ชี้ตรงถึงโหนด O(1)',
            badge: 'key → node',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'dll',
            x: 425,
            y: 255,
            kind: 'heap',
            color: 'teal',
            label: 'Doubly Linked List',
            sublabel: 'ย้ายหัว-ท้ายใน O(1)',
            badge: 'ล่าสุด → เก่าสุด',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['HOT', 'MID', 'OLD'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'map-dll',
            from: { x: 212, y: 255 },
            to: { x: 365, y: 255 },
            visible: true,
            color: 'violet',
            label: 'ย้ายไปหัวแถว O(1)',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'GET / PUT', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'ลบตัวเก่าสุด', value: 'O(1)', tone: 'hit', icon: 'clock' },
          { label: 'โครงสร้าง', value: 'Map + DLL', tone: 'flow', icon: 'db' },
          { label: 'ใช้งานจริง', value: 'LRU Cache', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'lru-combo',
          icon: 'shield',
          title: 'เคสเด่นของ Linked List',
          rows: [
            { label: 'HashMap', value: 'ค้นหาโหนดใน O(1)', accent: 'violet' },
            { label: 'Doubly Linked List', value: 'ย้าย/ตัดโหนดใน O(1)', accent: 'teal' },
          ],
          footnote: 'ใช้ Linked List เมื่อต้องย้ายโหนดตรงกลางบ่อยจริง',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปข้อดีของ Array ในงานจริงเทียบกับ Linked List',
        nodes: [
          cpuNode({
            color: 'emerald',
            sublabel: 'L1 Cache Line 64B',
            badge: 'Hit 88%',
            badgeTone: 'teal',
            highlight: true,
          }),
          {
            id: 'arr',
            x: 375,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Dynamic Array',
            sublabel: 'ค่าเริ่มต้นหลัก',
            badge: 'เรียงติดกัน',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['[0]', '[1]', '[2]', '[3]'],
            visible: true,
          },
          {
            id: 'lru',
            x: 625,
            y: 255,
            kind: 'heap',
            color: 'violet',
            label: 'Linked List',
            sublabel: 'เฉพาะเคสพิเศษ',
            badge: 'LRU Cache',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-arr',
            from: { x: 192, y: 255 },
            to: { x: 316, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'arr-lru',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DEFAULT', value: 'Array', tone: 'hit', icon: 'db' },
          { label: 'CACHE HIT', value: '88%', tone: 'hit', icon: 'zap' },
          { label: 'PUSH ท้าย', value: 'Avg O(1)', tone: 'hit', icon: 'clock' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
