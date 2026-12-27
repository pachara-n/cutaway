import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateSqlSemantics, type SqlSemanticsMode } from './logic';

const CONFIG: InteractiveDioramaConfig<SqlSemanticsMode> = {
  meta: {
    breadcrumb: 'P06 · Databases & Storage',
    titleTh: 'SQL Query Semantics: JOIN, NULL และ Windows',
    subtitleTh: 'ลำดับรัน SQL จริง, กับดัก LEFT JOIN/NULL และพลังของ Window Functions',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Interactive',
  },
  stepShortLabels: [
    'ลำดับรัน',
    'LEFT JOIN',
    'NULL 3-Val',
    'Windows',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ผลลัพธ์ตรงเป๊ะ', color: '#2dd4bf' },
    { label: 'เงื่อนไข/จัดกลุ่ม', color: '#a78bfa' },
    { label: 'บั๊กเงียบ/แถวหาย', color: '#fb7185' },
  ],
  modes: [
    { id: 'exec_order', label: 'ลำดับรัน SQL' },
    { id: 'left_join_trap', label: 'LEFT JOIN (ON vs WHERE)' },
    { id: 'null_not_in', label: 'NOT IN vs NOT EXISTS' },
    { id: 'window_fn', label: 'GROUP BY vs Window' },
  ],
  defaultMode: 'exec_order',
  presetToMode: {
    overview: { mode: 'exec_order', slider: 500, toggle: false },
    left_join_lab: { mode: 'left_join_trap', slider: 600, toggle: false },
    null_trap_lab: { mode: 'null_not_in', slider: 500, toggle: false },
    window_lab: { mode: 'window_fn', slider: 400, toggle: true },
    scenario: { mode: 'null_not_in', slider: 800, toggle: false },
    rubric: { mode: 'window_fn', slider: 500, toggle: true },
    mastery: { mode: 'window_fn', slider: 500, toggle: true },
  },
  slider: {
    labelPrefix: 'แถวตั้งต้น',
    unit: 'แถว',
    min: 100,
    max: 2000,
    step: 100,
    defaultValue: 500,
  },
  toggle: {
    labelOff: 'ท่าพลาด (Pitfall)',
    labelOn: 'ท่าถูก (Safe SQL)',
    defaultOn: false,
  },
  simulate: simulateSqlSemantics,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
