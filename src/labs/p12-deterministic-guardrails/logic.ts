import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type GuardrailMode =
  | 'vibe_no_fence'
  | 'static_layer'
  | 'integration_ci'
  | 'business_blindspot';

export interface GuardrailSimInput {
  mode: GuardrailMode;
  sliderValue: number; // 1..5 self-correction iterations
  toggleOn: boolean; // false = skip human/domain spec review, true = enable spec review
}

export function simulateGuardrails({
  mode,
  sliderValue,
  toggleOn,
}: GuardrailSimInput): StudioSimOutput {
  const iters = Math.max(1, Math.min(5, Math.round(sliderValue || 3)));
  const hasHumanSpec = toggleOn;

  if (mode === 'vibe_no_fence') {
    const leakRate = Math.max(32, 65 - iters * 4);
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'agent',
        x: 140,
        y: 230,
        kind: 'cpu',
        color: 'violet',
        label: 'Coding Agent',
        sublabel: 'Probabilistic: เดาเก่งแต่พลาดได้',
        badge: 'No Checks',
        badgeTone: 'amber',
        metaSlots: ['Probab.'],
        visible: true,
      },
      {
        id: 'gap',
        x: 380,
        y: 230,
        kind: 'shield',
        color: 'rose',
        label: 'ไร้รั้วอัตโนมัติ',
        sublabel: 'ไม่มี Type / Lint / Test',
        badge: 'OPEN GATE!',
        badgeTone: 'fault',
        fault: true,
        visible: true,
      },
      {
        id: 'prod',
        x: 615,
        y: 230,
        kind: 'server',
        color: 'rose',
        label: 'Production',
        sublabel: `บั๊กหลุด ~${leakRate}% ของ PR`,
        badge: 'Incidents!',
        badgeTone: 'fault',
        fault: true,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 200, y: 230 },
        to: { x: 330, y: 230 },
        visible: true,
        color: 'amber',
        label: 'Prompt อย่างเดียว',
        labelTone: 'amber',
        packet: { mode: 'forward', outboundColor: '#f59e0b' },
      },
      {
        id: 'l2',
        from: { x: 430, y: 230 },
        to: { x: 560, y: 230 },
        visible: true,
        color: 'rose',
        fault: true,
        label: 'หลุดตรงขึ้น Prod!',
        labelTone: 'fault',
        packet: { mode: 'forward', outboundColor: '#fb7185' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองการใช้ Coding Agent แบบไม่มีรั้วตรวจอัตโนมัติ',
        nodes,
        links,
      },
      hud: [
        { label: 'บั๊กหลุด', value: `${leakRate}%`, tone: 'fault' },
        { label: 'Feedback ไว', value: 'ไม่มีสัญญาณ', tone: 'fault' },
        { label: 'CI Gate', value: 'ปิดอยู่', tone: 'fault' },
        { label: 'ความนิ่ง', value: 'เสี่ยงสูง', tone: 'fault' },
      ],
      captionTh: `AI เป็นระบบ Probabilistic (ความน่าจะเป็น) ต่อให้เขียน Prompt ดีแค่ไหนก็ยังพลาดได้! ถ้าไม่มีรั้ว Deterministic คอยตรวจ บั๊กจะหลุดตรงขึ้น Production`,
      codeSnippet: {
        language: 'bash',
        caption: 'ความจริงของ Agentic Engineering: อย่าฝากคุณภาพไว้ที่คำขอใน Prompt',
        code: `# อ่อนแอ: "ช่วยเขียนโค้ดให้ไม่มีบั๊กและปลอดภัยด้วยนะ" (Probabilistic)
# แข็งแรง: บังคับ tsc --noEmit && eslint && vitest && CI Gate (Deterministic)`,
      },
    };
  }

  if (mode === 'static_layer') {
    const leakRate = Math.max(12, 34 - iters * 4);
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'agent',
        x: 135,
        y: 230,
        kind: 'cpu',
        color: 'violet',
        label: 'Coding Agent',
        sublabel: `แก้ตัวเองอัตโนมัติ ${iters} รอบ`,
        badge: `Loop x${iters}`,
        badgeTone: 'violet',
        metaSlots: ['FixLoop'],
        visible: true,
      },
      {
        id: 'types',
        x: 375,
        y: 155,
        kind: 'shield',
        color: 'teal',
        label: 'Layer 1: Strict Types',
        sublabel: 'tsc strict + Zod Schema',
        badge: '< 1s Catch',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'lint',
        x: 375,
        y: 310,
        kind: 'shield',
        color: 'blue',
        label: 'Layer 2: Linter/SAST',
        sublabel: 'จับ API หลอน + catch เปล่า',
        badge: 'Rule Gate',
        badgeTone: 'neutral',
        visible: true,
      },
      {
        id: 'pr',
        x: 615,
        y: 230,
        kind: 'doc',
        color: 'amber',
        label: 'Clean Syntax PR',
        sublabel: 'ผ่าน Static แต่ยังไม่เทสจริง',
        badge: `หลุด ${leakRate}%`,
        badgeTone: 'amber',
        metaSlots: ['TS OK', 'Lint OK', 'NoDB!'],
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 210 },
        to: { x: 325, y: 165 },
        visible: true,
        color: 'teal',
        label: 'Type Error -> แก้เอง',
        labelTone: 'teal',
        packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
      },
      {
        id: 'l2',
        from: { x: 195, y: 250 },
        to: { x: 325, y: 300 },
        visible: true,
        color: 'blue',
        label: 'Lint Error -> แก้เอง',
        labelTone: 'neutral',
        packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#38bdf8' },
      },
      {
        id: 'l3',
        from: { x: 425, y: 165 },
        to: { x: 555, y: 215 },
        visible: true,
        color: 'teal',
      },
      {
        id: 'l4',
        from: { x: 425, y: 300 },
        to: { x: 555, y: 245 },
        visible: true,
        color: 'blue',
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองรั้วชั้นที่ 1-2 ด้วย Strict TypeScript และ Linter เพื่อให้ Agent แก้ตัวเองไว',
        nodes,
        links,
      },
      hud: [
        { label: 'บั๊กหลุด', value: `${leakRate}%`, tone: 'warn' },
        { label: 'Feedback ไว', value: '1.2 วินาที', tone: 'hit' },
        { label: 'จับ API หลอน', value: 'จับได้ทันที', tone: 'hit' },
        { label: 'เทส DB จริง', value: 'ยังไม่มี', tone: 'warn' },
      ],
      captionTh: `รั้วชั้น 1–2 (Strict Types + Linter/SAST) ให้สัญญาณพังใน 1 วินาที ทำให้ Coding Agent อ่าน Error แล้วแก้ API หลอนหรือ Type ผิดเองได้ในลูปทันที!`,
      codeSnippet: {
        language: 'json',
        caption: 'tsconfig.json เข้มงวด: ปิดช่องโหว่ any และ null ตั้งแต่คอมไพล์',
        code: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitAny": true
  }
}`,
      },
    };
  }

  if (mode === 'integration_ci') {
    const leakRate = Math.max(3, 10 - iters * 1.5);
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'agent',
        x: 130,
        y: 230,
        kind: 'cpu',
        color: 'violet',
        label: 'Coding Agent',
        sublabel: `Self-heal ${iters} รอบจนเขียว`,
        badge: `Loop x${iters}`,
        badgeTone: 'violet',
        metaSlots: ['SelfFix'],
        visible: true,
      },
      {
        id: 'static',
        x: 330,
        y: 150,
        kind: 'shield',
        color: 'teal',
        label: 'Types + Lint',
        sublabel: 'ชั้น 1–2: Static Guard',
        badge: 'PASS',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'itest',
        x: 330,
        y: 310,
        kind: 'database',
        color: 'emerald',
        label: 'Integration Test',
        sublabel: 'ชั้น 3: เทส DB/AuthZ จริง',
        badge: 'Real DB',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'ci',
        x: 605,
        y: 230,
        kind: 'shield',
        color: 'emerald',
        label: 'Layer 4: CI Gate',
        sublabel: 'ล็อก Branch ห้าม Merge ถ้าแดง',
        badge: '4/4 GREEN',
        badgeTone: 'teal',
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 185, y: 210 },
        to: { x: 280, y: 160 },
        visible: true,
        color: 'teal',
        packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
      },
      {
        id: 'l2',
        from: { x: 185, y: 250 },
        to: { x: 280, y: 300 },
        visible: true,
        color: 'emerald',
        label: 'รันเทสจริง',
        labelTone: 'teal',
        packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#34d399' },
      },
      {
        id: 'l3',
        from: { x: 380, y: 160 },
        to: { x: 555, y: 215 },
        visible: true,
        color: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf' },
      },
      {
        id: 'l4',
        from: { x: 380, y: 300 },
        to: { x: 555, y: 245 },
        visible: true,
        color: 'emerald',
        label: 'Required Check',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#34d399' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองรั้ว Deterministic ครบ 4 ชั้น ตั้งแต่ Types, Linter, Integration Tests จนถึง CI Gate',
        nodes,
        links,
      },
      hud: [
        { label: 'บั๊กหลุด', value: `< ${Math.round(leakRate)}%`, tone: 'hit' },
        { label: 'Feedback ไว', value: 'อัตโนมัติ', tone: 'hit' },
        { label: 'CI Gate', value: '4/4 ล็อกแน่น', tone: 'hit' },
        { label: 'จุดบอดธุรกิจ', value: 'ยังต้องเช็ก', tone: 'warn' },
      ],
      captionTh: `ครบ 4 ชั้น Deterministic Guardrails! Strict Types + Linter + Integration Test บน DB จริง + CI Branch Protection เปลี่ยน Agent ที่เดาสุ่มให้ส่งงานนิ่งขึ้นมหาศาล`,
      codeSnippet: {
        language: 'bash',
        caption: 'คำสั่ง Verify เดียวที่ทั้ง Agent และ CI ใช้เป็นเกณฑ์ตัดสินร่วมกัน',
        code: `# Agent ต้องรันผ่านครบทุกด่านก่อนส่ง PR (และ CI รันซ้ำอีกรอบห้ามข้าม)
