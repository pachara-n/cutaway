import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderEventLoopStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '10. OS & Memory / บทที่ 5 จาก 5',
    titleTh: 'Event Loop กับ Thread Pool รับ Request เยอะๆ ต่างกันยังไง',
    subtitleTh: 'เทียบข้อดี–ข้อเสียตอนรับงาน I/O 500 คน และดูว่าทำไมงาน CPU ชิ้นเดียวถึงค้างทั้งร้าน',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '1 เธรด',
    'EventLp',
    'Pool',
    'เทียบRAM',
    'ค้าง!',
    'async?',
    'Worker',
    'Queue',
    'เฝ้าLag',
    'สรุป',
  ],
  legend: [
    { label: 'Event Loop ลื่น', color: '#2dd4bf' },
    { label: 'I/O เบื้องหลัง', color: '#a78bfa' },
    { label: 'Thread Pool / รอ', color: '#f59e0b' },
    { label: 'CPU บล็อกทั้งร้าน', color: '#fb7185' },
  ],
  objectives: [
    { id: 'non-blocking', labelTh: 'อธิบายได้ว่า Event Loop ฝาก I/O ให้ OS ทำให้รับคนได้เป็นพัน', unlockStep: 1 },
    { id: 'compare-pool', labelTh: 'เทียบ RAM และคิวของ Event Loop vs Thread Pool ได้', unlockStep: 3 },
    { id: 'cpu-block', labelTh: 'ชี้จุดตายงาน CPU-bound และรู้ว่า async/await ไม่ช่วย', unlockStep: 5 },
    { id: 'worker-queue', labelTh: 'โยนงานหนักไป Worker Threads หรือ Background Queue', unlockStep: 7 },
    { id: 'el-lag', labelTh: 'เฝ้าระวังอาการคิวหลักตันด้วย Event Loop Lag', unlockStep: 8 },
  ],
  renderStep: renderEventLoopStoryStep,
};

export default function EventLoopPoolStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
