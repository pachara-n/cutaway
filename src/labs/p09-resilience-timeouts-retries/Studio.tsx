import { InteractiveDioramaStudio, type InteractiveDioramaConfig } from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateResilience, type ResilienceMode } from './logic';

const CONFIG: InteractiveDioramaConfig<ResilienceMode> = {
  meta: {
    breadcrumb: '09. ออกแบบซอฟต์แวร์และการเทส / บทที่ 3 จาก 4',
    titleTh: 'Resilience: Timeouts, Backoff + Jitter และ Circuit Breaker',
    subtitleTh: 'วางเกราะ 4 ชั้นเวลาต่อ API ภายนอก ไม่ให้ปลายทางเจ้าเดียวช้าแล้วดึงเว็บเราล่มไปด้วย',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['ไร้ Timeout', 'Retry Storm', 'Backoff+Jitter', 'Circuit Breaker', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ปลอดภัย / ฟื้นตัว', color: '#2dd4bf' },
    { label: 'ตัดวงจร Fail-Fast', color: '#a78bfa' },
    { label: 'ค้าง / ถล่มโหลด', color: '#fb7185' },
  ],
  modes: [
    { id: 'no_timeout', label: '1. ไร้ Timeout' },
    { id: 'fixed_retry', label: '2. Retry คงที่' },
    { id: 'backoff_jitter', label: '3. Backoff + Jitter' },
    { id: 'circuit_breaker', label: '4. Circuit Breaker' },
  ],
  defaultMode: 'no_timeout',
  presetToMode: {
    no_timeout: { mode: 'no_timeout', slider: 100, toggle: true },
    fixed_retry: { mode: 'fixed_retry', slider: 80, toggle: false },
    backoff_jitter: { mode: 'backoff_jitter', slider: 80, toggle: true },
    circuit_breaker: { mode: 'circuit_breaker', slider: 120, toggle: true },
  },
  slider: {
    labelPrefix: 'ทราฟฟิก:',
    unit: 'req/s',
    min: 20,
    max: 200,
    step: 20,
    defaultValue: 80,
  },
  toggle: {
    labelOff: 'Idempotency: ปิด',
    labelOn: 'Idempotency: เปิด',
    defaultOn: true,
  },
  simulate: simulateResilience,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
