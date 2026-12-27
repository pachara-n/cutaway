import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateApiIdempotency, type ApiIdempotencyMode } from './logic';

const CONFIG: InteractiveDioramaConfig<ApiIdempotencyMode> = {
  meta: {
    breadcrumb: '07. สถาปัตยกรรมหลังบ้าน / บทที่ 1 จาก 5',
    titleTh: 'ออกแบบ API ให้ทนมือ: Cursor Pagination และ Idempotency',
    subtitleTh: 'กันตัดเงินซ้ำด้วย Idempotency-Key + DB UNIQUE และเปลี่ยนจาก Offset เป็น Cursor Pagination พร้อม Tie-Breaker',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['ตัดเงินซ้ำ', 'Idempotency Key', 'กับดัก Offset', 'Cursor+Tie-Break', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'API ทนมือ / Index Seek', color: '#2dd4bf' },
    { label: 'DB UNIQUE / Cursor', color: '#10b981' },
    { label: 'ตัดซ้ำ / Offset ช้า', color: '#fb7185' },
  ],
  modes: [
    { id: 'double_charge', label: '1. Retry ตัดเงินซ้ำ' },
    { id: 'idempotency_key', label: '2. Idempotency-Key' },
    { id: 'offset_drift', label: '3. Offset ช้าและเลื่อน' },
    { id: 'cursor_tiebreaker', label: '4. Cursor + Tie-Breaker' },
  ],
  defaultMode: 'double_charge',
  slider: {
    labelPrefix: 'ความลึกหน้า OFFSET =',
    unit: 'แถว',
    min: 1000,
    max: 200000,
    step: 10000,
    defaultValue: 50000,
  },
  presetToMode: {
    double_charge: { mode: 'double_charge', slider: 50000 },
    idempotency_key: { mode: 'idempotency_key', slider: 50000 },
    offset_drift: { mode: 'offset_drift', slider: 100000 },
    cursor_tiebreaker: { mode: 'cursor_tiebreaker', slider: 100000 },
  },
  simulate: simulateApiIdempotency,
};

export default function ApiIdempotencyStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
