import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderCachingStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '7. สถาปัตยกรรมหลังบ้าน Cache และ Scaling / บทที่ 3 จาก 5',
    titleTh: 'Caching Strategies, Invalidation และกัน Cache Stampede',
    subtitleTh: 'เก็บคำตอบที่คนถามบ่อยไว้ใน RAM เพื่อไม่ให้ Database รับโหลดเกินจำเป็น',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'DB ล่ม',
    'อ่านซ้ำ',
    'Cache',
    'Hit Rate',
    'ของเก่า',
    'DEL',
    'TTL',
    'แห่เข้า',
    '1 Query',
    'Jitter',
    'ID มั่ว',
    'สรุป',
  ],
  legend: [
    { label: 'คำขอ', color: '#f59e0b' },
    { label: 'คำตอบเร็ว', color: '#2dd4bf' },
    { label: 'เติม Cache', color: '#8b5cf6' },
    { label: 'ปัญหา', color: '#fb7185' },
  ],
  objectives: [
    { id: 'why-cache', labelTh: 'เข้าใจว่าทำไมการอ่านซ้ำถึงทำให้ DB พัง', unlockStep: 1 },
    { id: 'cache-aside', labelTh: 'รู้ขั้นตอน Cache-Aside และความสำคัญของ Hit Rate', unlockStep: 3 },
    { id: 'invalidation', labelTh: 'แก้ข้อมูลเก่าค้างด้วย Write DB → DEL + TTL', unlockStep: 6 },
    { id: 'stampede', labelTh: 'กัน Stampede ด้วย Singleflight และ Avalanche ด้วย Jitter', unlockStep: 9 },
    { id: 'penetration', labelTh: 'ดักคำขอ ID มั่วด้วย Negative Cache / Bloom Filter', unlockStep: 10 },
  ],
  renderStep: renderCachingStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
