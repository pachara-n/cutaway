import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTriageStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '06. Debugging & Traces / บทที่ 1 จาก 4',
    titleTh: 'ระบบพังขึ้นมา เช็กอะไรก่อน? กรอบไล่บั๊กแบบมีระบบ',
    subtitleTh: 'หยุดเดาสุ่ม แล้วใช้กรอบไล่บั๊ก 4 ขั้นจนชี้ต้นตอได้ไวและไม่ทำหลักฐานหาย',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'เว็บพัง',
    'ขอบเขต',
    'จัดด่วน',
    'ของใหม่',
    'จับเวลา',
    'ไล่สุ่ม',
    'ผ่าครึ่ง',
    'แยก DB',
    'หลักฐาน',
    'สรุป',
  ],
  legend: [
    { label: 'ปกติ / ตัดออกแล้ว', color: '#2dd4bf' },
    { label: 'กำลังเช็ก / หลักฐาน', color: '#f59e0b' },
    { label: 'การเปลี่ยนแปลงล่าสุด', color: '#8b5cf6' },
    { label: 'จุดพัง / ต้นตอ', color: '#fb7185' },
  ],
  objectives: [
    { id: 'blast', labelTh: 'แยกพังรายคนกับวงกว้างด้วย Blast Radius', unlockStep: 2 },
    { id: 'changes', labelTh: 'เช็ก What Changed และเทียบเวลา Deploy ล่าสุด', unlockStep: 4 },
    { id: 'binary', labelTh: 'ตัดชั้นระบบทีละครึ่งด้วย Binary Search', unlockStep: 6 },
    { id: 'isolate', labelTh: 'แยกปัญหา API ออกจาก Database ได้แม่นยำ', unlockStep: 7 },
    { id: 'evidence', labelTh: 'เก็บหลักฐาน 3 ชิ้นให้ครบก่อนสั่ง Restart', unlockStep: 8 },
  ],
  renderStep: renderTriageStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
