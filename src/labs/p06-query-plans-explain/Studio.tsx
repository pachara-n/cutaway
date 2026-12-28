import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderQueryPlansStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '03. Databases & Storage / บทที่ 4 จาก 6',
    titleTh: 'อ่าน Query Plan (EXPLAIN) ให้เป็น: จับ Full Scan และ Sort',
    subtitleTh: 'เปิดดูแผนรันจริงด้วย EXPLAIN (ANALYZE, BUFFERS) เพื่อแก้คิวรีช้าอย่างตรงจุด',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'แค่เดา',
    'รันจริง',
    'SeqScan',
    'Ratio',
    'Indexจบ',
    'DiskSort',
    'แก้Sort',
    'Stats',
    'ANALYZE',
    'สรุป',
  ],
  legend: [
    { label: 'Index-Only / เร็ว', color: '#2dd4bf' },
    { label: 'เดา / เตือน', color: '#f59e0b' },
    { label: 'Seq Scan / Disk Sort', color: '#fb7185' },
  ],
  objectives: [
    { id: 'analyze-buffers', labelTh: 'รู้ความต่างระหว่าง EXPLAIN เฉยๆ กับ EXPLAIN (ANALYZE, BUFFERS)', unlockStep: 1 },
    { id: 'examined-ratio', labelTh: 'จับสัญญาณ Seq Scan และสัดส่วน Examined vs Returned ได้', unlockStep: 3 },
    { id: 'disk-sort', labelTh: 'เห็น External Merge Disk Sort และแก้ด้วย Composite Index', unlockStep: 6 },
    { id: 'stale-stats', labelTh: 'สังเกต Est vs Actual ต่างกันแล้วแก้ด้วยการรัน ANALYZE', unlockStep: 8 },
  ],
  renderStep: renderQueryPlansStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
