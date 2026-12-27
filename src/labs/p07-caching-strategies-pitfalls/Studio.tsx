import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateCacheBehavior, type CacheMode } from './logic';

const CONFIG: InteractiveDioramaConfig<CacheMode> = {
  meta: {
    breadcrumb: '7. สถาปัตยกรรมหลังบ้าน Cache และ Scaling / บทที่ 3 จาก 5',
    titleTh: 'Caching Strategies, Invalidation และกัน Cache Stampede',
    subtitleTh: 'เข้าใจ Cache-Aside, ลำดับอัปเดต-ลบ Cache และวิธีกัน DB ล่มจาก Stampede, Penetration และ Avalanche',
    durationLabel: '10 นาที',
    engineLabel: 'Interactive 2.5D',
  },
  stepShortLabels: ['Cache-Aside', 'Invalidation', 'Stampede', 'Singleflight', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'Cache Hit / ปลอดภัย', color: '#2dd4bf' },
    { label: 'Cache Miss / อัปเดต', color: '#f59e0b' },
    { label: 'Stampede / ข้อมูลค้าง', color: '#fb7185' },
  ],
  modes: [
    { id: 'cache_aside', label: 'Cache-Aside' },
    { id: 'write_invalidation', label: 'Write & Invalidate' },
    { id: 'stampede_storm', label: 'Cache Stampede!' },
    { id: 'singleflight_jitter', label: 'Singleflight + Jitter' },
  ],
  defaultMode: 'cache_aside',
  presetToMode: {
    cache_aside: { mode: 'cache_aside', slider: 500, toggle: true },
    write_invalidation: { mode: 'write_invalidation', slider: 500, toggle: true },
    stampede_storm: { mode: 'stampede_storm', slider: 1000, toggle: true },
    singleflight_jitter: { mode: 'singleflight_jitter', slider: 1000, toggle: true },
  },
  slider: {
    labelPrefix: 'โหลดพร้อมกัน:',
    unit: 'req/s',
    min: 50,
    max: 2000,
    step: 50,
    defaultValue: 500,
  },
  toggle: {
    labelOff: 'โหมดปกติ / ปิดเกราะ',
    labelOn: 'เปิด Hit / Invalidate / Jitter',
    defaultOn: true,
  },
  simulate: simulateCacheBehavior,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
