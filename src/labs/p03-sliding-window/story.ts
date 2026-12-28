import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function windowNodes(opts?: {
  lColor?: DioramaNodeSpec['color'];
  lLabel?: string;
  lSublabel?: string;
  lBadge?: string;
  lBadgeTone?: DioramaNodeSpec['badgeTone'];
  lFault?: boolean;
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
      kind: 'queue',
      color: opts?.lColor ?? 'amber',
      label: opts?.lLabel ?? 'ขอบซ้าย (L)',
      sublabel: opts?.lSublabel ?? 'หักตัวที่หลุด -L',
      badge: opts?.lBadge,
      badgeTone: opts?.lBadgeTone,
      fault: opts?.lFault,
      metaSlots: ['L→'],
      visible: true,
    },
    {
      id: 'win',
      x: 370,
      y: 255,
      kind: 'bucket',
      color: opts?.midColor ?? 'teal',
      label: opts?.midLabel ?? 'กรอบ Window',
      sublabel: opts?.midSublabel ?? 'นำผลเดิมมาใช้ต่อ',
      badge: opts?.midBadge,
      badgeTone: opts?.midBadgeTone,
      fault: opts?.midFault,
      highlight: opts?.midHighlight,
      metaSlots: opts?.midSlots ?? ['[L]', '...', '[R]'],
      visible: true,
    },
    {
      id: 'right',
      x: 625,
      y: 255,
      kind: 'queue',
      color: opts?.rColor ?? 'teal',
      label: opts?.rLabel ?? 'ขอบขวา (R)',
      sublabel: opts?.rSublabel ?? 'บวกตัวเข้า +R',
      badge: opts?.rBadge,
      badgeTone: opts?.rBadgeTone,
      fault: opts?.rFault,
      highlight: opts?.rHighlight,
      metaSlots: ['+R'],
      visible: true,
    },
  ];
}

