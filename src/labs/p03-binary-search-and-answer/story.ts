import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function searchNodes(opts?: {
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
      id: 'space',
      x: 130,
      y: 255,
      kind: 'bucket',
      color: opts?.lColor ?? 'blue',
      label: opts?.lLabel ?? 'พื้นที่ค้นหา',
      sublabel: opts?.lSublabel ?? '[lo .. hi]',
      badge: opts?.lBadge,
      badgeTone: opts?.lBadgeTone,
      fault: opts?.lFault,
      metaSlots: ['F', 'F', 'T', 'T'],
      visible: true,
    },
    {
      id: 'mid',
      x: 370,
      y: 255,
      kind: 'cpu',
      color: opts?.midColor ?? 'amber',
      label: opts?.midLabel ?? 'ตรวจจุดกลาง (mid)',
      sublabel: opts?.midSublabel ?? 'ok(mid)?',
      badge: opts?.midBadge,
      badgeTone: opts?.midBadgeTone,
      fault: opts?.midFault,
      highlight: opts?.midHighlight,
      metaSlots: opts?.midSlots ?? ['mid'],
      visible: true,
    },
    {
      id: 'result',
      x: 625,
      y: 255,
      kind: 'shield',
      color: opts?.rColor ?? 'emerald',
      label: opts?.rLabel ?? 'ตัดทิ้ง 50%',
      sublabel: opts?.rSublabel ?? 'หา True ตัวแรก',
      badge: opts?.rBadge,
      badgeTone: opts?.rBadgeTone,
      fault: opts?.rFault,
      highlight: opts?.rHighlight,
      visible: true,
    },
  ];
}

