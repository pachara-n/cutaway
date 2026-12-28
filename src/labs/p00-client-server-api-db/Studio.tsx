import type { BaseStudioProps } from '@/lib/studioTypes';
import { GuidedStoryStudio, type GuidedStoryConfig } from '@/components/diorama/GuidedStoryStudio';
import { renderClientServerStory } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '00. Foundations / บทที่ 2 จาก 3',
    titleTh: 'Client, Server, API และ Database คุยกันยังไง',
    subtitleTh: 'รู้จักตัวละครหลักทั้ง 4 ตัวของทุกเว็บแอป ก่อนไปเรียนเรื่องฐานข้อมูลและ Scaling',
    durationLabel: '8 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: ['ภาพรวม', 'Client', 'Server', 'API', 'HTTP', 'Status', 'Database', 'Cache', 'แยกชั้น', 'สรุป'],
  legend: [
    { label: 'คำขอ', color: '#f59e0b' },
    { label: 'คำตอบ', color: '#2dd4bf' },
    { label: 'ข้อมูลถาวร', color: '#34d399' },
  ],
  objectives: [
    { id: 'roles', labelTh: 'แยกหน้าที่ Client, Server และ Database ออก', unlockStep: 2 },
    { id: 'api', labelTh: 'เข้าใจ API, JSON และคำสั่ง GET/POST/PATCH/DELETE', unlockStep: 4 },
    { id: 'status', labelTh: 'อ่านรหัส 2xx / 4xx / 5xx รู้ว่าพลาดฝั่งไหน', unlockStep: 5 },
    { id: 'db-cache', labelTh: 'รู้ว่าทำไมต้องมีทั้ง Database และ Cache', unlockStep: 7 },
  ],
  renderStep: renderClientServerStory,
};

export default function Studio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