export function renderSlidingWindowStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'naive_rescan': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การนับใหม่ทุกรอบ O(n·k) ต้องบวกเลขช่องเดิมตรงกลางซ้ำไปซ้ำมา',
        nodes: windowNodes({
          lColor: 'rose',
          lLabel: 'เริ่มนับใหม่',
          lSublabel: 'ทิ้งผลรอบก่อน!',
          lFault: true,
          midColor: 'rose',
          midLabel: 'บวกซ้ำทั้ง k ช่อง',
          midSublabel: 'n=1,000, k=40',
          midBadge: '40,000 รอบ!',
          midBadgeTone: 'fault',
          midFault: true,
          midSlots: ['+1', '+2', '...', '+40'],
          rColor: 'rose',
          rLabel: 'เลื่อนแค่ 1 ช่อง',
          rSublabel: 'แต่อ่านใหม่หมด',
          rFault: true,
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ซ้ำ 39 ช่อง!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'w-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'O(n·k)',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '1,000', tone: 'flow', icon: 'db' },
          { label: 'ขนาดกรอบ k', value: '40', tone: 'warn', icon: 'cpu' },
          { label: 'การบวกทั้งหมด', value: '40,000', tone: 'fault', icon: 'alert' },
          { label: 'ความเร็ว', value: 'O(n·k)', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'overlap-waste',
          icon: 'flag',
          title: 'งานที่เสียเปล่า',
          rows: [
            { label: 'เลื่อนไป 1 ช่อง', value: '39 ช่องกลางยังเหมือนเดิม', accent: 'amber' },
            { label: 'ถ้า k = n/2', value: 'ช้าเกือบเท่า O(n²)', accent: 'rose' },
          ],
          footnote: 'เราไม่จำเป็นต้องบวกช่องตรงกลางใหม่เลย',
        },
      };
    }

    case 'fixed_window': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Fixed Sliding Window นำผลรวมเดิมมาบวกตัวที่เข้าขอบขวาและลบตัวที่หลุดขอบซ้ายใน O(1)',
        nodes: windowNodes({
          lColor: 'amber',
          lLabel: 'หลุดซ้าย (-L)',
          lSublabel: 'sum -= nums[i-k]',
          lBadge: '-1 คำสั่ง',
          lBadgeTone: 'amber',
          midColor: 'emerald',
          midLabel: 'Fixed Window',
          midSublabel: 'จำ sum เดิมไว้!',
          midBadge: 'O(n) เสมอ!',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['-L', 'sum', '+R'],
          rColor: 'teal',
          rLabel: 'เข้าขวา (+R)',
          rSublabel: 'sum += nums[i]',
          rBadge: '+1 คำสั่ง',
          rBadgeTone: 'teal',
          rHighlight: true,
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'หักออก O(1)',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'r-w',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'teal',
            label: 'บวกเข้า O(1)',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '1,000', tone: 'flow', icon: 'db' },
          { label: 'ขนาดกรอบ k', value: '40', tone: 'flow', icon: 'cpu' },
          { label: 'การบวกลบ', value: '2,000', tone: 'hit', icon: 'zap' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'fixed-trick',
          icon: 'bolt',
          title: 'อัปเดตกรอบคงที่ใน O(1)',
          rows: [
            { label: 'เข้าใหม่ทางขวา', value: '+nums[i]', accent: 'teal' },
            { label: 'หลุดออกทางซ้าย', value: '−nums[i − k]', accent: 'amber' },
          ],
          footnote: 'k = 5 หรือ k = 500 ก็วิ่งเร็วเท่ากันเป๊ะ',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Fixed Sliding Window หาผลรวมสูงสุดของ k ช่องติดกันใน O(n)',
          code: `let sum = 0, best = -Infinity;
for (let r = 0; r < nums.length; r++) {
  sum += nums[r];
  if (r >= k) sum -= nums[r - k];
  if (r >= k - 1) best = Math.max(best, sum);
}`,
        },
      };
    }

    case 'variable_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Variable Sliding Window ขยายขอบขวา R เพื่อหาคำตอบ และหดขอบซ้าย L เมื่อผิดเงื่อนไข',
        nodes: windowNodes({
          lColor: 'amber',
          lLabel: 'หด L (while)',
          lSublabel: 'ซ่อมให้ถูกเงื่อนไข',
          lBadge: 'Shrink',
          lBadgeTone: 'amber',
          midColor: 'teal',
          midLabel: 'กรอบยืด-หด',
          midSublabel: 'ไม่ล็อกความยาว k',
          midBadge: 'Valid State',
          midBadgeTone: 'teal',
          midHighlight: true,
          rColor: 'teal',
          rLabel: 'ขยาย R (for)',
          rSublabel: 'รับตัวใหม่เพิ่ม',
          rBadge: 'Expand',
          rBadgeTone: 'teal',
          rHighlight: true,
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ผิดกฎ → หด L',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'r-w',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'teal',
            label: 'รับเพิ่ม R++',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รูปแบบ', value: 'Variable', tone: 'flow', icon: 'cpu' },
          { label: 'ขยาย', value: 'for (R++)', tone: 'hit', icon: 'zap' },
          { label: 'หด', value: 'while (L++)', tone: 'warn', icon: 'clock' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'expand-shrink',
          icon: 'pulse',
          title: 'จังหวะ Expand / Shrink',
          rows: [
            { label: 'หาช่วงยาวสุด', value: 'อัปเดต best หลัง while', accent: 'teal' },
            { label: 'หาช่วงสั้นสุด', value: 'อัปเดต best ข้างใน while', accent: 'amber' },
          ],
          footnote: 'เช็กจังหวะอัปเดตคำตอบทุกครั้งก่อนส่งโค้ด',
        },
      };
    }

    case 'variable_map': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จับคู่ Variable Sliding Window กับ HashMap เพื่อตรวจตัวอักษรซ้ำภายในกรอบใน O(1)',
        nodes: [
          ...windowNodes({
            lColor: 'amber',
            lLabel: 'หด L + ลบ Map',
            lSublabel: 'จนกว่าจะไม่ซ้ำ',
            midColor: 'emerald',
            midLabel: 'ช่วงไม่ซ้ำ',
            midSublabel: '"abc" ยาวสุด = 3',
            midBadge: 'เช็ก O(1)',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['a', 'b', 'c'],
            rColor: 'teal',
            rLabel: 'ขยาย R + ใส่ Map',
            rSublabel: 'เจอซ้ำค่อยหด L',
          }),
          {
            id: 'freq-map',
            x: 370,
            y: 68,
            kind: 'heap',
            color: 'violet',
            label: 'HashMap ความถี่',
            sublabel: 'จำของในกรอบปัจจุบัน',
            badge: 'O(1) Lookup',
            badgeTone: 'violet',
            highlight: true,
            metaSlots: ['a:1', 'b:1', 'c:1'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'w-map',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'อัปเดตตัวนับ O(1)',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'r-w',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'โครงสร้างเสริม', value: 'HashMap', tone: 'flow', icon: 'db' },
          { label: 'เช็กตัวซ้ำ', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'ความเร็วรวม', value: 'O(n)', tone: 'hit', icon: 'clock' },
          { label: 'โจทย์ฮิต', value: 'Substring', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'map-combo',
          icon: 'shield',
          title: 'Window + HashMap',
          rows: [
            { label: 'R เดินเข้า', value: 'เพิ่มตัวนับใน Map', accent: 'teal' },
            { label: 'L เดินออก', value: 'ลดตัวนับ (เหลือ 0 ลบ)', accent: 'amber' },
          ],
          footnote: 'แก้โจทย์ Substring แทบทุกแบบได้ด้วยโครงสร้างเดียว',
        },
      };
    }

    case 'amortized_proof': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แม้ Variable Window จะมี while ซ้อนใน for แต่ L และ R เดินหน้าอย่างเดียวไม่ถอยหลัง รวมไม่เกิน 2n ก้าว',
        nodes: windowNodes({
          lColor: 'amber',
          lLabel: 'L เดินหน้าเท่านั้น',
          lSublabel: 'ไม่เกิน n ก้าวทั้งเกม',
          lBadge: '≤ n ก้าว',
          lBadgeTone: 'amber',
          midColor: 'emerald',
          midLabel: 'รวม L + R',
          midSublabel: 'n + n = 2n',
          midBadge: 'Amortized O(n)',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['≤ 2n'],
          rColor: 'teal',
          rLabel: 'R เดินหน้าเท่านั้น',
          rSublabel: 'ไม่เกิน n ก้าวทั้งเกม',
          rBadge: '≤ n ก้าว',
          rBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: '0 → n-1',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'w-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: '0 → n-1',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'R เดินรวม', value: '≤ n', tone: 'hit', icon: 'zap' },
          { label: 'L เดินรวม', value: '≤ n', tone: 'hit', icon: 'zap' },
          { label: 'ทั้งหมดรวม', value: '≤ 2n', tone: 'hit', icon: 'cpu' },
          { label: 'BIG-O', value: 'O(n)', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'why-not-on2',
          icon: 'bolt',
          title: 'while ใน for ≠ O(n²) เสมอ',
          rows: [
            { label: 'แต่ละตัวเข้ากรอบ', value: 'ได้แค่ 1 ครั้ง (R)', accent: 'teal' },
            { label: 'แต่ละตัวออกกรอบ', value: 'ได้แค่ 1 ครั้ง (L)', accent: 'amber' },
          ],
          footnote: 'ไม่ได้นับรอบคูณกัน แต่นับรอบบวกกัน = O(2n) = O(n)',
        },
      };
    }

    case 'negative_pitfall': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อข้อมูลมีเลขติดลบ การหดขอบซ้าย L อาจทำให้ผลรวมเพิ่มขึ้นแทนที่จะลด ทำให้ Sliding Window พังเงียบๆ',
        nodes: windowNodes({
          lColor: 'rose',
          lLabel: 'ตัด −5 ออก',
          lSublabel: 'ผลรวมกลับ +5!',
          lBadge: 'สวนทาง!',
          lBadgeTone: 'fault',
          lFault: true,
          midColor: 'rose',
          midLabel: 'เลขติดลบปนมา',
          midSublabel: '[3, −5, 4, 2]',
          midBadge: 'ไม่ Monotonic!',
          midBadgeTone: 'fault',
          midFault: true,
          midSlots: ['3', '-5', '4', '2'],
          rColor: 'rose',
          rLabel: 'ตัดสินใจไม่ได้',
          rSublabel: 'หดหรือเดินต่อ?',
          rFault: true,
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'หด L → ค่ากลับพุ่ง!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'w-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'พลาดคำตอบ!',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูลลบ', value: 'มี −5', tone: 'fault', icon: 'alert' },
          { label: 'MONOTONIC', value: 'พัง!', tone: 'fault', icon: 'cpu' },
          { label: 'ผลลัพธ์', value: 'ตอบผิดเงียบๆ', tone: 'fault', icon: 'clock' },
          { label: 'ทางแก้', value: 'Prefix+Map', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'negative-warning',
          icon: 'flag',
          title: 'ข้อแม้เหล็กของ Variable Sum',
          rows: [
            { label: 'เลขบวกล้วน', value: 'ขยายเพิ่ม / หดลด ✓', accent: 'teal' },
            { label: 'มีเลขติดลบ / 0', value: 'Sliding Window พัง ✗', accent: 'rose' },
          ],
          footnote: 'AI ชอบยัด Sliding Window ใส่โจทย์เลขติดลบโดยไม่เตือน!',
        },
      };
    }

    case 'prefix_sum_fix': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Prefix Sum คู่กับ HashMap จำผลรวมสะสมที่เคยเจอเพื่อหาช่วงที่รวมได้ K ใน O(n) แม้มิเลขติดลบ',
        nodes: [
          {
            id: 'arr',
            x: 130,
            y: 255,
            kind: 'bucket',
            color: 'blue',
            label: 'Array มีค่าลบ',
            sublabel: '[3, −5, 4, 2]',
            metaSlots: ['3', '-5', '4', '2'],
            visible: true,
          },
          {
            id: 'prefix',
            x: 370,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Prefix Sum',
            sublabel: 'sum สะสมถึง i',
            badge: 'หา sum − K',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['Σ'],
            visible: true,
          },
          {
            id: 'map',
            x: 370,
            y: 68,
            kind: 'heap',
            color: 'violet',
            label: 'HashMap ความถี่ Σ',
            sublabel: 'จำ Prefix ที่ผ่านมา',
            badge: 'รองรับเลขลบ!',
            badgeTone: 'violet',
            highlight: true,
            metaSlots: ['0:1', '3:1', '-2:1'],
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'คำตอบแม่นยำ',
            sublabel: 'O(n) Time & RAM',
            badge: 'ไม่พลาดค่าลบ',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'p-m',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'ถาม sum − K',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'p-o',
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
          { label: 'เลขติดลบ', value: 'รองรับ 100%', tone: 'hit', icon: 'shield' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'zap' },
          { label: 'RAM เพิ่ม', value: 'O(n)', tone: 'warn', icon: 'db' },
          { label: 'เทคนิค', value: 'Prefix+Map', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'prefix-formula',
          icon: 'shield',
          title: 'Prefix Sum + HashMap',
          rows: [
            { label: 'จำค่าเริ่มต้น', value: 'map.set(0, 1)', accent: 'violet' },
            { label: 'เช็กช่วงรวมได้ K', value: 'map.get(sum − K)', accent: 'teal' },
          ],
          footnote: 'ใช้ได้ทั้งเลขบวก เลขศูนย์ และเลขติดลบ',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Prefix Sum + HashMap นับช่วง Subarray ที่มีผลรวมเท่ากับ K แม้มีเลขติดลบ',
          code: `const seen = new Map<number, number>([[0, 1]]);
let sum = 0, count = 0;
for (const x of nums) {
  sum += x;
  count += seen.get(sum - k) ?? 0;
  seen.set(sum, (seen.get(sum) ?? 0) + 1);
}`,
        },
      };
    }

    case 'decision_guide': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วิธีเลือกใช้ระหว่าง Fixed Window, Variable Window และ Prefix Sum + HashMap',
        nodes: windowNodes({
          lColor: 'blue',
          lLabel: 'Fixed Window',
          lSublabel: 'ล็อกขนาด k ช่อง',
          lBadge: 'O(n) / O(1)',
          lBadgeTone: 'neutral',
          midColor: 'emerald',
          midLabel: 'Variable Window',
          midSublabel: 'บวกล้วน / String',
          midBadge: '≤ 2n ก้าว',
          midBadgeTone: 'teal',
          midHighlight: true,
          rColor: 'violet',
          rLabel: 'Prefix + Map',
          rSublabel: 'มีเลขติดลบ!',
          rBadge: 'ปลอดภัยสุด',
          rBadgeTone: 'violet',
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'w-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'คงที่ k', value: 'Fixed', tone: 'flow', icon: 'cpu' },
          { label: 'บวก / คำ', value: 'Variable', tone: 'hit', icon: 'zap' },
          { label: 'มีค่าลบ', value: 'Prefix+Map', tone: 'warn', icon: 'shield' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'window-checklist',
          icon: 'clock',
          title: 'เช็ก 2 ข้อก่อนลงมือเขียน',
          rows: [
            { label: '1. โจทย์ถามช่วงติดกันไหม?', value: 'Subarray / Substring', accent: 'teal' },
            { label: '2. มีเลขติดลบไหม?', value: 'มี → Prefix+Map', accent: 'violet' },
          ],
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป Sliding Window ใน 1 หน้า',
        nodes: windowNodes({
          lColor: 'amber',
          lLabel: 'หดซ้าย (−L)',
          lSublabel: 'เดินหน้าอย่างเดียว',
          midColor: 'emerald',
          midLabel: 'Sliding Window',
          midSublabel: 'Fixed & Variable',
          midBadge: 'O(n) ≤ 2n',
          midBadgeTone: 'teal',
          midHighlight: true,
          rColor: 'teal',
          rLabel: 'ขยายขวา (+R)',
          rSublabel: 'นำผลเดิมมาใช้ต่อ',
        }),
        links: [
          {
            id: 'l-w',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'r-w',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'FIXED', value: 'O(n) / O(1)', tone: 'hit', icon: 'zap' },
          { label: 'VARIABLE', value: '≤ 2n ก้าว', tone: 'hit', icon: 'cpu' },
          { label: 'เลขติดลบ', value: 'Prefix+Map', tone: 'warn', icon: 'shield' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'clock' },
        ],
      };
    }
  }
}
