import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateTraceWaterfall, type TraceWaterfallMode } from './logic';

const CONFIG: InteractiveDioramaConfig<TraceWaterfallMode> = {
  meta: {
    breadcrumb: '08. การไล่บั๊ก Observability และ Production / บทที่ 2 จาก 4',
    titleTh: 'แกะ Stack Trace และ Network Waterfall ให้เจอต้นตอใน 2 นาที',
    subtitleTh: 'แยกให้ออกในพริบตาว่าปัญหาอยู่ที่บรรทัดไหนของโค้ด หรือติดคอขวดช่วง Queueing, DNS/TLS, TTFB หรือ Download',
    durationLabel: '10 นาที',
    engineLabel: 'Diagnostics',
  },
  stepShortLabels: [
    'Stack Trace',
    'DNS & TLS',
    'TTFB ช้า',
    'Queue & โหลด',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ปกติ / ข้ามได้', color: '#2dd4bf' },
    { label: 'ช่วงเครือข่าย / Edge', color: '#f59e0b' },
    { label: 'คอขวดหรือจุดพังหลัก', color: '#fb7185' },
  ],
  modes: [
    { id: 'stack_trace', label: 'Stack Trace' },
    { id: 'wf_dns_tls', label: 'ช้า DNS/TLS' },
    { id: 'wf_ttfb', label: 'ช้า TTFB' },
    { id: 'wf_queue_dl', label: 'คิว / ไฟล์ใหญ่' },
  ],
  defaultMode: 'stack_trace',
  presetToMode: {
    stack_trace: { mode: 'stack_trace', slider: 400, toggle: true },
    wf_dns_tls: { mode: 'wf_dns_tls', slider: 400, toggle: false },
    wf_ttfb: { mode: 'wf_ttfb', slider: 400, toggle: true },
    wf_queue_dl: { mode: 'wf_queue_dl', slider: 1400, toggle: false },
  },
  slider: {
    labelPrefix: 'ขนาดไฟล์',
    unit: 'KB',
    min: 50,
    max: 2000,
    step: 50,
    defaultValue: 400,
  },
  toggle: {
    labelOff: 'รวม Library / H1',
    labelOn: 'ข้าม Library / H2',
    defaultOn: true,
  },
  simulate: simulateTraceWaterfall,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
