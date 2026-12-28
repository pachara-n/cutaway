import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderIncidentStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '06. Debugging & Traces / บทที่ 4 จาก 4',
    titleTh: 'ดับไฟก่อนหาสาเหตุ: Rollback และลำดับรับมือ Incident',
    subtitleTh: 'หยุดผลกระทบให้ไวด้วย Kill Switch หรือ Rollback ก่อนค่อยสืบต้นตอและทำ Postmortem',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ล่ม 38%',
    'แก้สด',
    'ดับก่อน',
    'ปิด Flag',
    'Rollback',
    'เช็ก DB',
    'Snapshot',
    'ยืนยัน',
    'บทเรียน',
    'สรุป',
  ],
  legend: [
    { label: 'ระบบฟื้น / ปลอดภัย', color: '#2dd4bf' },
    { label: 'Kill Switch / จุดเช็ก', color: '#f59e0b' },
    { label: 'Snapshot / Postmortem', color: '#8b5cf6' },
    { label: 'เหตุล่ม / เสี่ยงพังซ้ำ', color: '#fb7185' },
  ],
  objectives: [
    { id: 'mitigate', labelTh: 'ยึดหลัก Mitigate First แทนการเขียน Hotfix สด', unlockStep: 2 },
    { id: 'flag', labelTh: 'เลือกปิด Kill Switch ก่อนเป็นท่าดับไฟที่ไวสุด', unlockStep: 3 },
    { id: 'rollback', labelTh: 'Rollback กลับเวอร์ชันเดิมพร้อมเช็ก DB Schema', unlockStep: 5 },
    { id: 'snapshot', labelTh: 'เก็บ Snapshot หลักฐานสั้นๆ ก่อนกู้ระบบ', unlockStep: 6 },
    { id: 'postmortem', labelTh: 'ยืนยันระบบฟื้นและทำ Blameless Postmortem', unlockStep: 8 },
  ],
  renderStep: renderIncidentStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
