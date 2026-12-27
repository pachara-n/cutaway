import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateQueuePipeline, type QueueMode } from './logic';

const CONFIG: InteractiveDioramaConfig<QueueMode> = {
  meta: {
    breadcrumb: '7. สถาปัตยกรรมหลังบ้าน Cache และ Scaling / บทที่ 4 จาก 5',
    titleTh: 'Message Queue & Workers: At-Least-Once, Idempotency และ DLQ',
    subtitleTh: 'ใช้คิวกันกระแทกโหลด เข้าใจ ACK/Visibility Timeout, บังคับ Idempotent Consumer และแยก Poison Pill ลง DLQ',
    durationLabel: '10 นาที',
    engineLabel: 'Interactive 2.5D',
  },
  stepShortLabels: ['Sync ล่ม', 'Queue บัฟเฟอร์', 'At-Least-Once', 'DLQ', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ปลอดภัย / ผ่านปกติ', color: '#2dd4bf' },
    { label: 'คิวรอทำ / แยก DLQ', color: '#f59e0b' },
    { label: 'Timeout / ซ้ำ / วนพัง', color: '#fb7185' },
  ],
  modes: [
    { id: 'sync_overload', label: 'Sync (ไม่มีคิว)' },
    { id: 'queue_buffer', label: 'Queue + Workers' },
    { id: 'at_least_once_dup', label: 'At-Least-Once' },
    { id: 'dlq_poison_pill', label: 'Poison Pill & DLQ' },
  ],
  defaultMode: 'sync_overload',
  presetToMode: {
    sync_overload: { mode: 'sync_overload', slider: 800, toggle: true },
    queue_buffer: { mode: 'queue_buffer', slider: 800, toggle: true },
    at_least_once_dup: { mode: 'at_least_once_dup', slider: 800, toggle: false },
    dlq_poison_pill: { mode: 'dlq_poison_pill', slider: 800, toggle: true },
  },
  slider: {
    labelPrefix: 'โหลดกระแทก:',
    unit: 'req/s',
    min: 100,
    max: 2000,
    step: 100,
    defaultValue: 800,
  },
  toggle: {
    labelOff: 'ปิดเกราะ (Idempotency / DLQ)',
    labelOn: 'เปิดเกราะ (Idempotency / DLQ)',
    defaultOn: true,
  },
  simulate: simulateQueuePipeline,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
