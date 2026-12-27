import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateAuthFlow, type AuthMode } from './logic';

const CONFIG: InteractiveDioramaConfig<AuthMode> = {
  meta: {
    breadcrumb: '7. สถาปัตยกรรมหลังบ้าน Cache และ Scaling / บทที่ 2 จาก 5',
    titleTh: 'AuthN vs AuthZ: Session vs JWT Revocation, OAuth2 และ RBAC',
    subtitleTh: 'เทียบ Stateful Session กับ Stateless JWT ตรงจุดตายเรื่อง Revocation พร้อม Refresh Rotation และกัน IDOR ด้วย AuthZ',
    durationLabel: '10 นาที',
    engineLabel: 'Interactive 2.5D',
  },
  stepShortLabels: ['Session', 'จุดตาย JWT', 'Refresh', 'AuthZ/RBAC', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ปลอดภัย / ผ่านตรวจ', color: '#2dd4bf' },
    { label: 'รับส่ง Token / รอเช็ก', color: '#38bdf8' },
    { label: 'ช่องโหว่ / โดนปฏิเสธ', color: '#fb7185' },
  ],
  modes: [
    { id: 'stateful_session', label: 'Stateful Session' },
    { id: 'jwt_revocation_gap', label: 'Stateless JWT (จุดตาย)' },
    { id: 'refresh_rotation', label: 'Refresh Rotation' },
    { id: 'oauth_rbac_guard', label: 'AuthN + AuthZ (RBAC)' },
  ],
  defaultMode: 'stateful_session',
  presetToMode: {
    stateful_session: { mode: 'stateful_session', slider: 15, toggle: true },
    jwt_revocation_gap: { mode: 'jwt_revocation_gap', slider: 30, toggle: true },
    refresh_rotation: { mode: 'refresh_rotation', slider: 15, toggle: false },
    oauth_rbac_guard: { mode: 'oauth_rbac_guard', slider: 15, toggle: true },
  },
  slider: {
    labelPrefix: 'JWT TTL:',
    unit: 'นาที',
    min: 5,
    max: 60,
    step: 5,
    defaultValue: 15,
  },
  toggle: {
    labelOff: 'จำลองเหตุการณ์: ปกติ',
    labelOn: 'จำลองเหตุการณ์: แบน/โดนแอบอ้าง!',
    defaultOn: true,
  },
  simulate: simulateAuthFlow,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
