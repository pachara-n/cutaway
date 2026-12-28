import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeLlmFlow(opts?: {
  ctxSublabel?: string;
  ctxBadge?: string;
  ctxTone?: DioramaNodeSpec['badgeTone'];
  ctxColor?: DioramaNodeSpec['color'];
  ctxFault?: boolean;
  metaSlots?: string[];
  llmColor?: DioramaNodeSpec['color'];
  llmSublabel?: string;
  llmBadge?: string;
  llmTone?: DioramaNodeSpec['badgeTone'];
  llmFault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'app',
      x: 135,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'Chat App',
      sublabel: 'เก็บประวัติแชท',
      visible: true,
    },
    {
      id: 'ctx',
      x: 375,
      y: 255,
      kind: 'doc',
      color: opts?.ctxColor ?? 'amber',
      label: 'Context Window',
      sublabel: opts?.ctxSublabel,
      badge: opts?.ctxBadge,
      badgeTone: opts?.ctxTone,
      fault: opts?.ctxFault,
      metaSlots: opts?.metaSlots,
      visible: true,
    },
    {
      id: 'llm',
      x: 620,
      y: 255,
      kind: 'cpu',
      color: opts?.llmColor ?? 'violet',
      label: 'LLM',
      sublabel: opts?.llmSublabel ?? 'Stateless',
      badge: opts?.llmBadge,
      badgeTone: opts?.llmTone,
      fault: opts?.llmFault,
      visible: true,
    },
  ];
}

