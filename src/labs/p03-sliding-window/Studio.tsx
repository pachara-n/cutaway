import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderSlidingWindowStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '12. Algorithm Patterns / บทที่ 2 จาก 3',
    titleTh: 'Sliding Window: เลื่อนกรอบคำนวณช่วงข้อมูลโดยไม่ต้องนับใหม่',
    subtitleTh: 'ขยายขวา-หดซ้ายเพื่อนำผลเดิมมาใช้ต่อใน O(n) และรู้ทันกับดักเลขติดลบ',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'นับซ้ำ',
    'คงที่',
    'ยืด-หด',
    'คู่ Map',
    '≤ 2n',
    'เลขลบ',
    'Prefix',
    'เลือกใช้',
    'สรุป',
  ],
  legend: [
    { label: 'ขยายขวา (R)', color: '#2dd4bf' },
    { label: 'หดซ้าย (L)', color: '#f59e0b' },
    { label: 'ช้า / เลขลบพัง', color: '#fb7185' },
  ],
  objectives: [
    { id: 'reuse', labelTh: 'นำสถานะกรอบเดิมมาใช้ต่อ (+R, −L) ใน O(1)', unlockStep: 1 },
    { id: 'amortized', labelTh: 'พิสูจน์ได้ว่า while ซ้อนใน for ยังเป็น ≤ 2n = O(n)', unlockStep: 4 },
    { id: 'negative', labelTh: 'อธิบายได้ว่าทำไมเลขติดลบถึงทำให้ Variable Sum พัง', unlockStep: 5 },
    { id: 'prefix-fix', labelTh: 'สลับไปใช้ Prefix Sum + HashMap เมื่อมีค่าลบ', unlockStep: 6 },
  ],
  renderStep: renderSlidingWindowStoryStep,
};

export default function SlidingWindowStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
