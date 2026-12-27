import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateLoadBalancing, type LbMode } from './logic';

const CONFIG: InteractiveDioramaConfig<LbMode> = {
  meta: {
    breadcrumb: '7. สถาปัตยกรรมหลังบ้าน Cache และ Scaling / บทที่ 5 จาก 5',
    titleTh: 'Load Balancing, Stateless Services และขยายระบบแนวนอน',
    subtitleTh: 'เทียบ Scale Up กับ Scale Out และดูว่าทำไมการขยายหลายเครื่องหลัง Load Balancer ถึงต้องย้าย State ออกให้หมด',
    durationLabel: '10 นาที',
    engineLabel: 'Interactive 2.5D',
  },
  stepShortLabels: ['Scale Up', 'กับดัก Stateful', 'Stateless', 'Failover', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'Stateless / Healthy', color: '#2dd4bf' },
    { label: 'Load Balancer / เตือน', color: '#38bdf8' },
    { label: 'SPOF / State พัง / 503', color: '#fb7185' },
  ],
  modes: [
    { id: 'vertical_limit', label: 'Scale Up (เครื่องเดียว)' },
    { id: 'stateful_trap', label: 'กับดัก Stateful!' },
    { id: 'stateless_scale_out', label: 'Stateless Scale Out' },
    { id: 'health_check_failover', label: 'Health Check Failover' },
  ],
  defaultMode: 'vertical_limit',
  presetToMode: {
    vertical_limit: { mode: 'vertical_limit', slider: 1, toggle: true },
    stateful_trap: { mode: 'stateful_trap', slider: 2, toggle: true },
    stateless_scale_out: { mode: 'stateless_scale_out', slider: 4, toggle: true },
    health_check_failover: { mode: 'health_check_failover', slider: 4, toggle: true },
  },
  slider: {
    labelPrefix: 'จำนวนเครื่อง:',
    unit: 'เครื่อง',
    min: 1,
    max: 8,
    step: 1,
    defaultValue: 4,
  },
  toggle: {
    labelOff: 'สถานะเครื่อง: ปกติทั้งหมด',
    labelOn: 'จำลองเครื่องล่ม / Failover!',
    defaultOn: true,
  },
  simulate: simulateLoadBalancing,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
