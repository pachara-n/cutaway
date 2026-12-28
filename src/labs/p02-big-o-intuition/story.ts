import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts?: {
  inSublabel?: string;
  inBadge?: string;
  inBadgeTone?: DioramaNodeSpec['badgeTone'];
  cpuColor?: DioramaNodeSpec['color'];
  cpuLabel?: string;
  cpuSublabel?: string;
  cpuBadge?: string;
  cpuBadgeTone?: DioramaNodeSpec['badgeTone'];
  cpuFault?: boolean;
  cpuHighlight?: boolean;
  cpuSlots?: string[];
  outColor?: DioramaNodeSpec['color'];
  outLabel?: string;
  outSublabel?: string;
  outBadge?: string;
  outBadgeTone?: DioramaNodeSpec['badgeTone'];
  outFault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'input',
      x: 130,
      y: 255,
      kind: 'bucket',
      color: 'blue',
      label: 'ข้อมูลเข้า',
      sublabel: opts?.inSublabel ?? 'N = 10,000',
      badge: opts?.inBadge,
      badgeTone: opts?.inBadgeTone,
      metaSlots: ['1', '2', '...', 'N'],
      visible: true,
    },
    {
      id: 'cpu',
      x: 370,
      y: 255,
      kind: 'cpu',
      color: opts?.cpuColor ?? 'blue',
      label: opts?.cpuLabel ?? 'โค้ดทำงาน',
      sublabel: opts?.cpuSublabel,
      badge: opts?.cpuBadge,
      badgeTone: opts?.cpuBadgeTone,
      fault: opts?.cpuFault,
      highlight: opts?.cpuHighlight,
      metaSlots: opts?.cpuSlots,
      visible: true,
    },
    {
      id: 'app',
      x: 625,
      y: 255,
      kind: 'laptop',
      color: opts?.outColor ?? 'blue',
      label: opts?.outLabel ?? 'หน้าเว็บลูกค้า',
      sublabel: opts?.outSublabel,
      badge: opts?.outBadge,
      badgeTone: opts?.outBadgeTone,
      fault: opts?.outFault,
      visible: true,
    },
  ];
}

