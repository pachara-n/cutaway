import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateIsolation, type IsolationMode } from './logic';

const CONFIG: InteractiveDioramaConfig<IsolationMode> = {
  meta: {
    breadcrumb: 'P06 · Databases & Storage',
    titleTh: 'ACID, MVCC และ Isolation Levels',
    subtitleTh: 'ดูกลไก Snapshot, ความต่าง Postgres vs MySQL และกับดัก Write Skew',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Interactive',
  },
  stepShortLabels: [
    'ข้อมูลเพี้ยน',
    'MVCC',
    'Write Skew',
    'Lock vs SSI',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ACID ปลอดภัย', color: '#2dd4bf' },
    { label: 'รอ Lock/Retry', color: '#f59e0b' },
    { label: 'Write Skew พัง', color: '#fb7185' },
  ],
  modes: [
    { id: 'read_committed', label: 'Read Committed' },
    { id: 'repeatable_read', label: 'Repeatable Read' },
    { id: 'row_lock', label: 'SELECT FOR UPDATE' },
    { id: 'serializable', label: 'Serializable (SSI)' },
  ],
  defaultMode: 'read_committed',
  presetToMode: {
    overview: { mode: 'read_committed', slider: 6, toggle: false },
    mvcc_snapshot: { mode: 'repeatable_read', slider: 6, toggle: false },
    write_skew_lab: { mode: 'repeatable_read', slider: 10, toggle: false },
    lock_vs_ssi: { mode: 'serializable', slider: 10, toggle: false },
    scenario: { mode: 'repeatable_read', slider: 12, toggle: false },
    rubric: { mode: 'row_lock', slider: 6, toggle: false },
    mastery: { mode: 'serializable', slider: 6, toggle: false },
  },
  slider: {
    labelPrefix: 'Tx ชนกัน',
    unit: 'พร้อมกัน',
    min: 2,
    max: 20,
    step: 2,
    defaultValue: 6,
  },
  toggle: {
    labelOff: 'PostgreSQL',
    labelOn: 'MySQL InnoDB',
    defaultOn: false,
  },
  simulate: simulateIsolation,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
