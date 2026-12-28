import type { BaseStudioProps } from '@/lib/studioTypes';
import { GuidedStoryStudio, type GuidedStoryConfig } from '@/components/diorama/GuidedStoryStudio';
import { renderNapkinMathStory } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '00. Foundations / บทที่ 3 จาก 3',
    titleTh: 'Napkin Math สำหรับ Junior: กะขนาดระบบให้เป็น',
    subtitleTh: 'แปลงจำนวนผู้ใช้เป็น req/s, ms, CPU%, RAM และ TB/ปี เพื่อรู้ว่าเมื่อไรต้องขยายระบบ',
    durationLabel: '8 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: ['โจทย์', 'req/s', 'ช่วงพีค', 'กี่ตัว', 'ความไว', 'CPU/RAM', 'Storage', 'เทียบขนาด', 'ต่อยอด', 'สรุป'],
  legend: [
    { label: 'ปกติ / ไหว', color: '#2dd4bf' },
    { label: 'ควรจับตา', color: '#f59e0b' },
    { label: 'เกินขีด', color: '#fb7185' },
  ],
  objectives: [
    { id: 'rps', labelTh: 'แปลงผู้ใช้ต่อวันเป็น avg req/s และ peak req/s ได้', unlockStep: 2 },
    { id: 'servers', labelTh: 'รู้ว่าทำไมแอปเล็กไม่จำเป็นต้องเริ่มด้วยระบบใหญ่', unlockStep: 3 },
    { id: 'ms-cpu', labelTh: 'เข้าใจความรู้สึกของ ms, CPU% และ RAM เต็ม', unlockStep: 5 },
    { id: 'storage', labelTh: 'กะพื้นที่ไฟล์ต่อปีและรู้ว่าเมื่อไรควรใช้ S3', unlockStep: 6 },
  ],
  renderStep: renderNapkinMathStory,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
