import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNetworkNodes(opts?: {
  browserColor?: DioramaNodeSpec['color'];
  browserSublabel?: string;
  browserBadge?: string;
  browserBadgeTone?: DioramaNodeSpec['badgeTone'];
  browserFault?: boolean;
  browserDimmed?: boolean;
  edgeColor?: DioramaNodeSpec['color'];
  edgeLabel?: string;
  edgeSublabel?: string;
  edgeBadge?: string;
  edgeBadgeTone?: DioramaNodeSpec['badgeTone'];
  edgeFault?: boolean;
  edgeDimmed?: boolean;
  serverColor?: DioramaNodeSpec['color'];
  serverLabel?: string;
  serverSublabel?: string;
  serverBadge?: string;
  serverBadgeTone?: DioramaNodeSpec['badgeTone'];
  serverFault?: boolean;
  serverDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'browser',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts?.browserColor ?? 'blue',
      label: 'Browser',
      sublabel: opts?.browserSublabel ?? 'DevTools',
      badge: opts?.browserBadge,
      badgeTone: opts?.browserBadgeTone,
      fault: opts?.browserFault,
      dimmed: opts?.browserDimmed,
      visible: true,
    },
    {
      id: 'edge',
      x: 370,
      y: 255,
      kind: 'tower',
      color: opts?.edgeColor ?? 'blue',
      label: opts?.edgeLabel ?? 'DNS / TLS Edge',
      sublabel: opts?.edgeSublabel,
      badge: opts?.edgeBadge,
      badgeTone: opts?.edgeBadgeTone,
      fault: opts?.edgeFault,
      dimmed: opts?.edgeDimmed,
      visible: true,
    },
    {
      id: 'server',
      x: 625,
      y: 255,
      kind: 'server',
      color: opts?.serverColor ?? 'blue',
      label: opts?.serverLabel ?? 'Backend API',
      sublabel: opts?.serverSublabel,
      badge: opts?.serverBadge,
      badgeTone: opts?.serverBadgeTone,
      fault: opts?.serverFault,
      dimmed: opts?.serverDimmed,
      visible: true,
    },
  ];
}

