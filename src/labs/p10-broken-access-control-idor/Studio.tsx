import { InteractiveDioramaStudio, type InteractiveDioramaConfig } from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateIdor, type IdorMode } from './logic';

const CONFIG: InteractiveDioramaConfig<IdorMode> = {
  meta: {
    breadcrumb: '10. ความปลอดภัยพื้นฐาน / บทที่ 4 จาก 4',
    titleTh: 'IDOR & Broken Access Control: เปลี่ยนเลข ID ก็เห็นของคนอื่น',
    subtitleTh: 'ทำไมซ่อนปุ่มหน้าบ้านหรือเปลี่ยนเป็น UUID ยังไม่พอ ต้องบังคับเช็ก Ownership ฝั่งเซิร์ฟเวอร์และ Allowlist ฟิลด์เสมอ',
    durationLabel: '10 นาที',
    engineLabel: 'Beginner',
  },
  stepShortLabels: ['IDOR ข้อมูลรั่ว', 'UUID ไม่พอ', 'Mass Assign', 'AuthZ ฝั่งเซิร์ฟ', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'AuthZ ฝั่งเซิร์ฟเวอร์ครบ', color: '#2dd4bf' },
    { label: 'ผ่านแค่ AuthN / ไม่พอ', color: '#f59e0b' },
    { label: 'ข้อมูลรั่ว / ยกระดับสิทธิ์', color: '#fb7185' },
  ],
  modes: [
    { id: 'idor_leak', label: '1. IDOR เปลี่ยน ID' },
    { id: 'ui_or_uuid', label: '2. ซ่อนปุ่ม / UUID' },
    { id: 'mass_assignment', label: '3. Mass Assignment' },
    { id: 'server_authz', label: '4. Server AuthZ' },
  ],
  defaultMode: 'idor_leak',
  presetToMode: {
    idor_leak: { mode: 'idor_leak', toggle: false },
    ui_or_uuid: { mode: 'ui_or_uuid', toggle: false },
    mass_assignment: { mode: 'mass_assignment', toggle: false },
    server_authz: { mode: 'server_authz', toggle: true },
  },
  toggle: {
    labelOff: 'เช็ก Ownership: ปิด',
    labelOn: 'เช็ก Ownership: เปิด',
    defaultOn: false,
  },
  simulate: simulateIdor,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
