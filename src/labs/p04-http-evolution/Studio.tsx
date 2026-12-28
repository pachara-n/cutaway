import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderHttpEvolutionStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '01. Networking & Web / บทที่ 3 จาก 4',
    titleTh: 'HTTP/1.1 → HTTP/2 → HTTP/3: แก้คอขวด Head-of-Line ยังไง',
    subtitleTh: 'ดูวิวัฒนาการจากท่อต่อแถว, Multiplexing บน TCP ไปสู่ QUIC บน UDP ที่ไม่ติดคิวข้ามสาย',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ต่อแถว',
    '6 ท่อ',
    'H2 Mux',
    'HPACK',
    'H2 ค้าง',
    'HTTP/3',
    'ไม่หลุด',
    'อย่าฝืน',
    'Methods',
    'สรุป',
  ],
  legend: [
    { label: 'HTTP/1.1 ช้า', color: '#fb7185' },
    { label: 'HTTP/2 Mux', color: '#38bdf8' },
    { label: 'HTTP/3 QUIC', color: '#10b981' },
    { label: 'Connection ID', color: '#8b5cf6' },
  ],
  objectives: [
    { id: 'h1-hol', labelTh: 'เข้าใจ Application-level HoL ของ HTTP/1.1', unlockStep: 1 },
    { id: 'h2-mux', labelTh: 'รู้ว่า HTTP/2 Multiplexing + HPACK ช่วยอะไร', unlockStep: 3 },
    { id: 'tcp-hol', labelTh: 'อธิบายได้ว่าทำไม HTTP/2 ยังค้างตอนเน็ตหลุด', unlockStep: 4 },
    { id: 'h3-quic', labelTh: 'เข้าใจ HTTP/3 (QUIC บน UDP) และกฎ Methods', unlockStep: 8 },
  ],
  renderStep: renderHttpEvolutionStoryStep,
};

export default function HttpEvolutionStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
