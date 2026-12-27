import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type TraceWaterfallMode = 'stack_trace' | 'wf_dns_tls' | 'wf_ttfb' | 'wf_queue_dl';

export interface TraceWaterfallInput {
  mode: TraceWaterfallMode;
  sliderValue: number; // payload size in KB (50..2000)
  toggleOn: boolean; // skip library frames / HTTP2 multiplexing
  stepIdx: number;
}

export interface TraceWaterfallMetrics {
  bottleneckLabel: string;
  queueMs: number;
  dnsTlsMs: number;
  ttfbMs: number;
  downloadMs: number;
  totalMs: number;
  framesInspected: number;
}

export function computeTraceWaterfallMetrics(
  mode: TraceWaterfallMode,
  payloadKb: number,
  filterNoiseOrH2: boolean
): TraceWaterfallMetrics {
  const kb = Math.max(50, Math.min(2000, Math.round(payloadKb)));
  const baseDownloadMs = Math.round(kb * 0.42);

  if (mode === 'stack_trace') {
    return {
      bottleneckLabel: 'App Frame',
      queueMs: 0,
      dnsTlsMs: 0,
      ttfbMs: 14,
      downloadMs: 2,
      totalMs: 16,
      framesInspected: filterNoiseOrH2 ? 2 : 18,
    };
  }

  if (mode === 'wf_dns_tls') {
    const dnsTlsMs = filterNoiseOrH2 ? 95 : 540;
    const queueMs = 8;
    const ttfbMs = 42;
    const downloadMs = Math.round(kb * 0.12);
    return {
      bottleneckLabel: 'DNS/TLS',
      queueMs,
      dnsTlsMs,
      ttfbMs,
      downloadMs,
      totalMs: queueMs + dnsTlsMs + ttfbMs + downloadMs,
      framesInspected: filterNoiseOrH2 ? 2 : 6,
    };
  }

  if (mode === 'wf_ttfb') {
    const queueMs = 6;
    const dnsTlsMs = 34;
    const ttfbMs = 1420;
    const downloadMs = Math.round(kb * 0.14);
    return {
      bottleneckLabel: 'TTFB (BE)',
      queueMs,
      dnsTlsMs,
      ttfbMs,
      downloadMs,
      totalMs: queueMs + dnsTlsMs + ttfbMs + downloadMs,
      framesInspected: filterNoiseOrH2 ? 2 : 6,
    };
  }

  // wf_queue_dl
  const queueMs = filterNoiseOrH2 ? 12 : 480;
  const dnsTlsMs = 24;
  const ttfbMs = 48;
  const downloadMs = baseDownloadMs;
  return {
    bottleneckLabel: downloadMs > queueMs ? 'Download' : 'Queueing',
    queueMs,
    dnsTlsMs,
    ttfbMs,
    downloadMs,
    totalMs: queueMs + dnsTlsMs + ttfbMs + downloadMs,
    framesInspected: filterNoiseOrH2 ? 2 : 8,
  };
}

