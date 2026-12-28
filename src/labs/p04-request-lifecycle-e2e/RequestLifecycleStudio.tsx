import type { BaseStudioProps } from '@/lib/studioTypes';
import { GuidedStoryStudio, type GuidedStoryConfig } from '@/components/diorama/GuidedStoryStudio';
import { renderRequestLifecycleStory } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '00. Foundations / บทที่ 1 จาก 3',
    titleTh: 'พิมพ์ชื่อเว็บแล้วกด Enter เกิดอะไรขึ้นบ้าง?',
    subtitleTh: 'ตามรอย 1 คลิกผ่าน DNS, HTTPS, Web Server และ Database พร้อมจำรหัส Error ยอดฮิต',
    durationLabel: '8 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: ['กด Enter', 'DNS', 'จำ IP', 'TCP', 'HTTPS', 'ดึง DB', 'วาดจอ', '502', '504', 'สรุป'],
  legend: [
    { label: 'คำขอ', color: '#f59e0b' },
    { label: 'คำตอบ', color: '#2dd4bf' },
    { label: 'พัง / ช้า', color: '#fb7185' },
  ],
  objectives: [
    { id: 'dns-ip', labelTh: 'รู้หน้าที่ DNS ในการแปลงชื่อเว็บเป็นเลข IP', unlockStep: 2 },
    { id: 'tcp-tls', labelTh: 'เข้าใจทำไมต้องต่อสาย TCP และเข้ารหัส HTTPS', unlockStep: 4 },
    { id: 'fetch-render', labelTh: 'ไล่เส้นทาง Server → Database → วาดหน้าเว็บได้', unlockStep: 6 },
    { id: 'err-codes', labelTh: 'แยกอาการ NXDOMAIN, 502 และ 504 ได้ทันที', unlockStep: 8 },
  ],
  renderStep: renderRequestLifecycleStory,
};

export default function RequestLifecycleStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
