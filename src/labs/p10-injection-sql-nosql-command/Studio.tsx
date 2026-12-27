import { InteractiveDioramaStudio, type InteractiveDioramaConfig } from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateInjection, type InjectionMode } from './logic';

const CONFIG: InteractiveDioramaConfig<InjectionMode> = {
  meta: {
    breadcrumb: '10. ความปลอดภัยพื้นฐาน / บทที่ 2 จาก 4',
    titleTh: 'SQL, NoSQL & Command Injection: ทำไมข้อมูลกลายเป็นคำสั่ง',
    subtitleTh: 'ดูชัดๆ ว่าทำไมข้อมูลผู้ใช้จึงแทรกแซงโครงสร้างคำสั่งได้ และวิธีแยก Data กับ Code ให้ขาด',
    durationLabel: '10 นาที',
    engineLabel: 'Beginner',
  },
  stepShortLabels: ['SQL Injection', 'NoSQL ($ne)', 'Command Inj.', 'กันด้วย Param', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'แยก Code/Data ปลอดภัย', color: '#2dd4bf' },
    { label: 'อินพุตปกติ', color: '#38bdf8' },
    { label: 'โดนแทรกแซงคำสั่ง!', color: '#fb7185' },
  ],
  modes: [
    { id: 'sqli_concat', label: '1. SQL ต่อสตริง' },
    { id: 'nosql_operator', label: '2. NoSQL ($ne)' },
    { id: 'cmd_shell', label: '3. Shell Command' },
    { id: 'parameterized_safe', label: '4. Param + Allowlist' },
  ],
  defaultMode: 'sqli_concat',
  presetToMode: {
    sqli_concat: { mode: 'sqli_concat', toggle: true },
    nosql_operator: { mode: 'nosql_operator', toggle: true },
    cmd_shell: { mode: 'cmd_shell', toggle: true },
    parameterized_safe: { mode: 'parameterized_safe', toggle: true },
  },
  toggle: {
    labelOff: 'อินพุตปกติ',
    labelOn: 'Payload โจมตี',
    defaultOn: true,
  },
  simulate: simulateInjection,
};

export default function Studio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
