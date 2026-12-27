import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateRenderPipeline, type RenderPipelineMode } from './logic';

const CONFIG: InteractiveDioramaConfig<RenderPipelineMode> = {
  meta: {
    breadcrumb: 'P05 · Frontend & Browser',
    titleTh: 'Browser Rendering Pipeline: กว่าจะได้พิกเซล',
    subtitleTh: 'ดูต้นทุน Reflow, Repaint และ GPU Composite ให้อยู่ในงบเฟรม',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Interactive',
  },
  stepShortLabels: [
    'จอกระตุก',
    '5 ขั้นวาดจอ',
    'Reflow vs GPU',
    'Thrashing',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'GPU เร็ว', color: '#2dd4bf' },
    { label: 'Reflow หนัก', color: '#f59e0b' },
    { label: 'เฟรมหลุด', color: '#fb7185' },
  ],
  modes: [
    { id: 'composite', label: 'transform (GPU)' },
    { id: 'paint', label: 'color (Paint)' },
    { id: 'reflow', label: 'width/top (Reflow)' },
    { id: 'thrashing', label: 'Layout Thrashing' },
  ],
  defaultMode: 'reflow',
  presetToMode: {
    overview: { mode: 'reflow', slider: 240, toggle: false },
    pipeline_stages: { mode: 'paint', slider: 140, toggle: false },
    composite_vs_reflow: { mode: 'composite', slider: 240, toggle: false },
    thrashing_lab: { mode: 'thrashing', slider: 160, toggle: false },
    scenario: { mode: 'thrashing', slider: 200, toggle: true },
    rubric: { mode: 'composite', slider: 120, toggle: false },
    mastery: { mode: 'composite', slider: 120, toggle: false },
  },
  slider: {
    labelPrefix: 'จำนวนกล่อง',
    unit: 'ชิ้น',
    min: 20,
    max: 400,
    step: 20,
    defaultValue: 200,
  },
  toggle: {
    labelOff: 'จอ 60Hz (16.6ms)',
    labelOn: 'จอ 120Hz (8.3ms)',
    defaultOn: false,
  },
  simulate: simulateRenderPipeline,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
