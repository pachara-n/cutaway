import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function pairNodes(opts?: {
  lColor?: DioramaNodeSpec['color'];
  lLabel?: string;
  lSublabel?: string;
  lBadge?: string;
  lBadgeTone?: DioramaNodeSpec['badgeTone'];
  lFault?: boolean;
  lHighlight?: boolean;
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSublabel?: string;
  midBadge?: string;
  midBadgeTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  midSlots?: string[];
  rColor?: DioramaNodeSpec['color'];
  rLabel?: string;
  rSublabel?: string;
  rBadge?: string;
  rBadgeTone?: DioramaNodeSpec['badgeTone'];
  rFault?: boolean;
  rHighlight?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'left',
      x: 130,
      y: 255,
      kind: 'cpu',
      color: opts?.lColor ?? 'teal',
      label: opts?.lLabel ?? 'Pointer L',
      sublabel: opts?.lSublabel ?? 'เริ่ม index 0',
      badge: opts?.lBadge,
      badgeTone: opts?.lBadgeTone,
      fault: opts?.lFault,
      highlight: opts?.lHighlight,
      metaSlots: ['L'],
      visible: true,
    },
    {
      id: 'array',
      x: 370,
      y: 255,
      kind: 'bucket',
      color: opts?.midColor ?? 'blue',
      label: opts?.midLabel ?? 'Sorted Array',
      sublabel: opts?.midSublabel ?? '[1, 3, 5, 8, 12]',
      badge: opts?.midBadge,
      badgeTone: opts?.midBadgeTone,
      fault: opts?.midFault,
      highlight: opts?.midHighlight,
      metaSlots: opts?.midSlots ?? ['1', '3', '5', '12'],
      visible: true,
    },
    {
      id: 'right',
      x: 625,
      y: 255,
      kind: 'cpu',
      color: opts?.rColor ?? 'amber',
      label: opts?.rLabel ?? 'Pointer R',
      sublabel: opts?.rSublabel ?? 'เริ่ม index n-1',
      badge: opts?.rBadge,
      badgeTone: opts?.rBadgeTone,
      fault: opts?.rFault,
      highlight: opts?.rHighlight,
      metaSlots: ['R'],
      visible: true,
    },
  ];
}

