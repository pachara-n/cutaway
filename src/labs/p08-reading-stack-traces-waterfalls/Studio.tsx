import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderTraceWaterfallStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '06. Debugging & Traces / บทที่ 2 จาก 4',
    titleTh: 'แกะ Stack Trace และ Network Waterfall ให้เจอต้นตอใน 2 นาที',
    subtitleTh: 'ข้ามเฟรม Library ไปหาบรรทัดพังจริง และอ่านแถบ Timing แยกให้ออกว่าช้าชั้นไหน',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'งง Trace',
    'ข้าม Lib',
    'Caused',
    'Timing',
    'คิวท่อ',
    'DNS/TLS',
    'TTFB ช้า',
    'ไฟล์ใหญ่',
    'ล้าง HAR',
    'สรุป',
  ],
  legend: [
    { label: 'ปกติ / แก้ถูกจุด', color: '#2dd4bf' },
    { label: 'เครือข่าย / ไฟล์ใหญ่', color: '#f59e0b' },
    { label: 'Error Chaining', color: '#8b5cf6' },
    { label: 'คอขวด / จุดพัง', color: '#fb7185' },
  ],
  objectives: [
    { id: 'stack', labelTh: 'อ่าน Stack Trace โดยข้ามเฟรม Library', unlockStep: 1 },
    { id: 'caused', labelTh: 'หาต้นตอที่ซ่อนในบล็อก Caused by', unlockStep: 2 },
    { id: 'connect', labelTh: 'แยก Queueing กับ DNS/TLS ออกจากเซิร์ฟเวอร์', unlockStep: 5 },
    { id: 'ttfb-dl', labelTh: 'ชี้ขาดคอขวด TTFB หลังบ้าน vs Download', unlockStep: 7 },
    { id: 'har', labelTh: 'ล้าง Cookie และ Token ก่อนแชร์ไฟล์ HAR', unlockStep: 8 },
  ],
  renderStep: renderTraceWaterfallStoryStep,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
