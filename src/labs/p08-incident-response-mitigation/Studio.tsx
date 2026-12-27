import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateIncident, type IncidentMode } from './logic';

const CONFIG: InteractiveDioramaConfig<IncidentMode> = {
  meta: {
    breadcrumb: '08. การไล่บั๊ก Observability และ Production / บทที่ 4 จาก 4',
    titleTh: 'ดับไฟก่อนหาสาเหตุ: Rollback และลำดับรับมือ Incident',
    subtitleTh: 'ยึดหลัก Mitigate First, RCA Later จัดลำดับดับไฟตั้งแต่ Kill Switch ถึง Rollback พร้อมเก็บหลักฐานก่อนกู้ระบบ',
    durationLabel: '10 นาที',
    engineLabel: 'Incident Playbook',
  },
  stepShortLabels: [
    'เกิดเหตุพัง',
    'Kill Switch',
    'Rollback',
    'เก็บหลักฐาน RCA',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ระบบฟื้น / ปลอดภัย', color: '#2dd4bf' },
    { label: 'จุดเช็ก DB / Flag', color: '#f59e0b' },
    { label: 'เหตุล่ม / หลักฐานหาย', color: '#fb7185' },
  ],
  modes: [
    { id: 'live_outage', label: '1. เกิดเหตุพัง' },
    { id: 'kill_switch', label: '2. Kill Switch' },
    { id: 'rollback', label: '3. Rollback' },
    { id: 'rca_postmortem', label: '4. RCA + Postmortem' },
  ],
  defaultMode: 'live_outage',
  presetToMode: {
    live_outage: { mode: 'live_outage', slider: 20, toggle: true },
    kill_switch: { mode: 'kill_switch', slider: 20, toggle: true },
    rollback: { mode: 'rollback', slider: 20, toggle: true },
    rca_postmortem: { mode: 'rca_postmortem', slider: 20, toggle: true },
  },
  slider: {
    labelPrefix: 'เวลาดับไฟ',
    unit: 'นาที',
    min: 2,
    max: 45,
    step: 1,
    defaultValue: 20,
  },
  toggle: {
    labelOff: 'เก็บหลักฐานก่อน: ปิด',
    labelOn: 'เก็บหลักฐานก่อน: เปิด',
    defaultOn: true,
  },
  simulate: simulateIncident,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
