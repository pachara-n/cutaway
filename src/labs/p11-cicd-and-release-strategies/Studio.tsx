import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderReleaseStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '08. Linux & Delivery / บทที่ 3 จาก 3',
    titleTh: 'CI/CD และ Zero-Downtime Deploy (Rolling, Blue-Green, Canary)',
    subtitleTh: 'ชั่งน้ำหนัก Blast Radius, ต้นทุนเครื่อง และความเร็ว Rollback ภายใต้หลัก Build Once, Deploy Everywhere',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'Big-Bang',
    '1 Build',
    'Rolling',
    'healthz',
    'DB ชนกัน',
    'Expand',
    'BlueGrn',
    'Canary',
    'Rollback',
    'สรุป',
  ],
  legend: [
    { label: 'ปลอดภัย / Rollback ไว', color: '#2dd4bf' },
    { label: 'Canary / Probe', color: '#8b5cf6' },
    { label: 'กำลังสลับ / ต้นทุน', color: '#f59e0b' },
    { label: 'Downtime / DB พัง', color: '#fb7185' },
  ],
  objectives: [
    { id: 'build-once', labelTh: 'เข้าใจหลัก Build Once, Deploy Everywhere ด้วย SHA เดิม', unlockStep: 1 },
    { id: 'rolling-db', labelTh: 'รู้ทันกับดัก DB Schema และแก้ด้วย Expand-and-Contract', unlockStep: 5 },
    { id: 'blue-green', labelTh: 'ชั่งน้ำหนักต้นทุน 2x กับ Rollback < 5 วิของ Blue-Green', unlockStep: 6 },
    { id: 'canary', labelTh: 'คุม Blast Radius เล็กสุดด้วย Canary 5–10% + Auto-Rollback', unlockStep: 8 },
  ],
  renderStep: renderReleaseStoryStep,
};

export default function CiCdReleaseStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
