import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateObservability, type ObsMode } from './logic';

const CONFIG: InteractiveDioramaConfig<ObsMode> = {
  meta: {
    breadcrumb: '08. การไล่บั๊ก Observability และ Production / บทที่ 3 จาก 4',
    titleTh: 'Logs, Metrics และ Distributed Traces (+ Correlation ID)',
    subtitleTh: 'แยกหน้าที่ 3 เสาหลัก Observability เข้าใจว่าทำไม p95/p99 สำคัญกว่า Average และใช้ Correlation ID ตามรอยคำขอข้ามบริการ',
    durationLabel: '10 นาที',
    engineLabel: 'Observability',
  },
  stepShortLabels: [
    'Metrics',
    'Traces',
    'Logs',
    'Avg vs p99',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ปกติ / ตามรอยครบ', color: '#2dd4bf' },
    { label: 'Logs & Metrics', color: '#f59e0b' },
    { label: 'คอขวด p99 / Trace ขาด', color: '#fb7185' },
  ],
  modes: [
    { id: 'metrics_alert', label: '1. Metrics' },
    { id: 'trace_waterfall', label: '2. Traces' },
    { id: 'structured_logs', label: '3. Logs' },
    { id: 'avg_vs_p99', label: 'Avg vs p99' },
  ],
  defaultMode: 'metrics_alert',
  presetToMode: {
    metrics_alert: { mode: 'metrics_alert', slider: 2, toggle: true },
    trace_waterfall: { mode: 'trace_waterfall', slider: 2, toggle: true },
    structured_logs: { mode: 'structured_logs', slider: 2, toggle: true },
    avg_vs_p99: { mode: 'avg_vs_p99', slider: 2, toggle: true },
  },
  slider: {
    labelPrefix: 'คำขอช้า',
    unit: '%',
    min: 1,
    max: 20,
    step: 1,
    defaultValue: 2,
  },
  toggle: {
    labelOff: 'Correlation ID: ปิด',
    labelOn: 'Correlation ID: เปิด',
    defaultOn: true,
  },
  simulate: simulateObservability,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
