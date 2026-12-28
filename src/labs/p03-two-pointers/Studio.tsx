import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTwoPointersStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '12. Algorithm Patterns / บทที่ 1 จาก 3',
    titleTh: 'Two Pointers: ลดลูปซ้อน O(n²) เหลือรอบเดียวด้วยตัวชี้สองฝั่ง',
    subtitleTh: 'ใช้ Invariant ตัดพื้นที่คำตอบทิ้งทั้งแถว ทั้งแบบวิ่งสวนและ Fast-Slow ด้วย RAM แค่ O(1)',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ลูปซ้อน',
    'วิ่งสวน',
    'ตัดแถว',
    'ไม่เรียง',
    'HashMap',
    '1×/2×',
    'Cycle',
    'In-place',
    'สรุป',
  ],
  legend: [
    { label: 'Pointer ซ้าย / Slow', color: '#2dd4bf' },
    { label: 'Pointer ขวา / Fast', color: '#f59e0b' },
    { label: 'ผิดเงื่อนไข / ช้า', color: '#fb7185' },
  ],
  objectives: [
    { id: 'invariant', labelTh: 'อธิบายเหตุผลที่ขยับ L หรือ R แล้วไม่พลาดคำตอบ', unlockStep: 2 },
    { id: 'unsorted', labelTh: 'รู้ข้อจำกัดข้อมูลไม่เรียงและเลือก HashMap แทนได้', unlockStep: 4 },
    { id: 'fast-slow', labelTh: 'เข้าใจ Fast-Slow (1× vs 2×) ตรวจ Cycle ใน O(1) RAM', unlockStep: 6 },
    { id: 'in-place', labelTh: 'รู้จัก Read/Write Pointers แก้ Array แบบ In-place', unlockStep: 7 },
  ],
  renderStep: renderTwoPointersStoryStep,
};

export default function TwoPointersStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
