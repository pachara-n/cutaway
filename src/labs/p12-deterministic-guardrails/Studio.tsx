import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderGuardrailsStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '09. AI-Era Engineering / บทที่ 4 จาก 4',
    titleTh: 'วางรั้วตรวจอัตโนมัติคุม AI: Types, Linters และ Tests',
    subtitleTh: 'จับคู่ Coding Agent กับรั้ว Deterministic 4 ชั้น พร้อมปิดจุดบอดฝั่ง Business Logic',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ไร้รั้ว',
    'ตาคนล้า',
    '1. Types',
    '2. Lint',
    'อ้อมรั้ว',
    '3. Test',
    '4. CI',
    'จุดบอด',
    'Spec',
    'สรุป',
  ],
  legend: [
    { label: 'รั้วแข็งแรง', color: '#2dd4bf' },
    { label: 'Coding Agent', color: '#8b5cf6' },
    { label: 'เตือน/ขาดชั้น', color: '#f59e0b' },
    { label: 'อ้อม/จุดบอด', color: '#fb7185' },
  ],
  objectives: [
    { id: 'prob-det', labelTh: 'เข้าใจว่าทำไม Prompt อย่างเดียวไม่พอกันบั๊กจาก AI', unlockStep: 0 },
    { id: 'static', labelTh: 'ใช้ Strict Types/Zod และ Lint เป็นลูป 1–2s ให้ Agent แก้เอง', unlockStep: 3 },
    { id: 'no-cheat', labelTh: 'จับพฤติกรรม Agent แอบใส่ @ts-ignore หรือแก้ไฟล์ Test', unlockStep: 4 },
    { id: 'ci-gates', labelTh: 'วาง Integration Tests + CI Required Gates ล็อกก่อน Merge', unlockStep: 6 },
    { id: 'business-spec', labelTh: 'แปลงกติกาธุรกิจเป็น Acceptance Test ถาวรปิดจุดบอดสุดท้าย', unlockStep: 8 },
  ],
  renderStep: renderGuardrailsStoryStep,
};

export default function DeterministicGuardrailsStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
