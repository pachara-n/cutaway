import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateModularity, type ModularityMode } from './logic';

const CONFIG: InteractiveDioramaConfig<ModularityMode> = {
  meta: {
    breadcrumb: '9. ออกแบบซอฟต์แวร์ การเทส และงานคราฟต์ / บทที่ 1 จาก 4',
    titleTh: 'Coupling กับ Cohesion: แยกโค้ดยังไงให้แก้ง่ายไม่พันกัน',
    subtitleTh: 'จัดกลุ่มโค้ดที่เปลี่ยนด้วยเหตุผลเดียวกัน ลดการพึ่งพาข้ามโมดูล และเลี่ยงกับดัก Wrong Abstraction',
    durationLabel: '10 นาที',
    engineLabel: 'Interactive 2.5D',
  },
  stepShortLabels: ['Tight Coupling', 'Wrong DRY', 'High Cohesion', 'DI/Ports', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'High Cohesion / Loose', color: '#2dd4bf' },
    { label: 'Interface / เชื่อมต่อ', color: '#38bdf8' },
    { label: 'พันกัน / Flag บวม', color: '#fb7185' },
  ],
  modes: [
    { id: 'tight_coupling', label: 'Tight Coupling' },
    { id: 'wrong_abstraction', label: 'Wrong Abstraction' },
    { id: 'high_cohesion', label: 'High Cohesion' },
    { id: 'dependency_inversion', label: 'Dependency Inversion' },
  ],
  defaultMode: 'tight_coupling',
  presetToMode: {
    tight_coupling: { mode: 'tight_coupling', slider: 4, toggle: true },
    wrong_abstraction: { mode: 'wrong_abstraction', slider: 4, toggle: true },
    high_cohesion: { mode: 'high_cohesion', slider: 4, toggle: true },
    dependency_inversion: { mode: 'dependency_inversion', slider: 4, toggle: true },
  },
  slider: {
    labelPrefix: 'จำนวนผู้เรียก:',
    unit: 'จุด',
    min: 2,
    max: 10,
    step: 1,
    defaultValue: 4,
  },
  toggle: {
    labelOff: 'สถานะ: ปกติ',
    labelOn: 'จำลองโจทย์เปลี่ยน / สลับ Adapter!',
    defaultOn: true,
  },
  simulate: simulateModularity,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
