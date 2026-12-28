import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderAuthStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '02. Backend & Scaling / บทที่ 2 จาก 5',
    titleTh: 'AuthN vs AuthZ: Session vs JWT Revocation, OAuth2 และ RBAC',
    subtitleTh: 'เลือก Session หรือ JWT ให้ถูกจุด พร้อม Refresh Rotation และกัน IDOR ด้วย AuthZ',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    '401/403',
    'Session',
    'ถามRedis',
    'JWT',
    'แบนพลาด',
    'Refresh',
    'จับขโมย',
    'OAuth2',
    'IDOR',
    'สรุป',
  ],
  legend: [
    { label: 'คำขอ / Token', color: '#38bdf8' },
    { label: 'ปลอดภัย / ผ่านตรวจ', color: '#2dd4bf' },
    { label: 'OAuth2 / สิทธิ์', color: '#8b5cf6' },
    { label: 'ช่องโหว่ / บล็อก', color: '#fb7185' },
  ],
  objectives: [
    { id: 'authn-authz', labelTh: 'แยก AuthN (401) กับ AuthZ (403) ได้ไม่จำสลับ', unlockStep: 0 },
    { id: 'session-revoke', labelTh: 'รู้ว่า Stateful Session ใน Redis เตะออกได้ทันที 0 วินาที', unlockStep: 1 },
    { id: 'jwt-gap', labelTh: 'เห็นจุดตาย Stateless JWT ที่แบนกลางคันไม่ได้', unlockStep: 4 },
    { id: 'refresh-rotate', labelTh: 'ใช้ Access JWT สั้น + Refresh Rotation + Reuse Detection', unlockStep: 6 },
    { id: 'oauth-idor', labelTh: 'แยก OAuth2/OIDC และตรวจ Ownership กัน IDOR', unlockStep: 8 },
  ],
  renderStep: renderAuthStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
