import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateTriage, type TriageMode } from './logic';

const CONFIG: InteractiveDioramaConfig<TriageMode> = {
  meta: {
    breadcrumb: '08. การไล่บั๊ก Observability และ Production / บทที่ 1 จาก 4',
    titleTh: 'ระบบพังขึ้นมา เช็กอะไรก่อน? กรอบไล่บั๊กแบบมีระบบ',
    subtitleTh: 'ใช้กรอบไล่บั๊ก 5 ขั้น ตั้งแต่ประเมิน Blast Radius, เช็ก Deploy ล่าสุด, ตัดชั้นแบบ Binary Search และเก็บหลักฐานก่อนแก้',
    durationLabel: '10 นาที',
    engineLabel: 'Core Production',
  },
  stepShortLabels: [
    'Blast Radius',
    'เช็ก Deploy',
    'ตัดชั้นครึ่ง',
    'เก็บหลักฐาน',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ชั้นที่ตัดออกแล้ว (ปกติ)', color: '#2dd4bf' },
    { label: 'กำลังตรวจ / หลักฐาน', color: '#f59e0b' },
    { label: 'ชั้นที่เป็นต้นตอปัญหา', color: '#fb7185' },
  ],
  modes: [
    { id: 'blast_radius', label: '1. Blast Radius' },
    { id: 'recent_deploy', label: '2. เช็ก Deploy' },
    { id: 'reverse_isolation', label: '3. ตัดชั้นครึ่ง' },
    { id: 'repro_evidence', label: '4. เก็บหลักฐาน' },
  ],
  defaultMode: 'blast_radius',
  presetToMode: {
    blast_radius: { mode: 'blast_radius', slider: 15, toggle: true },
    recent_deploy: { mode: 'recent_deploy', slider: 15, toggle: true },
    reverse_isolation: { mode: 'reverse_isolation', slider: 15, toggle: true },
    repro_evidence: { mode: 'repro_evidence', slider: 15, toggle: true },
  },
  slider: {
    labelPrefix: 'นาทีหลัง Deploy',
    unit: 'น.',
    min: 0,
    max: 60,
    step: 5,
    defaultValue: 15,
  },
  toggle: {
    labelOff: 'ตัดชั้นแบบสุ่ม',
    labelOn: 'Binary Search',
    defaultOn: true,
  },
  simulate: simulateTriage,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
