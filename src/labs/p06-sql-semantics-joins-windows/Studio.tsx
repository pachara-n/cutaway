import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderSqlSemanticsStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '03. Databases & Storage / บทที่ 2 จาก 6',
    titleTh: 'SQL Query Semantics: ลำดับรัน, กับดัก JOIN/NULL และ Windows',
    subtitleTh: 'จับบั๊ก SQL ที่คืนผลผิดเงียบๆ โดยไม่มี Error จากลำดับรันและค่า NULL',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'Alias',
    'ลำดับรัน',
    'ON/WHERE',
    'แถวหาย',
    'แก้ใน ON',
    'NULL คือ',
    'NOT IN',
    'EXISTS',
    'Window',
    'สรุป',
  ],
  legend: [
    { label: 'Safe SQL / ตรงเป๊ะ', color: '#2dd4bf' },
    { label: 'NULL / เงื่อนไข', color: '#f59e0b' },
    { label: 'จัดกลุ่ม / Window', color: '#8b5cf6' },
    { label: 'บั๊กเงียบ / แถวหาย', color: '#fb7185' },
  ],
  objectives: [
    { id: 'exec-order', labelTh: 'ไล่ลำดับรันจริง FROM/JOIN → WHERE → SELECT → ORDER BY ได้', unlockStep: 1 },
    { id: 'left-join', labelTh: 'ย้ายเงื่อนไขตารางขวาของ LEFT JOIN ไปไว้ใน ON ได้ถูกจุด', unlockStep: 4 },
    { id: 'null-safe', labelTh: 'เข้าใจ 3-Valued Logic และใช้ NOT EXISTS แทน NOT IN', unlockStep: 7 },
    { id: 'window-fn', labelTh: 'เลือกใช้ Window Function แทน GROUP BY เมื่อต้องการคงรายแถว', unlockStep: 8 },
  ],
  renderStep: renderSqlSemanticsStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
