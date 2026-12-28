import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderMemoryStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '10. OS & Memory / บทที่ 1 จาก 5',
    titleTh: 'Stack กับ Heap ต่างกันยังไง และหน่วยความจำทำงานยังไง',
    subtitleTh: 'ดูภาพ RAM 2 โซนให้ชัด และเข้าใจ Call by Sharing ว่าทำไมแก้ข้างในถึงกระทบตัวนอก',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'งงบั๊ก',
    '2 โซน',
    'Stack',
    'Heap',
    'ป้ายชี้',
    'แก้ไส้ใน',
    'สลับป้าย',
    'Shallow',
    'Stackล้น',
    'สรุป',
  ],
  legend: [
    { label: 'Stack (เร็ว/LIFO)', color: '#2dd4bf' },
    { label: 'Heap (Object ใหญ่)', color: '#a78bfa' },
    { label: 'ป้ายชี้ / แก้ค่า', color: '#f59e0b' },
    { label: 'บั๊ก / Overflow', color: '#fb7185' },
  ],
  objectives: [
    { id: 'two-zones', labelTh: 'แยกหน้าที่และอายุข้อมูลของ Stack กับ Heap ได้', unlockStep: 3 },
    { id: 'call-by-sharing', labelTh: 'เข้าใจ Call by Sharing ที่ส่งสำเนาป้ายชี้ 0x4A', unlockStep: 4 },
    { id: 'mutate-vs-reassign', labelTh: 'แยกผลของการแก้ property กับสั่ง = ก้อนใหม่', unlockStep: 6 },
    { id: 'shallow-copy', labelTh: 'ระวังกับดัก Shallow Copy ({ ...obj }) ชั้นในแชร์ก้อนเดิม', unlockStep: 7 },
    { id: 'stack-overflow', labelTh: 'รู้สาเหตุและวิธีแก้ Stack Overflow', unlockStep: 8 },
  ],
  renderStep: renderMemoryStoryStep,
};

export default function MemoryStackHeapStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
