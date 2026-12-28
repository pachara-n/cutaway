import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderBigOStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '11. Data Structures / บทที่ 1 จาก 4',
    titleTh: 'Big-O แบบเห็นภาพ: ทำไม O(n²) ถึงพังเวลาข้อมูลโต',
    subtitleTh: 'ดูอัตราการโตของงานเมื่อข้อมูลขยาย และใช้ Hash Set หั่นเวลาจาก O(n²) เหลือ O(n)',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'เทสเล็ก',
    'ของจริง',
    'ลูปซ่อน',
    'Big-O',
    'O(1)',
    'log n',
    'Hash Set',
    'Amort',
    'ลอง 20k',
    'สรุป',
  ],
  legend: [
    { label: 'เร็วทันใจ', color: '#2dd4bf' },
    { label: 'แลก RAM (Set)', color: '#a78bfa' },
    { label: 'งานระเบิด', color: '#fb7185' },
  ],
  objectives: [
    { id: 'growth', labelTh: 'เข้าใจว่า Big-O วัดอัตราการโตของงานเมื่อ N ใหญ่ขึ้น', unlockStep: 3 },
    { id: 'hidden', labelTh: 'จับ Hidden Loop ใน .includes() / .find() ได้', unlockStep: 2 },
    { id: 'fast-classes', labelTh: 'แยก O(1) กับ O(log n) ออกจาก O(n²) ได้ชัดเจน', unlockStep: 5 },
    { id: 'tradeoff', labelTh: 'ใช้ Hash Set แลก RAM เพื่อลด O(n²) เหลือ O(n)', unlockStep: 6 },
  ],
  renderStep: renderBigOStoryStep,
};

export default function BigOStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
