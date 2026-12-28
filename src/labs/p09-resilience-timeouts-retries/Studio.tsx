import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderResilienceStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '07. Design & Testing / บทที่ 3 จาก 4',
    titleTh: 'Resilience: Timeouts, Backoff + Jitter และ Circuit Breaker',
    subtitleTh: 'วางเกราะ 4 ชั้นเวลาต่อ API ภายนอก ไม่ให้ปลายทางเจ้าเดียวช้าแล้วลากทั้งเว็บล่ม',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ค้างหมด',
    'ล่มลาม',
    'Timeout',
    'ซ้ำมั่ว',
    'ถล่ม x4',
    'กฎ Retry',
    'Jitter',
    'OPEN',
    'ชิมลาง',
    'สรุป',
  ],
  legend: [
    { label: 'ปกติ/ปลอดภัย', color: '#2dd4bf' },
    { label: 'Circuit/Jitter', color: '#8b5cf6' },
    { label: 'เตือน/รอ', color: '#f59e0b' },
    { label: 'ค้าง/ถล่ม', color: '#fb7185' },
  ],
  objectives: [
    { id: 'timeout', labelTh: 'เข้าใจว่าทำไมไร้ Timeout ถึงเกิด Cascading Failure', unlockStep: 2 },
    { id: 'safe-retry', labelTh: 'รู้ว่า Retry ได้เฉพาะ 5xx/429 และต้องมี Idempotency-Key', unlockStep: 5 },
    { id: 'backoff-jitter', labelTh: 'กัน Retry Storm ด้วย Exponential Backoff + Full Jitter', unlockStep: 6 },
    { id: 'circuit-breaker', labelTh: 'ไล่ 3 สถานะของ Circuit Breaker: CLOSED → OPEN → HALF-OPEN', unlockStep: 8 },
  ],
  renderStep: renderResilienceStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
