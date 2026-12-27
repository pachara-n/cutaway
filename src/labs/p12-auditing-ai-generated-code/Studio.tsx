import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateAudit, type AuditMode } from './logic';

const CONFIG: InteractiveDioramaConfig<AuditMode> = {
  meta: {
    breadcrumb: 'P12 · Software Engineering in the Agentic AI Era',
    titleTh: 'จับผิดโค้ดที่ AI เขียน: 6 จุดตายที่ AI ชอบพลาด',
    subtitleTh: 'ล่า 6 จุดตายยอดฮิต: Race Condition, N+1, IDOR, Swallowed Errors, API หลอน และ Over-Mocked Tests',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Diorama',
  },
  stepShortLabels: [
    'Race & N+1',
    'IDOR รั่ว',
    'Error & API',
    'Over-Mock',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ผ่าน Audit', color: '#2dd4bf' },
    { label: 'เขียวลวงตา', color: '#f59e0b' },
    { label: 'จุดตาย AI', color: '#fb7185' },
  ],
  modes: [
    { id: 'race_and_n1', label: '1. Race & N+1' },
    { id: 'idor_security', label: '2. IDOR' },
    { id: 'swallowed_hallucinated', label: '3. Error & API' },
    { id: 'over_mocked', label: '4. Over-Mock' },
  ],
  defaultMode: 'race_and_n1',
  presetToMode: {
    race_and_n1: { mode: 'race_and_n1', slider: 60, toggle: false },
    idor_security: { mode: 'idor_security', slider: 50, toggle: false },
    swallowed_hallucinated: { mode: 'swallowed_hallucinated', slider: 50, toggle: false },
    over_mocked: { mode: 'over_mocked', slider: 50, toggle: false },
    scenario: { mode: 'idor_security', slider: 60, toggle: false },
    rubric: { mode: 'race_and_n1', slider: 60, toggle: true },
    mastery: { mode: 'over_mocked', slider: 50, toggle: true },
  },
  slider: {
    labelPrefix: 'โหลดพร้อมกัน:',
    unit: 'req',
    min: 10,
    max: 200,
    step: 10,
    defaultValue: 50,
  },
  toggle: {
    labelOff: 'โค้ด AI ดิบ',
    labelOn: 'หลัง Audit แก้แล้ว',
    defaultOn: false,
  },
  simulate: ({ mode, sliderValue, toggleOn }) =>
    simulateAudit({ mode, sliderValue, toggleOn }),
};

export default function AuditingAiCodeStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
