import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateBinarySearch, type BinarySearchMode } from './logic';

const CONFIG: InteractiveDioramaConfig<BinarySearchMode> = {
  meta: {
    breadcrumb: '03. แพตเทิร์นอัลกอริทึม / บทที่ 3 จาก 3',
    titleTh: 'Binary Search และเทคนิคตัดครึ่งพื้นที่คำตอบ',
    subtitleTh: 'จับแก่น Monotonic Predicate (F..F → T..T) เพื่อตัดครึ่งได้ทั้งบน Array และช่วงคำตอบ พร้อมสูตรกัน Infinite Loop',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['ไล่หา O(n)', 'ตัดครึ่ง Predicate', 'ค้นบนคำตอบ', 'กัน Infinite Loop', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'พื้นที่ค้นหา', color: '#2dd4bf' },
    { label: 'ตัดครึ่งทิ้ง (÷2)', color: '#f59e0b' },
    { label: 'ช้า / ค้างลูป', color: '#fb7185' },
  ],
  modes: [
    { id: 'linear_scan', label: 'ไล่ทีละตัว O(n)' },
    { id: 'classic_bisect', label: 'Lower-Bound O(log n)' },
    { id: 'answer_space', label: 'Search on Answer' },
    { id: 'infinite_loop_bug', label: 'บั๊ก Infinite Loop' },
  ],
  defaultMode: 'linear_scan',
  slider: {
    labelPrefix: 'ขนาดข้อมูล n =',
    unit: 'ตัว',
    min: 1000,
    max: 1000000,
    step: 10000,
    defaultValue: 100000,
  },
  presetToMode: {
    linear_scan: { mode: 'linear_scan', slider: 100000 },
    classic_bisect: { mode: 'classic_bisect', slider: 1000000 },
    answer_space: { mode: 'answer_space', slider: 100000 },
    infinite_loop_bug: { mode: 'infinite_loop_bug', slider: 100000 },
  },
  simulate: simulateBinarySearch,
};

export default function BinarySearchStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
