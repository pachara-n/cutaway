import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderDockerStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '08. Linux & Delivery / บทที่ 2 จาก 3',
    titleTh: 'VM กับ Container ต่างกันยังไง และ Docker Image Layers',
    subtitleTh: 'เทียบ VM กับ Container ที่แชร์ Host Kernel พร้อมจัด Layer Cache และทำ Multi-Stage Build',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'VM หนัก',
    'Guest OS',
    'Kernel',
    'Namespc',
    'cgroups',
    'Layers',
    'Cacheพัง',
    'npm ก่อน',
    '2 Stage',
    'สรุป',
  ],
  legend: [
    { label: 'เบา / เร็ว / ปลอดภัย', color: '#2dd4bf' },
    { label: 'แยกมุมมอง / .dockerignore', color: '#8b5cf6' },
    { label: 'Overhead / คำเตือน', color: '#f59e0b' },
    { label: 'หนัก / Cache พัง', color: '#fb7185' },
  ],
  objectives: [
    { id: 'vm-vs-c', labelTh: 'อธิบายความต่างระหว่าง VM กับ Container ที่แชร์ Host Kernel', unlockStep: 2 },
    { id: 'ns-cg', labelTh: 'แยกหน้าที่ Namespaces (มองเห็น) กับ cgroups (โควตา) ไม่สลับกัน', unlockStep: 4 },
    { id: 'layer-cache', labelTh: 'จัดลำดับ package*.json + npm ci ไว้ก่อน COPY . .', unlockStep: 7 },
    { id: 'multistage', labelTh: 'ใช้ Multi-Stage Build ลดขนาด Image กว่า 90% และตั้ง USER non-root', unlockStep: 8 },
  ],
  renderStep: renderDockerStoryStep,
};

export default function DockerLayersStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