export function renderLlmStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'stateless': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'LLM เป็นระบบ Stateless ไม่มีหน่วยความจำในตัวเอง แอปต้องส่งประวัติคุยทั้งหมดกลับไปใหม่ทุกเทิร์น',
        nodes: makeLlmFlow({
          ctxSublabel: 'ประวัติ + คำถามใหม่',
          ctxBadge: 'ส่งซ้ำทุกเทิร์น!',
          ctxTone: 'amber',
          metaSlots: ['Turn 1', 'Turn 2', 'Turn 3'],
          llmSublabel: 'จำเองไม่ได้',
          llmBadge: 'Stateless',
          llmTone: 'violet',
        }),
        links: [
          {
            id: 'a-c',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            label: 'แพ็กประวัติทั้งหมด',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'c-l',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'violet',
            label: 'อ่านใหม่หมดทุกรอบ',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ธรรมชาติ', value: 'Stateless', tone: 'flow', icon: 'cpu' },
          { label: 'ประวัติแชท', value: 'ส่งซ้ำหมด', tone: 'warn', icon: 'db' },
          { label: 'INPUT TOK', value: 'โตสะสม', tone: 'warn', icon: 'zap' },
          { label: 'ความจำ', value: 'อยู่ฝั่ง App', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'stateless-note',
          icon: 'flag',
          title: 'ความจริงที่คนมักเข้าใจผิด',
          rows: [
            { label: 'LLM จำแชทเก่าได้ไหม', value: 'ไม่ได้! (Stateless)', accent: 'amber' },
            { label: 'ใครเก็บประวัติให้', value: 'แอปของเราเอง', accent: 'teal' },
          ],
          footnote: 'คุยยาว 10 เทิร์น = ส่งข้อความเก่ากลับไปอ่านซ้ำ 10 รอบ',
        },
      };
    }

    case 'next_token': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ข้อความถูกหั่นเป็นชิ้นย่อยที่เรียกว่า Tokens แล้ว LLM ทำนาย Token ถัดไปทีละชิ้น',
        nodes: [
          {
            id: 'text',
            x: 135,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'ข้อความ',
            sublabel: '"Hello world"',
            visible: true,
          },
          {
            id: 'tok',
            x: 375,
            y: 255,
            kind: 'queue',
            color: 'amber',
            label: 'Tokenizer',
            sublabel: 'หั่นเป็นชิ้นย่อย',
            badge: 'Tokens',
            badgeTone: 'amber',
            metaSlots: ['["Hel"', '"lo"', '" world"]'],
            visible: true,
          },
          {
            id: 'pred',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'Next-Token',
            sublabel: 'เดาทีละชิ้น',
            badge: 'ตามความน่าจะเป็น',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 't-k',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'k-p',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            label: 'คำนวณทีละคำ',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'หน่วยอ่าน', value: 'Token', tone: 'flow', icon: 'db' },
          { label: 'กลไก', value: 'เดาคำถัดไป', tone: 'flow', icon: 'cpu' },
          { label: 'ค่าใช้จ่าย', value: 'ตาม Token', tone: 'warn', icon: 'zap' },
          { label: 'เวลาตอบ', value: 'ตามความยาว', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'token-note',
          icon: 'pulse',
          title: 'Token ไม่เท่ากับตัวอักษร',
          rows: [
            { label: '1 คำอังกฤษ', value: '≈ 1–1.3 tokens', accent: 'teal' },
            { label: 'ค่า API และเพดาน', value: 'คิดเป็น Token หมด', accent: 'amber' },
          ],
          footnote: 'ยิ่งส่งและตอบยาว ยิ่งเปลืองงบและกิน Context Window',
        },
      };
    }

    case 'thai_tokens': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ข้อความภาษาไทยความหมายเท่ากันมักแตกเป็นจำนวน Token มากกว่าภาษาอังกฤษประมาณ 2 เท่า',
        nodes: [
          {
            id: 'en',
            x: 150,
            y: 255,
            kind: 'doc',
            color: 'teal',
            label: 'English',
            sublabel: '"Reset password"',
            badge: '~2 tokens',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'th',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'ภาษาไทย',
            sublabel: '"ตั้งรหัสผ่านใหม่"',
            badge: '~5 tokens (×2!)',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'cost',
            x: 620,
            y: 255,
            kind: 'bucket',
            color: 'rose',
            label: 'งบ & Context',
            sublabel: 'เต็มไวกว่า ~2 เท่า',
            badge: 'บิลแพงขึ้น',
            badgeTone: 'fault',
            visible: true,
          },
        ],
        links: [
          {
            id: 'en-th',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ความหมายเดียวกัน',
            labelTone: 'neutral',
            packet: { mode: 'none' },
          },
          {
            id: 'th-c',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            arrow: true,
            label: 'กิน Token ×2',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'EN', value: '1.0× tok', tone: 'hit', icon: 'db' },
          { label: 'TH', value: '~2.2× tok', tone: 'warn', icon: 'alert' },
          { label: 'งบ API', value: 'สูงขึ้น ~2×', tone: 'warn', icon: 'zap' },
          { label: 'WINDOW', value: 'เต็มไวขึ้น', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'thai-tok-note',
          icon: 'bolt',
          title: 'ข้อควรระวังภาษาไทย',
          rows: [
            { label: 'ภาษาอังกฤษ', value: 'Tokenizer คุ้นเคย', accent: 'teal' },
            { label: 'ภาษาไทย', value: 'หั่นถี่กว่า ~2 เท่า', accent: 'amber' },
          ],
          footnote: 'เวลาประเมินค่า API ให้วัดด้วย Tokenizer ของโมเดลจริงเสมอ',
        },
      };
    }

    case 'kv_cache_hit': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Prefix KV Cache เก็บผลคำนวณส่วนหัวที่เหมือนกันไว้ใช้ซ้ำ ทำให้ตอบไวและประหยัดงบ 85%',
        nodes: [
          ...makeLlmFlow({
            ctxColor: 'emerald',
            ctxSublabel: 'Static Prefix เดิม',
            ctxBadge: 'HIT 90%!',
            ctxTone: 'teal',
            metaSlots: ['System Prompt ✓', 'Docs ✓', 'User Q (ใหม่)'],
            llmColor: 'teal',
            llmSublabel: 'คำนวณแค่ท้ายสุด',
            llmBadge: '-85% Cost',
            llmTone: 'teal',
          }),
          {
            id: 'kv',
            x: 375,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'Prefix / KV Cache',
            sublabel: 'จำผลคำนวณช่วงต้น',
            badge: 'ข้าม Prefill ซ้ำ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'c-kv',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'หัวตรงเป๊ะ!',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'c-l',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'teal',
            label: 'TTFT เร็วขึ้นมาก',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'KV CACHE', value: '90% HIT', tone: 'hit', icon: 'zap' },
          { label: 'TTFT', value: 'ไวขึ้น 4×', tone: 'hit', icon: 'clock' },
          { label: 'ค่า API', value: '-85%', tone: 'hit', icon: 'shield' },
          { label: 'GPU', value: 'ประหยัดมาก', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'kv-hit-note',
          icon: 'shield',
          title: 'Prefix / KV Cache',
          rows: [
            { label: 'ส่วนต้นที่เหมือนเดิม', value: 'หยิบจาก Cache เลย', accent: 'teal' },
            { label: 'ข้อความใหม่ท้ายสุด', value: 'ค่อยคำนวณเพิ่ม', accent: 'amber' },
          ],
          footnote: 'ตัวแปรสำคัญที่ทำให้ระบบ Agent/Chatbot ใช้งานจริงคุ้มทุน',
        },
      };
    }

    case 'static_first': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เรียงเนื้อหาคงที่ไว้ต้น Prompt และย้ายข้อมูลที่เปลี่ยนทุกเทิร์นไปไว้ท้ายสุดเพื่อรักษา KV Cache',
        nodes: [
          {
            id: 'head',
            x: 145,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: '1. Static Prefix',
            sublabel: 'กติกา · Schema · Docs',
            badge: 'นิ่งเสมอ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'tail',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: '2. Dynamic ท้ายสุด',
            sublabel: 'เวลา · user_id · คำถาม',
            badge: 'เปลี่ยนทุกรอบ',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'llm',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'LLM + Cache',
            sublabel: 'HIT ต่อเนื่อง!',
            badge: 'ประหยัด 85%',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'h-t',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
          {
            id: 't-l',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลำดับ', value: 'นิ่ง → เปลี่ยน', tone: 'hit', icon: 'shield' },
          { label: 'KV CACHE', value: '90% HIT', tone: 'hit', icon: 'zap' },
          { label: 'TIMESTAMP', value: 'ไว้ท้ายสุด', tone: 'flow', icon: 'clock' },
          { label: 'ประหยัด', value: 'สูงสุด', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'order-note',
          icon: 'clock',
          title: 'กฎจัดลำดับ Prompt',
          rows: [
            { label: 'ต้นสุด (นิ่ง)', value: 'System + Tools + Docs', accent: 'teal' },
            { label: 'ท้ายสุด (เปลี่ยน)', value: 'เวลาปัจจุบัน + คำถาม', accent: 'amber' },
          ],
          footnote: 'แค่สลับตำแหน่งบรรทัดเดียว ก็รักษา Cache ได้ตลอดทั้ง Session',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ย้ายค่า Dynamic ออกจากบรรทัดแรกของ System Prompt ไปต่อท้ายแทน',
          code: `// ❌ พัง KV Cache ทุกครั้งที่นาทีเปลี่ยน
const bad = \`Now: \${new Date().toISOString()}\\n\${STATIC_RULES}\`;

// ✅ รักษา Prefix Cache 90%+ ได้ตลอด Session
const good = [
  { role: 'system', content: STATIC_RULES }, // นิ่งตลอด
  { role: 'user', content: \`[Now: \${now}] \${question}\` }, // ไว้ท้าย
];`,
        },
      };
    }

    case 'prefix_busted': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แค่แทรก timestamp บรรทัดแรกของ System Prompt ทำให้ Prefix Cache พังเป็น 0% และค่าใช้จ่ายพุ่ง 6 เท่า',
        nodes: [
          ...makeLlmFlow({
            ctxColor: 'rose',
            ctxSublabel: 'Now: 14:32:05 (เปลี่ยน!)',
            ctxBadge: '0% MISS!',
            ctxTone: 'fault',
            ctxFault: true,
            metaSlots: ['Timestamp #1', 'System Prompt', 'Docs 30k tok'],
            llmColor: 'rose',
            llmSublabel: 'Prefill ใหม่ทั้งก้อน',
            llmBadge: 'แพง ×6!',
            llmTone: 'fault',
            llmFault: true,
          }),
          {
            id: 'kv',
            x: 375,
            y: 68,
            kind: 'bucket',
            color: 'rose',
            label: 'Prefix Cache',
            sublabel: 'ไม่ตรงตั้งแต่ Token #1',
            badge: 'แตกทั้งก้อน!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'c-kv',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: '✕ พังตั้งแต่คำแรก',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
          {
            id: 'c-l',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'คำนวณใหม่ 100%',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'KV CACHE', value: '0% MISS!', tone: 'fault', icon: 'alert' },
          { label: 'TTFT', value: 'ช้า ×4', tone: 'fault', icon: 'clock' },
          { label: 'ค่า API', value: 'แพง ×6!', tone: 'fault', icon: 'zap' },
          { label: 'สาเหตุ', value: 'Timestamp', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'bust-note',
          icon: 'bolt',
          title: 'Cache แตกแบบโดมิโน',
          rows: [
            { label: 'เปลี่ยนแค่ 1 คำตรงต้นสุด', value: '→ ใช้ต่อไม่ได้เลย', accent: 'rose' },
            { label: 'เนื้อหา 99% ด้านล่าง', value: 'ต้องคำนวณใหม่หมด', accent: 'amber' },
          ],
          footnote: 'ห้ามใส่ timestamp, user_id หรือค่าสุ่มไว้บรรทัดแรก!',
        },
      };
    }

    case 'context_rot': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ยัดเอกสารและ Log รกๆ จนล้น Context Window ทำให้เกิดอาการ Lost in the Middle หรือ Context Rot',
        nodes: [
          {
            id: 'noise',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Log รก 100k',
            sublabel: 'Noise กลบ Signal',
            badge: 'ยัดทุกอย่าง',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'mid',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'ข้อมูลสำคัญ',
            sublabel: 'จมอยู่ตรงกลาง',
            badge: 'Lost in Middle!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'llm',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'LLM',
            sublabel: 'จำต้น/ท้าย พลาดกลาง',
            badge: 'Recall ร่วง!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'n-m',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'm-l',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'มองข้ามตรงกลาง!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CONTEXT', value: '112k tok', tone: 'warn', icon: 'db' },
          { label: 'NOISE', value: 'สูงมาก', tone: 'fault', icon: 'alert' },
          { label: 'RECALL', value: 'ร่วงลง!', tone: 'fault', icon: 'zap' },
          { label: 'อาการ', value: 'Ctx Rot', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'rot-note',
          icon: 'flag',
          title: 'Context Rot',
          rows: [
            { label: 'ต้น & ท้ายหน้าต่าง', value: 'โมเดลยังจับได้', accent: 'teal' },
            { label: 'ตรงกลางกองข้อมูล', value: 'หลุด/มองข้ามบ่อย', accent: 'rose' },
          ],
          footnote: 'หน้าต่างใหญ่ไม่ได้แปลว่ายัดทุกอย่างแล้วจะแม่นขึ้น',
        },
      };
    }

    case 'hallucination': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'LLM ทำนายคำที่น่าจะเป็นโดยไม่มีตัวตรวจความจริง จึงแต่งคำตอบผิดอย่างมั่นใจเมื่อขาดหลักฐาน',
        nodes: [
          {
            id: 'q',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'คำถามไม่มีข้อมูล',
            sublabel: 'ไม่มีหลักฐานใน Context',
            visible: true,
          },
          {
            id: 'llm',
            x: 380,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'Next-Token',
            sublabel: 'เดาคำที่ฟังดูสมจริง',
            badge: 'Hallucination!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 620,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'คำตอบมั่วแต่มั่นใจ',
            sublabel: 'ไม่มี Citation จริง',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-l',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'l-o',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'แต่งขึ้นมาเนียนๆ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สาเหตุ', value: 'เดาความน่าจะ', tone: 'fault', icon: 'cpu' },
          { label: 'หลักฐาน', value: 'ไม่มี!', tone: 'fault', icon: 'alert' },
          { label: 'TEMP = 0', value: 'ไม่พอแก้', tone: 'warn', icon: 'zap' },
          { label: 'ทางแก้', value: 'ป้อนจริง+ตรวจ', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'hallu-note',
          icon: 'bolt',
          title: 'ทำไม LLM ถึงหลอน',
          rows: [
            { label: 'ไม่ได้เช็กความจริง', value: 'แค่ต่อประโยคที่เนียน', accent: 'rose' },
            { label: 'ลดอาการหลอนด้วย', value: 'หลักฐานจริง + Tool', accent: 'teal' },
          ],
          footnote: 'แค่เขียนใน Prompt ว่า "ห้ามมั่ว" ไม่พอต้องคุมด้วยข้อมูลจริง',
        },
      };
    }

    case 'compaction': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'คัดกรองเฉพาะข้อมูลที่เกี่ยวข้องและทำ Compaction สรุปประวัติเก่าเพื่อคง Signal สูงและ Noise ต่ำ',
        nodes: [
          {
            id: 'raw',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'amber',
            label: 'ประวัติยาว',
            sublabel: '100k tokens',
            visible: true,
          },
          {
            id: 'compact',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'คัด & Compaction',
            sublabel: 'สรุปใจความสำคัญ',
            badge: 'Signal > Noise',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'clean',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'LLM ตอบแม่น',
            sublabel: '12k tok คมๆ',
            badge: 'หลอนลดฮวบ',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'c-cl',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CONTEXT', value: '12k คมๆ', tone: 'hit', icon: 'db' },
          { label: 'RECALL', value: 'สูงขึ้น', tone: 'hit', icon: 'zap' },
          { label: 'COST', value: 'ลดลงมาก', tone: 'hit', icon: 'shield' },
          { label: 'วิธี', value: 'Compact', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'compact-note',
          icon: 'shield',
          title: 'Context Engineering',
          rows: [
            { label: 'แทนที่จะยัด Log หมด', value: 'ดึงเฉพาะส่วนที่เกี่ยว', accent: 'teal' },
            { label: 'เมื่อแชทยาวมาก', value: 'สรุปประวัติเก่าเก็บไว้', accent: 'teal' },
          ],
          footnote: 'ยิ่ง Context สะอาดเท่าไร โมเดลยิ่งคิดแม่นและเร็วขึ้นเท่านั้น',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปกลไก LLM: Stateless, Tokens, Prefix KV Cache และกัน Context Rot',
        nodes: [
          ...makeLlmFlow({
            ctxColor: 'emerald',
            ctxSublabel: 'คัดคม + Static หัว',
            ctxBadge: 'Signal สูง',
            ctxTone: 'teal',
            llmColor: 'teal',
            llmSublabel: 'ตอบไว & แม่น',
            llmBadge: '-85% Cost',
            llmTone: 'teal',
          }),
          {
            id: 'kv',
            x: 375,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'KV Cache 90%',
            sublabel: 'Static Prefix นิ่ง',
            badge: 'HIT ต่อเนื่อง',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'c-kv',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'c-l',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LLM', value: 'Stateless', tone: 'flow', icon: 'cpu' },
          { label: 'KV CACHE', value: '90% HIT', tone: 'hit', icon: 'zap' },
          { label: 'ภาษาไทย', value: '~2× tok', tone: 'warn', icon: 'db' },
          { label: 'CONTEXT', value: 'คัดให้คม', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