npm run typecheck && npm run lint && npm run test:integration`,
      },
    };
  }

  // business_blindspot
  const nodes: DioramaNodeSpec[] = [
    {
      id: 'ci',
      x: 145,
      y: 230,
      kind: 'shield',
      color: 'emerald',
      label: 'CI 4 ชั้น เขียวหมด!',
      sublabel: 'Type + Lint + Test PASS',
      badge: '100% GREEN',
      badgeTone: 'teal',
      visible: true,
    },
    {
      id: 'spec',
      x: 385,
      y: 230,
      kind: 'doc',
      color: hasHumanSpec ? 'teal' : 'rose',
      label: hasHumanSpec ? 'Human + Spec Review' : 'Business Logic Bug!',
      sublabel: hasHumanSpec ? 'จับเงื่อนไขส่วนลดผิดกฎได้!' : 'AI ให้ส่วนลดซ้อนกัน 110%!',
      badge: hasHumanSpec ? 'CAUGHT!' : 'BLINDSPOT!',
      badgeTone: hasHumanSpec ? 'teal' : 'fault',
      metaSlots: hasHumanSpec ? ['Max 50%', 'Spec✓', 'AddedT'] : ['100%OK', '-110%!', 'NoSpec'],
      fault: !hasHumanSpec,
      visible: true,
    },
    {
      id: 'prod',
      x: 615,
      y: 230,
      kind: 'server',
      color: hasHumanSpec ? 'emerald' : 'rose',
      label: 'Production',
      sublabel: hasHumanSpec ? 'ออกสเปก + เทสกันซ้ำแล้ว' : 'ขาดทุนยับทั้งที่ CI เขียว!',
      badge: hasHumanSpec ? 'Safe Launch' : 'Business Loss!',
      badgeTone: hasHumanSpec ? 'teal' : 'fault',
      fault: !hasHumanSpec,
      visible: true,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'l1',
      from: { x: 195, y: 230 },
      to: { x: 325, y: 230 },
      visible: true,
      color: 'emerald',
      label: 'CI ผ่านหมด',
      labelTone: 'teal',
      packet: { mode: 'forward', outboundColor: '#34d399' },
    },
    {
      id: 'l2',
      from: { x: 445, y: 230 },
      to: { x: 560, y: 230 },
      visible: true,
      color: hasHumanSpec ? 'emerald' : 'rose',
      fault: !hasHumanSpec,
      label: hasHumanSpec ? 'แปลงกฎเป็น Test!' : 'หลุดจุดบอด!',
      labelTone: hasHumanSpec ? 'teal' : 'fault',
      packet: { mode: 'forward', outboundColor: hasHumanSpec ? '#34d399' : '#fb7185' },
    },
  ];

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'จำลองจุดบอดฝั่ง Business Logic ที่ CI เขียวหมดแต่ยังผิดกติกาธุรกิจ',
      nodes,
      links,
    },
    hud: [
      { label: 'CI 4 ชั้น', value: 'เขียว 100%', tone: 'hit' },
      { label: 'จุดบอดธุรกิจ', value: hasHumanSpec ? 'สกัดทัน!' : 'หลุดเข้า Prod!', tone: hasHumanSpec ? 'hit' : 'fault' },
      { label: 'บทบาทวิศวกร', value: hasHumanSpec ? 'คุม Spec' : 'ข้าม Review', tone: hasHumanSpec ? 'hit' : 'fault' },
      { label: 'ผลลัพธ์', value: hasHumanSpec ? 'ปลอดภัย' : 'ผิดกฎธุรกิจ', tone: hasHumanSpec ? 'hit' : 'fault' },
    ],
    captionTh: hasHumanSpec
      ? `วิศวกรคุม Domain Spec + เขียน Acceptance Test จากกฎธุรกิจจริง ทำให้เปลี่ยน 'จุดบอดธุรกิจ' ให้กลายเป็นรั้ว Deterministic ถาวรใน CI!`
      : `จำให้ขึ้นใจ: Type, Linter และ Test ที่ AI เขียนเองตรวจไม่ได้ว่า 'กติกาธุรกิจถูกไหม' — ลองเปิดสวิตช์ 'ตรวจ Business Spec' ด้านล่าง!`,
    codeSnippet: {
      language: 'ts',
      caption: 'เปลี่ยนกติกาธุรกิจที่คนตรวจเจอ ให้กลายเป็น Deterministic Test ถาวร',
      code: `// กติกาธุรกิจที่ห้ามให้ AI เดาเอง: ส่วนลดรวมห้ามเกิน 50%
it('caps stacked discounts at 50% max per business policy', () => {
  expect(calcFinalPrice(1000, [0.4, 0.3])).toBe(500);
});`,
    },
  };
}
