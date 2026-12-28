import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderApiIdempotencyStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '02. Backend & Scaling / บทที่ 1 จาก 5',
    titleTh: 'ออกแบบ API ให้ทนมือ: Cursor Pagination และ Idempotency',
    subtitleTh: 'กันตัดเงินซ้ำด้วย Idempotency-Key และแบ่งหน้าข้อมูลใหญ่ให้เร็วคงที่ด้วย Cursor',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ตัดเบิ้ล',
    'Timeout',
    'Idem Key',
    'UNIQUE',
    'Hash',
    'Offset',
    'แถวซ้ำ',
    'Cursor',
    'TieBreak',
    'Error',
    'สรุป',
  ],
  legend: [
    { label: 'คำขอ / Retry', color: '#f59e0b' },
    { label: 'ปลอดภัย / เร็วคงที่', color: '#2dd4bf' },
    { label: 'Contract / Hash', color: '#8b5cf6' },
    { label: 'ปัญหา / ตัดซ้ำ', color: '#fb7185' },
  ],
  objectives: [
    { id: 'why-idem', labelTh: 'เข้าใจว่าทำไม Timeout + Retry ถึงทำให้ตัดเงินซ้ำ', unlockStep: 1 },
    { id: 'idem-unique', labelTh: 'ล็อก Idempotency-Key ด้วย DB UNIQUE กันกดรัวพร้อมกัน', unlockStep: 3 },
    { id: 'payload-hash', labelTh: 'ตรวจ Payload Hash และคืน 409/422 เมื่อแก้ข้อมูล', unlockStep: 4 },
    { id: 'offset-vs-cursor', labelTh: 'เห็นปัญหา Offset ช้า/เลื่อน และเข้าใจ Cursor Seek', unlockStep: 7 },
    { id: 'tie-breaker', labelTh: 'ใช้ Composite Tie-Breaker (created_at, id) กันแถวหาย', unlockStep: 8 },
  ],
  renderStep: renderApiIdempotencyStoryStep,
};

export default function ApiIdempotencyStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
