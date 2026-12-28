import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTestingStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '07. Design & Testing / บทที่ 4 จาก 4',
    titleTh: 'กลยุทธ์การเทส (Unit / Integration / E2E): เลือกให้คุ้มเวลา',
    subtitleTh: 'จัดสมดุล Unit, Integration และ E2E ให้จับบั๊กจริงได้ไว ไม่หลงกลเลข 100% Coverage',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'E2E ช้า',
    'Flaky',
    'Mock หมด',
    'กับดัก %',
    'Unit',
    'Integr.',
    'E2E บาง',
    'พฤติกรรม',
    'Mutation',
    'สรุป',
  ],
  legend: [
    { label: 'คุ้มค่า/จับจริง', color: '#2dd4bf' },
    { label: 'Mutation/E2E', color: '#8b5cf6' },
    { label: 'หลอกตา/เตือน', color: '#f59e0b' },
    { label: 'ช้า/Flaky/หลุด', color: '#fb7185' },
  ],
  objectives: [
    { id: 'ice-cream', labelTh: 'เห็นข้อเสียของการอัด E2E เยอะเกินจน CI ช้าและ Flaky', unlockStep: 1 },
    { id: 'coverage-myth', labelTh: 'เข้าใจว่าทำไม 100% Coverage + Mock หมดถึงยังหลุดบั๊ก', unlockStep: 3 },
    { id: 'trophy', labelTh: 'แบ่งหน้าที่ Unit / Integration จริง / E2E บางๆ ได้คุ้มเวลา', unlockStep: 6 },
    { id: 'behavior', labelTh: 'เทสพฤติกรรมภายนอกแทนไส้ในเพื่อให้ Refactor ไม่พัง', unlockStep: 7 },
    { id: 'mutation', labelTh: 'ใช้แนวคิด Mutation Testing เช็กจุดบอดของ Assertion', unlockStep: 8 },
  ],
  renderStep: renderTestingStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
