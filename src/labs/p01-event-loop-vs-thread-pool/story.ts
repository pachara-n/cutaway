import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeServerNodes(opts?: {
  clientsLabel?: string;
  clientsSub?: string;
  clientsBadge?: string;
  clientsTone?: DioramaNodeSpec['badgeTone'];
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midSlots?: string[];
  dbSub?: string;
  dbBadge?: string;
  dbTone?: DioramaNodeSpec['badgeTone'];
  dbDimmed?: boolean;
  workerVisible?: boolean;
  workerColor?: DioramaNodeSpec['color'];
  workerLabel?: string;
  workerSub?: string;
  workerBadge?: string;
  workerTone?: DioramaNodeSpec['badgeTone'];
}): DioramaNodeSpec[] {
  const list: DioramaNodeSpec[] = [
    {
      id: 'clients',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'teal',
      label: opts?.clientsLabel ?? 'ลูกค้า',
      sublabel: opts?.clientsSub ?? '500 คนพร้อมกัน',
      badge: opts?.clientsBadge,
      badgeTone: opts?.clientsTone,
      visible: true,
    },
    {
      id: 'server',
      x: 370,
      y: 255,
      kind: opts?.midKind ?? 'queue',
      color: opts?.midColor ?? 'blue',
      label: opts?.midLabel ?? 'Event Loop',
      sublabel: opts?.midSub ?? '1 เธรดหลัก',
      badge: opts?.midBadge,
      badgeTone: opts?.midTone,
      fault: opts?.midFault,
      metaSlots: opts?.midSlots ?? ['R1', 'R2', 'R3'],
      highlight: !opts?.midFault,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: 'violet',
      label: 'OS / Database',
      sublabel: opts?.dbSub ?? 'งาน I/O เบื้องหลัง',
      badge: opts?.dbBadge,
      badgeTone: opts?.dbTone,
      dimmed: opts?.dbDimmed,
      visible: true,
    },
  ];
  if (opts?.workerVisible) {
    list.push({
      id: 'worker',
      x: 370,
      y: 68,
      kind: 'cpu',
      color: opts.workerColor ?? 'emerald',
      label: opts.workerLabel ?? 'Worker Pool',
      sublabel: opts.workerSub ?? 'แยกแกนทำ CPU หนัก',
      badge: opts.workerBadge,
      badgeTone: opts.workerTone,
      metaSlots: ['WORKER'],
      highlight: true,
      visible: true,
    });
  }
  return list;
}

