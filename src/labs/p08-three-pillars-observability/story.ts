import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

function serviceChainNodes(opts?: {
  gwColor?: DioramaNodeSpec['color'];
  gwSublabel?: string;
  gwBadge?: string;
  gwBadgeTone?: DioramaNodeSpec['badgeTone'];
  gwDimmed?: boolean;
  ordColor?: DioramaNodeSpec['color'];
  ordSublabel?: string;
  ordBadge?: string;
  ordBadgeTone?: DioramaNodeSpec['badgeTone'];
  ordDimmed?: boolean;
  payColor?: DioramaNodeSpec['color'];
  paySublabel?: string;
  payBadge?: string;
  payBadgeTone?: DioramaNodeSpec['badgeTone'];
  payFault?: boolean;
  payDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'gw',
      x: 130,
      y: 255,
      kind: 'tower',
      color: opts?.gwColor ?? 'blue',
      label: 'API Gateway',
      sublabel: opts?.gwSublabel ?? 'ด่านหน้า',
      badge: opts?.gwBadge,
      badgeTone: opts?.gwBadgeTone,
      dimmed: opts?.gwDimmed,
      visible: true,
    },
    {
      id: 'order',
      x: 370,
      y: 255,
      kind: 'server',
      color: opts?.ordColor ?? 'blue',
      label: 'Order Service',
      sublabel: opts?.ordSublabel ?? 'รับออเดอร์',
      badge: opts?.ordBadge,
      badgeTone: opts?.ordBadgeTone,
      dimmed: opts?.ordDimmed,
      visible: true,
    },
    {
      id: 'pay',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.payColor ?? 'blue',
      label: 'Payment Service',
      sublabel: opts?.paySublabel ?? 'ตัดบัตร',
      badge: opts?.payBadge,
      badgeTone: opts?.payBadgeTone,
      fault: opts?.payFault,
      dimmed: opts?.payDimmed,
      visible: true,
    },
  ];
}

