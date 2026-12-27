import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type TwoPointersMode =
  | 'brute_nested'
  | 'opposite_end'
  | 'fast_slow'
  | 'unsorted_pitfall';

export interface TwoPointersParams {
  mode: TwoPointersMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx: number;
}

export function simulateTwoPointers({ mode, sliderValue }: TwoPointersParams): StudioSimOutput {
  const n = Math.max(100, sliderValue || 1000);
  const quadOps = Math.round((n * (n - 1)) / 2);
  const linearOps = n;

  const isFault = mode === 'brute_nested' || mode === 'unsorted_pitfall';
  const isFastSlow = mode === 'fast_slow';

  const leftSlots =
    mode === 'unsorted_pitfall'
      ? ['[0] 14', '[1] 2', '[2] 19']
      : isFastSlow
        ? ['N1→N2', 'N2→N3', 'slow+1']
        : ['[0] 2', '[1] 5', '[2] 7'];

  const rightSlots =
    mode === 'unsorted_pitfall'
      ? ['[3] 5', '[4] 11', '[5] 7']
      : isFastSlow
        ? ['N3→N4', 'N4→N2', 'fast+2']
        : ['[3] 11', '[4] 14', '[5] 19'];

  const cpuSlots =
    mode === 'brute_nested'
      ? ['for i', ' for j', 'O(n²)']
      : mode === 'opposite_end'
        ? ['L=0', 'R=5', 'sum<T']
        : mode === 'fast_slow'
          ? ['slow=N2', 'fast=N2', 'พบวนลูป']
          : ['L=0:14', 'R=5:7', 'ข้ามคู่!'];

  const scene: StudioSimOutput['scene'] = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ 2.5 มิติแสดงการทำงานของ Two Pointers เทียบกับลูปซ้อน O(n²) และ Fast-Slow',
    nodes: [
      {
        id: 'left-ptr',
        x: 145,
        y: 215,
        kind: isFastSlow ? 'queue' : 'stack',
        color: mode === 'unsorted_pitfall' ? 'rose' : 'teal',
        label: isFastSlow ? 'ตัวชี้ช้า (Slow)' : 'ฝั่งซ้าย (Pointer L)',
        sublabel: isFastSlow ? 'ขยับทีละ 1 โหนด' : 'เริ่มจากต้น Array',
        badge: isFastSlow ? 'ก้าว +1' : 'L = 0 →',
        badgeTone: mode === 'unsorted_pitfall' ? 'fault' : 'teal',
        visible: true,
        fault: mode === 'unsorted_pitfall',
        metaSlots: leftSlots,
      },
      {
        id: 'ptr-engine',
        x: 405,
        y: 118,
        kind: 'cpu',
        color: isFault ? 'rose' : mode === 'fast_slow' ? 'violet' : 'blue',
        label:
          mode === 'brute_nested'
            ? 'ลูปซ้อน 2 ชั้น (Nested)'
            : mode === 'opposite_end'
              ? 'ตัดพื้นที่ทิ้งทั้งแถว'
              : mode === 'fast_slow'
                ? 'Floyd Cycle Detector'
                : 'Invariant พัง! (ไม่เรียง)',
        sublabel:
          mode === 'brute_nested'
            ? `เทียบทุกคู่ ${quadOps.toLocaleString()} ครั้ง`
            : mode === 'opposite_end'
              ? 'sum น้อยขยับ L / มากขยับ R'
              : mode === 'fast_slow'
                ? 'ถ้ามีวงกลม Fast จะน็อกรอบชน Slow'
                : 'ขยับ L/R แล้วอาจข้ามคำตอบจริง',
        badge: isFault ? 'คอขวด / พลาด' : 'O(n) รอบเดียว',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
        highlight: !isFault,
        metaSlots: cpuSlots,
      },
      {
        id: 'right-ptr',
        x: 660,
        y: 215,
        kind: isFastSlow ? 'queue' : 'bucket',
        color: mode === 'brute_nested' || mode === 'unsorted_pitfall' ? 'rose' : 'amber',
        label: isFastSlow ? 'ตัวชี้ไว (Fast)' : 'ฝั่งขวา (Pointer R)',
        sublabel: isFastSlow ? 'ขยับทีละ 2 โหนด' : 'เริ่มจากท้าย Array',
        badge: isFastSlow ? 'ก้าว +2' : '← R = n-1',
        badgeTone: isFault ? 'fault' : 'amber',
        visible: true,
        fault: mode === 'unsorted_pitfall',
        metaSlots: rightSlots,
      },
      {
        id: 'ram-meter',
        x: 405,
        y: 325,
        kind: 'heap',
        color: mode === 'brute_nested' ? 'amber' : 'emerald',
        label: 'หน่วยความจำเสริม (Extra RAM)',
        sublabel:
          isFastSlow
            ? 'ไม่ต้องสร้าง Visited Set · ใช้แค่ 2 ตัวแปร'
            : 'เก็บแค่ดัชนี L และ R (In-place)',
        badge: 'O(1) Space',
        badgeTone: 'teal',
        visible: true,
        scale: 0.9,
      },
    ],
    links: [
      {
        id: 'l-to-cpu',
        from: { x: 205, y: 192 },
        to: { x: 345, y: 138 },
        visible: true,
        color: isFault ? 'rose' : 'teal',
        label: isFastSlow ? 'slow.next' : 'อ่าน arr[L]',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: isFault ? 0.55 : 1.2 },
      },
      {
        id: 'r-to-cpu',
        from: { x: 600, y: 192 },
        to: { x: 465, y: 138 },
        visible: true,
        color: isFault ? 'rose' : 'amber',
        label: isFastSlow ? 'fast.next.next' : 'อ่าน arr[R]',
        labelTone: isFault ? 'fault' : 'amber',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#f59e0b', speed: isFastSlow ? 1.8 : 1.2 },
      },
      {
        id: 'meet-link',
        from: { x: 210, y: 235 },
        to: { x: 595, y: 235 },
        control: { x: 405, y: 265 },
        visible: true,
        color: isFault ? 'rose' : mode === 'fast_slow' ? 'violet' : 'blue',
        dashed: mode === 'brute_nested' || mode === 'unsorted_pitfall',
        label:
          mode === 'brute_nested'
            ? 'วนซ้ำทุกคู่ i, j'
            : mode === 'opposite_end'
              ? 'บีบเข้าหากันจน L == R'
              : mode === 'fast_slow'
                ? 'ระยะห่างลดทีละ 1 จนชนกัน'
                : 'ไม่เรียงลำดับ → ตัดคำตอบผิด!',
        labelTone: isFault ? 'fault' : 'violet',
        fault: isFault,
        packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#a78bfa' },
      },
    ],
  };

  if (mode === 'brute_nested') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n²)', tone: 'fault' },
        { label: 'จำนวนเทียบ', value: `${quadOps.toLocaleString()}`, tone: 'fault' },
        { label: 'แรมเพิ่ม', value: 'O(1)', tone: 'hit' },
        { label: 'ความถูกต้อง', value: 'ถูกแต่ช้ามาก', tone: 'warn' },
      ],
      captionTh: `ลูปซ้อน 2 ชั้น (Brute Force): ข้อมูล ${n.toLocaleString()} ตัว ต้องจับคู่เทียบถึง ${quadOps.toLocaleString()} ครั้ง! พอข้อมูลโต 10 เท่า เวลาพุ่ง 100 เท่า`,
      codeSnippet: {
        language: 'ts',
        caption: 'Brute Force O(n²): วนจับคู่ซ้ำทุกตัว',
        code: `function twoSumBrute(nums: number[], target: number) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return null;
}`,
      },
    };
  }

  if (mode === 'opposite_end') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n)', tone: 'hit' },
        { label: 'จำนวนเทียบ', value: `≤ ${linearOps.toLocaleString()}`, tone: 'hit' },
        { label: 'แรมเพิ่ม', value: 'O(1)', tone: 'hit' },
        { label: 'เงื่อนไขหลัก', value: 'ต้องเรียงแล้ว', tone: 'flow' },
      ],
      captionTh: `วิ่งสวนทาง (Opposite-End): เพราะข้อมูลเรียงจากน้อยไปมาก ถ้ารวมแล้วน้อยกว่าเป้าขยับ L ขึ้น ถ้ารวมแล้วเกินเป้าถอย R ลง ตัดพื้นที่ที่ไม่ใช่ทิ้งทันที จบใน ≤ ${linearOps.toLocaleString()} ก้าว!`,
      codeSnippet: {
        language: 'ts',
        caption: 'Opposite-End Two Pointers: O(n) time, O(1) space',
        code: `function twoSumSorted(nums: number[], target: number) {
  let left = 0, right = nums.length - 1;
  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;   // ตัดคู่ทั้งหมดของ left ทิ้ง
    else right--;               // ตัดคู่ทั้งหมดของ right ทิ้ง
  }
  return null;
}`,
      },
    };
  }

  if (mode === 'fast_slow') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n)', tone: 'hit' },
        { label: 'จำนวนก้าว', value: `≤ ${linearOps.toLocaleString()}`, tone: 'hit' },
        { label: 'แรมเพิ่ม', value: 'O(1)', tone: 'hit' },
        { label: 'การใช้งาน', value: 'หา Loop/กึ่งกลาง', tone: 'flow' },
      ],
      captionTh: 'Fast-Slow Pointers (เต่ากับกระต่าย): ตัวชี้ช้าก้าวทีละ 1 ตัวชี้ไวก้าวทีละ 2 ถ้า Linked List มีวงกลม ตัวไวจะไล่น็อกรอบชนตัวช้าแน่นอนโดยไม่ต้องใช้ Set เปลือง RAM!',
      codeSnippet: {
        language: 'ts',
        caption: "Floyd's Cycle Detection: O(n) time, O(1) space",
        code: `function hasCycle(head: ListNode | null): boolean {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true; // ชนกัน = มีวงกลม!
  }
  return false;
}`,
      },
    };
  }

  return {
    scene,
    hud: [
      { label: 'เวลา Big-O', value: 'O(n)', tone: 'warn' },
      { label: 'จำนวนเทียบ', value: `≤ ${linearOps.toLocaleString()}`, tone: 'warn' },
      { label: 'Invariant', value: 'พัง (ไม่เรียง)', tone: 'fault' },
      { label: 'ความถูกต้อง', value: 'ตอบผิด/พลาด!', tone: 'fault' },
    ],
    captionTh: 'กับดักยอดฮิต! เอา Opposite-End ไปใช้กับ Array ที่ยังไม่ได้เรียงลำดับ การขยับ L หรือ R ไม่ได้การันตีว่าผลรวมจะเพิ่มหรือลด ทำให้ข้ามคำตอบที่ถูกไปดื้อๆ ต้องเรียงก่อน (O(n log n)) หรือใช้ HashMap แทน',
    codeSnippet: {
      language: 'ts',
      caption: 'ถ้าข้อมูลยังไม่เรียง: ใช้ HashMap O(n) หรือ Sort ก่อน',
      code: `// ข้อมูล [14, 2, 19, 5, 11, 7] ยังไม่เรียง!
// ห้ามใช้ L/R วิ่งสวนโดยตรง ให้ใช้ HashMap เก็บค่าที่เคยเจอ:
function twoSumUnsorted(nums: number[], target: number) {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(nums[i], i);
  }
  return null;
}`,
    },
  };
}
