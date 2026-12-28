import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderHashTableStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '11. Data Structures / บทที่ 3 จาก 4',
    titleTh: 'Hash Table ทำงานยังไง ทำไมค้นไว O(1) และตอน Hash ชนกัน',
    subtitleTh: 'ดูวิธีแปลง Key เป็นเลขช่อง Array, แก้การชน, จังหวะ Rehash และเคส Worst-Case O(n)',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ค้นช้า',
    'O(1)',
    'ชนกัน',
    'Chaining',
    'Probing',
    'แน่น 75%',
    'Rehash',
    'ชนพัง',
    'ใช้ Map',
    'สรุป',
  ],
  legend: [
    { label: 'ค้นไว O(1)', color: '#2dd4bf' },
    { label: 'Chaining / Probing', color: '#a78bfa' },
    { label: 'Collision พัง', color: '#fb7185' },
  ],
  objectives: [
    { id: 'hash-index', labelTh: 'อธิบายการแปลง Key เป็นเลขช่อง Array ด้วย Hash % size', unlockStep: 1 },
    { id: 'collision', labelTh: 'แก้ Hash Collision ด้วย Chaining และ Open Addressing', unlockStep: 4 },
    { id: 'rehash', labelTh: 'เข้าใจ Load Factor 0.75 และจังหวะ Rehash ขยาย 2 เท่า', unlockStep: 6 },
    { id: 'worst-case', labelTh: 'รู้ว่าทำไม Hash Table เสื่อมเป็น O(n) ได้และวิธีใช้ Map ปลอดภัย', unlockStep: 8 },
  ],
  renderStep: renderHashTableStoryStep,
};

export default function HashTablesStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
