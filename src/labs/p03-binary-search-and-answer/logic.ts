import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type BinarySearchMode =
  | 'linear_scan'
  | 'classic_bisect'
  | 'answer_space'
  | 'infinite_loop_bug';

export interface BinarySearchParams {
  mode: BinarySearchMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx: number;
}

export function simulateBinarySearch({ mode, sliderValue }: BinarySearchParams): StudioSimOutput {
  const n = Math.max(1000, sliderValue || 100000);
  const logSteps = Math.ceil(Math.log2(n));
  const isFault = mode === 'linear_scan' || mode === 'infinite_loop_bug';

  const leftSlots =
    mode === 'answer_space'
      ? ['cap=10 F', 'cap=15 F', 'cap=20 T']
      : mode === 'infinite_loop_bug'
        ? ['lo = 4', 'hi = 5', 'mid = 4']
        : ['F  F  F', 'T  T  T', 'ขอบ T'];

  const cpuSlots =
    mode === 'linear_scan'
      ? ['i = 0', 'i = 1', 'ไล่ทีละ1']
      : mode === 'classic_bisect'
        ? ['mid', 'F→ขวา', 'T→ซ้าย']
        : mode === 'answer_space'
          ? ['ลอง mid', 'พอไหม?', 'ตัดครึ่ง']
          : ['lo=mid!', 'lo=4 ซ้ำ', 'ค้าง ∞'];

  const rightSlots =
    mode === 'answer_space'
      ? ['วัน≤5?', 'ได้→ลด', 'ไม่→บวก']
      : mode === 'infinite_loop_bug'
        ? ['[4, 5]', '[4, 5]', 'ไม่หดลง!']
        : ['ตัด 50%', 'ตัด 75%', 'ตัด 99%'];

  const scene: StudioSimOutput['scene'] = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ 2.5 มิติแสดง Binary Search, Monotonic Predicate, Binary Search on Answer และบั๊ก Infinite Loop',
    nodes: [
      {
        id: 'search-domain',
        x: 145,
        y: 215,
        kind: mode === 'answer_space' ? 'queue' : 'stack',
        color: isFault ? 'rose' : 'teal',
        label: mode === 'answer_space' ? 'ช่วงคำตอบที่เป็นไปได้' : 'พื้นที่ค้นหา (Monotonic)',
        sublabel:
          mode === 'answer_space'
            ? 'เช่น กำลังเรือ [max, sum]'
            : `ขนาด n = ${n.toLocaleString()} รายการ`,
        badge: mode === 'infinite_loop_bug' ? 'ติด [4, 5]' : 'F..F | T..T',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: mode === 'infinite_loop_bug',
        metaSlots: leftSlots,
      },
      {
        id: 'predicate-cpu',
        x: 405,
        y: 120,
        kind: 'cpu',
        color: isFault ? 'rose' : mode === 'answer_space' ? 'violet' : 'blue',
        label:
          mode === 'linear_scan'
            ? 'ไล่หาทีละช่อง O(n)'
            : mode === 'classic_bisect'
              ? 'ตัดครึ่งด้วย Predicate'
              : mode === 'answer_space'
                ? 'สุ่มคำตอบ mid → เช็ก ok(mid)'
                : 'Infinite Loop! (lo = mid)',
        sublabel:
          mode === 'linear_scan'
            ? `อาจต้องตรวจครบ ${n.toLocaleString()} รอบ`
            : mode === 'classic_bisect'
              ? `1 ล้านตัว จบในไม่เกิน ${logSteps} ก้าว!`
              : mode === 'answer_space'
                ? 'ไม่ต้องมี Array ก็ทำ Binary Search ได้'
                : 'floor((4+5)/2) = 4 ทำให้ช่วงไม่หดเลย!',
        badge: isFault ? 'ช้า / ค้าง!' : `${logSteps} ก้าวจบ`,
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
        highlight: !isFault,
        metaSlots: cpuSlots,
      },
      {
        id: 'pruned-half',
        x: 660,
        y: 215,
        kind: 'tree',
        color: mode === 'infinite_loop_bug' ? 'rose' : 'amber',
        label: mode === 'infinite_loop_bug' ? 'ช่วงค้นหาไม่ลดลง' : 'ตัดครึ่งทิ้งทุกก้าว',
        sublabel:
          mode === 'answer_space'
            ? 'หาค่าต่ำสุดที่ยังทำทันเวลา'
            : mode === 'infinite_loop_bug'
              ? 'ต้องแก้เป็น lo = mid + 1 หรือปัดขึ้น'
              : 'ลดพื้นที่ทีละครึ่ง (÷ 2)',
        badge: mode === 'infinite_loop_bug' ? 'CPU 100%' : '÷ 2 ทุกรอบ',
        badgeTone: mode === 'infinite_loop_bug' ? 'fault' : 'amber',
        visible: true,
        fault: mode === 'infinite_loop_bug',
        metaSlots: rightSlots,
      },
      {
        id: 'invariant-doc',
        x: 405,
        y: 325,
        kind: 'doc',
        color: mode === 'infinite_loop_bug' ? 'rose' : 'emerald',
        label: 'สูตรกันพลาด (Lower-Bound)',
        sublabel:
          mode === 'infinite_loop_bug'
            ? 'ระวัง mid = lo + (hi - lo) / 2 และ lo < hi'
            : 'while (lo < hi): ok(mid) ? hi = mid : lo = mid + 1',
        badge: mode === 'infinite_loop_bug' ? 'Off-by-one!' : 'ไม่มี Infinite Loop',
        badgeTone: mode === 'infinite_loop_bug' ? 'fault' : 'teal',
        visible: true,
        scale: 0.9,
      },
    ],
    links: [
      {
        id: 'domain-to-cpu',
        from: { x: 205, y: 192 },
        to: { x: 345, y: 140 },
        visible: true,
        color: isFault ? 'rose' : 'teal',
        label: mode === 'linear_scan' ? 'ตรวจทีละ 1' : 'ส่งค่า mid',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: isFault ? 0.55 : 1.4 },
      },
      {
        id: 'cpu-to-prune',
        from: { x: 465, y: 140 },
        to: { x: 600, y: 192 },
        visible: true,
        color: mode === 'infinite_loop_bug' ? 'rose' : 'amber',
        dashed: mode === 'infinite_loop_bug',
        label: mode === 'infinite_loop_bug' ? 'วนซ้ำค่าเดิม!' : 'ตัดทิ้ง 50%',
        labelTone: mode === 'infinite_loop_bug' ? 'fault' : 'amber',
        fault: mode === 'infinite_loop_bug',
        packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#38bdf8' },
      },
      {
        id: 'cpu-to-doc',
        from: { x: 405, y: 180 },
        to: { x: 405, y: 270 },
        visible: true,
        color: mode === 'infinite_loop_bug' ? 'rose' : 'emerald',
        label: mode === 'infinite_loop_bug' ? 'ขอบไม่ขยับ!' : 'บีบจน lo == hi',
        labelTone: mode === 'infinite_loop_bug' ? 'fault' : 'teal',
        fault: mode === 'infinite_loop_bug',
      },
    ],
  };

  if (mode === 'linear_scan') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n)', tone: 'fault' },
        { label: 'จำนวนเช็ก', value: `${n.toLocaleString()}`, tone: 'fault' },
        { label: 'ตัดพื้นที่', value: 'ทีละ 1 ตัว', tone: 'fault' },
        { label: 'สถานะลูป', value: 'ช้าเกินจำเป็น', tone: 'warn' },
      ],
      captionTh: `ไล่หาทีละตัว (Linear Scan): ข้อมูล ${n.toLocaleString()} รายการ อาจต้องเช็กสูงสุด ${n.toLocaleString()} ครั้ง ทั้งที่ข้อมูลเรียงลำดับมาให้ตัดครึ่งได้อยู่แล้ว!`,
      codeSnippet: {
        language: 'ts',
        caption: 'Linear Scan O(n): ไล่ทีละช่องไม่ใช้ประโยชน์จากการเรียง',
        code: `function findFirstAtLeast(nums: number[], target: number) {
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] >= target) return i; // ช้าเป็น O(n)
  }
  return -1;
}`,
      },
    };
  }

  if (mode === 'classic_bisect') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(log n)', tone: 'hit' },
        { label: 'จำนวนเช็ก', value: `≤ ${logSteps} ก้าว`, tone: 'hit' },
        { label: 'เงื่อนไข', value: 'F..F → T..T', tone: 'flow' },
        { label: 'สถานะลูป', value: 'จบแน่นอน', tone: 'hit' },
      ],
      captionTh: `Binary Search แบบ Lower-Bound: มองโจทย์เป็นเงื่อนไข [False, False, ..., True, True] ทุกครั้งที่ลอง mid จะตัดครึ่งทิ้งทันที ข้อมูล ${n.toLocaleString()} ตัวจบในแค่ ≤ ${logSteps} ก้าว!`,
      codeSnippet: {
        language: 'ts',
        caption: 'Lower-Bound Template: หาจุด True แรกแบบกัน Infinite Loop',
        code: `function lowerBound(nums: number[], target: number) {
  let lo = 0, hi = nums.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2); // กัน overflow
    if (nums[mid] >= target) hi = mid;          // True: เก็บ mid ไว้
    else lo = mid + 1;                          // False: ตัด mid ทิ้ง
  }
  return lo; // จุด True แรก (หรือ nums.length ถ้าไม่มี)
}`,
      },
    };
  }

  if (mode === 'answer_space') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n log R)', tone: 'hit' },
        { label: 'ลองคำตอบ', value: `≤ ${logSteps} ค่า`, tone: 'hit' },
        { label: 'พื้นที่ค้นหา', value: 'ช่วงคำตอบ', tone: 'flow' },
        { label: 'สถานะลูป', value: 'หาค่าต่ำสุดได้', tone: 'hit' },
      ],
      captionTh: `Binary Search on Answer: ไม่จำเป็นต้องมี Array ที่เรียงแล้ว! แค่คำตอบมีคุณสมบัติ "ถ้าค่า mid ทำได้ ค่าที่ใหญ่กว่าก็ทำได้หมด" เราก็ตัดครึ่งช่วงคำตอบ [lo, hi] ได้ใน ≤ ${logSteps} รอบ!`,
      codeSnippet: {
        language: 'ts',
        caption: 'Binary Search on Answer: หาความจุขั้นต่ำที่ส่งของทัน D วัน',
        code: `function minShipCapacity(weights: number[], days: number) {
  let lo = Math.max(...weights);
  let hi = weights.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canShipInDays(weights, days, mid)) hi = mid; // ลองลดความจุลงอีก
    else lo = mid + 1;                               // ไม่พอ ต้องเพิ่มความจุ
  }
  return lo;
}`,
      },
    };
  }

  return {
    scene,
    hud: [
      { label: 'เวลา Big-O', value: '∞ (ค้าง!)', tone: 'fault' },
      { label: 'ช่วง [lo,hi]', value: '[4, 5] ซ้ำ!', tone: 'fault' },
      { label: 'สาเหตุ', value: 'lo=mid+floor', tone: 'fault' },
      { label: 'สถานะลูป', value: 'Infinite Loop', tone: 'fault' },
    ],
    captionTh: 'กับดัก Off-by-one และ Infinite Loop! เมื่อใช้ floor หา mid แล้วเขียน lo = mid พอช่วงเหลือ 2 ช่อง [4, 5] จะได้ mid = 4 แล้วเซ็ต lo = 4 วนไม่รู้จบ! แก้ด้วยการจับคู่ floor กับ lo = mid + 1 เสมอ',
    codeSnippet: {
      language: 'ts',
      caption: 'บั๊กคลาสสิก: floor + lo = mid ทำให้ติดลูปไม่รู้จบที่ [4, 5]',
      code: `// ❌ อันตราย! ถ้า lo=4, hi=5 -> mid=4 -> lo=mid=4 ค้างตลอดกาล!
// const mid = lo + Math.floor((hi - lo) / 2);
// if (ok(mid)) lo = mid; else hi = mid - 1;

// ✅ ถ้าต้องใช้ lo = mid (หา True ตัวสุดท้าย) ต้องปัด mid ขึ้น!
const mid = lo + Math.ceil((hi - lo) / 2);
if (ok(mid)) lo = mid;
else hi = mid - 1;`,
    },
  };
}