export function renderEventLoopStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'one_thread': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Node.js มีเธรดเดียวแต่รับลูกค้า 500 คนพร้อมกันได้',
        nodes: makeServerNodes({
          clientsSub: '500 คนพร้อมกัน!',
          clientsBadge: 'ยิงพร้อมกัน',
          clientsTone: 'teal',
          midLabel: 'Event Loop',
          midSub: 'เธรดเดียว (1 คน)',
          midBadge: 'รับไหวได้ไง?',
          midTone: 'amber',
          midSlots: ['1 เธรด', 'R1..R500'],
          dbDimmed: true,
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'teal',
            label: '500 req',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.2 },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เธรดหลัก', value: '1 ตัว', tone: 'flow', icon: 'cpu' },
          { label: 'ลูกค้าพร้อมกัน', value: '500 คน', tone: 'hit', icon: 'users' },
          { label: 'P99 LATENCY', value: '65 ms', tone: 'hit', icon: 'clock' },
          { label: 'RAM ที่ใช้', value: '75 MB', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'one-thread-note',
          icon: 'flag',
          title: 'คำถามสัมภาษณ์ยอดฮิต',
          rows: [
            { label: 'Node.js / Nginx', value: 'เธรดรับงานหลัก 1 ตัว', accent: 'teal' },
            { label: 'แต่รับลูกค้าได้', value: 'เป็นพันคนพร้อมกัน', accent: 'amber' },
          ],
          footnote: 'เคล็ดลับอยู่ที่การไม่ยืนรอ I/O เอง',
        },
      };
    }

    case 'ev_io': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Event Loop รับออเดอร์แล้วฝากงาน I/O ให้ OS/DB ทำเบื้องหลังไม่ยืนรอ',
        nodes: makeServerNodes({
          midColor: 'teal',
          midBadge: 'Non-blocking',
          midTone: 'teal',
          midSlots: ['รับไว', 'ฝาก I/O', 'วนรับต่อ'],
          dbBadge: 'epoll / kqueue',
          dbTone: 'violet',
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'teal',
            label: 'รับออเดอร์',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            label: 'ฝากทำเบื้องหลัง',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลูกค้า', value: '500 req', tone: 'flow', icon: 'users' },
          { label: 'P99 LATENCY', value: '65 ms', tone: 'hit', icon: 'clock' },
          { label: 'RAM', value: '75 MB', tone: 'hit', icon: 'db' },
          { label: 'คิวหน้าร้าน', value: 'ลื่นปกติ', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'ev-io-note',
          icon: 'pulse',
          title: 'เปรียบเทียบเป็นร้านอาหาร',
          rows: [
            { label: 'พนักงาน 1 คน', value: 'รับออเดอร์ส่งครัว', accent: 'teal' },
            { label: 'ครัว (OS / DB)', value: 'ทำเบื้องหลังให้', accent: 'violet' },
          ],
          footnote: 'เสร็จเมื่อไรค่อยเรียกกลับมาเสิร์ฟ',
        },
      };
    }

    case 'tp_io': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Thread Pool 100 คน รับลูกค้า 500 คน ทำให้ 400 คนต้องรอคิวและกิน RAM สูง',
        nodes: makeServerNodes({
          clientsBadge: '400 คนรอคิว!',
          clientsTone: 'amber',
          midKind: 'server',
          midColor: 'amber',
          midLabel: 'Thread Pool',
          midSub: '100 Threads (เต็ม!)',
          midBadge: 'คิวอั้น 400 คน',
          midTone: 'amber',
          dbSub: 'รอ I/O ทีละคน',
          dbBadge: 'RAM 460 MB',
          dbTone: 'amber',
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'amber',
            label: 'คิวยาว 400',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ยืนรอ DB ตอบ',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#a78bfa', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'POOL SIZE', value: '100 ตัว', tone: 'warn', icon: 'cpu' },
          { label: 'รอคิว', value: '400 คน', tone: 'warn', icon: 'users' },
          { label: 'P99 LATENCY', value: '500 ms', tone: 'warn', icon: 'clock' },
          { label: 'RAM', value: '460 MB', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'tp-io-note',
          icon: 'clock',
          title: 'Thread Pool = 1 ต่อ 1',
          rows: [
            { label: 'ระหว่างรอ DB', value: 'พนักงานยืนรอเฉยๆ', accent: 'amber' },
            { label: 'ลูกค้าเกิน Pool', value: 'ต้องต่อแถวด้านนอก', accent: 'rose' },
          ],
          footnote: 'เขียนโค้ดง่าย แต่กิน RAM สูงกว่ามากเมื่อ I/O เยอะ',
        },
      };
    }

    case 'io_compare': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบ Event Loop กับ Thread Pool ในงาน I/O 500 คนพร้อมกัน',
        nodes: [
          {
            id: 'ev',
            x: 195,
            y: 255,
            kind: 'queue',
            color: 'emerald',
            label: 'Event Loop',
            sublabel: 'P99 65 ms · RAM 75 MB',
            badge: 'ชนะงาน I/O',
            badgeTone: 'teal',
            metaSlots: ['65ms', '75MB'],
            highlight: true,
            visible: true,
          },
          {
            id: 'tp',
            x: 555,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'Thread Pool (100)',
            sublabel: 'P99 500 ms · RAM 460 MB',
            badge: 'RAM 6×',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'cmp',
            from: { x: 260, y: 255 },
            to: { x: 490, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            label: 'ประหยัด RAM 6 เท่า',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'EV P99', value: '65 ms', tone: 'hit', icon: 'clock' },
          { label: 'TP P99', value: '500 ms', tone: 'warn', icon: 'clock' },
          { label: 'EV RAM', value: '75 MB', tone: 'hit', icon: 'db' },
          { label: 'TP RAM', value: '460 MB', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'io-cmp-note',
          icon: 'pulse',
          title: '500 I/O พร้อมกัน',
          rows: [
            { label: 'Event Loop', value: '65 ms · 75 MB', accent: 'teal' },
            { label: 'Thread Pool (100)', value: '500 ms · 460 MB', accent: 'amber' },
          ],
          footnote: 'แต่งาน CPU หนักคือหนังคนละม้วน ดูสเต็ปถัดไป!',
        },
      };
    }

    case 'cpu_block': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'งาน CPU หนัก 40MB JSON เพียงชิ้นเดียวยึด Event Loop จนลูกค้าค้างทั้งร้าน',
        nodes: makeServerNodes({
          clientsSub: '300 คนค้างหมด!',
          clientsBadge: 'JSON 40MB!',
          clientsTone: 'fault',
          midColor: 'rose',
          midLabel: 'Event Loop',
          midSub: 'BLOCKED! (ค้าง)',
          midBadge: 'P99 2,220 ms!',
          midTone: 'fault',
          midFault: true,
          midSlots: ['CPU!', 'WAIT', 'WAIT'],
          dbDimmed: true,
          dbBadge: 'ผลเสร็จก็ส่งไม่ได้',
          dbTone: 'fault',
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ค้างทั้งร้าน!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'none' },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลูกค้าค้าง', value: '300 คน', tone: 'fault', icon: 'users' },
          { label: 'P99 LATENCY', value: '2,220 ms', tone: 'fault', icon: 'clock' },
          { label: 'คิวหลัก', value: 'BLOCKED!', tone: 'fault', icon: 'alert' },
          { label: 'RAM', value: '114 MB', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'cpu-block-note',
          icon: 'bolt',
          title: 'จุดตาย Event Loop',
          rows: [
            { label: 'งาน CPU หนัก', value: 'แค่ 1 คำขอ', accent: 'amber' },
            { label: 'ผลกระทบ', value: 'ค้างทั้ง 299 คน', accent: 'rose' },
          ],
          footnote: 'I/O ที่เสร็จแล้วก็ส่งกลับไม่ได้ เพราะคิวหลักไม่ว่าง',
        },
      };
    }

    case 'async_myth': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใส่ async/await ครอบงาน CPU หนัก ก็ยังรันบนเธรดหลักและบล็อกเหมือนเดิม',
        nodes: makeServerNodes({
          clientsSub: 'ยังค้าง 2,220 ms!',
          midColor: 'rose',
          midLabel: 'async fn() CPU',
          midSub: 'ยังรันเธรดหลัก!',
          midBadge: 'ไม่ช่วยเลย!',
          midTone: 'fault',
          midFault: true,
          midSlots: ['async', 'STILL', 'BLOCKED'],
          dbDimmed: true,
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ยังติดแหง็ก!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'none' },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'async/await', value: 'ไม่แยกเธรด', tone: 'fault', icon: 'alert' },
          { label: 'P99 LATENCY', value: '2,220 ms', tone: 'fault', icon: 'clock' },
          { label: 'คิวหลัก', value: 'ยังค้าง!', tone: 'fault', icon: 'cpu' },
          { label: 'ความเข้าใจผิด', value: 'AI พลาดบ่อย', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'async-myth-note',
          icon: 'flag',
          title: 'async ≠ multi-thread',
          rows: [
            { label: 'ช่วยได้กับ', value: 'งานรอ I/O / DB', accent: 'teal' },
            { label: 'ไม่ช่วยกับ', value: 'ลูปคำนวณ / JSON ใหญ่', accent: 'rose' },
          ],
          footnote: 'โค้ดคำนวณยังยึดเธรดหลักเหมือนเดิม 100%',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'เติม async นำหน้าฟังก์ชัน ไม่ได้ย้ายงาน JSON.parse ไปเธรดอื่น!',
          code: `// Bad: ยังบล็อก Event Loop หลักทั้งร้าน!
async function parseBigFile(raw: string) {
  return JSON.parse(raw); // 40MB -> ค้างทั้งระบบ
}`,
        },
      };
    }

    case 'worker_fix': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Event Loop รับ I/O หน้าร้าน และโยนงาน CPU หนักไปให้ Worker Pool แยกแกนทำ',
        nodes: makeServerNodes({
          clientsSub: '300 คนลื่นปกติ!',
          midColor: 'emerald',
          midLabel: 'Event Loop',
          midSub: 'หน้าร้านว่างตลอด',
          midBadge: 'P99 164 ms!',
          midTone: 'teal',
          midSlots: ['I/O ลื่น', 'ส่ง Worker'],
          workerVisible: true,
          workerColor: 'emerald',
          workerLabel: 'Worker Pool',
          workerSub: 'แยกแกนทำ CPU หนัก',
          workerBadge: 'ไม่บล็อกหน้าร้าน',
          workerTone: 'teal',
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
          {
            id: 's-worker',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'โยนงาน CPU หนัก',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            label: 'I/O ไม่สะดุด',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'P99 LATENCY', value: '164 ms', tone: 'hit', icon: 'clock' },
          { label: 'RAM', value: '106 MB', tone: 'hit', icon: 'db' },
          { label: 'หน้าร้าน', value: 'ลื่นปกติ', tone: 'hit', icon: 'shield' },
          { label: 'งานหนัก', value: 'แยกแกนทำ', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'worker-note',
          icon: 'shield',
          title: 'คู่หูที่ลงตัวที่สุด',
          rows: [
            { label: 'Event Loop', value: 'รับ I/O หน้าร้าน', accent: 'teal' },
            { label: 'Worker Threads', value: 'รับงานคำนวณหนัก', accent: 'amber' },
          ],
          footnote: 'ได้ทั้ง RAM ต่ำและไม่ค้างแม้มีงาน CPU หนัก',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ย้ายงาน CPU หนักไปรันใน Worker Thread แยกจาก Event Loop หลัก',
          code: `import { Worker } from 'node:worker_threads';
// หน้าร้านรับ HTTP ต่อได้ทันที ไม่ต้องรอกว่าจะ parse เสร็จ
const worker = new Worker('./parse-worker.js', { workerData: raw });`,
        },
      };
    }

    case 'bg_queue': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'งานใหญ่ระดับหลายวินาทีอย่าง Export PDF ให้โยนเข้า Background Queue แล้วตอบ 202 ทันที',
        nodes: makeServerNodes({
          clientsSub: 'ได้ 202 Accepted ไว',
          midColor: 'teal',
          midLabel: 'API Server',
          midSub: 'รับงานแล้วคืน jobId',
          midBadge: 'ตอบไว < 20 ms',
          midTone: 'teal',
          workerVisible: true,
          workerColor: 'violet',
          workerLabel: 'Background Queue',
          workerSub: 'ทำทีหลัง (PDF/CSV)',
          workerBadge: 'แยกเครื่องได้',
          workerTone: 'violet',
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'teal',
            label: '202 + jobId',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
          {
            id: 's-worker',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'Enqueue Job',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'API ตอบกลับ', value: '202 ไวมาก', tone: 'hit', icon: 'zap' },
          { label: 'งาน EXPORT', value: 'ทำเบื้องหลัง', tone: 'flow', icon: 'db' },
          { label: 'ผู้ใช้คนอื่น', value: 'ไม่สะดุด', tone: 'hit', icon: 'users' },
          { label: 'RETRY', value: 'ทำซ้ำได้', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'bg-queue-note',
          icon: 'bolt',
          title: 'Worker vs Queue',
          rows: [
            { label: 'หลักสิบ ms (CPU)', value: 'Worker Thread', accent: 'teal' },
            { label: 'หลายวินาที (PDF)', value: 'Background Queue', accent: 'violet' },
          ],
          footnote: 'งานหนักมากแยกไปอีกเครื่อง Worker เลยยิ่งปลอดภัย',
        },
      };
    }

    case 'el_lag': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ติดตามค่า Event Loop Lag เพื่อตรวจจับอาการคิวหลักโดนบล็อกก่อนผู้ใช้ร้องเรียน',
        nodes: makeServerNodes({
          midColor: 'emerald',
          midLabel: 'Event Loop',
          midSub: 'Lag < 20 ms = ลื่น',
          midBadge: 'เฝ้า Lag ตลอด',
          midTone: 'teal',
          midSlots: ['Lag 4ms', 'OK!'],
          workerVisible: true,
          workerColor: 'amber',
          workerLabel: 'Alert Monitor',
          workerSub: 'เตือนถ้า Lag > 100ms',
          workerBadge: 'จับต้นตอไว',
          workerTone: 'amber',
        }),
        links: [
          {
            id: 'c-s',
            from: { x: 188, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 's-worker',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: 'วัด Lag ทุกวินาที',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 's-db',
            from: { x: 432, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LAG ปกติ', value: '< 20 ms', tone: 'hit', icon: 'clock' },
          { label: 'LAG เตือน', value: '> 100 ms', tone: 'warn', icon: 'alert' },
          { label: 'CPU อาจดู', value: 'แค่ 25%!', tone: 'warn', icon: 'cpu' },
          { label: 'METRIC หลัก', value: 'EL Lag', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'el-lag-note',
          icon: 'pulse',
          title: 'ดูแค่ CPU ไม่พอ!',
          rows: [
            { label: 'เครื่อง 4 แกน', value: '1 แกนตัน = CPU 25%', accent: 'amber' },
            { label: 'Event Loop Lag', value: 'พุ่งฟ้องทันที!', accent: 'teal' },
          ],
          footnote: 'ใน Node.js ใช้ monitorEventLoopDelay()',
        },
      };
    }

    default:
      // recap
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป Event Loop + Worker Pool และ Thread Pool',
          nodes: makeServerNodes({
            midColor: 'emerald',
            midLabel: 'Event Loop',
            midSub: 'รับ I/O · RAM ต่ำ',
            midBadge: 'P99 65–164 ms',
            midTone: 'teal',
            midSlots: ['Non-block', 'I/O ลื่น'],
            workerVisible: true,
            workerColor: 'emerald',
            workerLabel: 'Worker / Queue',
            workerSub: 'รับงาน CPU หนักแทน',
            workerBadge: 'ไม่บล็อก!',
            workerTone: 'teal',
          }),
          links: [
            {
              id: 'c-s',
              from: { x: 188, y: 255 },
              to: { x: 308, y: 255 },
              visible: true,
              color: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
            },
            {
              id: 's-worker',
              from: { x: 370, y: 202 },
              to: { x: 370, y: 148 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
            },
            {
              id: 's-db',
              from: { x: 432, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'violet',
              packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'งาน I/O', value: 'Event Loop', tone: 'hit', icon: 'zap' },
          { label: 'งาน CPU', value: 'Worker Pool', tone: 'hit', icon: 'cpu' },
          { label: 'งานยาว', value: 'BG Queue', tone: 'flow', icon: 'db' },
          { label: 'MONITOR', value: 'EL Lag', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
