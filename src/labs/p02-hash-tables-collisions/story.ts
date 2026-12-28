import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts?: {
  keySublabel?: string;
  keyBadge?: string;
  keyBadgeTone?: DioramaNodeSpec['badgeTone'];
  hashColor?: DioramaNodeSpec['color'];
  hashSublabel?: string;
  hashBadge?: string;
  hashBadgeTone?: DioramaNodeSpec['badgeTone'];
  hashFault?: boolean;
  hashHighlight?: boolean;
  bucketColor?: DioramaNodeSpec['color'];
  bucketLabel?: string;
  bucketSublabel?: string;
  bucketBadge?: string;
  bucketBadgeTone?: DioramaNodeSpec['badgeTone'];
  bucketFault?: boolean;
  bucketHighlight?: boolean;
  bucketSlots?: string[];
}): DioramaNodeSpec[] {
  return [
    {
      id: 'key',
      x: 130,
      y: 255,
      kind: 'key',
      color: 'amber',
      label: 'Key',
      sublabel: opts?.keySublabel ?? '"user_42"',
      badge: opts?.keyBadge,
      badgeTone: opts?.keyBadgeTone,
      visible: true,
    },
    {
      id: 'hash',
      x: 370,
      y: 255,
      kind: 'cpu',
      color: opts?.hashColor ?? 'blue',
      label: 'Hash Function',
      sublabel: opts?.hashSublabel ?? 'hash(k) % 16',
      badge: opts?.hashBadge,
      badgeTone: opts?.hashBadgeTone,
      fault: opts?.hashFault,
      highlight: opts?.hashHighlight,
      metaSlots: ['HASH %'],
      visible: true,
    },
    {
      id: 'buckets',
      x: 625,
      y: 255,
      kind: 'bucket',
      color: opts?.bucketColor ?? 'teal',
      label: opts?.bucketLabel ?? 'Buckets (Array)',
      sublabel: opts?.bucketSublabel ?? '16 ช่อง',
      badge: opts?.bucketBadge,
      badgeTone: opts?.bucketBadgeTone,
      fault: opts?.bucketFault,
      highlight: opts?.bucketHighlight,
      metaSlots: opts?.bucketSlots ?? ['[0]', '[1]', '*[3]', '[4]'],
      visible: true,
    },
  ];
}

