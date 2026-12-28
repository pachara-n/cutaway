import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTcpUdpStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '01. Networking & Web / บทที่ 1 จาก 4',
    titleTh: 'TCP 3-Way Handshake, Retransmission กับ UDP: ชัวร์ vs ไว',
    subtitleTh: 'ดูว่าทำไม TCP ถึงครบ 100% แต่ติดคิวได้ และทำไมงานสดกับ HTTP/3 ถึงเลือก UDP',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'โจทย์',
    '3-Way',
    'เลขลำดับ',
    '#2 หาย',
    'ค้างคิว',
    'UDP',
    'ข้ามเฟรม',
    'เลือกใช้',
    'QUIC',
    'สรุป',
  ],
  legend: [
    { label: 'TCP ชัวร์', color: '#38bdf8' },
    { label: 'UDP สดไว', color: '#f59e0b' },
    { label: 'QUIC แยกสาย', color: '#10b981' },
    { label: 'ค้างคิว HOL', color: '#fb7185' },
  ],
  objectives: [
    { id: 'tcp-3way', labelTh: 'เข้าใจ TCP 3-Way Handshake และ ACK', unlockStep: 2 },
    { id: 'hol', labelTh: 'เห็นภาพ Head-of-Line Blocking ตอนแพ็กเก็ตหาย', unlockStep: 4 },
    { id: 'udp', labelTh: 'รู้ว่าทำไม UDP เร็ว 0-RTT และเหมาะกับงานสด', unlockStep: 6 },
    { id: 'quic', labelTh: 'เข้าใจว่า HTTP/3 (QUIC) รวมข้อดีบน UDP ยังไง', unlockStep: 8 },
  ],
  renderStep: renderTcpUdpStoryStep,
};

export default function TcpUdpStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
