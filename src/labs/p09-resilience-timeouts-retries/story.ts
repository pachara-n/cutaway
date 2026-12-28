import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeBase(opts?: {
  appColor?: DioramaNodeSpec['color'];
  appSublabel?: string;
  appBadge?: string;
  appBadgeTone?: DioramaNodeSpec['badgeTone'];
  appFault?: boolean;
  extColor?: DioramaNodeSpec['color'];
  extLabel?: string;
  extSublabel?: string;
  extBadge?: string;
  extBadgeTone?: DioramaNodeSpec['badgeTone'];
  extFault?: boolean;
  extDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'users',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'ผู้ใช้',
      sublabel: '100 req/s',
      visible: true,
    },
    {
      id: 'app',
      x: 375,
      y: 255,
      kind: 'server',
      color: opts?.appColor ?? 'blue',
      label: 'App Server',
      sublabel: opts?.appSublabel ?? '100 Workers',
      badge: opts?.appBadge,
      badgeTone: opts?.appBadgeTone,
      fault: opts?.appFault,
      visible: true,
    },
    {
      id: 'ext',
      x: 625,
      y: 255,
      kind: 'tower',
      color: opts?.extColor ?? 'amber',
      label: opts?.extLabel ?? 'Payment API',
      sublabel: opts?.extSublabel,
      badge: opts?.extBadge,
      badgeTone: opts?.extBadgeTone,
      fault: opts?.extFault,
      dimmed: opts?.extDimmed,
      visible: true,
    },
  ];
}

