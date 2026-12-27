import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type LlmMode =
  | 'next_token'
  | 'kv_cache_hit'
  | 'prefix_busted'
  | 'context_rot';

export interface LlmSimInput {
  mode: LlmMode;
  sliderValue: number; // 4..128 (k tokens)
  toggleOn: boolean; // false = English, true = Thai (higher token density)
}

export function simulateLlm({
  mode,
  sliderValue,
  toggleOn,
}: LlmSimInput): StudioSimOutput {
  const baseK = Math.max(4, Math.min(128, Math.round(sliderValue || 32)));
  const isThai = toggleOn;
  const effectiveK = isThai ? Math.min(192, Math.round(baseK * 2.2)) : baseK;

  if (mode === 'next_token') {
    const ttftMs = Math.round(180 + effectiveK * 14);
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'prompt',
        x: 135,
        y: 230,
        kind: 'doc',
        color: 'blue',
        label: 'Full History',
        sublabel: 'Stateless: ส่งซ้ำทุกเทิร์น',
        badge: isThai ? 'ภาษาไทย ~2.2x' : 'English 1x',
        badgeTone: isThai ? 'amber' : 'neutral',
        metaSlots: ['SysRule', 'Turn 1', 'Turn 2'],
        visible: true,
      },
      {
        id: 'tokenizer',
        x: 375,
        y: 230,
        kind: 'bucket',
        color: isThai ? 'amber' : 'teal',
        label: 'Tokenizer',
        sublabel: isThai ? 'ไทย 1 คำแตกหลายชิ้น' : 'หั่นคำเป็น Token IDs',
        badge: `${effectiveK}k tok`,
        badgeTone: isThai ? 'amber' : 'teal',
        metaSlots: isThai ? ['*ส', '*วัส', '*ดี', '918'] : ['*Hel', '*lo', 'AI', '42'],
        visible: true,
      },
      {
        id: 'llm',
        x: 615,
        y: 230,
        kind: 'cpu',
        color: 'violet',
        label: 'LLM (Stateless)',
        sublabel: 'เดา Token ถัดไปทีละคำ',
        badge: 'P(next)',
        badgeTone: 'violet',
        metaSlots: ['NextTok'],
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 230 },
        to: { x: 310, y: 230 },
        visible: true,
        color: 'blue',
        label: 'ข้อความทั้งหมด',
        labelTone: 'neutral',
        packet: { mode: 'forward', outboundColor: '#38bdf8' },
      },
      {
        id: 'l2',
        from: { x: 440, y: 230 },
        to: { x: 555, y: 230 },
        visible: true,
        color: 'violet',
        label: 'Token IDs',
        labelTone: 'violet',
        packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองการทำงานแบบ Stateless Next-Token Prediction ของ LLM',
        nodes,
        links,
      },
      hud: [
        { label: 'TTFT', value: `${ttftMs} ms`, tone: ttftMs > 1200 ? 'warn' : 'flow' },
        { label: 'KV Cache', value: 'ยังไม่เปิด', tone: 'warn' },
        { label: 'Tokens ใช้', value: `${effectiveK}k`, tone: isThai ? 'warn' : 'flow' },
        { label: 'ความแม่นยำ', value: 'สูง (ชัด)', tone: 'hit' },
      ],
      captionTh: isThai
        ? `LLM เป็นฟังก์ชัน Stateless ที่รับประวัติทั้งหมดมาหั่นเป็น Tokens — ข้อความภาษาไทยมักกิน Token มากกว่าอังกฤษ ~2 เท่า ทำให้ Context เต็มไวและแพงกว่า!`
        : `LLM ไม่ได้ "จำ" แชทไว้ในหัว แต่แอปต้องส่งประวัติทั้งหมดกลับไปใหม่ทุกเทิร์น เพื่อให้โมเดลคำนวณความน่าจะเป็นของ Token ถัดไป`,
      codeSnippet: {
        language: 'json',
        caption: 'ทุก API Call ต้องส่งประวัติทั้งหมดกลับไป (Stateless)',
        code: `{
  "model": "llm-standard",
  "messages": [
    { "role": "system", "content": "กติกาคงที่..." },
    { "role": "user", "content": "คำถามรอบ 1" },
    { "role": "assistant", "content": "คำตอบรอบ 1" },
    { "role": "user", "content": "คำถามรอบ 2 (ส่งมาพร้อมของเก่าทั้งหมด)" }
  ]
}`,
      },
    };
  }

  if (mode === 'kv_cache_hit') {
    const ttftMs = Math.round(140 + effectiveK * 2.2);
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'prompt',
        x: 135,
        y: 230,
        kind: 'doc',
        color: 'teal',
        label: 'Stable Prefix',
        sublabel: 'Sys + Docs คงที่ด้านหน้า',
        badge: 'Prefix ตรงเป๊ะ',
        badgeTone: 'teal',
        metaSlots: ['SysRule', 'Docs80%', 'NewMsg'],
        visible: true,
      },
      {
        id: 'kv',
        x: 375,
        y: 155,
        kind: 'database',
        color: 'emerald',
        label: 'Prefix KV Cache',
        sublabel: 'ดึงเมทริกซ์เก่ามาใช้ซ้ำ!',
        badge: '90% HIT',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'tail',
        x: 375,
        y: 310,
        kind: 'bucket',
        color: 'blue',
        label: 'Suffix ใหม่',
        sublabel: 'คำนวณแค่คำถามล่าสุด',
        metaSlots: ['*New', '*Msg'],
        visible: true,
      },
      {
        id: 'llm',
        x: 615,
        y: 230,
        kind: 'cpu',
        color: 'teal',
        label: 'GPU Decode',
        sublabel: `TTFT แค่ ${ttftMs} ms`,
        badge: 'ประหยัด 85%',
        badgeTone: 'teal',
        metaSlots: ['FastKV'],
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 210 },
        to: { x: 325, y: 165 },
        visible: true,
        color: 'emerald',
        label: 'Match 90%',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.2 },
      },
      {
        id: 'l2',
        from: { x: 195, y: 250 },
        to: { x: 325, y: 300 },
        visible: true,
        color: 'blue',
        label: 'New 10%',
        labelTone: 'neutral',
        packet: { mode: 'forward', outboundColor: '#38bdf8' },
      },
      {
        id: 'l3',
        from: { x: 425, y: 165 },
        to: { x: 560, y: 215 },
        visible: true,
        color: 'emerald',
        label: 'Reuse KV',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.2 },
      },
      {
        id: 'l4',
        from: { x: 425, y: 300 },
        to: { x: 560, y: 245 },
        visible: true,
        color: 'blue',
        dashed: true,
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง Prefix KV Cache Hit ที่ช่วยลด TTFT และประหยัดต้นทุน',
        nodes,
        links,
      },
      hud: [
        { label: 'TTFT', value: `${ttftMs} ms`, tone: 'hit' },
        { label: 'KV Cache', value: '90% HIT', tone: 'hit' },
        { label: 'Tokens ใช้', value: `${effectiveK}k`, tone: 'flow' },
        { label: 'ค่าใช้จ่าย', value: 'ลดลง 85%', tone: 'hit' },
      ],
      captionTh: `วาง System Prompt และเอกสารคงที่ไว้ด้านหน้าสุด (Static Prefix) แล้วค่อยต่อข้อมูลที่เปลี่ยนบ่อยไว้ท้ายสุด ทำให้ KV Cache Hit 90% ตอบไวขึ้นมาก!`,
      codeSnippet: {
        language: 'ts',
        caption: 'จัดลำดับ Prompt เพื่อรักษา Prefix Cache (นิ่งอยู่หน้า เปลี่ยนอยู่หลัง)',
        code: `// ดี: ของนิ่งอยู่บนสุด -> Cache Hit เกือบ 100%
const messages = [
  { role: 'system', content: STATIC_SYSTEM_RULES },
  { role: 'system', content: STATIC_REPO_SUMMARY },
  { role: 'user', content: \`[Time: \${now}] \${userQuestion}\` }, // ของเปลี่ยนบ่อยไว้ท้ายสุด!
];`,
      },
    };
  }

  if (mode === 'prefix_busted') {
    const ttftMs = Math.round(620 + effectiveK * 28);
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'prompt',
        x: 135,
        y: 230,
        kind: 'doc',
        color: 'rose',
        label: 'Dynamic Prefix!',
        sublabel: 'ใส่ timestamp บรรทัดแรก',
        badge: 'เปลี่ยนทุกวิ!',
        badgeTone: 'fault',
        metaSlots: ['14:02:11', 'SysRule', 'Docs80%'],
        fault: true,
        visible: true,
      },
      {
        id: 'kv',
        x: 375,
        y: 230,
        kind: 'database',
        color: 'rose',
        label: 'Prefix KV Cache',
        sublabel: 'Token แรกไม่ตรง = ทิ้งหมด!',
        badge: '0% MISS!',
        badgeTone: 'fault',
        fault: true,
        visible: true,
      },
      {
        id: 'llm',
        x: 615,
        y: 230,
        kind: 'cpu',
        color: 'amber',
        label: 'Full Prefill ใหม่',
        sublabel: `คำนวณใหม่ ${effectiveK}k tok`,
        badge: `${ttftMs} ms`,
        badgeTone: 'fault',
        metaSlots: ['Recomp!'],
        fault: true,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 230 },
        to: { x: 325, y: 230 },
        visible: true,
        color: 'rose',
        label: 'Hash ไม่ตรงตั้งแต่คำแรก',
        labelTone: 'fault',
        fault: true,
        packet: { mode: 'forward', outboundColor: '#fb7185' },
      },
      {
        id: 'l2',
        from: { x: 425, y: 230 },
        to: { x: 555, y: 230 },
        visible: true,
        color: 'rose',
        label: 'คิดเงินเต็ม 100%',
        labelTone: 'fault',
        fault: true,
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองอาการ Prefix KV Cache พังเพราะใส่ค่าที่เปลี่ยนตลอดไว้ต้น Prompt',
        nodes,
        links,
      },
      hud: [
        { label: 'TTFT', value: `${ttftMs} ms`, tone: 'fault' },
        { label: 'KV Cache', value: '0% MISS', tone: 'fault' },
        { label: 'คิดใหม่', value: `${effectiveK}k`, tone: 'fault' },
        { label: 'ค่าใช้จ่าย', value: 'แพง 6x!', tone: 'fault' },
      ],
      captionTh: `กับดักยอดฮิต! แค่แทรกเวลาปัจจุบัน (now()) หรือ request_id ไว้บรรทัดแรกของ System Prompt ก็ทำให้ Prefix KV Cache แตก 0% ต้องคำนวณใหม่ทั้งก้อนทุกรอบ!`,
      codeSnippet: {
        language: 'ts',
        caption: 'ห้ามทำ! ใส่ Timestamp ไว้ต้น System Prompt ทำ KV Cache แตกทุก Request',
        code: `// พัง! ทุก Request มีวินาทีต่างกัน -> Prefix ไม่เคยซ้ำ -> KV Cache 0%
const systemPrompt = \`Current time: \${new Date().toISOString()}
\${VERY_LONG_STATIC_DOCS}\`;`,
      },
    };
  }

  // context_rot
  const bloatedK = Math.max(80, effectiveK);
  const recallPct = Math.max(38, Math.round(92 - bloatedK * 0.38));
  const nodes: DioramaNodeSpec[] = [
    {
      id: 'ctx',
      x: 150,
      y: 230,
      kind: 'stack',
      color: 'amber',
      label: 'Bloated Context',
      sublabel: `ยัดขยะล้น ${bloatedK}k tokens`,
      badge: 'Lost in Mid',
      badgeTone: 'fault',
      metaSlots: ['SysRule', 'OldLog1', 'Fact!?', 'OldLog9'],
      fault: true,
      visible: true,
    },
    {
      id: 'attn',
      x: 385,
      y: 230,
      kind: 'bucket',
      color: 'rose',
      label: 'Attention ถูกเจือจาง',
      sublabel: 'จับประเด็นตรงกลางหลุด',
      badge: `Recall ${recallPct}%`,
      badgeTone: 'fault',
      metaSlots: ['*Head', 'Blur', 'Blur', '*Tail'],
      fault: true,
      visible: true,
    },
    {
      id: 'out',
      x: 615,
      y: 230,
      kind: 'doc',
      color: 'rose',
      label: 'Hallucination',
      sublabel: 'เดาชื่อ API มั่วอย่างมั่นใจ',
      badge: 'Context Rot',
      badgeTone: 'fault',
      metaSlots: ['Confid!', 'WrongFn', 'FakeArg'],
      fault: true,
      visible: true,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'l1',
      from: { x: 210, y: 230 },
      to: { x: 320, y: 230 },
      visible: true,
      color: 'amber',
      label: 'Noise กลบ Signal',
      labelTone: 'amber',
      packet: { mode: 'forward', outboundColor: '#f59e0b' },
    },
    {
      id: 'l2',
      from: { x: 450, y: 230 },
      to: { x: 550, y: 230 },
      visible: true,
      color: 'rose',
      label: 'ตอบมั่วอย่างมั่นใจ',
      labelTone: 'fault',
      fault: true,
    },
  ];

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'จำลองอาการ Context Rot และ Lost in the Middle เมื่อยัดข้อมูลล้น Context Window',
      nodes,
      links,
    },
    hud: [
      { label: 'Context ใช้', value: `${bloatedK}k tok`, tone: 'fault' },
      { label: 'Recall กลาง', value: `${recallPct}%`, tone: 'fault' },
      { label: 'KV Cache', value: 'เต็ม VRAM', tone: 'warn' },
      { label: 'เสี่ยงหลอน', value: 'สูงมาก', tone: 'fault' },
    ],
    captionTh: `Context Window ใหญ่ไม่ได้แปลว่ายัดทุกอย่างแล้วจะแม่น! เมื่อข้อมูลรกเกินไปจะเกิด Context Rot (Lost in the Middle) ต้องคัดเฉพาะไฟล์ที่เกี่ยวข้องหรือ Compact แชทเก่า`,
    codeSnippet: {
      language: 'ts',
      caption: 'แก้ Context Rot ด้วยการตัดข้อมูลขยะและวางคำสั่งสำคัญไว้ท้ายหรือต้น',
      code: `// แทนที่จะโยน Log 80,000 tokens เข้าไปตรงๆ:
// 1. กรองเฉพาะบรรทัด Error + Stack Trace ที่เกี่ยวข้อง
// 2. สรุปแชทเก่า (Compaction) หรือเปิด Session ใหม่เมื่อเปลี่ยนงาน`,
    },
  };
}
