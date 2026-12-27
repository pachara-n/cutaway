import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateRenderingMode, type RenderingMode } from './logic';

const CONFIG: InteractiveDioramaConfig<RenderingMode> = {
  meta: {
    breadcrumb: 'P05 · Frontend & Browser',
    titleTh: 'CSR, SSR, SSG และ Hydration',
    subtitleTh: 'เทียบ TTFB, FCP, TTI พร้อมเข้าใจ Hydration Gap และ Islands',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Interactive',
  },
  stepShortLabels: [
    'จอขาว/กดไม่ติด',
    'CSR vs SSR',
    'SSG vs Islands',
    'Mismatch',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ส่งไวจาก Edge', color: '#2dd4bf' },
    { label: 'รอ JS/Hydrate', color: '#a78bfa' },
    { label: 'Mismatch พัง', color: '#fb7185' },
  ],
  modes: [
    { id: 'csr', label: 'CSR' },
    { id: 'ssr', label: 'SSR' },
    { id: 'ssg', label: 'SSG' },
    { id: 'islands', label: 'Islands' },
  ],
  defaultMode: 'csr',
  presetToMode: {
    overview: { mode: 'csr', slider: 350, toggle: false },
    csr_vs_ssr: { mode: 'ssr', slider: 350, toggle: false },
    ssg_vs_islands: { mode: 'islands', slider: 350, toggle: false },
    mismatch_lab: { mode: 'ssr', slider: 250, toggle: true },
    scenario: { mode: 'ssr', slider: 400, toggle: true },
    rubric: { mode: 'islands', slider: 250, toggle: false },
    mastery: { mode: 'islands', slider: 250, toggle: false },
  },
  slider: {
    labelPrefix: 'ขนาด JS',
    unit: 'KB',
    min: 50,
    max: 600,
    step: 50,
    defaultValue: 350,
  },
  toggle: {
    labelOff: 'HTML ตรงกัน',
    labelOn: 'Hydration Mismatch',
    defaultOn: false,
  },
  simulate: simulateRenderingMode,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
