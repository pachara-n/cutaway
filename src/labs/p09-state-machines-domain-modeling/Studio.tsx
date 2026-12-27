import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateStateMachine, type FsmMode } from './logic';

const CONFIG: InteractiveDioramaConfig<FsmMode> = {
  meta: {
    breadcrumb: '9. ออกแบบซอฟต์แวร์ การเทส และงานคราฟต์ / บทที่ 2 จาก 4',
    titleTh: 'Finite State Machines: ออกแบบ Model กันสถานะที่เป็นไปไม่ได้',
    subtitleTh: 'แทนที่กอง Boolean Flags ด้วย Finite State Machine, Discriminated Union และ Atomic State Transition ใน DB',
    durationLabel: '10 นาที',
    engineLabel: 'Interactive 2.5D',
  },
  stepShortLabels: ['Boolean Soup', 'FSM', 'Union Type', 'Atomic DB', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'สถานะถูกต้อง / Atomic', color: '#2dd4bf' },
    { label: 'รอตรวจ / Terminal', color: '#f59e0b' },
    { label: 'สถานะผี / 409 Conflict', color: '#fb7185' },
  ],
  modes: [
    { id: 'boolean_soup', label: 'Boolean Soup!' },
    { id: 'explicit_fsm', label: 'Finite State Machine' },
    { id: 'discriminated_union', label: 'Discriminated Union' },
    { id: 'atomic_transition', label: 'Atomic Transition' },
  ],
  defaultMode: 'boolean_soup',
  presetToMode: {
    boolean_soup: { mode: 'boolean_soup', slider: 4, toggle: true },
    explicit_fsm: { mode: 'explicit_fsm', slider: 4, toggle: true },
    discriminated_union: { mode: 'discriminated_union', slider: 4, toggle: true },
    atomic_transition: { mode: 'atomic_transition', slider: 4, toggle: true },
  },
  slider: {
    labelPrefix: 'จำนวน Boolean:',
    unit: 'ตัว',
    min: 2,
    max: 6,
    step: 1,
    defaultValue: 4,
  },
  toggle: {
    labelOff: 'จำลองเหตุการณ์: เส้นทางปกติ',
    labelOn: 'จำลองเหตุการณ์: กดข้ามขั้น / วิ่งชน!',
    defaultOn: true,
  },
  simulate: simulateStateMachine,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
