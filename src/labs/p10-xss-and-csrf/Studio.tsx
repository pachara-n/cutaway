import { InteractiveDioramaStudio, type InteractiveDioramaConfig } from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateXssCsrf, type XssCsrfMode } from './logic';

const CONFIG: InteractiveDioramaConfig<XssCsrfMode> = {
  meta: {
    breadcrumb: '10. ความปลอดภัยพื้นฐาน / บทที่ 3 จาก 4',
    titleTh: 'XSS และ CSRF: ขโมยสิทธิ์ผ่านเบราว์เซอร์ยังไงและกันยังไง',
    subtitleTh: 'แยก XSS กับ CSRF ให้ขาดในประโยคเดียว พร้อมวางเกราะ Escape, CSP, HttpOnly, SameSite และ CSRF Token',
    durationLabel: '10 นาที',
    engineLabel: 'Beginner',
  },
  stepShortLabels: ['XSS โจมตี', 'CSRF โจมตี', 'เกราะกัน XSS', 'เกราะกัน CSRF', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'เกราะป้องกันครบ', color: '#2dd4bf' },
    { label: 'แจ้งเตือน / ลดแผล', color: '#f59e0b' },
    { label: 'ถูกโจมตีสำเร็จ', color: '#fb7185' },
  ],
  modes: [
    { id: 'xss_attack', label: '1. XSS โจมตี' },
    { id: 'csrf_attack', label: '2. CSRF โจมตี' },
    { id: 'xss_defense', label: '3. กัน XSS' },
    { id: 'csrf_defense', label: '4. กัน CSRF' },
  ],
  defaultMode: 'xss_attack',
  presetToMode: {
    xss_attack: { mode: 'xss_attack', toggle: false },
    csrf_attack: { mode: 'csrf_attack', toggle: false },
    xss_defense: { mode: 'xss_defense', toggle: true },
    csrf_defense: { mode: 'csrf_defense', toggle: true },
  },
  toggle: {
    labelOff: 'HttpOnly + CSP: ปิด',
    labelOn: 'HttpOnly + CSP: เปิด',
    defaultOn: false,
  },
  simulate: simulateXssCsrf,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
