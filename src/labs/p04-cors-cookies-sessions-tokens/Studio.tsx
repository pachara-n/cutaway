import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateCorsCookies, type CorsCookieMode } from './logic';

const CONFIG: InteractiveDioramaConfig<CorsCookieMode> = {
  meta: {
    breadcrumb: '04. เน็ตเวิร์กและเว็บ / บทที่ 5 จาก 5',
    titleTh: 'CORS, Cookies และกลไกจำตัวตนบนเบราว์เซอร์',
    subtitleTh: 'เข้าใจกฎ Same-Origin Policy, คำขอ OPTIONS Preflight, บั๊ก Wildcard + Cookie และธง HttpOnly/Secure/SameSite',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['SOP บล็อก', 'OPTIONS Preflight', 'ธง Cookie 3 ตัว', 'กับดัก ACAO *', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ผ่าน CORS / ปลอดภัย', color: '#2dd4bf' },
    { label: 'ตรวจ Preflight', color: '#f59e0b' },
    { label: 'ถูก SOP บล็อก', color: '#fb7185' },
  ],
  modes: [
    { id: 'sop_block', label: '1. ถูก SOP บล็อก' },
    { id: 'cors_preflight', label: '2. OPTIONS Preflight' },
    { id: 'cookie_flags', label: '3. ธง Cookie ปลอดภัย' },
    { id: 'wildcard_cred_bug', label: '4. บั๊ก ACAO:* + Cookie' },
  ],
  defaultMode: 'sop_block',
  toggle: {
    labelOff: 'ไม่แนบ Cookie',
    labelOn: 'แนบ Cookie (include)',
    defaultOn: false,
  },
  presetToMode: {
    sop_block: { mode: 'sop_block', toggle: false },
    cors_preflight: { mode: 'cors_preflight', toggle: false },
    cookie_flags: { mode: 'cookie_flags', toggle: true },
    wildcard_cred_bug: { mode: 'wildcard_cred_bug', toggle: true },
  },
  simulate: simulateCorsCookies,
};

export default function CorsCookiesStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
