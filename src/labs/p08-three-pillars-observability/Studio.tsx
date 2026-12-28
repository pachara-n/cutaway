import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderObservabilityStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '06. Debugging & Traces / บทที่ 3 จาก 4',
    titleTh: 'Logs, Metrics และ Distributed Traces (+ Correlation ID)',
    subtitleTh: 'ร้อย 3 เสาหลักเป็นลำดับการสืบสวน What → Where → Why พร้อมดู p95/p99 แทนค่าเฉลี่ย',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'จม Log',
    'Metrics',
    '4 ค่า',
    'Avg ลวง',
    'ดู p99',
    'Traces',
    'Trace ID',
    'JSON Log',
    'กันรั่ว',
    'สรุป',
  ],
  legend: [
    { label: 'Logs & ปกติ', color: '#2dd4bf' },
    { label: 'Metrics / แจ้งเตือน', color: '#f59e0b' },
    { label: 'Traces / Correlation ID', color: '#8b5cf6' },
    { label: 'คอขวด p99 / ข้อมูลรั่ว', color: '#fb7185' },
  ],
  objectives: [
    { id: 'metrics', labelTh: 'ใช้ Metrics และ 4 Golden Signals เฝ้าอาการระบบ', unlockStep: 2 },
    { id: 'tail', labelTh: 'เข้าใจว่าทำไม p95/p99 สำคัญกว่า Average', unlockStep: 4 },
    { id: 'traces', labelTh: 'ใช้ Traces และ Correlation ID ตามรอยข้ามบริการ', unlockStep: 6 },
    { id: 'logs', labelTh: 'เขียน Structured JSON Logs ให้ค้นเจอไว', unlockStep: 7 },
    { id: 'hygiene', labelTh: 'ไม่ Log ข้อมูลลับและไม่ยัด ID ลง Metric Label', unlockStep: 8 },
  ],
  renderStep: renderObservabilityStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
