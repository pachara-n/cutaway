import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderIdorStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '05. Security / บทที่ 4 จาก 4',
    titleTh: 'IDOR & Broken Access Control: เปลี่ยนเลข ID ก็เห็นของคนอื่น',
    subtitleTh: 'ทำไมซ่อนปุ่มหน้าบ้านหรือใช้ UUID ยังไม่พอ ต้องเช็ก Ownership ฝั่งเซิร์ฟเวอร์และ Allowlist ฟิลด์เสมอ',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'แก้ ID',
    'AuthN/Z',
    'ซ่อนปุ่ม',
    'UUID',
    'Scoped',
    'MassAssg',
    'Allowlst',
    'Neg Test',
    'สรุป',
  ],
  legend: [
    { label: 'AuthZ ฝั่งเซิร์ฟเวอร์', color: '#2dd4bf' },
    { label: 'DTO Allowlist', color: '#8b5cf6' },
    { label: 'ไม่พอ (Obscurity)', color: '#f59e0b' },
    { label: 'ข้อมูลรั่ว / ยกระดับสิทธิ์', color: '#fb7185' },
  ],
  objectives: [
    { id: 'authz', labelTh: 'แยก AuthN (ตัวตน) กับ AuthZ (สิทธิ์เจ้าของข้อมูล) ได้ขาด', unlockStep: 1 },
    { id: 'obscurity', labelTh: 'รู้ว่าทำไมซ่อนปุ่มหน้าบ้านและ UUID ถึงแทน AuthZ ไม่ได้', unlockStep: 3 },
    { id: 'scoped', labelTh: 'ผูก ownerId จาก Session เป็น Scoped Query กัน IDOR', unlockStep: 4 },
    { id: 'mass-assign', labelTh: 'กัน Mass Assignment ด้วย DTO Allowlist แทน ...req.body', unlockStep: 6 },
    { id: 'neg-test', labelTh: 'เขียน Negative AuthZ Test ดักหลุดใน CI ทุก PR', unlockStep: 7 },
  ],
  renderStep: renderIdorStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
