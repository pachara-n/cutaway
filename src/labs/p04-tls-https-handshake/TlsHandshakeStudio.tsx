import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTlsStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '01. Networking & Web / บทที่ 2 จาก 4',
    titleTh: 'HTTPS & TLS 1.3: คุยแบบเข้ารหัสได้ยังไงทั้งที่ไม่เคยเจอกัน',
    subtitleTh: 'แยก 3 หน้าที่ใน TLS 1.3: ตรวจใบรับรอง CA, แลกกุญแจ ECDHE และส่งไวด้วย AES-GCM',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ข้อความ',
    '2 โจทย์',
    'ใบรับรอง',
    'กันปลอม',
    'ทำไมช้า',
    'ECDHE',
    'ลบทิ้ง',
    'AES-GCM',
    'ห้ามปิด',
    'สรุป',
  ],
  legend: [
    { label: 'เข้ารหัส AES', color: '#2dd4bf' },
    { label: 'ตรวจ CA', color: '#f59e0b' },
    { label: 'ECDHE 1-RTT', color: '#8b5cf6' },
    { label: 'เสี่ยง MITM', color: '#fb7185' },
  ],
  objectives: [
    { id: 'ca-trust', labelTh: 'เข้าใจว่า CA ช่วยกันเว็บปลอม (MITM) ยังไง', unlockStep: 3 },
    { id: 'hybrid', labelTh: 'รู้เหตุผลที่ใช้ Hybrid Encryption (ECDHE + AES)', unlockStep: 5 },
    { id: 'pfs', labelTh: 'เข้าใจ Perfect Forward Secrecy ใน TLS 1.3', unlockStep: 6 },
    { id: 'no-bypass', labelTh: 'รู้ว่าทำไมห้ามปิดตรวจใบรับรองบน Production', unlockStep: 8 },
  ],
  renderStep: renderTlsStoryStep,
};

export default function TlsHandshakeStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
