import { InteractiveDioramaStudio, type InteractiveDioramaConfig } from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateLinux, type LinuxMode } from './logic';

const CONFIG: InteractiveDioramaConfig<LinuxMode> = {
  meta: {
    breadcrumb: '11. Linux, Containers และส่งมอบ / บทที่ 1 จาก 3',
    titleTh: 'Linux พื้นฐาน: Processes, SIGTERM/SIGKILL และ Ports',
    subtitleTh: 'แยก SIGTERM กับ SIGKILL, วางลำดับ Graceful Shutdown, แยก 127.0.0.1 กับ 0.0.0.0 และถอดรหัส Exit Code 137',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['SIGKILL 137', 'Graceful Stop', 'Bind 0.0.0.0', 'Port ชน/สิทธิ์', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ปิดสวย / เชื่อมต่อได้', color: '#2dd4bf' },
    { label: 'สัญญาณควบคุม OS', color: '#38bdf8' },
    { label: 'ดับกะทันหัน / เข้าไม่ถึง', color: '#fb7185' },
  ],
  modes: [
    { id: 'sigkill_crash', label: '1. SIGKILL (137)' },
    { id: 'graceful_sigterm', label: '2. Graceful SIGTERM' },
    { id: 'bind_loopback', label: '3. 127.0.0.1 vs 0.0.0.0' },
    { id: 'port_conflict', label: '4. Port ชน & สิทธิ์' },
  ],
  defaultMode: 'sigkill_crash',
  presetToMode: {
    sigkill_crash: { mode: 'sigkill_crash', slider: 15, toggle: true },
    graceful_sigterm: { mode: 'graceful_sigterm', slider: 15, toggle: true },
    bind_loopback: { mode: 'bind_loopback', slider: 15, toggle: false },
    port_conflict: { mode: 'port_conflict', slider: 15, toggle: true },
  },
  slider: {
    labelPrefix: 'Grace Period:',
    unit: 'วิ',
    min: 0,
    max: 30,
    step: 5,
    defaultValue: 15,
  },
  toggle: {
    labelOff: 'Bind: 127.0.0.1',
    labelOn: 'Bind: 0.0.0.0',
    defaultOn: true,
  },
  simulate: simulateLinux,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
