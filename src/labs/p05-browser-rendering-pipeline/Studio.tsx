import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderRenderingPipelineStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '04. Frontend & Browser / บทที่ 1 จาก 3',
    titleTh: 'Browser Rendering Pipeline: กว่าจะได้พิกเซล (Reflow/Paint)',
    subtitleTh: 'ดู 5 ขั้นวาดหน้าจอของเบราว์เซอร์ และเหตุผลที่ transform ลื่นกว่า top/width',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'งบเฟรม',
    'DOM+CSS',
    'Layout',
    'Paint',
    'GPU',
    'top/w',
    'แปลง',
    'Thrash',
    'Batch',
    'สรุป',
  ],
  legend: [
    { label: 'GPU เร็ว', color: '#10b981' },
    { label: 'Paint', color: '#38bdf8' },
    { label: 'Layout หนัก', color: '#f59e0b' },
    { label: 'เฟรมหลุด/Thrash', color: '#fb7185' },
  ],
  objectives: [
    { id: 'budget', labelTh: 'จำงบเฟรม 16.6 ms (60Hz) และ 8.3 ms (120Hz)', unlockStep: 0 },
    { id: 'order', labelTh: 'ไล่ลำดับ DOM+CSSOM → Layout → Paint → Composite', unlockStep: 4 },
    { id: 'gpu', labelTh: 'รู้ว่าทำไม transform/opacity ข้ามไปจบที่ GPU', unlockStep: 6 },
    { id: 'thrash', labelTh: 'แก้ Layout Thrashing ด้วย Batch Read ก่อน Write', unlockStep: 8 },
  ],
  renderStep: renderRenderingPipelineStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
