import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderRaceStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '10. OS & Memory / บทที่ 4 จาก 5',
    titleTh: 'Concurrency & Race Condition: เมื่อ 2 คนกดถอนเงินพร้อมกัน',
    subtitleTh: 'ตามรอยจังหวะแทรกคิวที่ทำให้เงิน 1,000 ถูกถอน 1,600 และกันได้ 100% ด้วย Atomic Lock',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ต่างกัน',
    'รอดโชค',
    'ช่องว่าง',
    'แทรกคิว',
    'กดพร้อม',
    'ล็อกRAM',
    'Atomic',
    'RowLock',
    'เทสจริง',
    'สรุป',
  ],
  legend: [
    { label: 'เครื่อง A (ผ่าน)', color: '#2dd4bf' },
    { label: 'รอคิว / Row Lock', color: '#a78bfa' },
    { label: 'จังหวะเสี่ยง', color: '#f59e0b' },
    { label: 'Double-Spend', color: '#fb7185' },
  ],
  objectives: [
    { id: 'conc-vs-par', labelTh: 'แยก Concurrency (สลับงาน) กับ Parallelism ได้ชัด', unlockStep: 0 },
    { id: 'rcw-gap', labelTh: 'ชี้ช่องว่างของท่า Read → Check → Write ได้', unlockStep: 2 },
    { id: 'double-spend', labelTh: 'เห็นว่า T+0..T+2 เกิด Double-Spend และ Lost Update', unlockStep: 4 },
    { id: 'local-lock', labelTh: 'รู้ว่าล็อกใน RAM กันหลาย App Server ไม่ได้', unlockStep: 5 },
    { id: 'atomic-db', labelTh: 'ใช้ Atomic UPDATE หรือ Row Lock และเทสพร้อมกันจริง', unlockStep: 8 },
  ],
  renderStep: renderRaceStoryStep,
};

export default function RaceConditionStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
