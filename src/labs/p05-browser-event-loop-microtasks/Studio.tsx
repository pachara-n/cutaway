import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateEventLoop, type EventLoopMode } from './logic';

const CONFIG: InteractiveDioramaConfig<EventLoopMode> = {
  meta: {
    breadcrumb: 'P05 · Frontend & Browser',
    titleTh: 'Browser Event Loop: Microtask, rAF และเว็บค้าง',
    subtitleTh: 'ไล่คิว Microtask, rAF, Macrotask และวิธีแบ่งงานแก้ Long Task',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Interactive',
  },
  stepShortLabels: [
    'ปุ่มกดค้าง',
    'ลำดับคิว',
    'Micro Starve',
    'Chunk vs Node',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'Microtask ก่อนเสมอ', color: '#f59e0b' },
    { label: 'Macrotask', color: '#a78bfa' },
    { label: 'Render/I/O ค้าง', color: '#fb7185' },
  ],
  modes: [
    { id: 'normal', label: 'ลำดับปกติ' },
    { id: 'microtask_starve', label: 'Microtask วนไม่จบ' },
    { id: 'long_task', label: 'Long Task (>50ms)' },
    { id: 'chunked', label: 'Chunk / Yield' },
  ],
  defaultMode: 'long_task',
  presetToMode: {
    overview: { mode: 'long_task', slider: 160, toggle: false },
    queue_order: { mode: 'normal', slider: 60, toggle: false },
    microtask_starve: { mode: 'microtask_starve', slider: 100, toggle: false },
    chunk_and_node: { mode: 'chunked', slider: 160, toggle: false },
    scenario: { mode: 'long_task', slider: 200, toggle: false },
    rubric: { mode: 'normal', slider: 60, toggle: false },
    mastery: { mode: 'chunked', slider: 80, toggle: false },
  },
  slider: {
    labelPrefix: 'ขนาดงาน JS',
    unit: 'ms',
    min: 20,
    max: 240,
    step: 20,
    defaultValue: 160,
  },
  toggle: {
    labelOff: 'Browser Loop',
    labelOn: 'Node.js libuv',
    defaultOn: false,
  },
  simulate: simulateEventLoop,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
