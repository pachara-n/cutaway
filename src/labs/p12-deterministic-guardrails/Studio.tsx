import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateGuardrails, type GuardrailMode } from './logic';

const CONFIG: InteractiveDioramaConfig<GuardrailMode> = {
  meta: {
    breadcrumb: 'P12 · Software Engineering in the Agentic AI Era',
    titleTh: 'วางรั้วตรวจอัตโนมัติคุม AI: Types, Linters และ Tests',
    subtitleTh: 'จับคู่ Probabilistic Agent กับรั้ว Deterministic 4 ชั้น พร้อมรู้เท่าทันจุดบอดฝั่ง Business Logic',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Diorama',
  },
  stepShortLabels: [
    'ไร้รั้ว',
    'Type & Lint',
    'Test & CI',
    'จุดบอดธุรกิจ',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'รั้วแข็งแรง', color: '#2dd4bf' },
    { label: 'ยังขาดบางชั้น', color: '#f59e0b' },
    { label: 'หลุด Prod', color: '#fb7185' },
  ],
  modes: [
    { id: 'vibe_no_fence', label: '1. ไร้รั้ว' },
    { id: 'static_layer', label: '2. Type+Lint' },
    { id: 'integration_ci', label: '3. Test+CI' },
    { id: 'business_blindspot', label: '4. จุดบอดธุรกิจ' },
  ],
  defaultMode: 'vibe_no_fence',
  presetToMode: {
    vibe_no_fence: { mode: 'vibe_no_fence', slider: 2, toggle: false },
    static_layer: { mode: 'static_layer', slider: 3, toggle: false },
    integration_ci: { mode: 'integration_ci', slider: 3, toggle: true },
    business_blindspot: { mode: 'business_blindspot', slider: 3, toggle: false },
    scenario: { mode: 'static_layer', slider: 3, toggle: false },
    rubric: { mode: 'integration_ci', slider: 3, toggle: true },
    mastery: { mode: 'business_blindspot', slider: 3, toggle: true },
  },
  slider: {
    labelPrefix: 'รอบแก้เอง:',
    unit: 'รอบ',
    min: 1,
    max: 5,
    step: 1,
    defaultValue: 3,
  },
  toggle: {
    labelOff: 'ข้าม Human Spec',
    labelOn: 'ตรวจ Business Spec',
    defaultOn: false,
  },
  simulate: ({ mode, sliderValue, toggleOn }) =>
    simulateGuardrails({ mode, sliderValue, toggleOn }),
};

export default function DeterministicGuardrailsStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
