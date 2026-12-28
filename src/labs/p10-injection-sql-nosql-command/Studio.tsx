import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderInjectionStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '05. Security / บทที่ 2 จาก 4',
    titleTh: 'SQL, NoSQL & Command Injection: ทำไมข้อมูลกลายเป็นคำสั่ง',
    subtitleTh: 'ดูชัดๆ ว่าทำไมข้อมูลผู้ใช้ไปเปลี่ยนคำสั่งได้ พร้อมวิธีแยก Code กับ Data ให้ขาดทั้ง 3 โลก',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ต่อสตริง',
    'Quote',
    'ต้นตอ',
    'ลบคำพัง',
    '$1',
    'ORDER BY',
    'NoSQL',
    'Schema',
    'execFile',
    'สรุป',
  ],
  legend: [
    { label: 'แยก Code/Data', color: '#2dd4bf' },
    { label: 'Allowlist / Map', color: '#8b5cf6' },
    { label: 'เสี่ยงต่อสตริง', color: '#f59e0b' },
    { label: 'โดนแทรกแซง!', color: '#fb7185' },
  ],
  objectives: [
    { id: 'sqli-root', labelTh: 'เห็นภาพตอนข้อมูลปะปนจนเปลี่ยนโครงสร้างคำสั่ง SQL', unlockStep: 2 },
    { id: 'no-blocklist', labelTh: 'เข้าใจว่าทำไม Blocklist ลบคำต้องห้ามถึงเอาไม่อยู่', unlockStep: 3 },
    { id: 'param-allowlist', labelTh: 'ใช้ $1 สำหรับค่าข้อมูล และ Allowlist สำหรับ ORDER BY', unlockStep: 5 },
    { id: 'nosql-schema', labelTh: 'กัน NoSQL Operator ($ne) ด้วย Schema Validation', unlockStep: 7 },
    { id: 'execfile', labelTh: 'เปลี่ยนจาก exec() เป็น execFile([], { shell: false })', unlockStep: 8 },
  ],
  renderStep: renderInjectionStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
