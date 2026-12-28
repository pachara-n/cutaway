import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderPoolingStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '03. Databases & Storage / บทที่ 6 จาก 6',
    titleTh: 'N+1 Query และ Connection Pooling: สองคอขวดยอดฮิตฝั่ง DB',
    subtitleTh: 'จับอาการ N+1 ที่ซ่อนใน ORM และคุมขนาด Connection Pool ให้ DB ไม่สำลักตอนโหลดสูง',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '61 Query',
    'N+1 ซ่อน',
    'Batch IN',
    'เปิดท่อ',
    'Pool',
    'ท่อตัน',
    'Poolใหญ่',
    'หลาย Pod',
    'PgBounce',
    'สรุป',
  ],
  legend: [
    { label: 'Batch / PgBouncer', color: '#2dd4bf' },
    { label: 'รอ API / Load', color: '#f59e0b' },
    { label: 'N+1 / Thrashing', color: '#fb7185' },
  ],
  objectives: [
    { id: 'kill-n-plus-one', labelTh: 'มองออกและแก้ N+1 Query ด้วย Batch IN หรือ JOIN', unlockStep: 2 },
    { id: 'pool-starve', labelTh: 'รู้หน้าที่ของ Connection Pool และข้อห้ามไม่ให้ถือท่อรอ API นอก', unlockStep: 5 },
    { id: 'oversize-pool', labelTh: 'เข้าใจว่าทำไมเปิด Pool ใหญ่เกิน CPU Core ถึงยิ่งช้าลง', unlockStep: 6 },
    { id: 'pgbouncer', labelTh: 'ใช้สูตร Pods × Pool และ PgBouncer สเกลหลาย Pod ได้', unlockStep: 8 },
  ],
  renderStep: renderPoolingStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
