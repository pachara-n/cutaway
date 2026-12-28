import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderEventLoopStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '04. Frontend & Browser / บทที่ 2 จาก 3',
    titleTh: 'Browser Event Loop: Microtask, rAF, Macrotask และเว็บค้าง',
    subtitleTh: 'ไล่ลำดับคิวใน 1 รอบ พร้อมเข้าใจว่าทำไมห่อ Promise ถึงไม่ช่วยให้เว็บหายค้าง',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '1 สาย',
    'ค้าง!',
    'Stack',
    'Micro',
    'rAF',
    'Macro',
    'วนไม่จบ',
    'แบ่งงาน',
    'vs Node',
    'สรุป',
  ],
  legend: [
    { label: 'Call Stack', color: '#38bdf8' },
    { label: 'Microtask ก่อนเสมอ', color: '#f59e0b' },
    { label: 'rAF + Render', color: '#10b981' },
    { label: 'Macrotask / Starve', color: '#a78bfa' },
  ],
  objectives: [
    { id: 'order', labelTh: 'ไล่ลำดับ Sync → Microtask → rAF → Macrotask ได้', unlockStep: 5 },
    { id: 'starve', labelTh: 'เข้าใจอาการ Microtask Starvation', unlockStep: 6 },
    { id: 'yield', labelTh: 'แก้ Long Task (>50ms) ด้วย Chunk/Yield หรือ Worker', unlockStep: 7 },
    { id: 'node', labelTh: 'รู้จุดต่าง Browser Event Loop vs Node.js libuv', unlockStep: 8 },
  ],
  renderStep: renderEventLoopStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