export function renderTwoPointersStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'brute_nested': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ลูปซ้อน O(n²) จับคู่เทียบทุกตัวใน Array 10,000 ช่องจนงานพุ่งเกือบ 50 ล้านครั้ง',
        nodes: pairNodes({
          lColor: 'rose',
          lLabel: 'ลูปนอก (i)',
          lSublabel: '0 → n-1',
          lFault: true,
          midColor: 'rose',
          midLabel: 'เทียบทุกคู่ซ้ำๆ',
          midSublabel: 'N = 10,000',
          midBadge: '50M รอบ!',
          midBadgeTone: 'fault',
          midFault: true,
          rColor: 'rose',
          rLabel: 'ลูปใน (j)',
          rSublabel: 'i+1 → n-1',
          rFault: true,
        }),
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'n รอบ',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.6 },
          },
          {
            id: 'a-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '× n รอบ = O(n²)',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ขนาดข้อมูล', value: '10,000', tone: 'flow', icon: 'db' },
          { label: 'จำนวนเทียบ', value: '50M ครั้ง', tone: 'fault', icon: 'alert' },
          { label: 'ความเร็ว', value: 'O(n²)', tone: 'fault', icon: 'clock' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'brute-cost',
          icon: 'flag',
          title: 'ปัญหาลูปซ้อน 2 ชั้น',
          rows: [
            { label: 'เทียบทุกคู่แบบตาบอด', value: 'n × (n-1) / 2', accent: 'rose' },
            { label: 'ทั้งที่ข้อมูลเรียงอยู่แล้ว', value: 'ไม่ใช้จุดเด่นเลย', accent: 'amber' },
          ],
          footnote: 'เราควรใช้ความเรียงลำดับช่วยตัดคู่ที่เป็นไปไม่ได้ทิ้ง',
        },
      };
    }

    case 'opposite_end': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วางตัวชี้ L ที่ต้นแถวและ R ที่ท้ายแถวของข้อมูลที่เรียงแล้ว เพื่อบีบเข้าหากันในรอบเดียว O(n)',
        nodes: pairNodes({
          lHighlight: true,
          lBadge: 'เล็กสุด',
          lBadgeTone: 'teal',
          midColor: 'emerald',
          midLabel: 'Sorted Array',
          midSublabel: 'เป้า sum = 8',
          midBadge: 'จบใน O(n)!',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['*1', '3', '5', '*12'],
          rHighlight: true,
          rBadge: 'ใหญ่สุด',
          rBadgeTone: 'amber',
        }),
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'น้อยไป → L++',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'r-a',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'amber',
            label: 'มากไป → R--',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ขนาดข้อมูล', value: '10,000', tone: 'flow', icon: 'db' },
          { label: 'จำนวนเทียบ', value: '≤ 10,000', tone: 'hit', icon: 'zap' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'clock' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'opposite-rule',
          icon: 'bolt',
          title: 'กฎ Opposite-End',
          rows: [
            { label: 'sum < target', value: 'ขยับ L++ (เพิ่มค่า)', accent: 'teal' },
            { label: 'sum > target', value: 'ขยับ R-- (ลดค่า)', accent: 'amber' },
          ],
          footnote: 'ตัวชี้ไม่เคยเดินถอยหลัง จึงจบภายในรอบเดียว',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Opposite-End Two Pointers บน Array ที่เรียงลำดับแล้ว (O(n) time, O(1) space)',
          code: `let l = 0, r = nums.length - 1;
while (l < r) {
  const sum = nums[l] + nums[r];
  if (sum === target) return [l, r];
  if (sum < target) l++;
  else r--;
}`,
        },
      };
    }

    case 'invariant_prune': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Invariant: เมื่อ arr[L] + arr[R] น้อยกว่าเป้า แสดงว่าจับ arr[L] กับตัวที่เล็กกว่า R ยิ่งน้อยกว่า จึงตัด L ทิ้งได้เลย',
        nodes: [
          ...pairNodes({
            lColor: 'teal',
            lLabel: 'arr[L] = 1',
            lSublabel: 'จับ R ได้แค่ 1+7=8',
            lBadge: 'ตัดทิ้งได้ทั้งแถว!',
            lBadgeTone: 'teal',
            midColor: 'emerald',
            midLabel: 'เป้า = 10',
            midSublabel: '1 + 7 = 8 < 10',
            midBadge: 'ขยับ L++ ปลอดภัย',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['X1', '3', '5', '7'],
            rColor: 'amber',
            rLabel: 'arr[R] = 7',
            rSublabel: 'ใหญ่สุดที่เหลืออยู่',
          }),
          {
            id: 'proof',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'Invariant ที่รับรอง',
            sublabel: 'ไม่พลาดคำตอบจริง',
            badge: 'ตัดคู่ทิ้ง O(1)',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ตัด arr[L] ทิ้ง',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'a-proof',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'r-a',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เงื่อนไข', value: 'Sorted', tone: 'hit', icon: 'shield' },
          { label: '1 + 7', value: '< 10', tone: 'warn', icon: 'cpu' },
          { label: 'ตัดทิ้ง', value: 'ทั้งแถวของ L', tone: 'hit', icon: 'zap' },
          { label: 'พลาดคำตอบ', value: '0%', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'prune-proof',
          icon: 'shield',
          title: 'ทำไมตัด L แล้วไม่พลาด',
          rows: [
            { label: 'จับ 1 กับตัวใหญ่สุด (7)', value: 'ยังได้แค่ 8 < 10', accent: 'amber' },
            { label: 'จับ 1 กับตัวที่เล็กกว่า', value: 'ยิ่งไม่มีทางถึง 10', accent: 'teal' },
          ],
          footnote: 'นี่คือหัวใจ (Invariant) ที่แยกคนเข้าใจจริงออกจากคนท่องจำ',
        },
      };
    }

    case 'unsorted_pitfall': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หากนำ Opposite-End ไปใช้กับข้อมูลที่ไม่ได้เรียงลำดับ Invariant จะพังและพลาดคำตอบแบบเงียบๆ',
        nodes: pairNodes({
          lColor: 'rose',
          lLabel: 'Pointer L',
          lSublabel: 'ขยับผิดทาง!',
          lFault: true,
          midColor: 'rose',
          midLabel: 'ข้อมูลไม่เรียง!',
          midSublabel: '[9, 2, 7, 1, 5]',
          midBadge: 'บั๊กเงียบ!',
          midBadgeTone: 'fault',
          midFault: true,
          midSlots: ['9', '2', '7', '5'],
          rColor: 'rose',
          rLabel: 'Pointer R',
          rSublabel: 'ตัดคำตอบจริงทิ้ง',
          rFault: true,
        }),
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'Invariant พัง!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'r-a',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'คืนค่า null ผิด!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สถานะข้อมูล', value: 'ไม่เรียง!', tone: 'fault', icon: 'alert' },
          { label: 'ERROR', value: 'ไม่ฟ้อง!', tone: 'fault', icon: 'clock' },
          { label: 'ผลลัพธ์', value: 'พลาดเงียบๆ', tone: 'fault', icon: 'cpu' },
          { label: 'ทางแก้', value: 'HashMap', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'unsorted-warning',
          icon: 'flag',
          title: 'กับดักข้อมูลไม่เรียง',
          rows: [
            { label: 'Opposite-End ตรงๆ', value: 'พังเงียบๆ คืน null', accent: 'rose' },
            { label: 'JS arr.sort() เปล่าๆ', value: 'เรียงเป็นตัวอักษร!', accent: 'amber' },
          ],
          footnote: 'ถ้าต้อง sort เลขใน JS ต้องใส่ (a, b) => a - b เสมอ',
        },
      };
    }

    case 'hashmap_alt': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อข้อมูลไม่เรียงและต้องการ Index เดิม ให้ใช้ HashMap แทนเพื่อจบใน O(n) เวลาและ O(n) RAM',
        nodes: [
          ...pairNodes({
            lColor: 'blue',
            lLabel: 'เดินรอบเดียว',
            lSublabel: 'x = nums[i]',
            midColor: 'emerald',
            midLabel: 'Unsorted Array',
            midSublabel: 'เก็บ Index เดิมไว้!',
            midBadge: 'O(n) Time',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['9', '2', '7', '5'],
            rColor: 'emerald',
            rLabel: 'ได้คำตอบ',
            rSublabel: 'คืน [index1, index2]',
            rHighlight: true,
          }),
          {
            id: 'map',
            x: 370,
            y: 68,
            kind: 'heap',
            color: 'violet',
            label: 'HashMap (RAM)',
            sublabel: 'จำ value → index',
            badge: 'O(n) Space',
            badgeTone: 'violet',
            highlight: true,
            metaSlots: ['val→i'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'a-map',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'หา target - x ใน O(1)',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'a-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูลไม่เรียง', value: 'HashMap', tone: 'hit', icon: 'db' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'zap' },
          { label: 'RAM เพิ่ม', value: 'O(n)', tone: 'warn', icon: 'cpu' },
          { label: 'INDEX เดิม', value: 'ไม่เพี้ยน', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'two-sum-choice',
          icon: 'pulse',
          title: 'เลือกท่าไหนดี',
          rows: [
            { label: 'เรียงแล้ว / แลก Sort ได้', value: 'Two Pointers O(1) RAM', accent: 'teal' },
            { label: 'ไม่เรียง + เอา Index เดิม', value: 'HashMap O(n) Time', accent: 'violet' },
          ],
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ถ้าข้อมูลยังไม่เรียง ใช้ HashMap เก็บค่า → index เดิม จบใน O(n)',
          code: `const seen = new Map<number, number>();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need)!, i];
  seen.set(nums[i], i);
}`,
        },
      };
    }

    case 'fast_slow_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Fast-Slow Pointers ให้เต่าเดินทีละ 1 ก้าวและกระต่ายเดินทีละ 2 ก้าวเพื่อตรวจ Cycle หรือหาจุดกึ่งกลาง',
        nodes: [
          {
            id: 'slow',
            x: 155,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Slow (เต่า)',
            sublabel: 'เดินทีละ 1 ก้าว',
            badge: '1× speed',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'list',
            x: 410,
            y: 255,
            kind: 'heap',
            color: 'blue',
            label: 'Linked List',
            sublabel: 'วิ่งไปทางเดียวกัน',
            badge: 'O(1) RAM',
            badgeTone: 'teal',
            metaSlots: ['A→B', 'B→C', 'C→D'],
            visible: true,
          },
          {
            id: 'fast',
            x: 635,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'Fast (กระต่าย)',
            sublabel: 'เดินทีละ 2 ก้าว',
            badge: '2× speed',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 's-l',
            from: { x: 212, y: 255 },
            to: { x: 350, y: 255 },
            visible: true,
            color: 'teal',
            label: '+1 ก้าว',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.7 },
          },
          {
            id: 'l-f',
            from: { x: 470, y: 255 },
            to: { x: 575, y: 255 },
            visible: true,
            color: 'amber',
            label: '+2 ก้าว',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SLOW', value: '+1 ก้าว', tone: 'hit', icon: 'clock' },
          { label: 'FAST', value: '+2 ก้าว', tone: 'warn', icon: 'zap' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'cpu' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'tortoise-hare',
          icon: 'bolt',
          title: '2 งานฮิตของ Fast-Slow',
          rows: [
            { label: 'ตรวจวงกลม (Cycle)', value: 'Fast ชน Slow แน่นอน', accent: 'amber' },
            { label: 'หาจุดกึ่งกลาง', value: 'Fast ถึงจบ → Slow กลาง', accent: 'teal' },
          ],
          footnote: 'ไม่ต้องสร้าง HashSet จำโหนดที่เคยผ่านเลย',
        },
      };
    }

    case 'cycle_proof': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ในวงกลม Fast เร็วกว่า Slow รอบละ 1 ก้าว ระยะห่างจึงลดทีละ 1 จนชนกันแน่นอน',
        nodes: [
          {
            id: 'cycle',
            x: 370,
            y: 255,
            kind: 'heap',
            color: 'violet',
            label: 'มีวงกลม (Cycle)',
            sublabel: 'ห่างกัน 5 → 4 → 3 → 2 → 1 → ชน!',
            badge: 'จับได้ O(1) RAM!',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['S', '→', 'F', '↺'],
            visible: true,
          },
          {
            id: 'no-set',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'ไม่ต้องใช้ Visited Set',
            sublabel: 'ประหยัด RAM มหาศาล',
            badge: 'O(1) Space',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-ns',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'ระยะลดทีละ 1',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็วสัมพัทธ์', value: '2−1 = 1', tone: 'hit', icon: 'zap' },
          { label: 'กระโดดข้าม?', value: 'ไม่มีทาง', tone: 'hit', icon: 'shield' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'clock' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'relative-speed',
          icon: 'pulse',
          title: 'ทำไม Fast ไม่กระโดดข้าม',
          rows: [
            { label: 'ต่อ 1 รอบ', value: 'ระยะห่างลดลง 1 ก้าวเป๊ะ', accent: 'teal' },
            { label: 'จาก 1 ก้าว', value: 'รอบถัดไปเป็น 0 (ชนกัน)', accent: 'teal' },
          ],
          footnote: 'ลิสต์ยาวล้านโหนดก็ตรวจวงกลมได้ด้วยตัวแปรแค่ 2 ตัว',
        },
      };
    }

    case 'read_write': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Same-Direction Read/Write Pointers แก้ไขข้อมูลใน Array เดิมแบบ In-place โดยไม่สร้าง Array ใหม่',
        nodes: pairNodes({
          lColor: 'teal',
          lLabel: 'write Pointer',
          lSublabel: 'จดจุดวางตัวถัดไป',
          lBadge: 'In-place',
          lBadgeTone: 'teal',
          lHighlight: true,
          midColor: 'emerald',
          midLabel: 'ลบตัวซ้ำ / ย้าย 0',
          midSublabel: 'ไม่สร้าง Array ใหม่',
          midBadge: 'O(1) RAM',
          midBadgeTone: 'teal',
          midSlots: ['1', '2', '3', '0'],
          rColor: 'amber',
          rLabel: 'read Pointer',
          rSublabel: 'สแกนไปข้างหน้า',
        }),
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'เขียนทับช่องที่ดี',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            label: 'อ่านสแกน O(n)',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รูปแบบ', value: 'Read/Write', tone: 'flow', icon: 'cpu' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'zap' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'db' },
          { label: 'แก้ข้อมูล', value: 'In-place', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'in-place-use',
          icon: 'shield',
          title: 'ตัวอย่างงานที่ใช้บ่อย',
          rows: [
            { label: 'ลบตัวซ้ำจาก Sorted Array', value: 'write ตามหลัง read', accent: 'teal' },
            { label: 'ย้ายเลข 0 ไปท้ายแถว', value: 'swap เมื่อเจอ != 0', accent: 'amber' },
          ],
          footnote: 'ไม่ต้องจอง Array ใหม่ให้เปลือง RAM และ GC',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปแพตเทิร์น Two Pointers ทั้ง 3 แบบ: Opposite-End, Fast-Slow และ Read/Write',
        nodes: pairNodes({
          lColor: 'teal',
          lLabel: 'Opposite-End',
          lSublabel: 'ข้อมูลเรียงแล้ว',
          lBadge: 'O(n) / O(1)',
          lBadgeTone: 'teal',
          midColor: 'violet',
          midLabel: 'Fast-Slow',
          midSublabel: 'ตรวจ Cycle / กลาง',
          midBadge: '1× vs 2×',
          midBadgeTone: 'violet',
          midHighlight: true,
          rColor: 'emerald',
          rLabel: 'Read / Write',
          rSublabel: 'แก้ In-place',
          rBadge: 'ไม่จองใหม่',
          rBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'l-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'a-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'zap' },
          { label: 'RAM เพิ่ม', value: 'O(1)', tone: 'hit', icon: 'db' },
          { label: 'OPPOSITE', value: 'ต้องเรียง', tone: 'warn', icon: 'shield' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'clock' },
        ],
      };
    }
  }
}