export function renderResilienceStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'no_timeout': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Payment API ค้างไม่ตอบกลับ และ App Server ไม่ตั้ง Timeout ทำให้ Worker ค้างเต็ม 100%',
        nodes: makeBase({
          appColor: 'rose',
          appSublabel: 'Worker 100/100!',
          appBadge: 'ค้างเต็มหมด',
          appBadgeTone: 'fault',
          appFault: true,
          extColor: 'rose',
          extSublabel: 'ค้างไม่ตอบ 30s+',
          extBadge: 'ช้ามาก!',
          extBadgeTone: 'fault',
          extFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'รอไม่มีวันจบ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.45 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TIMEOUT', value: 'ไม่มี!', tone: 'fault', icon: 'alert' },
          { label: 'WORKERS', value: '100/100', tone: 'fault', icon: 'cpu' },
          { label: 'LATENCY', value: '30,000 ms', tone: 'fault', icon: 'clock' },
          { label: 'สถานะเว็บ', value: 'ค้างทั้งเว็บ', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'no-timeout-note',
          icon: 'flag',
          title: 'ไร้ Timeout',
          rows: [
            { label: 'พังเร็วใน 10 ms', value: 'คืน Worker ทันที', accent: 'teal' },
            { label: 'ค้างรอ 30 วินาที', value: 'ยึด Worker ทั้งแถว', accent: 'rose' },
          ],
          footnote: 'คำขอที่ช้าอันตรายกว่าคำขอที่พังเร็วมาก',
        },
      };
    }

    case 'cascading': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อ Worker เต็มเพราะหน้าจ่ายเงิน แม้แต่หน้าแรกที่ไม่เกี่ยวกับ Payment ก็ล่มไปด้วย',
        nodes: [
          {
            id: 'home',
            x: 135,
            y: 68,
            kind: 'laptop',
            color: 'rose',
            label: 'หน้าแรก',
            sublabel: 'ไม่ใช้ Payment เลย',
            badge: 'ล่มไปด้วย!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          ...makeBase({
            appColor: 'rose',
            appSublabel: 'Queue เต็ม 100%',
            appBadge: 'Cascading Failure',
            appBadgeTone: 'fault',
            appFault: true,
            extColor: 'rose',
            extSublabel: 'ช้าเจ้าเดียว',
            extFault: true,
          }),
        ],
        links: [
          {
            id: 'h-a',
            from: { x: 175, y: 118 },
            to: { x: 332, y: 215 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: '503 ไม่เหลือ Worker',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'หน้าจ่ายเงิน', value: '504', tone: 'fault', icon: 'alert' },
          { label: 'หน้าแรก', value: 'ล่มตาม!', tone: 'fault', icon: 'users' },
          { label: 'WORKERS', value: 'เต็ม 100%', tone: 'fault', icon: 'cpu' },
          { label: 'อาการ', value: 'ล่มลาม', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'cascading-note',
          icon: 'bolt',
          title: 'Cascading Failure',
          rows: [
            { label: 'ต้นเหตุ', value: 'ปลายทางช้าแค่เจ้าเดียว', accent: 'amber' },
            { label: 'ผลกระทบ', value: 'ล่มทั้งเว็บทุกหน้า', accent: 'rose' },
          ],
          footnote: 'ถ้าไม่มีจุดตัดเวลา ระบบอื่นจะโดนดูด Worker จนตายตาม',
        },
      };
    }

    case 'add_timeout': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตั้ง Connect และ Request Timeout เช่น 2 วินาที เพื่อคืน Worker กลับมาให้หน้าอื่นใช้งานได้',
        nodes: makeBase({
          appColor: 'teal',
          appSublabel: 'Worker ว่าง 82%',
          appBadge: 'Timeout: 2s',
          appBadgeTone: 'teal',
          extColor: 'amber',
          extSublabel: 'ช้าเกิน → ตัดทันที',
          extBadge: 'คืน Worker ไว',
          extBadgeTone: 'amber',
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ตัดที่ 2,000 ms',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TIMEOUT', value: '2 วิ', tone: 'hit', icon: 'clock' },
          { label: 'WORKERS', value: 'ว่าง 82%', tone: 'hit', icon: 'cpu' },
          { label: 'หน้าแรก', value: 'ปกติ', tone: 'hit', icon: 'shield' },
          { label: 'ด่านที่ 1', value: 'ผ่าน ✓', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'timeout-note',
          icon: 'clock',
          title: 'ตั้ง 2 ค่าเสมอ',
          rows: [
            { label: 'Connect Timeout', value: '~500–1,000 ms', accent: 'teal' },
            { label: 'Request Timeout', value: '~2,000–3,000 ms', accent: 'amber' },
          ],
          footnote: 'อย่าพึ่งค่า default ที่บางไลบรารีปล่อยรอเป็นอนันต์',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ทุก fetch() ต้องมี Timeout ชัดเจนด้วย AbortSignal.timeout()',
          code: `const res = await fetch('https://pay.example.com/charge', {
  method: 'POST',
  signal: AbortSignal.timeout(2000), // ตัดทันทีถ้าเกิน 2 วินาที
  body: JSON.stringify(payload),
});`,
        },
      };
    }

    case 'blind_retry': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การ Retry คำขอ 400 Bad Request หรือ POST ตัดเงินที่ไม่มี Idempotency-Key ทำให้ลูกค้าถูกตัดเงินซ้ำ',
        nodes: makeBase({
          appColor: 'rose',
          appSublabel: 'Retry ทุก Error!',
          appBadge: 'ตัดเงินเบิ้ล!',
          appBadgeTone: 'fault',
          appFault: true,
          extColor: 'amber',
          extSublabel: 'รับ POST ซ้ำ 2 รอบ',
          extBadge: 'ไม่มี Key!',
          extBadgeTone: 'fault',
          extFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'POST ซ้ำ ×3!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'IDEMPOTENCY', value: 'ไม่มี!', tone: 'fault', icon: 'alert' },
          { label: 'RETRY 4XX', value: 'เสียเปล่า', tone: 'warn', icon: 'zap' },
          { label: 'ตัดเงินซ้ำ', value: 'เสี่ยงสูง!', tone: 'fault', icon: 'db' },
          { label: 'คำขอ', value: '×3 เท่า', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'blind-retry-note',
          icon: 'flag',
          title: 'อันตรายจากการ Retry มั่ว',
          rows: [
            { label: '400 / 401 / 403', value: 'ยิงซ้ำก็ผิดเดิม', accent: 'amber' },
            { label: 'POST ไร้ Idempotency-Key', value: 'ตัดเงินเบิ้ล!', accent: 'rose' },
          ],
          footnote: 'Timeout แค่แปลว่าเราไม่เห็นคำตอบ ไม่ได้แปลว่าปลายทางไม่ได้ทำ',
        },
      };
    }

    case 'retry_storm': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หลายเครื่องรอ Retry 1 วินาทีเท่ากันหมดแล้วยิงซ้ำพร้อมกันจนเกิด Retry Storm โหลดพุ่ง 4 เท่า',
        nodes: makeBase({
          appColor: 'rose',
          appSublabel: 'รอ 1s เป๊ะทุกตัว',
          appBadge: 'ยิงชนพร้อมกัน',
          appBadgeTone: 'fault',
          appFault: true,
          extColor: 'rose',
          extSublabel: 'โหลดพุ่ง 400%!',
          extBadge: 'Retry Storm!',
          extBadgeTone: 'fault',
          extFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.3 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'โหลดคูณ ×4!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 2.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DELAY', value: '1s คงที่', tone: 'fault', icon: 'clock' },
          { label: 'โหลดปลายทาง', value: '×4 เท่า!', tone: 'fault', icon: 'zap' },
          { label: 'อาการ', value: 'DDoS ตัวเอง', tone: 'fault', icon: 'alert' },
          { label: 'การฟื้นตัว', value: 'ไม่ฟื้น', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'storm-note',
          icon: 'bolt',
          title: 'Retry Storm',
          rows: [
            { label: 'คำขอตั้งต้น', value: '100 req/s', accent: 'amber' },
            { label: 'รวม Retry 3 รอบ', value: '400 req/s!', accent: 'rose' },
          ],
          footnote: 'ปลายทางที่กำลังพยายามฟื้น จะโดนคลื่น Retry ซัดล่มซ้ำไม่จบ',
        },
      };
    }

    case 'safe_retry': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Retry เฉพาะ Error ชั่วคราวเช่น 502/503/504/429 และแนบ Idempotency-Key เสมอ',
        nodes: [
          ...makeBase({
            appColor: 'teal',
            appSublabel: 'แนบ Key เสมอ',
            appBadge: 'สูงสุด 3 รอบ',
            appBadgeTone: 'teal',
            extColor: 'emerald',
            extSublabel: 'เช็ก Key กันซ้ำ',
            extBadge: 'ปลอดภัย',
            extBadgeTone: 'teal',
          }),
          {
            id: 'filter',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'Retry Filter',
            sublabel: '5xx / 429 / Timeout',
            badge: 'ข้าม 4xx',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-f',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'teal',
            label: 'เช็ก Status',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Idempotency-Key',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.85 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'RETRY', value: '5xx / 429', tone: 'hit', icon: 'shield' },
          { label: '4XX', value: 'ไม่ Retry', tone: 'hit', icon: 'zap' },
          { label: 'KEY', value: 'แนบเสมอ', tone: 'hit', icon: 'db' },
          { label: 'BUDGET', value: '≤ 3 รอบ', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'safe-retry-note',
          icon: 'shield',
          title: 'เงื่อนไข Retry ที่ปลอดภัย',
          rows: [
            { label: 'Transient', value: '502 / 503 / 504 / 429', accent: 'teal' },
            { label: 'Permanent', value: '400 / 401 / 403 / 404', accent: 'rose' },
          ],
          footnote: 'งานเขียนอย่างตัดเงินต้องแนบ Idempotency-Key ทุกครั้ง',
        },
      };
    }

    case 'backoff_jitter': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Exponential Backoff คู่กับ Random Jitter กระจายเวลาหน่วงให้โหลดปลายทางเรียบลง',
        nodes: [
          ...makeBase({
            appColor: 'teal',
            appSublabel: '200→400→800ms',
            appBadge: '+ Random Jitter',
            appBadgeTone: 'violet',
            extColor: 'emerald',
            extSublabel: 'โหลดเรียบ 1.2×',
            extBadge: 'ฟื้นตัวได้!',
            extBadgeTone: 'teal',
          }),
          {
            id: 'jitter',
            x: 375,
            y: 68,
            kind: 'cpu',
            color: 'violet',
            label: 'Full Jitter',
            sublabel: 'random(0, cap)',
            badge: 'สลายคลื่นชน',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-j',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'violet',
            label: 'สุ่มเวลาหน่วง',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.85 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ทยอยยิงไม่ชนกัน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BACKOFF', value: '×2 ทุกรอบ', tone: 'flow', icon: 'clock' },
          { label: 'JITTER', value: 'Full', tone: 'hit', icon: 'zap' },
          { label: 'โหลดปลายทาง', value: '1.2×', tone: 'hit', icon: 'cpu' },
          { label: 'STORM', value: 'หายไป', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'backoff-note',
          icon: 'clock',
          title: 'Exponential + Jitter',
          rows: [
            { label: 'รอบ 1', value: 'สุ่ม 0–200 ms', accent: 'violet' },
            { label: 'รอบ 2', value: 'สุ่ม 0–400 ms', accent: 'violet' },
            { label: 'รอบ 3', value: 'สุ่ม 0–800 ms', accent: 'teal' },
          ],
          footnote: 'ทำให้ทุกเครื่องตื่นมายิงคนละจังหวะกัน',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'สูตร Full Jitter: สุ่มเวลารอระหว่าง 0 ถึงเพดาน Exponential Backoff',
          code: `function getBackoffMs(attempt: number, baseMs = 200, maxMs = 2000) {
  const cap = Math.min(maxMs, baseMs * 2 ** attempt);
  return Math.floor(Math.random() * cap); // Full Jitter
}`,
        },
      };
    }

    case 'breaker_open': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Circuit Breaker ตัดสวิตช์เป็น OPEN เมื่อปลายทางล่มยาว แล้วคืน Fallback ใน 4 ms ทันที',
        nodes: [
          ...makeBase({
            appColor: 'teal',
            appSublabel: 'ตอบ Fallback 4 ms',
            appBadge: 'Worker ค้าง 0%',
            appBadgeTone: 'teal',
            extColor: 'rose',
            extSublabel: 'ล่มสนิท',
            extBadge: 'ได้พักฟื้น',
            extBadgeTone: 'neutral',
            extFault: true,
            extDimmed: true,
          }),
          {
            id: 'cb',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'violet',
            label: 'Circuit Breaker',
            sublabel: 'สถานะ: OPEN',
            badge: 'Fail-Fast 4 ms',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Fallback 4 ms',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'a-cb',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'violet',
            label: 'ตัดวงจรแล้ว!',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: '✕ ไม่ส่งไปกวน',
            labelTone: 'neutral',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BREAKER', value: 'OPEN', tone: 'flow', icon: 'shield' },
          { label: 'LATENCY', value: '4 ms', tone: 'hit', icon: 'clock' },
          { label: 'ค้างรอ', value: '0%', tone: 'hit', icon: 'cpu' },
          { label: 'FALLBACK', value: 'พร้อมใช้', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'open-note',
          icon: 'shield',
          title: 'Circuit Breaker: OPEN',
          rows: [
            { label: 'เมื่อ Error พุ่งเกินเกณฑ์', value: 'ตัดสวิตช์ทันที', accent: 'violet' },
            { label: 'ผู้ใช้ได้อะไร', value: 'Fallback ใน 4 ms', accent: 'teal' },
          ],
          footnote: 'เหมือนเบรกเกอร์ไฟบ้าน ตัดเพื่อไม่ให้ทั้งระบบไหม้',
        },
      };
    }

    case 'half_open': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อครบเวลาพัก Circuit Breaker เปลี่ยนเป็น HALF-OPEN ส่งคำขอชิมลาง 1–2 เส้นเพื่อเช็กการฟื้นตัว',
        nodes: [
          ...makeBase({
            appColor: 'teal',
            appSublabel: 'ปล่อยชิมลาง 1 เส้น',
            extColor: 'emerald',
            extSublabel: 'ฟื้นแล้ว!',
            extBadge: '200 OK',
            extBadgeTone: 'teal',
          }),
          {
            id: 'cb',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'amber',
            label: 'HALF-OPEN',
            sublabel: 'ชิมลาง → CLOSED',
            badge: 'Auto-Heal',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-cb',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'amber',
            label: 'ครบเวลาพัก',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#34d399', speed: 0.85 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'emerald',
            dashed: true,
            label: 'ชิมลาง 1 เส้น',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BREAKER', value: 'HALF-OPEN', tone: 'warn', icon: 'shield' },
          { label: 'ชิมลาง', value: '1 คำขอ', tone: 'flow', icon: 'zap' },
          { label: 'ถ้าสำเร็จ', value: '→ CLOSED', tone: 'hit', icon: 'db' },
          { label: 'ถ้ายังพัง', value: '→ OPEN', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'half-open-note',
          icon: 'clock',
          title: '3 สถานะวงจร',
          rows: [
            { label: 'CLOSED', value: 'ปกติ', accent: 'teal' },
            { label: 'OPEN', value: 'ตัดวงจร Fail-Fast', accent: 'rose' },
            { label: 'HALF-OPEN', value: 'ชิมลางดูว่าฟื้นไหม', accent: 'amber' },
          ],
          footnote: 'ระบบกลับมาทำงานปกติได้เองโดยไม่ต้องรอคนมากดรีสตาร์ท',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปเกราะ 4 ชั้น: Timeout, Safe Retry, Backoff + Jitter และ Circuit Breaker',
        nodes: [
          ...makeBase({
            appColor: 'teal',
            appSublabel: '4 เกราะครบ',
            appBadge: 'Resilient',
            appBadgeTone: 'teal',
            extColor: 'emerald',
            extSublabel: 'ทำงานเสถียร',
          }),
          {
            id: 'cb',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'เกราะ 4 ชั้น',
            sublabel: 'Timeout·Retry·CB',
            badge: 'ไม่ล่มลาม',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-a',
            from: { x: 186, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-cb',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.85 },
          },
          {
            id: 'a-e',
            from: { x: 432, y: 255 },
            to: { x: 568, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.85 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TIMEOUT', value: '2 วิ', tone: 'hit', icon: 'clock' },
          { label: 'RETRY', value: 'Idemp.', tone: 'hit', icon: 'shield' },
          { label: 'BACKOFF', value: '+ Jitter', tone: 'flow', icon: 'zap' },
          { label: 'BREAKER', value: 'พร้อม', tone: 'hit', icon: 'cpu' },
        ],
      };
    }
  }
}
