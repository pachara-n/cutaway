import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulatePooling, type PoolingMode } from './logic';

const CONFIG: InteractiveDioramaConfig<PoolingMode> = {
  meta: {
    breadcrumb: '06. ฐานข้อมูลและกลไกเก็บข้อมูล / บทที่ 6 จาก 6',
    titleTh: 'N+1 Query และ Connection Pooling: สองคอขวดยอดฮิตฝั่ง DB',
    subtitleTh: 'จับอาการ N+1 Query ที่ซ่อนใน ORM และดูว่าทำไมเปิด Connection Pool ใหญ่เกินกำลังเครื่องถึงทำให้ฐานข้อมูลช้าลง',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: [
    'ปัญหา N+1',
    'Batch & JOIN',
    'Pool คิวล้น',
    'Pool ใหญ่เกิน',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ท่อปกติ / รวบคิวรี', color: '#2dd4bf' },
    { label: 'รอคิว / โหลดสูง', color: '#f59e0b' },
    { label: 'คอขวด / Thrashing', color: '#fb7185' },
  ],
  modes: [
    { id: 'n_plus_one', label: 'N+1 Loop' },
    { id: 'batched_join', label: 'Batch / JOIN' },
    { id: 'pool_starved', label: 'Pool คิวล้น' },
    { id: 'pool_oversized', label: 'Pool ใหญ่เกิน' },
  ],
  defaultMode: 'n_plus_one',
  presetToMode: {
    n_plus_one: { mode: 'n_plus_one', slider: 60, toggle: false },
    batched_join: { mode: 'batched_join', slider: 60, toggle: false },
    pool_starved: { mode: 'pool_starved', slider: 100, toggle: false },
    pool_oversized: { mode: 'pool_oversized', slider: 150, toggle: false },
  },
  slider: {
    labelPrefix: 'รายการ (N)',
    min: 10,
    max: 200,
    step: 10,
    defaultValue: 60,
  },
  toggle: {
    labelOff: 'PgBouncer: ปิด',
    labelOn: 'PgBouncer: เปิด',
    defaultOn: false,
  },
  simulate: simulatePooling,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
