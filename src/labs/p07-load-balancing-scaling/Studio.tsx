import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderLoadBalancingStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '02. Backend & Scaling / บทที่ 5 จาก 5',
    titleTh: 'Load Balancing, Stateless Services และขยายระบบแนวนอน',
    subtitleTh: 'ทำไมการเพิ่มหลายเครื่องหลัง Load Balancer ถึงต้องย้าย Session ไฟล์ และ Cron ออกให้หมด',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'Scale Up',
    'SPOF',
    'ใส่ LB',
    'หลุด401',
    '404/ซ้ำ',
    'Sticky',
    'ไร้State',
    '/readyz',
    'SIGTERM',
    'สรุป',
  ],
  legend: [
    { label: 'Load Balancer', color: '#38bdf8' },
    { label: 'Stateless / Healthy', color: '#2dd4bf' },
    { label: 'ทางลัด / เตือน', color: '#f59e0b' },
    { label: 'SPOF / State พัง', color: '#fb7185' },
  ],
  objectives: [
    { id: 'scale-up-spof', labelTh: 'เห็นขีดจำกัดของ Scale Up และความเสี่ยง SPOF', unlockStep: 1 },
    { id: 'three-traps', labelTh: 'รู้จัก 3 กับดัก Stateful: Session, Disk, Cron', unlockStep: 4 },
    { id: 'stateless', labelTh: 'ย้าย State ไป Redis, S3 และ Scheduler กลาง', unlockStep: 6 },
    { id: 'readyz', labelTh: 'ใช้ /readyz ทำ Auto-Failover เมื่อเครื่องพัง', unlockStep: 7 },
    { id: 'sigterm', labelTh: 'ทำ Graceful Shutdown (SIGTERM) กัน 502 ตอน Deploy', unlockStep: 8 },
  ],
  renderStep: renderLoadBalancingStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
