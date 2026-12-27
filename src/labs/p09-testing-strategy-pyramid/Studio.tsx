import { InteractiveDioramaStudio, type InteractiveDioramaConfig } from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateTesting, type TestingMode } from './logic';

const CONFIG: InteractiveDioramaConfig<TestingMode> = {
  meta: {
    breadcrumb: '09. ออกแบบซอฟต์แวร์และการเทส / บทที่ 4 จาก 4',
    titleTh: 'กลยุทธ์การเทส (Unit / Integration / E2E): เลือกให้คุ้มเวลา',
    subtitleTh: 'ชั่งน้ำหนัก Unit, Integration และ E2E ให้จับบั๊กได้จริง รันไว และไม่พังง่ายตอน Refactor',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['เน้น E2E ช้า', 'Mock เกินจริง', 'สมดุลคุ้มค่า', 'Mutation Test', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'คุ้มค่า / จับบั๊กจริง', color: '#2dd4bf' },
    { label: 'Mutation / พิสูจน์คุณภาพ', color: '#a78bfa' },
    { label: 'ช้า / หลอกตา / หลุดบั๊ก', color: '#fb7185' },
  ],
  modes: [
    { id: 'ice_cream', label: '1. เน้น E2E (ช้า)' },
    { id: 'over_mocked', label: '2. Mock หมด (หลอกตา)' },
    { id: 'trophy_balance', label: '3. สมดุล (Trophy)' },
    { id: 'mutation_check', label: '4. Mutation Test' },
  ],
  defaultMode: 'ice_cream',
  presetToMode: {
    ice_cream: { mode: 'ice_cream', slider: 200, toggle: true },
    over_mocked: { mode: 'over_mocked', slider: 200, toggle: false },
    trophy_balance: { mode: 'trophy_balance', slider: 200, toggle: true },
    mutation_check: { mode: 'mutation_check', slider: 200, toggle: true },
  },
  slider: {
    labelPrefix: 'จำนวนเทส:',
    unit: 'เคส',
    min: 50,
    max: 500,
    step: 50,
    defaultValue: 200,
  },
  toggle: {
    labelOff: 'เทสไส้ใน (เปราะ)',
    labelOn: 'เทสพฤติกรรม (ทน)',
    defaultOn: true,
  },
  simulate: simulateTesting,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