export function renderTraceWaterfallStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'wall_of_text': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Stack Trace ยาว 20 บรรทัดเต็มไปด้วยเฟรมของ Library จนตาลาย',
        nodes: [
          {
            id: 'stack',
            x: 370,
            y: 245,
            kind: 'stack',
            color: 'rose',
            label: 'Stack Trace (18 เฟรม)',
            sublabel: 'TypeError: null',
            badge: 'ตาลาย!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
            metaSlots: [
              'at node_modules/express/router.js',
              'at node_modules/express/layer.js',
              'at src/pay.ts:48  ← ของเรา',
            ],
          },
          {
            id: 'app',
            x: 130,
            y: 245,
            kind: 'laptop',
            color: 'amber',
            label: 'โค้ดของเรา',
            sublabel: 'src/pay.ts',
            visible: true,
          },
          {
            id: 'lib',
            x: 625,
            y: 245,
            kind: 'heap',
            color: 'slate',
            label: 'node_modules',
            sublabel: 'ทางผ่าน Library',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-s',
            from: { x: 185, y: 245 },
            to: { x: 312, y: 245 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
          },
          {
            id: 's-l',
            from: { x: 428, y: 245 },
            to: { x: 565, y: 245 },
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
          { label: 'เฟรมทั้งหมด', value: '18 เฟรม', tone: 'fault', icon: 'alert' },
          { label: 'ของ LIBRARY', value: '16 เฟรม', tone: 'warn', icon: 'cpu' },
          { label: 'โค้ดแอปเรา', value: '2 เฟรม', tone: 'hit', icon: 'zap' },
          { label: 'วิธีอ่าน', value: 'ไล่ทุกบรรทัด?', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'stack-noise',
          icon: 'flag',
          title: 'ทำไมมันยาวจัง',
          rows: [
            { label: 'node_modules / Framework', value: '16 เฟรม (ข้ามได้)', accent: 'amber' },
            { label: 'ไฟล์โค้ดของแอปเรา', value: '2 เฟรม (ต้นตอ)', accent: 'teal' },
          ],
          footnote: 'อย่าเสียเวลาไล่อ่านโค้ดข้างใน Express หรือ React',
        },
      };
    }

    case 'skip_libs': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ข้ามเฟรม Library แล้วกระโดดไปดูไฟล์โค้ดแอปเราบรรทัดแรก',
        nodes: [
          {
            id: 'err',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'rose',
            label: '1. อ่านข้อความบนสุด',
            sublabel: 'Cannot read .price of null',
            badge: 'พังเพราะอะไร',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'app',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'teal',
            label: '2. โค้ดแอปเรา',
            sublabel: 'src/pay.ts:48',
            badge: 'เจอจุดพัง!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'stack',
            x: 370,
            y: 255,
            kind: 'stack',
            color: 'teal',
            label: 'ตัวกรอง Stack',
            sublabel: 'ข้าม Library',
            badge: 'เหลือ 2 เฟรม',
            badgeTone: 'teal',
            visible: true,
            metaSlots: ['src/pay.ts:48', 'src/checkout.ts:19'],
          },
          {
            id: 'lib',
            x: 625,
            y: 255,
            kind: 'heap',
            color: 'slate',
            label: 'node_modules',
            sublabel: 'ซ่อนไว้ก่อน',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-s',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'ข้ามเฟรม Library',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 's-a',
            from: { x: 312, y: 255 },
            to: { x: 185, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'บรรทัดแรก!',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ต้องอ่าน', value: '2 เฟรม', tone: 'hit', icon: 'zap' },
          { label: 'จุดพัง', value: 'pay.ts:48', tone: 'hit', icon: 'shield' },
          { label: 'เวลาที่หา', value: '30 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'LIBRARY', value: 'ข้ามได้', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'skip-lib-rule',
          icon: 'bolt',
          title: 'สูตร 2 ก้าวอ่านไว',
          rows: [
            { label: 'ก้าว 1: ข้อความ Error', value: 'พังเพราะอะไร', accent: 'rose' },
            { label: 'ก้าว 2: ไฟล์แอปบรรทัดแรก', value: 'พังตรงไหน', accent: 'teal' },
          ],
          footnote: 'ใช้ได้กับทุกภาษา: JS, Python, Java และ Go',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ข้าม node_modules แล้วหยุดที่บรรทัดแรกของ src/ เราเอง',
          code: `TypeError: Cannot read properties of null (reading 'price')
  at calculateTotal (src/pay.ts:48:21)          // ← อ่านตรงนี้ก่อน!
  at Layer.handle (node_modules/express/layer.js) // ← ข้ามได้
  at Router.handle (node_modules/express/router.js)`,
        },
      };
    }

    case 'caused_by': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ต้นตอจริงอาจถูกซ่อนอยู่ในบล็อก Caused by ด้านล่างสุดของ Stack Trace',
        nodes: [
          {
            id: 'outer',
            x: 130,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'Error ชั้นนอก',
            sublabel: 'PaymentFailedError',
            badge: 'แค่เปลือก!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'chain',
            x: 370,
            y: 255,
            kind: 'stack',
            color: 'violet',
            label: 'Error Chaining',
            sublabel: 'ห่อ Error ซ้อนกัน',
            badge: 'เลื่อนลงล่าง',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'root',
            x: 625,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'Caused by:',
            sublabel: 'ECONNREFUSED :5432',
            badge: 'ต้นตอจริง!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'o-c',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'c-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            arrow: true,
            fault: true,
            label: 'อ่านล่างสุด',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ด้านบน', value: 'PaymentErr', tone: 'warn', icon: 'alert' },
          { label: 'CAUSED BY', value: 'ECONNREFUSED', tone: 'fault', icon: 'db' },
          { label: 'ความจริง', value: 'DB ต่อไม่ติด', tone: 'fault', icon: 'zap' },
          { label: 'วิธีอ่าน', value: 'ดูล่างสุด', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'caused-by-tip',
          icon: 'flag',
          title: 'Error ชอบซ้อนกัน',
          rows: [
            { label: 'บรรทัดบน (เปลือก)', value: 'PaymentFailed', accent: 'amber' },
            { label: 'Caused by (ต้นตอ)', value: 'DB ล่ม / Timeout', accent: 'rose' },
          ],
          footnote: 'ถ้าแก้แต่เปลือกด้านบน จะไม่มีวันเจอสาเหตุจริง',
        },
      };
    }

    case 'waterfall_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แบ่งเวลารวม 2 วินาทีออกเป็น 4 ช่วงใน Network Waterfall',
        nodes: baseNetworkNodes({
          browserColor: 'blue',
          browserSublabel: '1. Queueing',
          edgeColor: 'amber',
          edgeSublabel: '2. DNS / TLS',
          serverColor: 'teal',
          serverSublabel: '3. TTFB · 4. DL',
        }),
        links: [
          {
            id: 'b-e',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'เปิดท่อ',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'e-s',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'รอ + โหลด',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เวลารวม', value: '2,000 ms', tone: 'warn', icon: 'clock' },
          { label: 'ช่วงเวลา', value: '4 แถบ', tone: 'flow', icon: 'zap' },
          { label: 'ช้าตรงไหน?', value: 'แยกให้ขาด', tone: 'flow', icon: 'cpu' },
          { label: 'เครื่องมือ', value: 'DevTools', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'four-phases',
          icon: 'clock',
          title: '4 ช่วงใน Waterfall',
          rows: [
            { label: '1. Queueing', value: 'รอคิวเบราว์เซอร์', accent: 'amber' },
            { label: '2. DNS / TLS', value: 'เปิดสายใหม่', accent: 'amber' },
            { label: '3. TTFB · 4. DL', value: 'เซิร์ฟเวอร์ / ขนาดไฟล์', accent: 'teal' },
          ],
          footnote: 'อย่าดูแค่ช่อง Time รวม คลิกแท็บ Timing ทุกครั้ง',
        },
      };
    }

    case 'queueing': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แถบ Queueing ยาวเพราะเบราว์เซอร์ต่อคิวรอท่อว่างบน HTTP/1.1',
        nodes: baseNetworkNodes({
          browserColor: 'rose',
          browserSublabel: 'เต็ม 6 ท่อ!',
          browserBadge: 'Queueing ยาว',
          browserBadgeTone: 'fault',
          browserFault: true,
          edgeColor: 'blue',
          edgeDimmed: true,
          serverColor: 'emerald',
          serverSublabel: 'ยังว่างอยู่',
          serverDimmed: true,
        }),
        links: [
          {
            id: 'b-e',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'รอคิวท่อว่าง',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.6 },
          },
          {
            id: 'e-s',
            from: { x: 428, y: 255 },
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
          { label: 'QUEUEING', value: '680 ms', tone: 'fault', icon: 'clock' },
          { label: 'PROTOCOL', value: 'HTTP/1.1', tone: 'warn', icon: 'zap' },
          { label: 'ท่อพร้อมกัน', value: 'จำกัด 6 ท่อ', tone: 'warn', icon: 'cpu' },
          { label: 'ทางแก้', value: 'เปิด HTTP/2', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'queueing-cause',
          icon: 'bolt',
          title: 'ทำไมคิวถึงยาว',
          rows: [
            { label: 'HTTP/1.1 จำกัด', value: '6 ท่อ / โดเมน', accent: 'rose' },
            { label: 'ทางแก้ไวที่สุด', value: 'ใช้ HTTP/2', accent: 'teal' },
          ],
          footnote: 'Main Thread ค้างนานก็ทำให้ Queueing ยาวได้เช่นกัน',
        },
      };
    }

    case 'dns_tls': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แถบ DNS และ TLS ยาวแสดงว่าเสียเวลาเปิดการเชื่อมต่อใหม่ ไม่ใช่เซิร์ฟเวอร์คิดช้า',
        nodes: baseNetworkNodes({
          browserColor: 'blue',
          browserSublabel: 'เปิดสายใหม่',
          edgeColor: 'rose',
          edgeSublabel: 'DNS + TCP + TLS',
          edgeBadge: '540 ms!',
          edgeBadgeTone: 'fault',
          edgeFault: true,
          serverColor: 'emerald',
          serverSublabel: 'TTFB แค่ 42 ms',
          serverBadge: 'หลังบ้านไว',
          serverBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'b-e',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'จับมือ 540 ms',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'e-s',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '42 ms OK',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DNS + TLS', value: '540 ms', tone: 'fault', icon: 'clock' },
          { label: 'TTFB', value: '42 ms', tone: 'hit', icon: 'zap' },
          { label: 'ปัญหาอยู่', value: 'ตอนเปิดท่อ', tone: 'warn', icon: 'alert' },
          { label: 'ทางแก้', value: 'Keep-Alive', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'dns-tls-tip',
          icon: 'pulse',
          title: 'เสียเวลาทักทายซ้ำ',
          rows: [
            { label: 'DNS + TCP + TLS', value: '540 ms (หนัก)', accent: 'rose' },
            { label: 'TTFB หลังบ้าน', value: '42 ms (ปกติ)', accent: 'teal' },
          ],
          footnote: 'แก้ด้วย Keep-Alive, HTTP/2 หรือ rel="preconnect"',
        },
      };
    }

    case 'ttfb': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แถบ Waiting (TTFB) ยาวที่สุด แปลว่าคอขวดอยู่ที่ Backend API หรือ Database',
        nodes: baseNetworkNodes({
          browserColor: 'emerald',
          browserSublabel: 'ส่งไวปกติ',
          browserBadge: 'OK',
          browserBadgeTone: 'teal',
          browserDimmed: true,
          edgeColor: 'emerald',
          edgeSublabel: '34 ms',
          edgeBadge: 'OK',
          edgeBadgeTone: 'teal',
          edgeDimmed: true,
          serverColor: 'rose',
          serverSublabel: 'รอ SQL / API หนัก',
          serverBadge: 'TTFB 1,420 ms',
          serverBadgeTone: 'fault',
          serverFault: true,
        }),
        links: [
          {
            id: 'b-e',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'e-s',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'รอไบต์แรก 1.4s',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 0.65 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TTFB', value: '1,420 ms', tone: 'fault', icon: 'clock' },
          { label: 'DNS + TLS', value: '34 ms', tone: 'hit', icon: 'zap' },
          { label: 'สัดส่วน', value: '90% หลังบ้าน', tone: 'fault', icon: 'db' },
          { label: 'จุดตรวจ', value: 'SQL / N+1', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'ttfb-verdict',
          icon: 'flag',
          title: 'TTFB ยาว = หลังบ้านช้า',
          rows: [
            { label: 'TTFB (Waiting)', value: '1,420 ms', accent: 'rose' },
            { label: 'เช็กตรงไหน', value: 'Slow Query / Cache', accent: 'amber' },
          ],
          footnote: 'แก้ฝั่งหน้าบ้านเท่าไรก็ไม่หาย ต้องลงไปดู Backend/DB',
        },
      };
    }

    case 'download': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แถบ Content Download ยาวเพราะข้อมูลตอบกลับมีขนาดใหญ่และยังไม่บีบอัด',
        nodes: baseNetworkNodes({
          browserColor: 'amber',
          browserSublabel: 'รับ 1.8 MB',
          browserBadge: 'โหลดนาน!',
          browserBadgeTone: 'amber',
          edgeColor: 'amber',
          edgeLabel: 'Brotli / Gzip',
          edgeSublabel: 'ยังไม่ได้เปิด!',
          edgeBadge: 'บีบได้ ~80%',
          edgeBadgeTone: 'amber',
          serverColor: 'emerald',
          serverSublabel: 'TTFB 60 ms',
          serverBadge: 'คิดเสร็จไว',
          serverBadgeTone: 'teal',
        }),
        links: [
          {
            id: 's-e',
            from: { x: 565, y: 255 },
            to: { x: 428, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            label: 'JSON 1.8 MB',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.7 },
          },
          {
            id: 'e-b',
            from: { x: 312, y: 255 },
            to: { x: 185, y: 255 },
            visible: true,
            color: 'rose',
            arrow: true,
            fault: true,
            label: 'โหลด 1,100 ms',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DOWNLOAD', value: '1,100 ms', tone: 'fault', icon: 'clock' },
          { label: 'ขนาดไฟล์', value: '1.8 MB', tone: 'warn', icon: 'db' },
          { label: 'TTFB', value: '60 ms', tone: 'hit', icon: 'zap' },
          { label: 'ทางแก้', value: 'Brotli + หน้า', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'dl-fix',
          icon: 'bolt',
          title: 'ลดเวลา Download',
          rows: [
            { label: 'เปิด Brotli / Gzip', value: 'เล็กลง ~70–85%', accent: 'teal' },
            { label: 'Pagination / ตัดฟิลด์', value: 'ส่งเท่าที่ใช้', accent: 'teal' },
          ],
          footnote: 'ถ้า API ส่ง 10,000 แถวในรอบเดียว หน้าเว็บก็ค้างแน่นอน',
        },
      };
    }

    case 'har_hygiene': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ล้าง Cookie และ Authorization Header ออกจากไฟล์ HAR ก่อนแชร์ให้ทีม',
        nodes: [
          {
            id: 'har',
            x: 130,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'ไฟล์ HAR ดิบ',
            sublabel: 'มี Cookie + Token!',
            badge: 'ห้ามส่งตรง',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'scrub',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Scrub ข้อมูลลับ',
            sublabel: 'ลบ Auth / Cookie',
            badge: 'ล้างก่อนส่ง',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'team',
            x: 625,
            y: 255,
            kind: 'laptop',
            color: 'emerald',
            label: 'Ticket / ทีม',
            sublabel: 'HAR ที่ปลอดภัย',
            badge: 'แชร์ได้',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'h-s',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            label: 'มี Token ลับ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.9 },
          },
          {
            id: 's-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            label: 'REDACTED',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COOKIE', value: 'ลบออกแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'AUTH HEADER', value: 'ลบออกแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'TIMING', value: 'ยังอยู่ครบ', tone: 'hit', icon: 'clock' },
          { label: 'ความเสี่ยง', value: 'ต่ำมาก', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'har-secret',
          icon: 'shield',
          title: 'ความลับที่ซ่อนใน HAR',
          rows: [
            { label: 'Cookie / Set-Cookie', value: 'สวมรอยได้!', accent: 'rose' },
            { label: 'Authorization Bearer', value: 'ต้องลบทิ้ง', accent: 'rose' },
          ],
          footnote: 'DevTools มีโหมด "Export sanitized" หรือใช้สคริปต์แทนที่ก่อนแชร์',
        },
        codeSnippet: {
          language: 'json',
          caption: 'แทนที่ Header ลับด้วย [REDACTED] ก่อนแนบไฟล์ HAR ลง Ticket',
          code: `{
  "headers": [
    { "name": "Authorization", "value": "[REDACTED]" },
    { "name": "Cookie", "value": "[REDACTED]" }
  ]
}`,
        },
      };
    }

    default: {
      // recap
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปวิธีอ่าน Stack Trace และ Network Waterfall ให้เจอต้นตอไว',
        nodes: baseNetworkNodes({
          browserColor: 'teal',
          browserSublabel: 'Queueing',
          browserBadge: 'HTTP/2',
          browserBadgeTone: 'teal',
          edgeColor: 'teal',
          edgeSublabel: 'DNS / TLS',
          edgeBadge: 'Keep-Alive',
          edgeBadgeTone: 'teal',
          serverColor: 'emerald',
          serverSublabel: 'TTFB & Download',
          serverBadge: 'เจอไว!',
          serverBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'b-e',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'e-s',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STACK', value: 'ข้าม Lib', tone: 'hit', icon: 'zap' },
          { label: 'CAUSED BY', value: 'ดูล่างสุด', tone: 'hit', icon: 'alert' },
          { label: 'WATERFALL', value: 'แยก 4 แถบ', tone: 'hit', icon: 'clock' },
          { label: 'ไฟล์ HAR', value: 'ล้าง Token', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
