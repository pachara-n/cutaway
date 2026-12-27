import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type ObsMode = 'metrics_alert' | 'trace_waterfall' | 'structured_logs' | 'avg_vs_p99';

export interface ObsSimInput {
  mode: ObsMode;
  sliderValue: number; // slow request percentage (1..20)
  toggleOn: boolean; // Correlation ID propagated across services
  stepIdx: number;
}

export interface ObsMetrics {
  avgMs: number;
  p95Ms: number;
  p99Ms: number;
  tracedHops: number;
  totalHops: number;
  pillarLabel: string;
  avgHidesPain: boolean;
}

export function computeObsMetrics(
  mode: ObsMode,
  slowPct: number,
  correlationIdOn: boolean
): ObsMetrics {
  const pct = Math.max(1, Math.min(20, Math.round(slowPct)));
  const fastMs = 42;
  const slowMs = 4200;

  const avgMs = Math.round(((100 - pct) * fastMs + pct * slowMs) / 100);
  const p95Ms = pct >= 5 ? slowMs : Math.round(fastMs + pct * 35);
  const p99Ms = slowMs;
  const tracedHops = correlationIdOn ? 4 : 1;
  const avgHidesPain = p99Ms / Math.max(1, avgMs) >= 4;

  const pillarLabel =
    mode === 'metrics_alert'
      ? 'Metrics'
      : mode === 'trace_waterfall'
        ? 'Traces'
        : mode === 'structured_logs'
          ? 'Logs'
          : 'Avg vs p99';

  return {
    avgMs,
    p95Ms,
    p99Ms,
    tracedHops,
    totalHops: 4,
    pillarLabel,
    avgHidesPain,
  };
}

