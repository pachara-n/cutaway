import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type SlidingWindowMode =
  | 'naive_rescan'
  | 'fixed_window'
  | 'variable_window'
  | 'negative_pitfall';

export interface SlidingWindowParams {
  mode: SlidingWindowMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx: number;
}

export function simulateSlidingWindow({ mode, sliderValue }: SlidingWindowParams): StudioSimOutput {
  const k = Math.max(2, sliderValue || 10);
  const n = 1000;
  const naiveOps = (n - k + 1) * k;
  const linearOps = n * 2;

  const isFault = mode === 'naive_rescan' || mode === 'negative_pitfall';

  const streamSlots =
    mode === 'negative_pitfall'
      ? ['[0] +8', '[1] -6', '[2] +9']
      : mode === 'variable_window'
        ? ['"a" +1', '"b" +1', 'a ซ้ำ!']
        : ['[0] 4', '[1] 2', '[2] 7'];

  const cpuSlots =
    mode === 'naive_rescan'
      ? ['sum = 0', `for ${k}x`, 'บวกใหม่!']
      : mode === 'fixed_window'
        ? ['+in[R]', '-out[L]', 'O(1)']
        : mode === 'variable_window'
          ? ['ขยาย R', 'หด L', 'valid!']
          : ['sum<T', 'หด L?', 'เลขลบพัง'];

  const stateSlots =
    mode === 'variable_window'
      ? ['a: 1', 'b: 1', 'c: 1']
      : mode === 'negative_pitfall'
        ? ['prefix0', 'prefix1', 'HashMap']
        : [`k = ${k}`, 'sum=13', 'max=19'];

  const scene: StudioSimOutput['scene'] = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ 2.5 มิติแสดง Sliding Window แบบกรอบคงที่ กรอบยืดหด และกับดักเลขติดลบ',
    nodes: [
      {
        id: 'input-stream',
        x: 145,
        y: 215,
        kind: 'queue',
        color: mode === 'negative_pitfall' ? 'rose' : 'teal',
        label: mode === 'negative_pitfall' ? 'ข้อมูลมีเลขติดลบ!' : 'แถวข้อมูล (Array/Stream)',
        sublabel: `ความยาว n = ${n.toLocaleString()} ช่อง`,
        badge: mode === 'negative_pitfall' ? 'มีค่าลบ (-)' : 'ไหลเข้าทีละตัว',
        badgeTone: mode === 'negative_pitfall' ? 'fault' : 'teal',
        visible: true,
        fault: mode === 'negative_pitfall',
        metaSlots: streamSlots,
      },
      {
        id: 'window-core',
        x: 405,
        y: 120,
        kind: 'cpu',
        color: isFault ? 'rose' : mode === 'variable_window' ? 'violet' : 'blue',
        label:
          mode === 'naive_rescan'
            ? 'นับใหม่ทั้งกรอบทุกครั้ง'
            : mode === 'fixed_window'
              ? `กรอบคงที่ (Fixed k=${k})`
              : mode === 'variable_window'
                ? 'กรอบยืด-หด (Variable)'
                : 'เงื่อนไขหดกรอบพัง!',
        sublabel:
          mode === 'naive_rescan'
            ? `บวกซ้ำ ${k} ตัวทุกช่อง = ${naiveOps.toLocaleString()} ครั้ง`
            : mode === 'fixed_window'
              ? 'บวกตัวเข้าขวา ลบตัวออกซ้าย'
              : mode === 'variable_window'
                ? 'ขยาย R หาคำตอบ · หด L เมื่อผิดกฎ'
                : 'หด L แล้วผลรวมอาจเพิ่มขึ้นแทน!',
        badge: isFault ? 'ช้า / พลาด' : 'O(n) รอบเดียว',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
        highlight: !isFault,
        metaSlots: cpuSlots,
      },
      {
        id: 'state-bucket',
        x: 660,
        y: 215,
        kind: 'bucket',
        color: mode === 'variable_window' ? 'amber' : mode === 'negative_pitfall' ? 'rose' : 'emerald',
        label:
          mode === 'variable_window'
            ? 'HashMap นับความถี่'
            : mode === 'negative_pitfall'
              ? 'ต้องใช้ Prefix Sum + Map'
              : 'สถานะกรอบปัจจุบัน',
        sublabel:
          mode === 'variable_window'
            ? 'อัปเดตตัวซ้ำใน O(1)'
            : mode === 'negative_pitfall'
              ? 'แก้โจทย์ Subarray ที่มีเลขติดลบ'
              : 'จำค่า sum เดิมไว้ใช้ต่อ',
        badge: mode === 'variable_window' ? 'Freq Map' : 'Reuse State',
        badgeTone: mode === 'negative_pitfall' ? 'fault' : 'amber',
        visible: true,
        fault: mode === 'negative_pitfall',
        metaSlots: stateSlots,
      },
      {
        id: 'best-answer',
        x: 405,
        y: 325,
        kind: 'doc',
        color: isFault ? 'amber' : 'teal',
        label: 'คำตอบที่ดีที่สุด (Best)',
        sublabel:
          mode === 'negative_pitfall'
            ? 'Sliding Window ข้ามช่วงที่ถูก!'
            : 'อัปเดตทุกครั้งที่กรอบผ่านเงื่อนไข',
        badge: mode === 'negative_pitfall' ? 'คำตอบเพี้ยน' : 'อัปเดต O(1)',
        badgeTone: mode === 'negative_pitfall' ? 'fault' : 'teal',
        visible: true,
        scale: 0.9,
      },
    ],
    links: [
      {
        id: 'stream-to-win',
        from: { x: 205, y: 192 },
        to: { x: 345, y: 140 },
        visible: true,
        color: isFault ? 'rose' : 'teal',
        label: mode === 'naive_rescan' ? `อ่านซ้ำ ${k} ช่อง` : 'ขยับ R (+เข้า)',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: isFault ? 0.55 : 1.3 },
      },
      {
        id: 'win-to-state',
        from: { x: 465, y: 140 },
        to: { x: 600, y: 192 },
        visible: true,
        color: mode === 'negative_pitfall' ? 'rose' : 'amber',
        label: mode === 'variable_window' ? 'เช็กซ้ำ / หด L' : 'หักออกซ้าย (-L)',
        labelTone: mode === 'negative_pitfall' ? 'fault' : 'amber',
        fault: mode === 'negative_pitfall',
        packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#38bdf8' },
      },
      {
        id: 'win-to-best',
        from: { x: 405, y: 180 },
        to: { x: 405, y: 270 },
        visible: true,
        color: isFault ? 'rose' : 'emerald',
        dashed: isFault,
        label: mode === 'negative_pitfall' ? 'พลาด Subarray!' : 'บันทึก max/min',
        labelTone: isFault ? 'fault' : 'teal',
        fault: mode === 'negative_pitfall',
      },
    ],
  };

  if (mode === 'naive_rescan') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n·k)', tone: 'fault' },
        { label: 'การบวกลบ', value: `${naiveOps.toLocaleString()}`, tone: 'fault' },
        { label: 'ใช้ค่าเดิม', value: 'ไม่ใช้ (ซ้ำ)', tone: 'fault' },
        { label: 'ความถูกต้อง', value: 'ถูกแต่เปลือง', tone: 'warn' },
      ],
      captionTh: `นับใหม่ทุกรอบ (Naive): ขนาดกรอบ k=${k} ทำให้ต้องบวกเลขที่ซ้อนทับกันซ้ำแล้วซ้ำอีกถึง ${naiveOps.toLocaleString()} ครั้ง! ยิ่งกรอบใหญ่ยิ่งช้าลงเรื่อยๆ`,
      codeSnippet: {
        language: 'ts',
        caption: 'Naive O(n·k): วนบวกซ้ำทั้งกรอบทุกตำแหน่ง',
        code: `function maxSumNaive(nums: number[], k: number) {
  let best = -Infinity;
  for (let i = 0; i <= nums.length - k; i++) {
    let sum = 0;
    for (let j = i; j < i + k; j++) sum += nums[j]; // บวกซ้ำ!
    best = Math.max(best, sum);
  }
  return best;
}`,
      },
    };
  }

  if (mode === 'fixed_window') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n)', tone: 'hit' },
        { label: 'การบวกลบ', value: `${linearOps.toLocaleString()}`, tone: 'hit' },
        { label: 'ขนาดกรอบ k', value: `${k} ช่อง`, tone: 'flow' },
        { label: 'ความถูกต้อง', value: 'แม่นยำ 100%', tone: 'hit' },
      ],
      captionTh: `กรอบคงที่ (Fixed Window): แค่บวกตัวใหม่ทางขวา (+nums[R]) แล้วลบตัวเก่าที่หลุดซ้าย (-nums[L]) ไม่ว่า k จะเป็น ${k} หรือ 50,000 ก็ทำแค่วิ่งรอบเดียว O(n)!`,
      codeSnippet: {
        language: 'ts',
        caption: 'Fixed-Size Sliding Window: O(n) ไม่ขึ้นกับ k',
        code: `function maxSumFixed(nums: number[], k: number) {
  let sum = 0, best = -Infinity;
  for (let r = 0; r < nums.length; r++) {
    sum += nums[r];                  // ขยายรับตัวใหม่ฝั่งขวา
    if (r >= k) sum -= nums[r - k];  // ตัดตัวเก่าที่หลุดกรอบซ้าย
    if (r >= k - 1) best = Math.max(best, sum);
  }
  return best;
}`,
      },
    };
  }

  if (mode === 'variable_window') {
    return {
      scene,
      hud: [
        { label: 'เวลา Big-O', value: 'O(n)', tone: 'hit' },
        { label: 'L+R เดินรวม', value: `≤ ${linearOps.toLocaleString()}`, tone: 'hit' },
        { label: 'ตัวช่วย', value: 'HashMap', tone: 'flow' },
        { label: 'ความถูกต้อง', value: 'แม่นยำ 100%', tone: 'hit' },
      ],
      captionTh: 'กรอบยืด-หด (Variable Window): ขยาย R ไปเรื่อยๆ พอเงื่อนไขพัง (เช่นมีตัวอักษรซ้ำ) ค่อยๆ หด L จนกลับมาถูกต้อง ถึงจะมีลูป while ข้างใน แต่ L และ R เดินหน้าอย่างเดียวไม่ถอยหลัง จึงยังเป็น O(n)!',
      codeSnippet: {
        language: 'ts',
        caption: 'Variable Window + Map: หาสตริงยาวสุดที่ไม่มีตัวซ้ำ',
        code: `function longestUnique(s: string) {
  const seen = new Set<string>();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) {
      seen.delete(s[left++]); // หดซ้ายจนไม่มีตัวซ้ำ
    }
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      },
    };
  }

  return {
    scene,
    hud: [
      { label: 'เวลา Big-O', value: 'O(n)', tone: 'warn' },
      { label: 'เงื่อนไขหด', value: 'ไม่ Monotonic', tone: 'fault' },
      { label: 'ข้อมูลลบ', value: 'ทำกรอบเพี้ยน', tone: 'fault' },
      { label: 'ทางแก้จริง', value: 'Prefix+Map', tone: 'flow' },
    ],
    captionTh: 'กับดักเลขติดลบ! Variable Sliding Window ใช้ได้เฉพาะเมื่อการหด L ทำให้ค่าเปลี่ยนไปทางเดียวเสมอ (Monotonic) ถ้ามีเลขติดลบ การตัดเลขลบออกจะทำให้ผลรวมเพิ่มขึ้นแทน! ต้องเปลี่ยนไปใช้ Prefix Sum + HashMap',
    codeSnippet: {
      language: 'ts',
      caption: 'เมื่อมีเลขติดลบ: ใช้ Prefix Sum + HashMap แทน Sliding Window',
      code: `// หาจำนวน Subarray ที่ผลรวมเท่ากับ k (รองรับเลขติดลบ!)
function subarraySumWithNegatives(nums: number[], k: number) {
  const prefixCount = new Map<number, number>([[0, 1]]);
  let sum = 0, ans = 0;
  for (const x of nums) {
    sum += x;
    ans += prefixCount.get(sum - k) ?? 0;
    prefixCount.set(sum, (prefixCount.get(sum) ?? 0) + 1);
  }
  return ans;
}`,
    },
  };
}
