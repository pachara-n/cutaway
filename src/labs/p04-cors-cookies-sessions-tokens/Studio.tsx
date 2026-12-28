import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderCorsStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '01. Networking & Web / บทที่ 4 จาก 4',
    titleTh: 'CORS, Cookies และกลไกจำตัวตนบนเบราว์เซอร์',
    subtitleTh: 'เข้าใจ Same-Origin Policy, OPTIONS Preflight, บั๊ก Wildcard และ 3 ธงเหล็กของ Cookie',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'Origin',
    'SOP',
    'Simple',
    'OPTIONS',
    'Max-Age',
    'Cookie',
    '3 ธง',
    'กับดัก*',
    'Allow',
    'สรุป',
  ],
  legend: [
    { label: 'ผ่าน CORS', color: '#2dd4bf' },
    { label: 'OPTIONS Preflight', color: '#f59e0b' },
    { label: 'SOP บล็อก', color: '#fb7185' },
    { label: 'Vary: Origin', color: '#8b5cf6' },
  ],
  objectives: [
    { id: 'sop', labelTh: 'นิยาม Origin และเข้าใจว่า CORS บังคับที่เบราว์เซอร์', unlockStep: 2 },
    { id: 'preflight', labelTh: 'แยก Simple Request กับ OPTIONS Preflight ได้', unlockStep: 4 },
    { id: 'flags', labelTh: 'จำ 3 ธง Cookie: HttpOnly, Secure, SameSite', unlockStep: 6 },
    { id: 'allowlist', labelTh: 'ตั้งค่า CORS + Cookie ปลอดภัยด้วย Allowlist', unlockStep: 8 },
  ],
  renderStep: renderCorsStoryStep,
};

export default function CorsCookiesStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
