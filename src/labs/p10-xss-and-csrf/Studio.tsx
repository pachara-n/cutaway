import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderXssCsrfStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '05. Security / บทที่ 3 จาก 4',
    titleTh: 'XSS และ CSRF: ขโมยสิทธิ์ผ่านเบราว์เซอร์ยังไงและกันยังไง',
    subtitleTh: 'แยก XSS กับ CSRF ให้ขาด พร้อมวางเกราะ Escape, CSP, HttpOnly, SameSite และ CSRF Token',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'XSS',
    'JWT รั่ว',
    'Escape',
    'CSP',
    'HttpOnly',
    'CSRF',
    'ขอบเขต',
    'SameSite',
    'Token',
    'สรุป',
  ],
  legend: [
    { label: 'เกราะกัน XSS', color: '#2dd4bf' },
    { label: 'เกราะกัน CSRF', color: '#8b5cf6' },
    { label: 'ลดแผล / ข้อจำกัด', color: '#f59e0b' },
    { label: 'โจมตีสำเร็จ!', color: '#fb7185' },
  ],
  objectives: [
    { id: 'xss-core', labelTh: 'เข้าใจว่า XSS หลอกเบราว์เซอร์เหยื่อให้รันสคริปต์ในเว็บเรา', unlockStep: 1 },
    { id: 'xss-layers', labelTh: 'วางเกราะกัน XSS 3 ชั้น: Escape, CSP และ HttpOnly Cookie', unlockStep: 4 },
    { id: 'csrf-core', labelTh: 'เข้าใจว่า CSRF อาศัยเบราว์เซอร์แนบ Cookie ให้อัตโนมัติ', unlockStep: 5 },
    { id: 'httponly-limit', labelTh: 'รู้ว่า HttpOnly ช่วยลดแผล XSS แต่กัน CSRF ไม่ได้', unlockStep: 6 },
    { id: 'csrf-layers', labelTh: 'กัน CSRF ด้วย SameSite, Anti-CSRF Token และ Origin Check', unlockStep: 8 },
  ],
  renderStep: renderXssCsrfStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
