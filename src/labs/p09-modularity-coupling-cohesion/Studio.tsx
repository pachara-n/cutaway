import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderModularityStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '07. Design & Testing / บทที่ 1 จาก 4',
    titleTh: 'Coupling กับ Cohesion: แยกโค้ดยังไงให้แก้ง่ายไม่พันกัน',
    subtitleTh: 'จัดโค้ดที่เปลี่ยนด้วยเหตุผลเดียวกันไว้ด้วยกัน และหลีกเลี่ยงกับดักรีบ DRY จนพัง',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ไฟล์พัง',
    'พันกัน',
    'รีบ DRY',
    'Flags',
    'แยกบ้าน',
    'API แคบ',
    '3 ครั้ง',
    'DI ปลั๊ก',
    'พอดีตัว',
    'สรุป',
  ],
  legend: [
    { label: 'เรียกใช้งาน', color: '#38bdf8' },
    { label: 'ออกแบบดี', color: '#2dd4bf' },
    { label: 'Interface', color: '#8b5cf6' },
    { label: 'พันกัน/บวม', color: '#fb7185' },
  ],
  objectives: [
    { id: 'cohesion-coupling', labelTh: 'แยกความต่างระหว่าง High Cohesion กับ Loose Coupling ได้', unlockStep: 1 },
    { id: 'wrong-abstraction', labelTh: 'จับกลิ่น Wrong Abstraction จาก boolean flags ที่งอกเรื่อยๆ', unlockStep: 3 },
    { id: 'info-hiding', labelTh: 'ซ่อนไส้ในโมดูลไว้หลัง Public API แคบๆ', unlockStep: 5 },
    { id: 'rule-of-three', labelTh: 'ใช้ Rule of Three ก่อนรีบยุบโค้ดเป็นฟังก์ชันกลาง', unlockStep: 6 },
    { id: 'pragmatic-di', labelTh: 'วาง Dependency Inversion เฉพาะขอบเขตภายนอกอย่างพอดี', unlockStep: 8 },
  ],
  renderStep: renderModularityStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
