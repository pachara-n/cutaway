import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderDataRepStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '10. OS & Memory / บทที่ 2 จาก 5',
    titleTh: 'ทำไม 0.1 + 0.2 !== 0.3, UTF-8 ภาษาไทย และ 64-bit ID',
    subtitleTh: 'เจาะ 3 บั๊กระดับบิตที่พังบนเว็บจริงบ่อย ทั้งยอดเงินเพี้ยน สระไทยแหว่ง และเลข ID โดนปัดเศษ',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '0.1+0.2',
    'ฐาน 2',
    'สตางค์',
    'คำไทย',
    '9 ไบต์',
    'ตัดคำ',
    'IDเพี้ยน',
    '53 บิต',
    'String',
    'สรุป',
  ],
  legend: [
    { label: 'ข้อมูลต้นทาง', color: '#38bdf8' },
    { label: 'เก็บตรง 100%', color: '#2dd4bf' },
    { label: 'ข้อควรระวัง', color: '#f59e0b' },
    { label: 'ข้อมูลเพี้ยน', color: '#fb7185' },
  ],
  objectives: [
    { id: 'ieee-754', labelTh: 'รู้ว่า 0.1 + 0.2 !== 0.3 มาจากฐาน 2 (IEEE 754)', unlockStep: 1 },
    { id: 'money-int', labelTh: 'เก็บและคำนวณเงินเป็นจำนวนเต็มสตางค์หรือ Decimal', unlockStep: 2 },
    { id: 'utf8-thai', labelTh: 'เข้าใจ UTF-8 ภาษาไทย 3 ไบต์/ตัว และตัดคำด้วย Grapheme', unlockStep: 5 },
    { id: 'id-64bit', labelTh: 'ส่ง 64-bit ID เป็น JSON String กัน JS ปัดเศษที่ 53 บิต', unlockStep: 8 },
  ],
  renderStep: renderDataRepStoryStep,
};

export default function DataRepStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