export function renderBigOStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'small_test_ok': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตอนเทสต์ด้วยข้อมูล 50 รายการ โค้ดทำงานเสร็จภายในไม่ถึง 1 มิลลิวินาที',
        nodes: baseNodes({
          inSublabel: 'N = 50 แถว',
          cpuColor: 'emerald',
          cpuLabel: 'ลูปซ้อน O(n²)',
          cpuSublabel: '2,500 รอบ',
          cpuBadge: 'ผ่านเทสต์!',
          cpuBadgeTone: 'teal',
          cpuSlots: ['O(n²)'],
          outColor: 'emerald',
          outSublabel: 'เร็ว < 1 ms',
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '< 1 ms',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '50', tone: 'flow', icon: 'users' },
          { label: 'รอบทำงาน', value: '2,500', tone: 'hit', icon: 'cpu' },
          { label: 'เวลาตอบ', value: '< 1 ms', tone: 'hit', icon: 'clock' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'small-n-illusion',
          icon: 'flag',
          title: 'ตอนเทสต์ในเครื่อง',
          rows: [
            { label: 'N = 50 แถว', value: '50 × 50 = 2,500', accent: 'teal' },
            { label: 'ความรู้สึก', value: 'ไวมาก ไม่ติดขัด', accent: 'teal' },
          ],
          footnote: 'ข้อมูลเล็กทำให้บั๊กความเร็วซ่อนตัวได้เนียน',
        },
      };
    }

    case 'prod_boom': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อข้อมูลโตเป็น 10,000 แถว โค้ด O(n²) ต้องทำงานถึง 100 ล้านรอบจนหน้าเว็บค้าง',
        nodes: baseNodes({
          inSublabel: 'N = 10,000 แถว',
          inBadge: 'โต 200 เท่า',
          inBadgeTone: 'amber',
          cpuColor: 'rose',
          cpuLabel: 'ลูปซ้อน O(n²)',
          cpuSublabel: '100,000,000 รอบ!',
          cpuBadge: 'CPU พุ่ง 100%!',
          cpuBadgeTone: 'fault',
          cpuFault: true,
          cpuSlots: ['O(n²)'],
          outColor: 'rose',
          outSublabel: 'หมุนค้าง 1.2s',
          outBadge: 'ช้าจนพัง!',
          outBadgeTone: 'fault',
          outFault: true,
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.5 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: '100M รอบ · ค้าง!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '10,000', tone: 'warn', icon: 'users' },
          { label: 'รอบทำงาน', value: '100M', tone: 'fault', icon: 'alert' },
          { label: 'เวลาตอบ', value: '1,200 ms', tone: 'fault', icon: 'clock' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'on2-explosion',
          icon: 'bolt',
          title: 'ทำไมจู่ๆ ถึงค้าง',
          rows: [
            { label: 'N เพิ่ม 10 เท่า', value: 'งานพุ่ง 100 เท่า', accent: 'rose' },
            { label: '10,000²', value: '= 100,000,000', accent: 'rose' },
          ],
          footnote: 'Big-O วัดอัตราการโต ไม่ใช่วินาทีตายตัว',
        },
      };
    }

    case 'hidden_loop': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมธอดอย่าง Array.includes() หรือ .find() ซ่อนลูป O(n) ไว้ข้างในลูปหลัก',
        nodes: [
          ...baseNodes({
            inSublabel: 'orders (10k)',
            cpuColor: 'rose',
            cpuLabel: '.filter() ชั้นนอก',
            cpuSublabel: 'เรียก .includes()',
            cpuBadge: 'Hidden Loop!',
            cpuBadgeTone: 'fault',
            cpuFault: true,
            cpuSlots: ['O(n)×O(n)'],
            outColor: 'rose',
            outSublabel: 'ค้างเงียบ!',
            outFault: true,
          }),
          {
            id: 'banned-arr',
            x: 370,
            y: 68,
            kind: 'queue',
            color: 'rose',
            label: 'banned Array',
            sublabel: 'ไล่หาทีละช่อง O(n)',
            badge: 'สแกนซ้ำ 10,000 รอบ',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['id1', 'id2', '...'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.2 },
          },
          {
            id: 'cpu-arr',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '.includes() ทุกตัว!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.8 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '10,000', tone: 'warn', icon: 'users' },
          { label: 'รอบทำงาน', value: '100M', tone: 'fault', icon: 'alert' },
          { label: 'เวลาตอบ', value: '1,200 ms', tone: 'fault', icon: 'clock' },
          { label: 'ความซับซ้อน', value: 'O(n²)', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'hidden-loop-list',
          icon: 'flag',
          title: 'ตัวการแอบซ่อน',
          rows: [
            { label: 'Array.includes()', value: 'O(n)', accent: 'rose' },
            { label: 'Array.find() / indexOf()', value: 'O(n)', accent: 'rose' },
          ],
          footnote: 'โค้ดสั้นแค่บรรทัดเดียว แต่ซ่อนลูป 2 ชั้น',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'โค้ดสั้นที่แอบเป็น O(n²) เพราะ .includes() ต้องไล่เช็ก Array ทุกรอบ',
          code: `// ระวัง: orders.length = 10,000, banned.length = 10,000
const safe = orders.filter((o) => !banned.includes(o.userId));
// รวมงาน = 10,000 × 10,000 = 100,000,000 รอบ!`,
        },
      };
    }

    case 'big_o_meaning': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Big-O วัดแนวโน้มการเติบโตของจำนวนก้าวเมื่อ N เพิ่มขึ้น โดยตัดค่าคงที่ทิ้ง',
        nodes: baseNodes({
          inSublabel: 'N เพิ่มขึ้นเรื่อยๆ',
          cpuColor: 'blue',
          cpuLabel: 'อัตราการโต',
          cpuSublabel: 'Upper Bound',
          cpuBadge: 'ตัดค่าคงที่ทิ้ง',
          cpuBadgeTone: 'neutral',
          cpuSlots: ['f(N)'],
          outColor: 'teal',
          outLabel: 'เส้นโค้งความเร็ว',
          outSublabel: 'เทียบกันตอน N โต',
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            label: 'ขยาย N',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ดูตอน N ใหญ่',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'O(1)', value: '1 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'O(log n)', value: '14 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'O(n)', value: '10k ก้าว', tone: 'warn', icon: 'cpu' },
          { label: 'O(n²)', value: '100M ก้าว', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'growth-classes',
          icon: 'pulse',
          title: 'เทียบที่ N = 10,000',
          rows: [
            { label: 'O(1) คงที่', value: '1 ก้าว', accent: 'teal' },
            { label: 'O(log n) ตัดครึ่ง', value: '14 ก้าว', accent: 'teal' },
            { label: 'O(n) เดินรอบเดียว', value: '10,000 ก้าว', accent: 'amber' },
            { label: 'O(n²) ลูปซ้อน', value: '100,000,000', accent: 'rose' },
          ],
        },
      };
    }

    case 'o1_constant': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'O(1) หยิบข้อมูลตรงช่องด้วย Index หรือ Hash Key ใช้แค่ 1 ก้าวเสมอ',
        nodes: baseNodes({
          inSublabel: 'key / index',
          cpuColor: 'emerald',
          cpuLabel: 'O(1) หยิบตรงจุด',
          cpuSublabel: 'ไม่สนว่า N ใหญ่แค่ไหน',
          cpuBadge: '1 ก้าวเสมอ',
          cpuBadgeTone: 'teal',
          cpuHighlight: true,
          cpuSlots: ['O(1)'],
          outColor: 'emerald',
          outSublabel: 'ไวคงที่',
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '1 ก้าว!',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '1,000,000', tone: 'flow', icon: 'users' },
          { label: 'รอบทำงาน', value: '1', tone: 'hit', icon: 'zap' },
          { label: 'เวลาตอบ', value: '< 1 ms', tone: 'hit', icon: 'clock' },
          { label: 'ความซับซ้อน', value: 'O(1)', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'o1-examples',
          icon: 'bolt',
          title: 'ตัวอย่าง O(1)',
          rows: [
            { label: 'Array[index]', value: 'เปิดตรงช่อง', accent: 'teal' },
            { label: 'Set.has() / Map.get()', value: '1 ก้าวเฉลี่ย', accent: 'teal' },
          ],
          footnote: '10 ชิ้นหรือ 1 ล้านชิ้น ก็ใช้เวลาเท่ากัน',
        },
      };
    }

    case 'ologn_halve': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'O(log n) ตัดครึ่งข้อมูลทิ้งทีละรอบ ข้อมูล 1 ล้านรายการใช้แค่ 20 ก้าว',
        nodes: baseNodes({
          inSublabel: 'N = 10,000 (เรียง)',
          cpuColor: 'teal',
          cpuLabel: 'O(log n) ตัดครึ่ง',
          cpuSublabel: '10k → 5k → 2.5k ...',
          cpuBadge: 'แค่ 14 ก้าว!',
          cpuBadgeTone: 'teal',
          cpuHighlight: true,
          cpuSlots: ['÷2'],
          outColor: 'emerald',
          outSublabel: '0.28 ms',
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ตัดทิ้ง 50%',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '14 ก้าว',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '10,000', tone: 'flow', icon: 'users' },
          { label: 'รอบทำงาน', value: '14', tone: 'hit', icon: 'zap' },
          { label: 'เวลาตอบ', value: '0.28 ms', tone: 'hit', icon: 'clock' },
          { label: 'ความซับซ้อน', value: 'O(log n)', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'ologn-magic',
          icon: 'pulse',
          title: 'โต 2 เท่า เพิ่มแค่ 1 ก้าว',
          rows: [
            { label: 'N = 10,000', value: '14 ก้าว', accent: 'teal' },
            { label: 'N = 1,000,000', value: '20 ก้าว', accent: 'teal' },
          ],
          footnote: 'เช่น Binary Search และ Index ใน DB',
        },
      };
    }

    case 'space_time': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ยอมใช้ RAM เพิ่มสร้าง Hash Set เพื่อให้การเช็กข้างในลูปเหลือ O(1) รวมทั้งฟังก์ชันเป็น O(n)',
        nodes: [
          ...baseNodes({
            inSublabel: 'orders (10k)',
            cpuColor: 'teal',
            cpuLabel: 'เดินรอบเดียว O(n)',
            cpuSublabel: '10,000 รอบ',
            cpuBadge: 'เร็วขึ้น 60x!',
            cpuBadgeTone: 'teal',
            cpuHighlight: true,
            cpuSlots: ['O(n)'],
            outColor: 'emerald',
            outSublabel: 'ตอบใน 20 ms',
            outBadge: 'ลื่น!',
            outBadgeTone: 'teal',
          }),
          {
            id: 'hash-set',
            x: 370,
            y: 68,
            kind: 'heap',
            color: 'violet',
            label: 'Hash Set (RAM)',
            sublabel: 'จองพื้นที่ O(n)',
            badge: 'set.has() → O(1)',
            badgeTone: 'violet',
            highlight: true,
            metaSlots: ['Set', 'O(n)'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'cpu-set',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'เช็กซ้ำ O(1)',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '20 ms',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '10,000', tone: 'flow', icon: 'users' },
          { label: 'รอบทำงาน', value: '20,000', tone: 'hit', icon: 'zap' },
          { label: 'เวลาตอบ', value: '20 ms', tone: 'hit', icon: 'clock' },
          { label: 'RAM เพิ่ม', value: 'O(n)', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'space-time-tradeoff',
          icon: 'shield',
          title: 'Space-Time Trade-off',
          rows: [
            { label: 'เดิม O(n²)', value: '100M รอบ · 1.2s', accent: 'rose' },
            { label: 'ใหม่ O(n) + Set', value: '20k รอบ · 20ms', accent: 'teal' },
          ],
          footnote: 'แลก RAM นิดหน่อย ได้ความเร็วคืนมหาศาล',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'แปลง Array เป็น Set ก่อนเข้าลูป เปลี่ยน O(n²) → O(n) ทันที',
          code: `const bannedSet = new Set(banned); // สร้างครั้งเดียว O(n)
const safe = orders.filter((o) => !bannedSet.has(o.userId)); // เช็ก O(1) ต่อรอบ`,
        },
      };
    }

    case 'amortized': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Amortized O(1) คือการที่งานส่วนใหญ่ถูกมาก มีงานแพงโผล่มานานๆ ครั้ง เฉลี่ยแล้วต่อรอบยังเร็วคงที่',
        nodes: baseNodes({
          inSublabel: 'push() 10,000 ครั้ง',
          cpuColor: 'amber',
          cpuLabel: 'เฉลี่ย Amortized',
          cpuSublabel: 'นานๆ ย้ายบ้านที',
          cpuBadge: 'เฉลี่ย O(1)',
          cpuBadgeTone: 'amber',
          cpuSlots: ['2x'],
          outColor: 'teal',
          outSublabel: 'รวมยังเป็น O(n)',
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'push ต่อท้าย',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'เฉลี่ย 1 ก้าว',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รอบปกติ', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'รอบขยาย 2x', value: 'O(n)', tone: 'warn', icon: 'clock' },
          { label: 'ค่าเฉลี่ย', value: 'O(1)', tone: 'hit', icon: 'cpu' },
          { label: 'ตัวอย่าง', value: 'push()', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'amortized-note',
          icon: 'clock',
          title: 'Amortized O(1)',
          rows: [
            { label: 'ปกติ (99% ของรอบ)', value: '1 ก้าว', accent: 'teal' },
            { label: 'ตอนเต็ม (ขยาย 2x)', value: 'ก๊อปปี้ทีเดียว', accent: 'amber' },
          ],
          footnote: 'หารเฉลี่ยหลายรอบแล้วต้นทุนต่อครั้งยังนิ่ง',
        },
      };
    }

    case 'scale_check': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ทดสอบขนาดข้อมูลจริงระดับ 20,000 แถวเพื่อแยก O(n²) ออกจาก O(n) ก่อนขึ้น Production',
        nodes: baseNodes({
          inSublabel: 'N = 20,000 แถว',
          inBadge: 'ขนาดจริง!',
          inBadgeTone: 'amber',
          cpuColor: 'teal',
          cpuLabel: 'Benchmark จริง',
          cpuSublabel: 'O(n) จบใน 40 ms',
          cpuBadge: 'vs 4,800 ms!',
          cpuBadgeTone: 'teal',
          cpuHighlight: true,
          cpuSlots: ['20k'],
          outColor: 'emerald',
          outSublabel: 'เร็วกว่า 120 เท่า',
          outBadge: 'พร้อมขึ้นเว็บ',
          outBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '40 ms vs 4.8s',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '20,000', tone: 'warn', icon: 'users' },
          { label: 'O(n²)', value: '4.8 วินาที', tone: 'fault', icon: 'alert' },
          { label: 'O(n) Set', value: '40 ms', tone: 'hit', icon: 'clock' },
          { label: 'เร็วกว่า', value: '120×', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'scale-table',
          icon: 'flag',
          title: 'เทียบที่ N = 20,000',
          rows: [
            { label: 'O(n²) ลูปซ้อน', value: '400M รอบ · 4.8s', accent: 'rose' },
            { label: 'O(n) + Hash Set', value: '40k รอบ · 40ms', accent: 'teal' },
          ],
          footnote: 'อย่าเชื่อผลเทสต์ที่มีแค่ 10–50 รายการ',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป Big-O และ Space-Time Trade-off ด้วย Hash Set',
        nodes: [
          ...baseNodes({
            inSublabel: 'ข้อมูลจริง N',
            cpuColor: 'emerald',
            cpuLabel: 'เลือกโครงสร้างให้ถูก',
            cpuSublabel: 'O(1) / O(log n) / O(n)',
            cpuBadge: 'ไม่ค้าง!',
            cpuBadgeTone: 'teal',
            cpuHighlight: true,
            outColor: 'emerald',
            outSublabel: 'เว็บลื่นทุกขนาด',
          }),
          {
            id: 'set-summary',
            x: 370,
            y: 68,
            kind: 'heap',
            color: 'violet',
            label: 'Set / Map',
            sublabel: 'แลก RAM → O(1)',
            badge: 'อาวุธหลัก',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'in-cpu',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'cpu-set',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'cpu-out',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'O(1)', value: '1 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'O(log n)', value: '14 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'O(n) Set', value: '20 ms', tone: 'hit', icon: 'clock' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