export function renderHashTableStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'slow_array_search': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หากเก็บข้อมูลคู่ Key-Value ใน Array ธรรมดา การค้นหาต้องไล่เทียบทีละช่องเป็น O(n)',
        nodes: baseNodes({
          keySublabel: 'หา "user_42"',
          hashColor: 'rose',
          hashSublabel: 'ไล่ทีละช่อง',
          hashBadge: 'ไม่มีสารบัญ!',
          hashBadgeTone: 'fault',
          hashFault: true,
          bucketColor: 'amber',
          bucketLabel: 'Array ธรรมดา',
          bucketSublabel: 'ต้องสแกนทุกช่อง',
          bucketSlots: ['u1', 'u2', '...', 'u42'],
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'O(n) สแกนยาว',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ค้นหาเฉลี่ย', value: 'O(n)', tone: 'fault', icon: 'alert' },
          { label: 'จำนวนช่อง', value: '10,000', tone: 'flow', icon: 'db' },
          { label: 'ก้าวที่ต้องเดิน', value: '~5,000', tone: 'fault', icon: 'clock' },
          { label: 'โครงสร้าง', value: 'Array', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'array-lookup-slow',
          icon: 'flag',
          title: 'ทำไม Array ไม่พอ',
          rows: [
            { label: 'รู้เลขช่อง [42]', value: 'O(1) ไวมาก', accent: 'teal' },
            { label: 'รู้แค่ชื่อ "user_42"', value: 'ต้องไล่หา O(n)', accent: 'rose' },
          ],
          footnote: 'เราต้องการวิธีแปลงชื่อ Key ให้เป็นเลขช่องทันที',
        },
      };
    }

    case 'hash_to_index': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Hash Function แปลงชื่อ Key เป็นตัวเลขแล้วหารเอาเศษเพื่อกระโดดเปิดช่อง Array ได้ทันทีใน 1 ก้าว',
        nodes: baseNodes({
          keySublabel: '"user_42"',
          hashColor: 'blue',
          hashSublabel: 'hash("user_42") % 16',
          hashBadge: 'ได้เลขช่อง 3!',
          hashBadgeTone: 'teal',
          hashHighlight: true,
          bucketColor: 'emerald',
          bucketSublabel: 'เปิดช่อง [3] ทันที',
          bucketBadge: '1 ก้าว O(1)',
          bucketBadgeTone: 'teal',
          bucketHighlight: true,
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: '"user_42"',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '→ ช่อง [3]',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนช่อง', value: '16', tone: 'flow', icon: 'db' },
          { label: 'LOAD FACTOR', value: '0.31', tone: 'hit', icon: 'cpu' },
          { label: 'ค้นเฉลี่ย', value: '1.0 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'แย่สุด', value: '1 ก้าว', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'hash-formula',
          icon: 'bolt',
          title: 'ความลับของ O(1)',
          rows: [
            { label: 'hash("user_42")', value: '→ 8371', accent: 'amber' },
            { label: '8371 % 16', value: '→ ช่อง [3]', accent: 'teal' },
          ],
          footnote: 'Key เดิมต้องได้ตัวเลขเดิมเสมอ (Deterministic)',
        },
      };
    }

    case 'collision_happens': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อ 2 Key ที่ต่างกันคำนวณแล้วได้เลขช่อง [3] ซ้ำกัน จะเกิด Hash Collision',
        nodes: [
          ...baseNodes({
            keySublabel: '"user_88"',
            keyBadge: 'ลงช่อง [3] ซ้ำ!',
            keyBadgeTone: 'amber',
            hashColor: 'amber',
            hashSublabel: 'hash("user_88") % 16',
            hashBadge: 'ได้ 3 เหมือนกัน!',
            hashBadgeTone: 'amber',
            bucketColor: 'amber',
            bucketSublabel: 'มี "user_42" อยู่แล้ว',
            bucketBadge: 'Collision!',
            bucketBadgeTone: 'fault',
            bucketFault: true,
          }),
          {
            id: 'old-key',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'teal',
            label: '"user_42"',
            sublabel: 'จองช่อง [3] ก่อน',
            badge: 'index = 3',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'old-h',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            dashed: true,
            label: 'ชนกันที่ [3]!',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            fault: true,
            label: 'แย่งช่อง [3]',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนช่อง', value: '16', tone: 'flow', icon: 'db' },
          { label: 'KEY ชนกัน', value: '2 ตัว', tone: 'warn', icon: 'alert' },
          { label: 'ตำแหน่ง', value: 'ช่อง [3]', tone: 'warn', icon: 'cpu' },
          { label: 'สถานะ', value: 'Collision', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'why-collision',
          icon: 'flag',
          title: 'ทำไมถึงเลี่ยงไม่พ้น',
          rows: [
            { label: 'Key ที่เป็นไปได้', value: 'ไม่จำกัด', accent: 'amber' },
            { label: 'ช่อง Array ที่มี', value: 'จำกัด (16 ช่อง)', accent: 'rose' },
          ],
          footnote: 'ตามหลักนกพิราบ การชนกันต้องเกิดขึ้นแน่นอน',
        },
      };
    }

    case 'chaining': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Separate Chaining แก้ Hash Collision ด้วยการห้อยรายการย่อยต่อท้ายในช่องเดียวกัน',
        nodes: [
          ...baseNodes({
            keySublabel: '"user_88"',
            hashColor: 'blue',
            hashSublabel: 'ลงช่อง [3]',
            bucketColor: 'teal',
            bucketSublabel: 'ห้อยแถวย่อยใน [3]',
            bucketBadge: '1.4 ก้าวเฉลี่ย',
            bucketBadgeTone: 'teal',
            bucketHighlight: true,
          }),
          {
            id: 'chain',
            x: 370,
            y: 68,
            kind: 'queue',
            color: 'violet',
            label: 'Separate Chaining',
            sublabel: 'ต่อหางในช่อง [3]',
            badge: 'เทียบ Key จริง',
            badgeTone: 'violet',
            highlight: true,
            metaSlots: ['u42', 'u88'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'h-chain',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'ไล่เฉพาะในช่อง [3]',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนช่อง', value: '16', tone: 'flow', icon: 'db' },
          { label: 'LOAD FACTOR', value: '0.50', tone: 'hit', icon: 'cpu' },
          { label: 'ค้นเฉลี่ย', value: '1.4 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'แย่สุด', value: '2 ก้าว', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'chaining-info',
          icon: 'shield',
          title: 'Separate Chaining',
          rows: [
            { label: 'เก็บเป็นแถวย่อย', value: 'ในช่องเดียวกัน', accent: 'violet' },
            { label: 'Java HashMap', value: 'ยาว >8 → Tree', accent: 'teal' },
          ],
          footnote: 'ตราบใดที่แถวย่อยสั้น การค้นยังใกล้ O(1) มาก',
        },
      };
    }

    case 'open_addressing': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Open Addressing แก้ Hash Collision ด้วยการขยับหาช่องว่างถัดไปใน Array เดิมเพื่อ Cache Locality ที่ดีขึ้น',
        nodes: baseNodes({
          keySublabel: '"user_88"',
          hashColor: 'blue',
          hashSublabel: 'ช่อง [3] เต็ม → ขยับ +1',
          hashBadge: 'Probing',
          hashBadgeTone: 'violet',
          bucketColor: 'teal',
          bucketSublabel: 'วางที่ช่องว่าง [4]',
          bucketBadge: 'ติดกันใน RAM',
          bucketBadgeTone: 'teal',
          bucketHighlight: true,
          bucketSlots: ['[0]', '[1]', 'u42', '*u88'],
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            label: '[3] เต็ม → ไป [4]',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีแก้', value: 'Probing', tone: 'flow', icon: 'cpu' },
          { label: 'CACHE HIT', value: 'สูงขึ้น', tone: 'hit', icon: 'zap' },
          { label: 'ค้นเฉลี่ย', value: '1.3 ก้าว', tone: 'hit', icon: 'clock' },
          { label: 'ตัวอย่าง', value: 'Py Dict', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'open-addressing-note',
          icon: 'pulse',
          title: 'Open Addressing',
          rows: [
            { label: 'ช่อง [3] มีคนอยู่', value: 'ขยับไปลอง [4]', accent: 'violet' },
            { label: 'ข้อดี', value: 'ข้อมูลติดกัน ถูกใจ L1', accent: 'teal' },
          ],
          footnote: 'ใช้ใน Python dict และ Rust HashMap รุ่นใหม่',
        },
      };
    }

    case 'load_factor': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อ Load Factor เกิน 0.75 ช่อง Array แน่นจนการชนพุ่ง ต้องเตรียมขยายตาราง',
        nodes: baseNodes({
          keySublabel: '12 รายการ',
          hashColor: 'amber',
          hashSublabel: '12 ÷ 16 = 0.75',
          hashBadge: 'เริ่มแน่นแล้ว!',
          hashBadgeTone: 'amber',
          bucketColor: 'amber',
          bucketSublabel: '12 / 16 ช่องถูกใช้',
          bucketBadge: 'Load = 0.75',
          bucketBadgeTone: 'amber',
          bucketSlots: ['เต็ม', 'เต็ม', '*เต็ม', 'ว่าง'],
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ชนบ่อยขึ้น!',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#f59e0b', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนช่อง', value: '16', tone: 'flow', icon: 'db' },
          { label: 'LOAD FACTOR', value: '0.75', tone: 'warn', icon: 'alert' },
          { label: 'ค้นเฉลี่ย', value: '2.1 ก้าว', tone: 'warn', icon: 'clock' },
          { label: 'เกณฑ์ขยาย', value: '≥ 0.75', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'load-factor-formula',
          icon: 'clock',
          title: 'สูตร Load Factor',
          rows: [
            { label: 'จำนวนของ ÷ จำนวนช่อง', value: '12 / 16 = 0.75', accent: 'amber' },
            { label: 'ปล่อยเต็ม > 0.9', value: 'ชนรัวจนช้า', accent: 'rose' },
          ],
          footnote: 'ต้องรีบขยายตารางก่อนการค้นเสื่อมความเร็ว',
        },
      };
    }

    case 'rehash': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Rehashing ขยายตารางจาก 16 เป็น 32 ช่องแล้วย้ายของทั้งหมดลงช่องใหม่เพื่อคืนความเร็ว O(1)',
        nodes: baseNodes({
          keySublabel: 'ย้าย 12 รายการ',
          hashColor: 'blue',
          hashSublabel: 'hash(k) % 32',
          hashBadge: 'คำนวณช่องใหม่!',
          hashBadgeTone: 'teal',
          hashHighlight: true,
          bucketColor: 'emerald',
          bucketLabel: 'Buckets 32 ช่อง',
          bucketSublabel: '12 ÷ 32 = 0.38',
          bucketBadge: 'กลับมา 1.1 ก้าว!',
          bucketBadgeTone: 'teal',
          bucketHighlight: true,
          bucketSlots: ['[2]', 'ว่าง', '[19]', 'ว่าง'],
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '16 → 32 ช่อง',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนช่อง', value: '32', tone: 'hit', icon: 'db' },
          { label: 'LOAD FACTOR', value: '0.38', tone: 'hit', icon: 'cpu' },
          { label: 'ค้นเฉลี่ย', value: '1.1 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'ต้นทุนเพิ่ม', value: 'Avg O(1)', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'rehash-steps',
          icon: 'bolt',
          title: 'จังหวะ Rehashing',
          rows: [
            { label: '1. ขยายขนาด 2 เท่า', value: '16 → 32 ช่อง', accent: 'teal' },
            { label: '2. ย้ายของด้วย % 32', value: 'กระจายใหม่หมด', accent: 'teal' },
          ],
          footnote: 'นานๆ ทำที จึงยังเฉลี่ยเป็น Amortized O(1)',
        },
      };
    }

    case 'worst_case_dos': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หาก Hash Function แย่หรือโดน Hash Flooding ทุก Key จะลงช่อง [0] จนเสื่อมเป็น O(n)',
        nodes: [
          ...baseNodes({
            keySublabel: 'Key 16 ตัว',
            hashColor: 'rose',
            hashSublabel: 'hash(k) = 0 หมด!',
            hashBadge: 'Hash Flooding!',
            hashBadgeTone: 'fault',
            hashFault: true,
            bucketColor: 'rose',
            bucketSublabel: 'กองที่ช่อง [0]',
            bucketBadge: 'พังเป็น O(n)!',
            bucketBadgeTone: 'fault',
            bucketFault: true,
            bucketSlots: ['*16ตัว', 'ว่าง', 'ว่าง', 'ว่าง'],
          }),
          {
            id: 'long-chain',
            x: 370,
            y: 68,
            kind: 'queue',
            color: 'rose',
            label: 'ต่อแถวยาว 16 ตัว',
            sublabel: 'กลายเป็น Linked List!',
            badge: 'Worst Case O(n)',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['k1', 'k2', '...', 'k16'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'h-chain',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'สแกนทั้งแถว!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.6 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนช่อง', value: '16', tone: 'flow', icon: 'db' },
          { label: 'ชนในช่อง [0]', value: '16 ตัว', tone: 'fault', icon: 'alert' },
          { label: 'ค้นเฉลี่ย', value: '8.5 ก้าว', tone: 'fault', icon: 'clock' },
          { label: 'WORST CASE', value: 'O(n)', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'dos-warning',
          icon: 'flag',
          title: 'ทำไม O(1) ไม่การันตี 100%',
          rows: [
            { label: 'Hash กระจายแย่', value: 'กองช่องเดียวกันหมด', accent: 'rose' },
            { label: 'ทางป้องกัน', value: 'สุ่ม Hash Seed', accent: 'teal' },
          ],
          footnote: 'ภาษาสมัยใหม่สุ่ม Seed กันแฮกเกอร์ยิง Key ซ้ำ',
        },
      };
    }

    case 'immutable_key': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Map หรือ Set กับ Key ที่ไม่เปลี่ยนค่า แทน plain Object ที่เสี่ยงบั๊ก __proto__',
        nodes: baseNodes({
          keySublabel: 'String / Number',
          keyBadge: 'ห้าม Mutate!',
          keyBadgeTone: 'amber',
          hashColor: 'teal',
          hashSublabel: 'new Map() ปลอดภัย',
          hashBadge: 'กัน Prototype',
          hashBadgeTone: 'teal',
          hashHighlight: true,
          bucketColor: 'emerald',
          bucketLabel: 'Map / Set',
          bucketSublabel: 'หาเจอแน่นอน O(1)',
          bucketBadge: 'แนะนำ',
          bucketBadgeTone: 'teal',
          bucketHighlight: true,
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ปลอดภัย + O(1)',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'KEY ที่ควรใช้', value: 'Immutable', tone: 'hit', icon: 'shield' },
          { label: 'แนะนำใน JS', value: 'new Map()', tone: 'hit', icon: 'db' },
          { label: 'ระวัง', value: '__proto__', tone: 'warn', icon: 'alert' },
          { label: 'ความเร็ว', value: 'Avg O(1)', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'safe-map',
          icon: 'shield',
          title: 'ข้อควรระวังในงานจริง',
          rows: [
            { label: 'แก้ค่า Key หลังใส่ Map', value: 'หาของไม่เจอ!', accent: 'rose' },
            { label: 'คีย์จากผู้ใช้ใน JS', value: 'ใช้ Map ไม่ใช้ {}', accent: 'teal' },
          ],
          footnote: 'plain Object เสี่ยง Prototype Pollution ถ้าคีย์มาจาก user',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ใช้ new Map() แทน plain {} เมื่อรับคีย์จากผู้ใช้หรือเพิ่ม-ลบข้อมูลบ่อย',
          code: `// ปลอดภัยจาก __proto__ / toString ชนกับ built-in
const counts = new Map<string, number>();
counts.set(userKey, (counts.get(userKey) ?? 0) + 1);`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปการทำงานของ Hash Table ตั้งแต่ Hash Function, Collision, Rehash ไปจนถึง Worst Case',
        nodes: baseNodes({
          keySublabel: 'Immutable Key',
          hashColor: 'blue',
          hashSublabel: 'hash(k) % size',
          hashBadge: 'กระจายดี',
          hashBadgeTone: 'teal',
          hashHighlight: true,
          bucketColor: 'emerald',
          bucketLabel: 'Hash Table',
          bucketSublabel: 'Load < 0.75',
          bucketBadge: 'Avg O(1)',
          bucketBadgeTone: 'teal',
          bucketHighlight: true,
        }),
        links: [
          {
            id: 'k-h',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'h-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ค้นเฉลี่ย', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'WORST CASE', value: 'O(n)', tone: 'warn', icon: 'alert' },
          { label: 'REHASH ที่', value: '0.75', tone: 'flow', icon: 'db' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