export function renderBinarySearchStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'linear_scan': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การไล่หาทีละช่อง O(n) บนข้อมูล 1 ล้านรายการต้องตรวจถึง 1 ล้านครั้ง',
        nodes: searchNodes({
          lColor: 'rose',
          lLabel: '1,000,000 รายการ',
          lSublabel: 'เรียงแล้วแต่ไม่ใช้',
          lFault: true,
          midColor: 'rose',
          midLabel: 'ไล่ทีละช่อง O(n)',
          midSublabel: 'ตัดทิ้งได้ทีละ 1 ตัว',
          midBadge: '1,000,000 ก้าว!',
          midBadgeTone: 'fault',
          midFault: true,
          midSlots: ['+1'],
          rColor: 'rose',
          rLabel: 'ช้าเมื่อข้อมูลโต',
          rSublabel: 'โต 1,000× ช้า 1,000×',
          rFault: true,
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เช็กทีละช่อง',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'O(n)',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '1,000,000', tone: 'flow', icon: 'db' },
          { label: 'จำนวนเช็ก', value: '1,000,000', tone: 'fault', icon: 'alert' },
          { label: 'ความเร็ว', value: 'O(n)', tone: 'fault', icon: 'clock' },
          { label: 'ตัดทิ้ง/รอบ', value: '1 ตัว', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'linear-waste',
          icon: 'flag',
          title: 'ทำไมไล่หาถึงช้า',
          rows: [
            { label: 'เหลือบดูตรงกลางครั้งเดียว', value: 'ตัดได้ 500,000 ตัว', accent: 'teal' },
            { label: 'แต่ Linear Scan ไล่ทีละช่อง', value: 'ตัดได้แค่ 1 ตัว', accent: 'rose' },
          ],
          footnote: 'เราใช้ประโยชน์จากลำดับข้อมูลได้มากกว่านี้เยอะ',
        },
      };
    }

    case 'monotonic_predicate': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'มอง Binary Search เป็นการหาจุดตัดของเงื่อนไข F, F, F ไปเป็น T, T, T (Monotonic Predicate)',
        nodes: searchNodes({
          lColor: 'teal',
          lLabel: 'F, F, F → T, T, T',
          lSublabel: 'เปลี่ยนครั้งเดียว',
          lBadge: 'Monotonic',
          lBadgeTone: 'teal',
          midColor: 'emerald',
          midLabel: 'ตรวจ ok(mid)',
          midSublabel: 'จริง → ซ้าย · เท็จ → ขวา',
          midBadge: '≤ 20 ก้าว!',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['F|T'],
          rColor: 'emerald',
          rLabel: 'Lower-Bound',
          rSublabel: 'เจอ True ตัวแรก!',
          rBadge: 'O(log n)',
          rBadgeTone: 'teal',
          rHighlight: true,
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ตัดครึ่ง ÷ 2',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'หาขอบ T แรก',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูล N', value: '1,000,000', tone: 'flow', icon: 'db' },
          { label: 'จำนวนเช็ก', value: '≤ 20 ก้าว', tone: 'hit', icon: 'zap' },
          { label: 'ความเร็ว', value: 'O(log n)', tone: 'hit', icon: 'clock' },
          { label: '1,000 ล้าน', value: '≤ 30 ก้าว', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'monotonic-rule',
          icon: 'bolt',
          title: 'เปลี่ยนมุมคิดเป็น F..F → T..T',
          rows: [
            { label: 'ok(mid) === true', value: 'hi = mid (เก็บไว้ก่อน)', accent: 'teal' },
            { label: 'ok(mid) === false', value: 'lo = mid + 1 (ตัดทิ้ง)', accent: 'amber' },
          ],
          footnote: 'หาขอบแรกได้แม่นยำแม้มีตัวเลขซ้ำกันหลายช่อง',
        },
      };
    }

    case 'lower_upper': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Lower-Bound หาตำแหน่งแรกที่ค่ามากกว่าหรือเท่ากับเป้าหมาย แม้มีข้อมูลซ้ำใน Array',
        nodes: searchNodes({
          lColor: 'blue',
          lLabel: 'มีเลขซ้ำ',
          lSublabel: '[1, 2, 5, 5, 5, 8]',
          midColor: 'teal',
          midLabel: 'x >= 5 ?',
          midSublabel: '[F, F, T, T, T, T]',
          midBadge: 'Lower-Bound',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['>=5'],
          rColor: 'emerald',
          rLabel: 'ได้ index 2',
          rSublabel: 'เลข 5 ตัวแรกสุด',
          rBadge: 'แม่น 100%',
          rBadgeTone: 'teal',
          rHighlight: true,
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'index 2',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LOWER-BOUND', value: 'x >= k', tone: 'hit', icon: 'zap' },
          { label: 'UPPER-BOUND', value: 'x > k', tone: 'flow', icon: 'cpu' },
          { label: 'เลขซ้ำ', value: 'ไม่หยุดมั่ว', tone: 'hit', icon: 'shield' },
          { label: 'ความเร็ว', value: 'O(log n)', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'bound-diff',
          icon: 'pulse',
          title: 'จุดต่างเมื่อมีเลขซ้ำ',
          rows: [
            { label: 'เช็กแค่ === target', value: 'หยุดสุ่มกลางกอง', accent: 'rose' },
            { label: 'Lower-Bound (x >= k)', value: 'ได้ตัวแรกเสมอ', accent: 'teal' },
          ],
          footnote: 'Upper-Bound (x > k) จะชี้ตัวแรกที่เกินเป้าหมาย',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Template Half-Open Lower-Bound: ปลอดภัยจาก Off-by-one และ Infinite Loop',
          code: `let lo = 0, hi = nums.length;
while (lo < hi) {
  const mid = lo + Math.floor((hi - lo) / 2);
  if (nums[mid] >= target) hi = mid; // True: อาจเป็นคำตอบแรก
  else lo = mid + 1;                 // False: ตัดซ้ายทิ้งหมด
}
return lo;`,
        },
      };
    }

    case 'answer_space': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Binary Search on Answer ค้นหาค่าต่ำสุดที่ทำให้งานสำเร็จบนช่วงคำตอบ [lo, hi] โดยไม่ต้องมี Array',
        nodes: [
          ...searchNodes({
            lColor: 'violet',
            lLabel: 'ช่วงคำตอบ [lo, hi]',
            lSublabel: 'ความจุรถ 10..100 ตัน',
            lBadge: 'ไม่มี Array!',
            lBadgeTone: 'violet',
            midColor: 'teal',
            midLabel: 'ok(mid) ส่งทันไหม?',
            midSublabel: 'จำลองขนของ O(n)',
            midBadge: 'F..F → T..T',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['ok?'],
            rColor: 'emerald',
            rLabel: 'ความจุต่ำสุด',
            rSublabel: 'O(n log R)',
            rBadge: 'คำตอบเป๊ะ',
            rBadgeTone: 'teal',
            rHighlight: true,
          }),
          {
            id: 'git',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'violet',
            label: 'ตัวอย่างจริง: git bisect',
            sublabel: '500 Commits → ≤ 9 รอบ',
            badge: 'Monotonic จริง',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            label: 'เดา mid',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'm-git',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ลด hi หรือเพิ่ม lo',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ต้องมี ARRAY?', value: 'ไม่ต้อง!', tone: 'hit', icon: 'shield' },
          { label: 'ความเร็ว', value: 'O(n log R)', tone: 'hit', icon: 'zap' },
          { label: 'R = ช่วงคำตอบ', value: 'hi − lo', tone: 'flow', icon: 'cpu' },
          { label: 'ตัวอย่างจริง', value: 'git bisect', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'search-on-answer',
          icon: 'bolt',
          title: 'Binary Search on Answer',
          rows: [
            { label: 'รถขนาด x ส่งทัน', value: 'ใหญ่กว่า x ก็ทันหมด', accent: 'teal' },
            { label: 'git bisect 500 commits', value: 'เจอตัวพังใน ≤ 9 รอบ', accent: 'violet' },
          ],
          footnote: 'ใช้ได้กับโจทย์ "หาค่าต่ำสุด/สูงสุดที่ผ่านเงื่อนไข"',
        },
      };
    }

    case 'safe_mid': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'คำนวณจุดกึ่งกลางด้วย lo + Math.floor((hi - lo) / 2) เพื่อป้องกัน Integer Overflow ในภาษาอย่าง C++, Java, Go',
        nodes: searchNodes({
          lColor: 'amber',
          lLabel: '(lo + hi) / 2',
          lSublabel: 'อาจล้น int32!',
          lBadge: 'เสี่ยง Overflow',
          lBadgeTone: 'amber',
          midColor: 'emerald',
          midLabel: 'lo + (hi − lo) / 2',
          midSublabel: 'ไม่เกินค่า hi แน่นอน',
          midBadge: 'ปลอดภัย!',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['SAFE'],
          rColor: 'emerald',
          rLabel: 'ใช้ได้ทุกภาษา',
          rSublabel: 'C++ / Java / Go / TS',
          rHighlight: true,
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'เปลี่ยนสูตร',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ไม่มี Overflow',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: '(lo+hi)/2', value: 'เสี่ยงล้น', tone: 'warn', icon: 'alert' },
          { label: 'lo+(hi−lo)/2', value: 'ปลอดภัย', tone: 'hit', icon: 'shield' },
          { label: 'ภาษาที่ต้องระวัง', value: 'int32', tone: 'flow', icon: 'cpu' },
          { label: 'ต้นทุนเพิ่ม', value: '0', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'overflow-note',
          icon: 'shield',
          title: 'นิสัยที่ดีเรื่อง mid',
          rows: [
            { label: 'lo = 1.5B, hi = 2B', value: 'lo + hi ล้น int32!', accent: 'rose' },
            { label: 'lo + (hi − lo) / 2', value: 'ผลลัพธ์ = 1.75B ปลอดภัย', accent: 'teal' },
          ],
          footnote: 'ใน JS อาจไม่ล้น int32 แต่เขียนติดมือไว้ดีทุกภาษา',
        },
      };
    }

    case 'infinite_loop': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'บั๊ก Infinite Loop เกิดเมื่อใช้ floor mid คู่กับ lo = mid ตอนเหลือแค่ 2 ช่อง [4, 5]',
        nodes: searchNodes({
          lColor: 'rose',
          lLabel: 'เหลือ [4, 5]',
          lSublabel: 'lo = 4, hi = 5',
          lFault: true,
          midColor: 'rose',
          midLabel: 'floor(4.5) = 4',
          midSublabel: 'แล้วสั่ง lo = mid (4)',
          midBadge: 'ค้างตลอดกาล!',
          midBadgeTone: 'fault',
          midFault: true,
          midSlots: ['4→4'],
          rColor: 'rose',
          rLabel: 'CPU 100%!',
          rSublabel: 'ช่วงไม่เคยหดลง',
          rBadge: 'Infinite Loop',
          rBadgeTone: 'fault',
          rFault: true,
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'lo = 4 ซ้ำเดิม!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ไม่หลุดลูป!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ช่วงที่เหลือ', value: '[4, 5]', tone: 'fault', icon: 'alert' },
          { label: 'FLOOR MID', value: '4', tone: 'fault', icon: 'cpu' },
          { label: 'LO ใหม่', value: '4 (ไม่ขยับ!)', tone: 'fault', icon: 'clock' },
          { label: 'CPU', value: '100% ค้าง', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'loop-bug-cause',
          icon: 'flag',
          title: 'ต้นตอ Infinite Loop',
          rows: [
            { label: 'floor(4, 5)', value: '= 4', accent: 'amber' },
            { label: 'สั่ง lo = mid', value: 'lo ยังเป็น 4 เหมือนเดิม!', accent: 'rose' },
          ],
          footnote: 'AI ชอบผสม Template lo <= hi กับ hi = mid จนติดลูป',
        },
      };
    }

    case 'floor_ceil_rule': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กฎจับคู่ floor กับ (hi = mid, lo = mid + 1) และ ceil กับ (lo = mid, hi = mid - 1) เพื่อการันตีว่าช่วงหดเสมอ',
        nodes: searchNodes({
          lColor: 'teal',
          lLabel: 'หา True ตัวแรก',
          lSublabel: 'floor mid',
          lBadge: 'hi=mid / lo=mid+1',
          lBadgeTone: 'teal',
          midColor: 'emerald',
          midLabel: 'หดช่วง ≥ 1 เสมอ',
          midSublabel: 'ทดสอบที่ [4, 5] ผ่าน!',
          midBadge: 'ไม่ค้าง 100%',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['✓'],
          rColor: 'violet',
          rLabel: 'หา True สุดท้าย',
          rSublabel: 'ceil mid',
          rBadge: 'lo=mid / hi=mid-1',
          rBadgeTone: 'violet',
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'หาตัวแรก', value: 'floor', tone: 'hit', icon: 'zap' },
          { label: 'หาตัวสุดท้าย', value: 'ceil', tone: 'flow', icon: 'cpu' },
          { label: 'เงื่อนไขลูป', value: 'lo < hi', tone: 'hit', icon: 'shield' },
          { label: 'INFINITE LOOP', value: '0%', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'pair-formula',
          icon: 'shield',
          title: 'คู่หูที่ห้ามสลับกัน',
          rows: [
            { label: 'floor mid', value: 'hi = mid · lo = mid + 1', accent: 'teal' },
            { label: 'ceil mid (+1)/2', value: 'lo = mid · hi = mid − 1', accent: 'violet' },
          ],
          footnote: 'ถ้าเหลือ 2 ช่อง [4, 5] ช่วงต้องหดเหลือ 1 ช่องทั้ง 2 กิ่ง',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ถ้าต้องการหา True สุดท้าย (ใช้ lo = mid) ต้องปัด mid ขึ้นด้วย +1 ก่อนหาร 2',
          code: `while (lo < hi) {
  const mid = lo + Math.floor((hi - lo + 1) / 2); // ceil!
  if (ok(mid)) lo = mid;     // ที่ [4,5]: mid=5 → ช่วงหดเหลือ [5,5]
  else hi = mid - 1;         // ที่ [4,5]: mid=5 → ช่วงหดเหลือ [4,4]
}`,
        },
      };
    }

    case 'edge_cases': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เช็กลิสต์ 4 เคสขอบของ Binary Search ที่ต้องทดสอบเสมอ: ว่าง, 1 ตัว, 2 ตัว และนอกขอบ',
        nodes: searchNodes({
          lColor: 'amber',
          lLabel: 'ว่าง / 1 ตัว',
          lSublabel: '[] และ [7]',
          midColor: 'emerald',
          midLabel: '2 ตัว [4, 5]',
          midSublabel: 'จับ Infinite Loop!',
          midBadge: 'ต้องเทสต์เสมอ',
          midBadgeTone: 'teal',
          midHighlight: true,
          midSlots: ['4', '5'],
          rColor: 'blue',
          rLabel: 'นอกขอบซ้าย/ขวา',
          rSublabel: 'target น้อยสุด/มากสุด',
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'blue',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เคส 1', value: 'ว่าง []', tone: 'flow', icon: 'db' },
          { label: 'เคส 2', value: '1 ตัว [7]', tone: 'flow', icon: 'cpu' },
          { label: 'เคส 3', value: '2 ตัว [4,5]', tone: 'warn', icon: 'alert' },
          { label: 'เคส 4', value: 'นอกขอบ', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'edge-checklist',
          icon: 'clock',
          title: 'ไล่ 4 เคสนี้ก่อนส่งโค้ด',
          rows: [
            { label: 'Array ว่าง / 1 ตัว', value: 'ไม่ crash / ไม่ out-of-bounds', accent: 'teal' },
            { label: 'Array 2 ตัว [4, 5]', value: 'จับ Infinite Loop ได้ทันที', accent: 'amber' },
          ],
          footnote: '90% ของบั๊ก Binary Search โผล่ที่เคส 2 ตัวกับนอกขอบ',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป Binary Search และเทคนิค Binary Search on Answer',
        nodes: searchNodes({
          lColor: 'teal',
          lLabel: 'Monotonic',
          lSublabel: 'F..F → T..T',
          midColor: 'emerald',
          midLabel: 'while (lo < hi)',
          midSublabel: 'floor / ceil ถูกคู่',
          midBadge: '≤ 20 ก้าว / 1M',
          midBadgeTone: 'teal',
          midHighlight: true,
          rColor: 'violet',
          rLabel: 'On Answer',
          rSublabel: 'O(n log R)',
          rBadge: 'git bisect',
          rBadgeTone: 'violet',
        }),
        links: [
          {
            id: 's-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว', value: 'O(log n)', tone: 'hit', icon: 'zap' },
          { label: '1 ล้านตัว', value: '≤ 20 ก้าว', tone: 'hit', icon: 'clock' },
          { label: 'INFINITE LOOP', value: 'ป้องกันได้', tone: 'hit', icon: 'shield' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'db' },
        ],
      };
    }
  }
}
