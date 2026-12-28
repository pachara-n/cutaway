import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderIndexingStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '03. Databases & Storage / บทที่ 3 จาก 6',
    titleTh: 'Database Indexing: ทำไมใส่ Index แล้วค้นไวขึ้นเป็นร้อยเท่า?',
    subtitleTh: 'เข้าใจสารบัญ B+Tree จุดตัด ESR vs ERS, Covering Index และต้นทุนตอนเขียนข้อมูล',
    durationLabel: '12 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ช้าลง',
    'B+Tree',
    'ใบเชื่อม',
    'Heap',
    'Covering',
    'ESR',
    'ERS',
    'Indexพัง',
    'Write',
    'สรุป',
  ],
  legend: [
    { label: 'เส้นทาง B+Tree', color: '#f59e0b' },
    { label: 'Covering / เร็ว', color: '#2dd4bf' },
    { label: 'Heap / ช่วงข้อมูล', color: '#8b5cf6' },
    { label: 'Index พัง / ช้า', color: '#fb7185' },
  ],
  objectives: [
    { id: 'btree-hops', labelTh: 'อธิบายได้ว่าทำไม B+Tree แสนแถวจึงค้นเจอในแค่ 3 ก้าว', unlockStep: 1 },
    { id: 'covering', labelTh: 'แยกการเปิด Heap บนดิสก์ออกจาก Covering Index ได้', unlockStep: 4 },
    { id: 'esr-ers', labelTh: 'รู้จุดตัดการเลือก ESR vs ERS ตามความกว้างช่วงข้อมูล', unlockStep: 6 },
    { id: 'breakers-write', labelTh: 'จับท่าที่ทำ Index พังและคำนึงถึงต้นทุนตอนเขียน (Write Cost)', unlockStep: 8 },
  ],
  renderStep: renderIndexingStoryStep,
};

export default function IndexingStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
