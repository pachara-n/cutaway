import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateRelease, type ReleaseMode } from './logic';

const CONFIG: InteractiveDioramaConfig<ReleaseMode> = {
  meta: {
    breadcrumb: 'P11 · Linux, Containers & Delivery',
    titleTh: 'CI/CD และ Zero-Downtime Deploy (Rolling, Blue-Green, Canary)',
    subtitleTh: 'ชั่งน้ำหนัก Blast Radius, ต้นทุนเครื่อง และความเร็วในการ Rollback ก่อนปล่อยระบบจริง',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Diorama',
  },
  stepShortLabels: [
    'Big-Bang',
    'Rolling',
    'Blue-Green',
    'Canary',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ปกติ / ปลอดภัย', color: '#2dd4bf' },
    { label: 'กำลังสลับ / ต้นทุน', color: '#f59e0b' },
    { label: 'บั๊ก / กระทบผู้ใช้', color: '#fb7185' },
  ],
  modes: [
    { id: 'big_bang', label: '1. Big-Bang' },
    { id: 'rolling', label: '2. Rolling' },
    { id: 'blue_green', label: '3. Blue-Green' },
    { id: 'canary', label: '4. Canary' },
  ],
  defaultMode: 'big_bang',
  presetToMode: {
    big_bang: { mode: 'big_bang', slider: 100, toggle: true },
    rolling: { mode: 'rolling', slider: 50, toggle: false },
    blue_green: { mode: 'blue_green', slider: 100, toggle: false },
    canary: { mode: 'canary', slider: 10, toggle: true },
    scenario: { mode: 'rolling', slider: 50, toggle: true },
    rubric: { mode: 'canary', slider: 10, toggle: false },
    mastery: { mode: 'canary', slider: 10, toggle: false },
  },
  slider: {
    labelPrefix: 'สัดส่วน v2:',
    unit: '%',
    min: 5,
    max: 100,
    step: 5,
    defaultValue: 10,
  },
  toggle: {
    labelOff: 'โค้ด v2 ปกติ',
    labelOn: 'จำลองบั๊ก v2',
    defaultOn: false,
  },
  simulate: ({ mode, sliderValue, toggleOn }) =>
    simulateRelease({ mode, sliderValue, toggleOn }),
};

export default function CiCdReleaseStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
