import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateTwoPointers, type TwoPointersMode } from './logic';

const CONFIG: InteractiveDioramaConfig<TwoPointersMode> = {
  meta: {
    breadcrumb: '03. แพตเทิร์นอัลกอริทึม / บทที่ 1 จาก 3',
    titleTh: 'Two Pointers: ลดลูปซ้อน O(n²) เหลือรอบเดียวด้วยตัวชี้สองฝั่ง',
    subtitleTh: 'ใช้เงื่อนไขบังคับ (Invariant) ตัดพื้นที่คำตอบทิ้งทั้งแถว ทั้งแบบวิ่งสวนกันและ Fast-Slow โดยใช้ RAM แค่ O(1)',
    durationLabel: '10 นาที',
    engineLabel: 'Beginner',
  },
  stepShortLabels: ['ลูปซ้อน O(n²)', 'วิ่งสวน L↔R', 'Fast-Slow', 'กับดักไม่เรียง', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'Pointer ซ้าย / Slow', color: '#2dd4bf' },
    { label: 'Pointer ขวา / Fast', color: '#f59e0b' },
    { label: 'คอขวด / ผิดเงื่อนไข', color: '#fb7185' },
  ],
  modes: [
    { id: 'brute_nested', label: 'ลูปซ้อน O(n²)' },
    { id: 'opposite_end', label: 'วิ่งสวน L↔R' },
    { id: 'fast_slow', label: 'Fast-Slow (1x/2x)' },
    { id: 'unsorted_pitfall', label: 'กับดัก: ข้อมูลไม่เรียง' },
  ],
  defaultMode: 'brute_nested',
  slider: {
    labelPrefix: 'ขนาดข้อมูล n =',
    unit: 'ตัว',
    min: 100,
    max: 10000,
    step: 100,
    defaultValue: 1000,
  },
  presetToMode: {
    brute_nested: { mode: 'brute_nested', slider: 1000 },
    opposite_end: { mode: 'opposite_end', slider: 1000 },
    fast_slow: { mode: 'fast_slow', slider: 1000 },
    unsorted_pitfall: { mode: 'unsorted_pitfall', slider: 1000 },
  },
  simulate: simulateTwoPointers,
};

export default function TwoPointersStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