export function simulateObservability({
  mode,
  sliderValue,
  toggleOn,
}: ObsSimInput): StudioSimOutput {
  const pct = Math.max(1, Math.min(20, Math.round(sliderValue || 2)));
  const m = computeObsMetrics(mode, pct, toggleOn);

  const isMetrics = mode === 'metrics_alert';
  const isTrace = mode === 'trace_waterfall';
  const isLogs = mode === 'structured_logs';
  const isAvgTrap = mode === 'avg_vs_p99';

  const telemetrySlots = isMetrics
    ? [`Avg:${m.avgMs}`, `p99:4.2s`, `Err:${pct}%`]
    : isLogs
      ? toggleOn
        ? ['req_9f2a', 'JSON OK', 'Timeout']
        : ['NoReqID', 'TextLog', 'Lost!']
      : isAvgTrap
        ? [`Avg:${m.avgMs}`, `p95:${m.p95Ms}`, `p99:4.2s`]
        : ['Logs', 'Metrics', 'Synced'];

  const traceSlots = isTrace
    ? toggleOn
      ? ['GW 12ms', 'Ord 28m', 'Pay 4.1s']
      : ['GW 12ms', 'Broken!', 'No ID']
    : isAvgTrap
      ? [`${100 - pct}% Fast`, `${pct}% 4.2s`, 'Tail!']
      : ['Span 1', 'Span 2', 'Span 3'];

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'gateway',
      x: 108,
      y: 200,
      kind: 'shield',
      color: 'blue',
      label: 'API Gateway',
      sublabel: toggleOn ? 'แปะ X-Request-ID: req_9f2a' : 'ไม่ได้สร้าง Correlation ID',
      badge: toggleOn ? 'req_9f2a' : 'No ID',
      badgeTone: toggleOn ? 'teal' : 'fault',
      visible: true,
      highlight: toggleOn,
    },
    {
      id: 'service',
      x: 286,
      y: 145,
      kind: 'server',
      color: 'teal',
      label: 'Order Service',
      sublabel: 'ประมวลผลไว 28 ms',
      badge: '28 ms',
      badgeTone: 'teal',
      visible: true,
      dimmed: isLogs && !toggleOn,
    },
    {
      id: 'payment',
      x: 468,
      y: 145,
      kind: 'server',
      color: 'rose',
      label: 'Payment Service',
      sublabel: `คำขอช้า ${pct}% ติดรอ Retry 4.1s`,
      badge: '4,120 ms!',
      badgeTone: 'fault',
      visible: true,
      fault: true,
      highlight: isTrace || isLogs || isAvgTrap,
    },
    {
      id: 'db',
      x: 626,
      y: 205,
      kind: 'database',
      color: 'emerald',
      label: 'Orders DB',
      sublabel: 'DB ปกติ 14 ms',
      badge: '14 ms',
      badgeTone: 'teal',
      visible: true,
      dimmed: isTrace || isLogs,
    },
    {
      id: 'telemetry',
      x: 286,
      y: 335,
      kind: 'doc',
      color: isLogs ? 'amber' : isMetrics || isAvgTrap ? 'rose' : 'violet',
      label: isLogs ? 'Structured Logs' : 'Metrics Board',
      sublabel: isLogs
        ? toggleOn
          ? 'ค้นด้วย req_9f2a เจอครบทุก Service'
          : 'Log ปนกันเป็นล้านบรรทัด หาไม่เจอ'
        : `Avg ${m.avgMs} ms vs p99 ${m.p99Ms} ms`,
      badge: isLogs ? (toggleOn ? 'JSON + ID' : 'หาไม่เจอ') : `p99 ${m.p99Ms}`,
      badgeTone: isLogs && !toggleOn ? 'fault' : isMetrics || isAvgTrap ? 'fault' : 'amber',
      visible: true,
      fault: (isLogs && !toggleOn) || isAvgTrap,
      highlight: isMetrics || isLogs || isAvgTrap,
      metaSlots: telemetrySlots,
    },
    {
      id: 'tracer',
      x: 468,
      y: 335,
      kind: 'tree',
      color: isTrace ? (toggleOn ? 'teal' : 'rose') : 'violet',
      label: 'Distributed Trace',
      sublabel: toggleOn ? 'ร้อย Span ข้าม 4 บริการครบ' : 'Trace ขาดกลางทางเพราะไม่ส่ง ID ต่อ',
      badge: toggleOn ? '4/4 Spans' : '1/4 ขาด',
      badgeTone: toggleOn ? 'teal' : 'fault',
      visible: true,
      fault: !toggleOn && isTrace,
      highlight: isTrace,
      metaSlots: traceSlots,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'gw-order',
      from: { x: 150, y: 185 },
      to: { x: 244, y: 158 },
      visible: true,
      color: toggleOn ? 'teal' : 'amber',
      arrow: true,
      label: toggleOn ? 'req_9f2a' : 'ไม่มี ID',
      labelTone: toggleOn ? 'teal' : 'fault',
      packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
    },
    {
      id: 'order-pay',
      from: { x: 328, y: 145 },
      to: { x: 426, y: 145 },
      visible: true,
      color: 'rose',
      arrow: true,
      fault: true,
      label: '4,120 ms',
      labelTone: 'fault',
      packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 0.55 },
    },
    {
      id: 'pay-db',
      from: { x: 510, y: 162 },
      to: { x: 584, y: 192 },
      visible: true,
      color: 'emerald',
      arrow: true,
      dimmed: isTrace,
      label: '14 ms',
      packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
    },
    {
      id: 'order-logs',
      from: { x: 286, y: 195 },
      to: { x: 286, y: 290 },
      visible: true,
      color: isLogs || isMetrics ? 'amber' : 'violet',
      dashed: true,
      arrow: true,
      label: isLogs ? 'JSON Log' : 'Metrics',
      packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
    },
    {
      id: 'pay-trace',
      from: { x: 468, y: 195 },
      to: { x: 468, y: 290 },
      visible: true,
      color: toggleOn ? 'teal' : 'rose',
      dashed: !toggleOn,
      arrow: true,
      fault: !toggleOn,
      label: toggleOn ? 'ส่ง Span ต่อ' : 'Trace ขาด!',
      labelTone: toggleOn ? 'teal' : 'fault',
      packet: { mode: 'forward', outboundColor: toggleOn ? '#2dd4bf' : '#fb7185', speed: 0.9 },
    },
  ];

  const captionTh = isMetrics
    ? `เสาที่ 1 Metrics (บอก 'อาการ'): กราฟ p99 แจ้งเตือนทันทีว่ามีคำขอ ${pct}% ช้าถึง ${m.p99Ms} ms ช่วยปลุกทีมรู้ตัวก่อนลูกค้าร้องเรียน`
    : isTrace
      ? toggleOn
        ? 'เสาที่ 2 Distributed Traces (บอก \'จุดที่ช้า\'): ส่ง trace_id / Correlation ID ข้ามทุกบริการ ทำให้เห็นทันทีว่า 4,120 ms ไปกองที่ Payment Service'
        : 'ถ้าไม่ส่ง Correlation ID ต่อใน HTTP Header แต่ละบริการจะมี Log แยกกันจนร้อยเส้นทางคำขอเดียวกันข้ามบริการไม่ได้เลย!'
      : isLogs
        ? toggleOn
          ? 'เสาที่ 3 Structured Logs (บอก \'สาเหตุ\'): กรอง JSON Log ด้วย req_9f2a เจอทันทีว่า Payment Service ติด Retry Timeout จากธนาคาร'
          : 'Log แบบข้อความธรรมดาที่ไม่มี req_id ท่ามกลางคำขอพันรายการต่อวินาที แทบเป็นไปไม่ได้ที่จะหาบรรทัดของลูกค้าคนที่มีปัญหา'
        : `กับดัก Average vs p99: แม้คำขอช้าจะมีแค่ ${pct}% แต่ผู้ใช้กลุ่มนั้นต้องรอนาน ${m.p99Ms} ms ขณะที่ค่าเฉลี่ย (Avg) ดูสวยแค่ ${m.avgMs} ms จนหลอกตา!`;

  const codeSnippet = isMetrics
    ? {
        language: 'bash' as const,
        caption: '4 Golden Signals บน Dashboard: แจ้งเตือนด้วย p95/p99 ไม่ใช่ Average',
        code: `# Latency:  p50 = 42ms | p95 = ${m.p95Ms}ms | p99 = ${m.p99Ms}ms (ALERT!)
# Traffic:  1,240 req/s
# Errors:   ${pct}.0% HTTP 504 on POST /pay
# Saturation: Payment worker pool 88% full`,
      }
    : isTrace
      ? {
          language: 'http' as const,
          caption: 'ส่งต่อ Correlation ID / W3C traceparent ข้ามทุกบริการ',
          code: `POST /internal/payment/charge HTTP/1.1
X-Request-ID: req_9f2a71c0
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
# ทุก Service ต้องรับ Header นี้แล้วแนบส่งต่อทั้งเวลาเรียก API อื่นและเวลาเขียน Log`,
        }
      : isLogs
        ? {
            language: 'json' as const,
            caption: 'Structured JSON Log ที่กรองหาได้ใน 2 วินาที (ห้ามใส่ข้อมูลลับ!)',
            code: `{
  "level": "error",
  "service": "payment-service",
  "request_id": "req_9f2a71c0",
  "order_id": "ord_8821",
  "duration_ms": 4120,
  "err_code": "BANK_GATEWAY_TIMEOUT"
}`,
          }
        : {
            language: 'ts' as const,
            caption: 'ทำไมค่าเฉลี่ยถึงหลอกตา: 98% เร็ว 42ms แต่ 2% ค้าง 4,200ms',
            code: `// ${100 - pct}% ของคำขอ = 42 ms, อีก ${pct}% = 4,200 ms
const average = (${100 - pct} * 42 + ${pct} * 4200) / 100; // = ${m.avgMs} ms (ดูเหมือนเร็ว!)
const p99 = 4200; // ลูกค้า 1 ใน ${Math.round(100 / pct)} คนต้องรอเกิน 4 วินาที!`,
          };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพจำลอง 3 เสาหลัก Observability: Logs, Metrics, Traces และ Correlation ID',
      nodes,
      links,
    },
    hud: [
      { label: 'เฉลี่ย Avg', value: `${m.avgMs} ms`, tone: m.avgHidesPain ? 'warn' : 'hit' },
      { label: 'p99 Latency', value: `${m.p99Ms} ms`, tone: 'fault' },
      { label: 'เสาที่ใช้งาน', value: m.pillarLabel, tone: 'flow' },
      { label: 'ตามรอยคำขอ', value: toggleOn ? `${m.tracedHops}/4 บริการ` : 'ขาดช่วง', tone: toggleOn ? 'hit' : 'fault' },
    ],
    captionTh,
    codeSnippet,
  };
}