export function simulateTraceWaterfall({
  mode,
  sliderValue,
  toggleOn,
}: TraceWaterfallInput): StudioSimOutput {
  const kb = Math.max(50, Math.min(2000, Math.round(sliderValue || 400)));
  const m = computeTraceWaterfallMetrics(mode, kb, toggleOn);

  const isStack = mode === 'stack_trace';
  const isDnsTls = mode === 'wf_dns_tls';
  const isTtfb = mode === 'wf_ttfb';
  const isQueueDl = mode === 'wf_queue_dl';

  const stackSlots = isStack
    ? toggleOn
      ? ['TypeErr', 'pay.ts', 'cart.ts', 'SkipLib']
      : ['TypeErr', 'node_m1', 'node_m2', 'pay.ts']
    : isDnsTls
      ? [`Q:${m.queueMs}`, `TLS:${m.dnsTlsMs}`, `FB:${m.ttfbMs}`, `DL:${m.downloadMs}`]
      : isTtfb
        ? [`Q:${m.queueMs}`, `TLS:${m.dnsTlsMs}`, `FB:${m.ttfbMs}`, `DL:${m.downloadMs}`]
        : [`Q:${m.queueMs}`, `TLS:${m.dnsTlsMs}`, `FB:${m.ttfbMs}`, `DL:${m.downloadMs}`];

  const harSlots = isStack
    ? ['Line 48', 'null.id', 'Root!']
    : isDnsTls
      ? ['DNS+TLS', 'NoKeep', 'ColdCon']
      : isTtfb
        ? ['TTFB!', 'SlowSQL', 'API 1.4s']
        : [`${kb}KB`, toggleOn ? 'H2 OK' : '6-Conn', 'HAR Log'];

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'browser',
      x: 112,
      y: 215,
      kind: 'laptop',
      color: isQueueDl ? 'rose' : 'blue',
      label: 'Browser / DevTools',
      sublabel: isQueueDl ? `คิวรอ ${m.queueMs} ms / โหลด ${kb} KB` : 'เปิดแท็บ Console & Network',
      badge: isQueueDl ? `${m.downloadMs} ms DL` : 'Client',
      badgeTone: isQueueDl ? 'fault' : 'teal',
      visible: true,
      fault: isQueueDl,
      highlight: isQueueDl,
    },
    {
      id: 'callstack',
      x: 282,
      y: 215,
      kind: 'stack',
      color: isStack ? 'rose' : 'violet',
      label: isStack ? 'Call Stack' : 'Waterfall Bar',
      sublabel: isStack
        ? toggleOn
          ? 'ข้าม node_modules ชี้ไฟล์เราทันที'
          : 'เฟรม Library บังไฟล์ต้นตอ'
        : `แถบเวลารวม ${m.totalMs} ms`,
      badge: isStack ? `${m.framesInspected} เฟรม` : `${m.totalMs} ms`,
      badgeTone: isStack && !toggleOn ? 'amber' : isStack ? 'fault' : 'violet',
      visible: true,
      fault: isStack,
      highlight: isStack || isQueueDl,
      metaSlots: stackSlots,
    },
    {
      id: 'network',
      x: 458,
      y: 145,
      kind: 'tower',
      color: isDnsTls ? 'rose' : 'amber',
      label: 'DNS / TLS Edge',
      sublabel: isDnsTls ? `จับมือ TLS ใหม่ ${m.dnsTlsMs} ms` : 'DNS Lookup & TLS Handshake',
      badge: `${m.dnsTlsMs} ms`,
      badgeTone: isDnsTls && !toggleOn ? 'fault' : 'amber',
      visible: true,
      fault: isDnsTls && !toggleOn,
      highlight: isDnsTls,
      dimmed: isStack,
    },
    {
      id: 'backend',
      x: 620,
      y: 215,
      kind: 'server',
      color: isTtfb ? 'rose' : 'emerald',
      label: 'Backend API',
      sublabel: isTtfb ? `ประมวลผลช้า TTFB ${m.ttfbMs} ms` : 'ตอบกลับเร็วปกติ',
      badge: `TTFB ${m.ttfbMs}`,
      badgeTone: isTtfb ? 'fault' : 'teal',
      visible: true,
      fault: isTtfb,
      highlight: isTtfb,
      dimmed: isStack,
    },
    {
      id: 'har',
      x: 458,
      y: 335,
      kind: 'doc',
      color: isStack ? 'amber' : 'teal',
      label: isStack ? 'Root Cause Frame' : 'HAR Snapshot',
      sublabel: isStack ? 'pay.ts:48 อ่าน user.id ที่เป็น null' : 'ส่งต่อไฟล์ HAR ให้ทีมเทียบเวลา',
      badge: m.bottleneckLabel,
      badgeTone: isStack || isTtfb || isDnsTls ? 'fault' : 'amber',
      visible: true,
      highlight: true,
      metaSlots: harSlots,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'browser-stack',
      from: { x: 154, y: 215 },
      to: { x: 240, y: 215 },
      visible: true,
      color: isStack || isQueueDl ? 'rose' : 'blue',
      arrow: true,
      label: isStack ? 'Throw Err' : `Queue ${m.queueMs}ms`,
      labelTone: isStack || (isQueueDl && !toggleOn) ? 'fault' : 'neutral',
      packet: { mode: 'forward', outboundColor: isStack ? '#fb7185' : '#38bdf8', speed: 1.0 },
    },
    {
      id: 'stack-net',
      from: { x: 324, y: 192 },
      to: { x: 416, y: 160 },
      visible: true,
      color: isDnsTls ? 'rose' : 'amber',
      arrow: true,
      dimmed: isStack,
      fault: isDnsTls && !toggleOn,
      label: isDnsTls ? `TLS ${m.dnsTlsMs}ms` : 'DNS/TLS',
      labelTone: isDnsTls ? 'fault' : 'amber',
      packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#38bdf8', speed: isDnsTls ? 0.6 : 1.1 },
    },
    {
      id: 'net-backend',
      from: { x: 500, y: 162 },
      to: { x: 578, y: 198 },
      visible: true,
      color: isTtfb ? 'rose' : 'emerald',
      arrow: true,
      dimmed: isStack,
      fault: isTtfb,
      label: isTtfb ? `รอ TTFB ${m.ttfbMs}ms` : 'Request',
      labelTone: isTtfb ? 'fault' : 'teal',
      packet: { mode: 'bounce', outboundColor: isTtfb ? '#fb7185' : '#2dd4bf', returnColor: '#34d399', speed: isTtfb ? 0.45 : 1.1 },
    },
    {
      id: 'stack-har',
      from: { x: 324, y: 242 },
      to: { x: 416, y: 315 },
      visible: true,
      color: 'teal',
      dashed: true,
      arrow: true,
      label: isStack ? 'ชี้บรรทัดพัง' : 'Export HAR',
      packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
    },
  ];

  const captionTh = isStack
    ? toggleOn
      ? 'อ่าน Stack Trace ให้ไว: อ่านชนิด Error บรรทัดบนสุด แล้วข้ามเฟรม node_modules/framework ลงมาหาไฟล์โค้ดแอปของเราบรรทัดแรก (pay.ts:48)'
      : 'ถ้าไล่อ่านทุกเฟรมรวม node_modules ต้องกวาดถึง 18 เฟรมจนลายตา ลองเปิดสวิตช์ข้ามเฟรม Library เพื่อชี้เป้าทันที'
    : isDnsTls
      ? toggleOn
        ? `ใช้ Keep-Alive / HTTP/2 ช่วยลดเวลาจับมือ DNS+TLS เหลือ ${m.dnsTlsMs} ms ไม่ต้องต่อท่อใหม่ทุกคำขอ`
        : `แถบ DNS/TLS ยาวถึง ${m.dnsTlsMs} ms ทั้งที่ฝั่ง Backend ตอบไวมาก (${m.ttfbMs} ms) ชี้ชัดว่าปัญหาอยู่ตอนเปิดการเชื่อมต่อ ไม่ใช่โค้ด API ช้า`
      : isTtfb
        ? `แถบ Waiting (TTFB) กินเวลาถึง ${m.ttfbMs} ms จาก ${m.totalMs} ms! แปลว่าคำขอไปถึงเซิร์ฟเวอร์แล้ว แต่ Backend/DB ใช้เวลาคิดนาน ต้องไปไล่ฝั่งหลังบ้าน`
        : toggleOn
          ? `HTTP/2 ลดคิวรอเหลือ ${m.queueMs} ms แต่ขนาด Payload ${kb} KB ยังทำให้แถบ Content Download กินเวลา ${m.downloadMs} ms ต้องบีบอัด gzip/brotli หรือแบ่งหน้า`
          : `แถบ Queueing ยาว ${m.queueMs} ms (ติดลิมิต 6 ท่อของ HTTP/1.1) บวกกับโหลดไฟล์ ${kb} KB อีก ${m.downloadMs} ms ลองลดขนาดไฟล์หรือเปิด HTTP/2`;

  const codeSnippet = isStack
    ? {
        language: 'bash' as const,
        caption: 'ตัวอย่าง Stack Trace: อ่านหัว Error + ข้าม node_modules หาเฟรมแอปเรา',
        code: `TypeError: Cannot read properties of null (reading 'id')
    at node_modules/express/lib/router/layer.js:95:5    <-- ข้ามเฟรม Library
    at processTicksAndRejections (node:internal/process:95) <-- ข้าม Runtime
    at chargeOrder (src/services/pay.ts:48:21)          <-- โค้ดของเรา! เริ่มดูที่นี่
    at checkoutHandler (src/routes/cart.ts:22:11)`,
      }
    : isDnsTls
      ? {
          language: 'http' as const,
          caption: 'เช็ก Connection Reuse เพื่อลด DNS + TLS ซ้ำซ้อน',
          code: `GET /api/products HTTP/2
Host: api.shop.example
Connection: keep-alive
# ใน DevTools -> Timing: ถ้าเห็น DNS Lookup + SSL ยาวทุกคำขอ เช็ก Keep-Alive / Preconnect`,
        }
      : isTtfb
        ? {
            language: 'http' as const,
            caption: 'DevTools Timing เมื่อ TTFB สูงผิดปกติ',
            code: `Queueing:          6 ms
DNS + SSL:        34 ms
Waiting (TTFB): 1420 ms   <-- คอขวดฝั่ง Server / DB ชัดเจน
Content Download: ${m.downloadMs} ms`,
          }
        : {
            language: 'http' as const,
            caption: 'เช็กขนาดไฟล์และการบีบอัดเมื่อ Content Download ยาว',
            code: `HTTP/2 200 OK
Content-Type: application/json
Content-Encoding: br          # เปิด Brotli/Gzip ลดขนาด JSON ลง 70-85%
Content-Length: ${kb * 1024}  # แนะนำตัดฟิลด์เกินจำเป็นและทำ Pagination`,
          };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพจำลองการอ่าน Stack Trace และ DevTools Network Waterfall',
      nodes,
      links,
    },
    hud: [
      { label: 'คอขวดหลัก', value: m.bottleneckLabel, tone: 'fault' },
      { label: 'TTFB', value: `${m.ttfbMs} ms`, tone: isTtfb ? 'fault' : 'hit' },
      { label: 'เวลารวม', value: `${m.totalMs} ms`, tone: m.totalMs > 500 ? 'fault' : m.totalMs > 200 ? 'warn' : 'hit' },
      { label: 'เฟรมที่ดู', value: `${m.framesInspected} เฟรม`, tone: toggleOn ? 'hit' : 'warn' },
    ],
    captionTh,
    codeSnippet,
  };
}
