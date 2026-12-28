import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderDbParadigmsStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '03. Databases & Storage / บทที่ 1 จาก 6',
    titleTh: 'Relational, Document, Key-Value และ Columnar เลือกยังไง',
    subtitleTh: 'ดูวิธีวางข้อมูลบนดิสก์เพื่อเลือกฐานข้อมูลให้ตรงงานจริง แทนการเดาตามเทรนด์',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'โจทย์',
    'เก็บแถว',
    'SQL หลัก',
    'JSON Doc',
    'KV RAM',
    'Columnar',
    'เทียบ',
    'เลือกผิด',
    'ใช้ผสม',
    'สรุป',
  ],
  legend: [
    { label: 'ตรงงาน / เร็ว', color: '#2dd4bf' },
    { label: 'JSON / เตือน', color: '#f59e0b' },
    { label: 'OLAP สรุปยอด', color: '#8b5cf6' },
    { label: 'เลือกผิดงาน', color: '#fb7185' },
  ],
  objectives: [
    { id: 'access-pattern', labelTh: 'เข้าใจว่าความเร็ว DB มาจากวิธีวางข้อมูลบนดิสก์', unlockStep: 1 },
    { id: 'sql-default', labelTh: 'รู้ว่าทำไม Relational (SQL) คือตัวตั้งต้นของงานธุรกรรม', unlockStep: 2 },
    { id: 'doc-kv', labelTh: 'แยกงานที่เหมาะกับ Document DB และ Key-Value Store ได้', unlockStep: 4 },
    { id: 'olap-columnar', labelTh: 'เข้าใจว่าทำไม Columnar DB รวมยอดร้อยล้านแถวเร็วกว่า Row DB', unlockStep: 6 },
    { id: 'polyglot', labelTh: 'เลือกผสมหลาย DB ให้ตรง Access Pattern ได้', unlockStep: 8 },
  ],
  renderStep: renderDbParadigmsStoryStep,
};

export default function DbParadigmsStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
