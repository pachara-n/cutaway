import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderProcessThreadStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '10. OS & Memory / บทที่ 3 จาก 5',
    titleTh: 'Process กับ Thread ต่างกันตรงไหน และ OS สลับงานยังไง',
    subtitleTh: 'เปรียบเทียบการแยกบ้าน (Process) กับอยู่บ้านเดียว (Thread) พร้อมดูต้นทุนสลับงานของ OS',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ช้าลง!',
    'Process',
    'ข้อดี',
    'Thread',
    'พังคู่',
    'สลับงาน',
    'ต้นทุน',
    'Thrash',
    'ตั้งค่า',
    'สรุป',
  ],
  legend: [
    { label: 'Process แยก RAM', color: '#2dd4bf' },
    { label: 'Heap แชร์ร่วมกัน', color: '#a78bfa' },
    { label: 'ต้นทุนสลับงาน', color: '#f59e0b' },
    { label: 'Thrashing ล้น', color: '#fb7185' },
  ],
  objectives: [
    { id: 'process-iso', labelTh: 'เข้าใจว่า Process แยก RAM ขาดกัน พังตัวเดียวไม่ลาม', unlockStep: 2 },
    { id: 'thread-share', labelTh: 'รู้ว่า Thread แชร์ Heap แต่แยก Stack จึงเบาและไว', unlockStep: 4 },
    { id: 'context-switch', labelTh: 'เห็นต้นทุน Context Switch และ CPU Cache Miss', unlockStep: 6 },
    { id: 'thrashing', labelTh: 'รู้ว่าเปิด Thread ล้นทำให้เกิด Thrashing ช้ากว่าเดิม', unlockStep: 7 },
    { id: 'sizing-rule', labelTh: 'เลือกจำนวน Thread แยก CPU-bound vs I/O-bound ได้', unlockStep: 8 },
  ],
  renderStep: renderProcessThreadStoryStep,
};

export default function ProcessThreadStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
