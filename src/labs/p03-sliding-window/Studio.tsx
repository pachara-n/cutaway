import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateSlidingWindow, type SlidingWindowMode } from './logic';

const CONFIG: InteractiveDioramaConfig<SlidingWindowMode> = {
  meta: {
    breadcrumb: '03. แพตเทิร์นอัลกอริทึม / บทที่ 2 จาก 3',
    titleTh: 'Sliding Window: เลื่อนกรอบคำนวณช่วงข้อมูลโดยไม่ต้องนับใหม่',
    subtitleTh: 'ขยายขวา-หดซ้ายเพื่อนำสถานะเดิมมาใช้ต่อใน O(n) และรู้ทันว่าทำไมเลขติดลบถึงทำให้กรอบยืดหดพัง',
    durationLabel: '10 นาที',
    engineLabel: 'Beginner',
  },
  stepShortLabels: ['นับใหม่ทุกรอบ', 'กรอบคงที่ k', 'กรอบยืด-หด', 'กับดักเลขลบ', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ข้อมูลเข้า (R)', color: '#2dd4bf' },
    { label: 'สถานะ / หดซ้าย (L)', color: '#f59e0b' },
    { label: 'คำนวณซ้ำ / เลขลบพัง', color: '#fb7185' },
  ],
  modes: [
    { id: 'naive_rescan', label: 'นับใหม่ทุกรอบ O(n·k)' },
    { id: 'fixed_window', label: 'กรอบคงที่ (Fixed)' },
    { id: 'variable_window', label: 'กรอบยืด-หด + Map' },
    { id: 'negative_pitfall', label: 'กับดัก: เลขติดลบ' },
  ],
  defaultMode: 'naive_rescan',
  slider: {
    labelPrefix: 'ขนาดกรอบ k =',
    unit: 'ช่อง',
    min: 2,
    max: 50,
    step: 2,
    defaultValue: 10,
  },
  presetToMode: {
    naive_rescan: { mode: 'naive_rescan', slider: 20 },
    fixed_window: { mode: 'fixed_window', slider: 20 },
    variable_window: { mode: 'variable_window', slider: 10 },
    negative_pitfall: { mode: 'negative_pitfall', slider: 10 },
  },
  simulate: simulateSlidingWindow,
};

export default function SlidingWindowStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
