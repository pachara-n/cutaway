import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateQueryPlan, type QueryPlanMode } from './logic';

const CONFIG: InteractiveDioramaConfig<QueryPlanMode> = {
  meta: {
    breadcrumb: 'P06 · Databases & Storage',
    titleTh: 'อ่าน Query Plan (EXPLAIN) ให้เป็น',
    subtitleTh: 'จับสัญญาณ Seq Scan, Examined vs Returned, Filesort และสถิติเก่า',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Interactive',
  },
  stepShortLabels: [
    'เดา vs รันจริง',
    'Seq Scan',
    'Disk Sort',
    'สถิติเก่า',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'Index-Only เร็ว', color: '#2dd4bf' },
    { label: 'คัดกรอง/เตือน', color: '#f59e0b' },
    { label: 'คอขวด/แผนพัง', color: '#fb7185' },
  ],
  modes: [
    { id: 'seq_scan', label: 'Seq Scan' },
    { id: 'filesort', label: 'Filesort (Disk)' },
    { id: 'stale_stats', label: 'Stale Stats' },
    { id: 'index_only', label: 'Index-Only' },
  ],
  defaultMode: 'seq_scan',
  presetToMode: {
    overview: { mode: 'seq_scan', slider: 500, toggle: true },
    seq_vs_index: { mode: 'index_only', slider: 500, toggle: true },
    filesort_lab: { mode: 'filesort', slider: 500, toggle: true },
    stale_stats_lab: { mode: 'stale_stats', slider: 500, toggle: true },
    scenario: { mode: 'stale_stats', slider: 800, toggle: true },
    rubric: { mode: 'index_only', slider: 500, toggle: true },
    mastery: { mode: 'index_only', slider: 500, toggle: true },
  },
  slider: {
    labelPrefix: 'ขนาดตาราง',
    unit: 'พันแถว',
    min: 50,
    max: 1000,
    step: 50,
    defaultValue: 500,
  },
  toggle: {
    labelOff: 'EXPLAIN (เดา)',
    labelOn: 'ANALYZE (รันจริง)',
    defaultOn: true,
  },
  simulate: simulateQueryPlan,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
