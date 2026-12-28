import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderQueueStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '02. Backend & Scaling / บทที่ 4 จาก 5',
    titleTh: 'Message Queue & Workers: At-Least-Once, Idempotency และ DLQ',
    subtitleTh: 'แยกงานช้าออกนอก API ให้ตอบไว รับมืองานส่งซ้ำ และกันงานเสียขวางคิว',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '504 ล่ม',
    'รอช้า',
    'ใส่คิว',
    'ACK',
    'ส่งซ้ำ',
    'กันซ้ำ',
    'งานเสีย',
    'DLQ',
    'คิวบวม',
    'สรุป',
  ],
  legend: [
    { label: 'คิว / บัฟเฟอร์', color: '#f59e0b' },
    { label: 'ปลอดภัย / ผ่าน', color: '#2dd4bf' },
    { label: 'งานเสร็จ / DB', color: '#34d399' },
    { label: 'Timeout / ซ้ำ / เสีย', color: '#fb7185' },
  ],
  objectives: [
    { id: 'load-level', labelTh: 'แยกงานช้าไป Queue + Worker เพื่อทำ Load Leveling', unlockStep: 2 },
    { id: 'ack-vis', labelTh: 'เข้าใจ ACK หลังทำเสร็จ และ Visibility Timeout', unlockStep: 3 },
    { id: 'idem-consumer', labelTh: 'กันงานซ้ำจาก At-Least-Once ด้วย UNIQUE(event_id)', unlockStep: 5 },
    { id: 'dlq-guard', labelTh: 'แยก Poison Pill ลง DLQ พร้อม Alert และ Replay', unlockStep: 7 },
    { id: 'backpressure', labelTh: 'เฝ้าดู Queue Age เพื่อรับมือ Backpressure', unlockStep: 8 },
  ],
  renderStep: renderQueueStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
