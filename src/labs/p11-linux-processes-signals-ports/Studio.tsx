import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderLinuxStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '08. Linux & Delivery / บทที่ 1 จาก 3',
    titleTh: 'Linux พื้นฐาน: Processes, SIGTERM/SIGKILL และ Ports',
    subtitleTh: 'แยก SIGTERM กับ SIGKILL, ปิดเครื่องสวยกัน 502, ถอดรหัส Exit 137 และแยก 127.0.0.1 กับ 0.0.0.0',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'หลุด 502',
    'SIGKILL',
    'Exit 137',
    'SIGTERM',
    '4 ขั้น',
    'PID 1',
    'Loopback',
    '0.0.0.0',
    'Port/600',
    'สรุป',
  ],
  legend: [
    { label: 'ปิดสวย / ออนไลน์', color: '#2dd4bf' },
    { label: 'เครื่องมือ / คำสั่ง', color: '#8b5cf6' },
    { label: 'ข้อจำกัด / คำเตือน', color: '#f59e0b' },
    { label: 'ดับกะทันหัน / Refused', color: '#fb7185' },
  ],
  objectives: [
    { id: 'sigkill-137', labelTh: 'ถอดรหัส Exit Code 137 (128+9) และเชื่อมโยงกับ OOMKilled', unlockStep: 2 },
    { id: 'graceful', labelTh: 'วางลำดับ Graceful Shutdown 4 ขั้นเมื่อรับ SIGTERM', unlockStep: 4 },
    { id: 'pid1', labelTh: 'รู้ว่าทำไม Dockerfile ต้องใช้ Exec Form ให้แอปรับ SIGTERM', unlockStep: 5 },
    { id: 'bind', labelTh: 'แยก 127.0.0.1 กับ 0.0.0.0 ในสภาพแวดล้อม Container', unlockStep: 7 },
    { id: 'ports', labelTh: 'แก้พอร์ตชนด้วย ss -tulpn และไม่ใช้ chmod 777', unlockStep: 8 },
  ],
  renderStep: renderLinuxStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
