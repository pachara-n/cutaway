import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderBinarySearchStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '12. Algorithm Patterns / บทที่ 3 จาก 3',
    titleTh: 'Binary Search และเทคนิคตัดครึ่งพื้นที่คำตอบ',
    subtitleTh: 'จับแก่น Monotonic Predicate เพื่อตัดครึ่ง O(log n) พร้อมสูตรกัน Infinite Loop',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ไล่หาช้า',
    'F→T',
    'Lower',
    'Answer',
    'Safe mid',
    'ค้างลูป',
    'floor',
    'เคสขอบ',
    'สรุป',
  ],
  legend: [
    { label: 'พื้นที่ค้นหา', color: '#2dd4bf' },
    { label: 'ตัดครึ่ง / On Answer', color: '#a78bfa' },
    { label: 'ช้า / ค้างลูป', color: '#fb7185' },
  ],
  objectives: [
    { id: 'monotonic', labelTh: 'มองเป็นจุดเปลี่ยน F..F → T..T และหา Lower/Upper Bound', unlockStep: 2 },
    { id: 'answer', labelTh: 'ประยุกต์ Binary Search on Answer และเข้าใจ git bisect', unlockStep: 3 },
    { id: 'overflow', labelTh: 'ใช้ lo + (hi - lo) / 2 กัน Integer Overflow', unlockStep: 4 },
    { id: 'no-loop', labelTh: 'จับคู่ floor/ceil ให้ถูกเพื่อกัน Infinite Loop', unlockStep: 6 },
  ],
  renderStep: renderBinarySearchStoryStep,
};

export default function BinarySearchStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
