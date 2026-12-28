import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderStateMachineStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '07. Design & Testing / บทที่ 2 จาก 4',
    titleTh: 'Finite State Machines: ออกแบบ Model กันสถานะที่เป็นไปไม่ได้',
    subtitleTh: 'แทนที่กอง boolean ที่สร้างสถานะผีด้วย FSM, Discriminated Union และ Atomic SQL',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ธงเยอะ',
    'สถานะผี',
    'FSM',
    'ตารางกฎ',
    'Union',
    'never',
    'ชนกัน',
    'Atomic',
    'ปลายทาง',
    'สรุป',
  ],
  legend: [
    { label: 'เส้นทางถูก', color: '#2dd4bf' },
    { label: 'Type Safety', color: '#8b5cf6' },
    { label: 'รอ/เตือน', color: '#f59e0b' },
    { label: 'สถานะผี', color: '#fb7185' },
  ],
  objectives: [
    { id: 'state-explosion', labelTh: 'เห็นปัญหา State Explosion (2^N) จากกอง boolean flags', unlockStep: 1 },
    { id: 'fsm-table', labelTh: 'วางสถานะเดียวพร้อม Whitelist Transition Table', unlockStep: 3 },
    { id: 'union-never', labelTh: 'ใช้ Discriminated Union และ never ดักบั๊กตอนคอมไพล์', unlockStep: 5 },
    { id: 'atomic-cas', labelTh: 'กัน Race Condition ด้วย UPDATE ... WHERE status = $expected', unlockStep: 7 },
    { id: 'terminal', labelTh: 'ล็อก Terminal States และเก็บประวัติแยกไม่เขียนย้อนหลัง', unlockStep: 8 },
  ],
  renderStep: renderStateMachineStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
