import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderArraysCacheStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '11. Data Structures / บทที่ 2 จาก 4',
    titleTh: 'Array, Linked List และทำไม CPU Cache Locality ถึงสำคัญ',
    subtitleTh: 'เข้าใจเหตุผลระดับฮาร์ดแวร์ที่ทำให้ Array เร็วกว่า Linked List เกือบ 10 เท่า',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'O(n) คู่',
    'ติดกัน',
    'L1/RAM',
    '64B Line',
    'LL ช้า',
    'ขยาย 2x',
    'shift',
    'LRU',
    'สรุป',
  ],
  legend: [
    { label: 'Cache Hit', color: '#2dd4bf' },
    { label: 'ขยาย 2x / Map', color: '#a78bfa' },
    { label: 'Cache Miss', color: '#fb7185' },
  ],
  objectives: [
    { id: 'contiguous', labelTh: 'รู้ว่า Array เข้าถึงช่อง i ได้ใน O(1) เพราะวางติดกัน', unlockStep: 1 },
    { id: 'cache-line', labelTh: 'อธิบาย 64B Cache Line และ Spatial Locality ได้', unlockStep: 3 },
    { id: 'resize', labelTh: 'เข้าใจการขยาย 2 เท่าของ Dynamic Array (Amortized O(1))', unlockStep: 5 },
    { id: 'lru', labelTh: 'รู้จุดที่ Linked List มีประโยชน์จริงอย่าง LRU Cache', unlockStep: 7 },
  ],
  renderStep: renderArraysCacheStoryStep,
};

export default function ArraysCacheStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