export function renderObservabilityStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'blind_logs': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'มี Log ข้อความดิบเป็นล้านบรรทัดแต่ไม่รู้ว่าระบบเริ่มช้าตอนไหนหรือที่บริการไหน',
        nodes: serviceChainNodes({
          gwColor: 'amber',
          gwSublabel: 'log 300k/ชม.',
          ordColor: 'amber',
          ordSublabel: 'log 400k/ชม.',
          payColor: 'rose',
          paySublabel: 'log 500k/ชม.',
          payBadge: 'ช้าตรงนี้?',
          payBadgeTone: 'fault',
          payFault: true,
        }),
        links: [
          {
            id: 'g-o',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'ขาด ID',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'o-p',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'หาไม่เจอ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LOGS', value: '1.2M/ชม.', tone: 'warn', icon: 'db' },
          { label: 'TRACE ID', value: 'ไม่มี', tone: 'fault', icon: 'alert' },
          { label: 'ALERT', value: 'ไม่มีกราฟ', tone: 'fault', icon: 'clock' },
          { label: 'หาต้นตอ', value: 'งมเข็ม', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'log-swamp',
          icon: 'flag',
          title: 'Log อย่างเดียวไม่พอ',
          rows: [
            { label: 'ไม่รู้เมื่อไรพัง', value: 'ขาด Metrics', accent: 'amber' },
            { label: 'ไม่รู้ติดบริการไหน', value: 'ขาด Traces', accent: 'rose' },
          ],
          footnote: '3 เสาหลัก Observability ทำงานต่อกันเป็นทีม: What → Where → Why',
        },
      };
    }

    case 'metrics_pillar': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Metrics สรุปตัวเลขตามเวลาเพื่อแจ้งเตือนอาการภาพรวมก่อนลูกค้าทัก',
        nodes: [
          ...serviceChainNodes({
            gwColor: 'teal',
            gwSublabel: 'Traffic OK',
            ordColor: 'amber',
            ordSublabel: 'Latency สูง',
            ordBadge: 'ส่งตัวเลข',
            ordBadgeTone: 'amber',
            payColor: 'rose',
            paySublabel: 'Error 4.2%',
            payFault: true,
          }),
          {
            id: 'metrics',
            x: 370,
            y: 68,
            kind: 'cpu',
            color: 'amber',
            label: 'Metrics (What)',
            sublabel: 'กราฟ + แจ้งเตือน',
            badge: 'รู้ก่อนลูกค้า!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'g-m',
            from: { x: 165, y: 205 },
            to: { x: 318, y: 112 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'o-m',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: 'สรุปทุก 10s',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'p-m',
            from: { x: 590, y: 205 },
            to: { x: 424, y: 112 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'บทบาท', value: 'บอกอาการ', tone: 'flow', icon: 'zap' },
          { label: 'พื้นที่เก็บ', value: 'เบามาก', tone: 'hit', icon: 'db' },
          { label: 'ERROR RATE', value: '4.2% ↑', tone: 'fault', icon: 'alert' },
          { label: 'ALERT', value: 'ยิงทันที', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'metrics-role',
          icon: 'pulse',
          title: 'เสาที่ 1: Metrics (What)',
          rows: [
            { label: 'เป็นตัวเลขสรุปตามเวลา', value: 'เก็บได้นาน', accent: 'teal' },
            { label: 'ใช้ตั้งแจ้งเตือน', value: 'ก่อนลูกค้าทัก', accent: 'amber' },
          ],
          footnote: 'Metrics บอกว่า "เกิดอาการผิดปกติแล้ว" แต่ยังไม่บอกว่าคำขอไหน',
        },
      };
    }

    case 'golden_signals': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: '4 Golden Signals ที่ควรวัดกับทุกบริการหลัก',
        nodes: [
          {
            id: 'signals',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: '4 Golden Signals',
            sublabel: 'ชุดตัวชี้วัดมาตรฐาน',
            badge: 'ติดทุกบริการ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          ...serviceChainNodes({
            gwColor: 'teal',
            gwSublabel: 'Traffic: 850 req/s',
            ordColor: 'amber',
            ordSublabel: 'Latency: p99 4.2s',
            payColor: 'rose',
            paySublabel: 'Errors / CPU 92%',
            payBadge: 'อิ่มตัว!',
            payBadgeTone: 'fault',
            payFault: true,
          }),
        ],
        links: [
          {
            id: 'g-o',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'o-p',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'o-s',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LATENCY', value: 'ช้าแค่ไหน', tone: 'warn', icon: 'clock' },
          { label: 'TRAFFIC', value: 'เยอะแค่ไหน', tone: 'flow', icon: 'users' },
          { label: 'ERRORS', value: 'พังกี่ %', tone: 'fault', icon: 'alert' },
          { label: 'SATURATION', value: 'เต็มหรือยัง', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'golden-4',
          icon: 'shield',
          title: 'จำง่ายๆ 4 ตัว',
          rows: [
            { label: 'Latency & Traffic', value: 'ความไว / ปริมาณ', accent: 'teal' },
            { label: 'Errors & Saturation', value: 'อัตราล่ม / ความจุ', accent: 'amber' },
          ],
          footnote: 'Saturation เช่น CPU 92% หรือ DB Connection ใกล้เต็ม',
        },
      };
    }

    case 'avg_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ค่าเฉลี่ย 125 ms ดูเขียวปกติ แต่กลบคำขอ 2% ที่ค้างนานถึง 4,200 ms',
        nodes: [
          {
            id: 'fast',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'emerald',
            label: 'ลูกค้า 98%',
            sublabel: 'เร็ว 42 ms',
            badge: 'ลื่นมาก',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'avg',
            x: 370,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'กราฟ Average',
            sublabel: 'เฉลี่ย 125 ms',
            badge: 'หลอกตา!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'slow',
            x: 625,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'ลูกค้า 2%',
            sublabel: 'ค้าง 4,200 ms!',
            badge: 'พังจริง',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'f-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'กลบคนช้า',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
          {
            id: 's-a',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ถูกเฉลี่ยทิ้ง',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'AVG LATENCY', value: '125 ms', tone: 'hit', icon: 'clock' },
          { label: '98% เร็ว', value: '42 ms', tone: 'hit', icon: 'zap' },
          { label: '2% ช้ามาก', value: '4,200 ms', tone: 'fault', icon: 'alert' },
          { label: 'กราฟรวม', value: 'ดูเขียว!', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'avg-lie',
          icon: 'flag',
          title: 'ทำไม Avg ถึงหลอก',
          rows: [
            { label: '0.98×42 + 0.02×4200', value: '= 125 ms', accent: 'amber' },
            { label: 'ลูกค้า 1 ใน 50 คน', value: 'รอเกิน 4 วิ!', accent: 'rose' },
          ],
          footnote: 'ลูกค้า 2% อาจคือลูกค้ารายใหญ่หรือคนกดจ่ายเงินจริง',
        },
      };
    }

    case 'p99_truth': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วัด p95 และ p99 เพื่อเปิดโปงปัญหา Tail Latency ของลูกค้ากลุ่มช้าที่สุด',
        nodes: [
          {
            id: 'p50',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'emerald',
            label: 'p50 (คนกลาง)',
            sublabel: '45 ms',
            badge: 'เร็ว',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'p95',
            x: 370,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'p95 (5% ช้าสุด)',
            sublabel: '380 ms',
            badge: 'เริ่มเห็น',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'p99',
            x: 625,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'p99 (1% ช้าสุด)',
            sublabel: '4,200 ms!',
            badge: 'จับได้แล้ว!',
            badgeTone: 'fault',
            fault: true,
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: '50-95',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: '95-99',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            arrow: true,
            fault: true,
            label: 'Tail Latency',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p50', value: '45 ms', tone: 'hit', icon: 'clock' },
          { label: 'p95', value: '380 ms', tone: 'warn', icon: 'clock' },
          { label: 'p99', value: '4,200 ms', tone: 'fault', icon: 'alert' },
          { label: 'ความหมาย', value: '1 ใน 100', tone: 'warn', icon: 'users' },
        ],
        noteCard: {
          id: 'p99-meaning',
          icon: 'pulse',
          title: 'อ่าน Percentile ง่ายๆ',
          rows: [
            { label: 'p95 = 380 ms', value: '95% เร็วกว่านี้', accent: 'amber' },
            { label: 'p99 = 4.2 วิ', value: '1% แย่กว่า 4.2 วิ', accent: 'rose' },
          ],
          footnote: 'ห้ามใช้ Avg ตัวเดียวเฝ้าระบบ ใช้ p95 / p99 คู่กันเสมอ',
        },
      };
    }

    case 'traces_pillar': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Distributed Trace ร้อยแต่ละ Span ข้ามหลายบริการเพื่อชี้ว่าช้าที่ไหน',
        nodes: serviceChainNodes({
          gwColor: 'teal',
          gwSublabel: 'Span: 12 ms',
          gwBadge: '1/3',
          gwBadgeTone: 'teal',
          ordColor: 'teal',
          ordSublabel: 'Span: 45 ms',
          ordBadge: '2/3',
          ordBadgeTone: 'teal',
          payColor: 'rose',
          paySublabel: 'Span: 4,100 ms!',
          payBadge: 'ช้าตรงนี้!',
          payBadgeTone: 'fault',
          payFault: true,
        }),
        links: [
          {
            id: 'g-o',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: '12 ms',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'o-p',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            arrow: true,
            fault: true,
            label: '4,100 ms!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'บทบาท', value: 'ชี้จุดช้า', tone: 'flow', icon: 'zap' },
          { label: 'GATEWAY', value: '12 ms', tone: 'hit', icon: 'clock' },
          { label: 'ORDER', value: '45 ms', tone: 'hit', icon: 'clock' },
          { label: 'PAYMENT', value: '4,100 ms', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'trace-role',
          icon: 'bolt',
          title: 'เสาที่ 2: Traces (Where)',
          rows: [
            { label: '1 คำขอทั้งเส้น', value: '= 1 Trace', accent: 'teal' },
            { label: 'เวลาของแต่ละบริการ', value: '= 1 Span', accent: 'violet' },
          ],
          footnote: 'ชี้ตัวการได้ทันทีในไม่กี่วินาทีว่าเวลาจมอยู่ที่บริการไหน',
        },
      };
    }

    case 'correlation_id': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สร้าง Correlation ID ที่ด่านหน้าแล้วส่งต่อผ่าน Header ครบทุกบริการ',
        nodes: [
          {
            id: 'tid',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'violet',
            label: 'Correlation ID',
            sublabel: 'req_9f2a / traceparent',
            badge: 'ป้ายเดียวกัน!',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          ...serviceChainNodes({
            gwColor: 'violet',
            gwSublabel: 'สร้าง req_9f2a',
            gwBadge: '1/3',
            gwBadgeTone: 'violet',
            ordColor: 'violet',
            ordSublabel: 'ส่งต่อ req_9f2a',
            ordBadge: '2/3',
            ordBadgeTone: 'violet',
            payColor: 'violet',
            paySublabel: 'แปะ req_9f2a',
            payBadge: '3/3 ครบ',
            payBadgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 't-g',
            from: { x: 316, y: 112 },
            to: { x: 165, y: 205 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 'g-o',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            label: 'ส่ง Header ต่อ',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'o-p',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            label: 'ส่ง Header ต่อ',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TRACE ID', value: 'req_9f2a', tone: 'flow', icon: 'shield' },
          { label: 'ส่งต่อครบ', value: '3/3 บริการ', tone: 'hit', icon: 'zap' },
          { label: 'ถ้าลืมส่ง', value: 'Trace ขาด', tone: 'fault', icon: 'alert' },
          { label: 'มาตรฐาน', value: 'traceparent', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'corr-id-note',
          icon: 'shield',
          title: 'หัวใจคือการส่งต่อ',
          rows: [
            { label: 'Gateway สร้าง ID', value: 'req_9f2a', accent: 'violet' },
            { label: 'HTTP / Queue ส่งต่อ', value: 'ครบทุกทอด', accent: 'teal' },
          ],
          footnote: 'ถ้าบริการกลางทางลืมแนบ Header เส้น Trace จะขาดกลางคันทันที',
        },
        codeSnippet: {
          language: 'http',
          caption: 'แนบ Correlation ID / W3C traceparent ส่งต่อทุกคำขอข้ามบริการ',
          code: `POST /internal/charge HTTP/1.1
Host: payment.internal
x-request-id: req_9f2a
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`,
        },
      };
    }

    case 'logs_pillar': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เอา Correlation ID ไปกรองใน Structured JSON Logs เพื่อรู้สาเหตุละเอียด',
        nodes: [
          ...serviceChainNodes({
            gwColor: 'blue',
            gwDimmed: true,
            ordColor: 'blue',
            ordDimmed: true,
            payColor: 'rose',
            paySublabel: 'BANK_TIMEOUT',
            payBadge: 'เจอเหตุผล!',
            payBadgeTone: 'fault',
            payFault: true,
          }),
          {
            id: 'logs',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'teal',
            label: 'Structured JSON Logs',
            sublabel: 'filter: trace_id = req_9f2a',
            badge: 'Why?',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'g-o',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'p-l',
            from: { x: 590, y: 205 },
            to: { x: 424, y: 112 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'req_9f2a',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'บทบาท', value: 'บอกสาเหตุ', tone: 'hit', icon: 'zap' },
          { label: 'รูปแบบ', value: 'JSON', tone: 'hit', icon: 'db' },
          { label: 'ERROR CODE', value: 'BANK_TIMEOUT', tone: 'fault', icon: 'alert' },
          { label: 'เวลาค้นเจอ', value: '1 วินาที', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'logs-role',
          icon: 'bolt',
          title: 'เสาที่ 3: Logs (Why)',
          rows: [
            { label: 'ค้นด้วย req_9f2a', value: 'เจอตรงเป๊ะ', accent: 'teal' },
            { label: 'เก็บเป็น JSON', value: 'กรองง่ายสุด', accent: 'violet' },
          ],
          footnote: 'แยกคีย์ service, trace_id, route, duration_ms, error_code ให้ชัด',
        },
        codeSnippet: {
          language: 'json',
          caption: 'Structured JSON Log ค้นหาและกรองด้วยเครื่องมือได้ทันที',
          code: `{
  "level": "error",
  "service": "payment-api",
  "trace_id": "req_9f2a",
  "order_id": "ord_552",
  "duration_ms": 4102,
  "error_code": "BANK_GATEWAY_TIMEOUT"
}`,
        },
      };
    }

    case 'hygiene': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ข้อควรระวังเรื่องความปลอดภัยและต้นทุนของ Logs และ Metrics',
        nodes: [
          {
            id: 'logs',
            x: 130,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'ห้ามใส่ใน Log',
            sublabel: 'Password / Token / PII',
            badge: 'ข้อมูลรั่ว!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'guard',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Telemetry Hygiene',
            sublabel: 'ปลอดภัย + ประหยัด',
            badge: 'ต้องคุม',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'metrics',
            x: 625,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'ห้ามใส่ใน Metric',
            sublabel: 'user_id เป็น Label',
            badge: 'High-Cardinality',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-g',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'g-m',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'NO PII', value: 'ห้าม Log', tone: 'fault', icon: 'alert' },
          { label: 'NO TOKEN', value: 'ห้าม Log', tone: 'fault', icon: 'shield' },
          { label: 'USER_ID', value: 'ห้าม Label', tone: 'warn', icon: 'cpu' },
          { label: 'ความปลอดภัย', value: 'ผ่านเกณฑ์', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'telemetry-rules',
          icon: 'shield',
          title: '2 กฎเหล็กห้ามลืม',
          rows: [
            { label: 'Log ห้ามเก็บ', value: 'Password / PII / Token', accent: 'rose' },
            { label: 'Metric ห้ามใส่ Label', value: 'user_id / email', accent: 'amber' },
          ],
          footnote: 'Label ที่มีค่าไม่ซ้ำเป็นล้านตัวจะทำให้ระบบเก็บกราฟบวมจนล่ม',
        },
      };
    }

    default: {
      // recap
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป 3 เสาหลัก Observability: Metrics, Traces และ Structured Logs',
        nodes: [
          {
            id: 'metrics',
            x: 130,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: '1. Metrics',
            sublabel: 'What (p95 / p99)',
            badge: 'แจ้งเตือน',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'traces',
            x: 370,
            y: 255,
            kind: 'key',
            color: 'violet',
            label: '2. Traces',
            sublabel: 'Where (Trace ID)',
            badge: 'ชี้บริการช้า',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'logs',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'emerald',
            label: '3. JSON Logs',
            sublabel: 'Why (No PII)',
            badge: 'สาเหตุชัด',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'm-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 't-l',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'METRICS', value: 'What + p99', tone: 'hit', icon: 'clock' },
          { label: 'TRACES', value: 'Where', tone: 'hit', icon: 'zap' },
          { label: 'LOGS', value: 'Why JSON', tone: 'hit', icon: 'db' },
          { label: 'ส่งต่อ', value: 'Trace ID', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
