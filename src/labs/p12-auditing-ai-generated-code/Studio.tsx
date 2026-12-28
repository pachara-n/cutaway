import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderAuditingStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '09. AI-Era Engineering / บทที่ 3 จาก 4',
    titleTh: 'จับผิดโค้ดที่ AI เขียน: 6 จุดตายที่ AI ชอบพลาด',
    subtitleTh: 'ฝึกสแกน Race, N+1, IDOR, Error กลืนเงียบ, API หลอน และเทสเขียวปลอมก่อน Merge',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ดูสวย',
    'Race',
    'N+1',
    'แก้ SQL',
    'IDOR',
    'catch{}',
    'API หลอน',
    'Mock',
    '3 นาที',
    'สรุป',
  ],
  legend: [
    { label: 'ผ่าน Audit', color: '#2dd4bf' },
    { label: 'ผิวหน้า/AI', color: '#8b5cf6' },
    { label: 'เขียวลวงตา', color: '#f59e0b' },
    { label: 'จุดตาย AI', color: '#fb7185' },
  ],
  objectives: [
    { id: 'race-n1', labelTh: 'จับ Race Condition และ N+1 Query ในโค้ด AI ได้ไว', unlockStep: 3 },
    { id: 'idor', labelTh: 'เช็ก Ownership (AuthZ) จาก Session ไม่ใช่แค่ล็อกอิน', unlockStep: 4 },
    { id: 'silent-hallu', labelTh: 'ไม่ปล่อยผ่าน catch กลืน Error และ API หลอน', unlockStep: 6 },
    { id: 'overmock', labelTh: 'แยก Over-Mocked Tests ออกจากเทสที่ตรวจของจริง', unlockStep: 7 },
    { id: 'checklist', labelTh: 'ใช้เช็กลิสต์ Audit PR 3 นาทีก่อนกด Approve', unlockStep: 8 },
  ],
  renderStep: renderAuditingStoryStep,
};

export default function AuditingAiCodeStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
