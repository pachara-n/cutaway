import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderHydrationStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '04. Frontend & Browser / บทที่ 3 จาก 3',
    titleTh: 'CSR, SSR, SSG และ Hydration: เลือกท่าเรนเดอร์ให้เหมาะกับงาน',
    subtitleTh: 'เทียบ TTFB, FCP, TTI พร้อมเข้าใจ Hydration Gap, Islands และ Mismatch',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '2 อาการ',
    '3 ค่า',
    'CSR',
    'SSR',
    'Gap',
    'SSG',
    'Islands',
    'ไม่ตรง',
    'วิธีแก้',
    'สรุป',
  ],
  legend: [
    { label: 'ส่งไว CDN/SSG', color: '#10b981' },
    { label: 'SSR / HTML', color: '#38bdf8' },
    { label: 'Islands JS น้อย', color: '#8b5cf6' },
    { label: 'Gap / Mismatch', color: '#fb7185' },
  ],
  objectives: [
    { id: 'metrics', labelTh: 'แยกความต่างระหว่าง TTFB, FCP และ TTI ได้', unlockStep: 1 },
    { id: 'modes', labelTh: 'เลือกใช้ CSR, SSR, SSG ให้ตรงลักษณะงาน', unlockStep: 5 },
    { id: 'gap', labelTh: 'เข้าใจ Hydration Gap และวิธีลดด้วย Islands', unlockStep: 6 },
    { id: 'mismatch', labelTh: 'ป้องกัน Hydration Mismatch ได้ถูกจุด', unlockStep: 8 },
  ],
  renderStep: renderHydrationStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
