import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderAcidIsolationStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '03. Databases & Storage / บทที่ 5 จาก 6',
    titleTh: 'ACID, MVCC และ Isolation Levels: ป้องกันข้อมูลเพี้ยน',
    subtitleTh: 'รู้ว่าทำไมห่อ Transaction แล้วเงินยังหาย พร้อมวิธีปิด Write Skew บนระบบจริง',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'เงินหาย',
    'ACID',
    'ReadCom',
    'MVCC',
    'PG/MySQL',
    'Skew',
    'Atomic',
    'FOR UPD',
    'SSI',
    'สรุป',
  ],
  legend: [
    { label: 'ปลอดภัย / Lock', color: '#2dd4bf' },
    { label: 'Snapshot / เตือน', color: '#f59e0b' },
    { label: 'Retry / SSI', color: '#8b5cf6' },
    { label: 'Lost Update / Skew', color: '#fb7185' },
  ],
  objectives: [
    { id: 'acid-not-serial', labelTh: 'เข้าใจว่า Transaction ค่าเริ่มต้นไม่ได้กัน Race Condition ทั้งหมด', unlockStep: 2 },
    { id: 'mvcc-diff', labelTh: 'อธิบายกลไก MVCC และความต่างค่าเริ่มต้นของ Postgres vs MySQL', unlockStep: 4 },
    { id: 'write-skew', labelTh: 'จับกับดัก Write Skew ที่ Repeatable Read ยังกันไม่อยู่', unlockStep: 5 },
    { id: 'fix-choices', labelTh: 'เลือกใช้ Atomic Update, FOR UPDATE หรือ SERIALIZABLE + Retry ได้', unlockStep: 8 },
  ],
  renderStep: renderAcidIsolationStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
