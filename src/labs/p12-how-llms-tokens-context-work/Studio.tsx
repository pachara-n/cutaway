import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderLlmStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '09. AI-Era Engineering / บทที่ 1 จาก 4',
    titleTh: 'กลไก LLM: Tokens, Context Window, KV Cache และอาการหลอน',
    subtitleTh: 'เข้าใจ LLM ในฐานะ Stateless Next-Token Predictor พร้อมรักษา KV Cache ให้ไม่แตก',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ส่งซ้ำ',
    'Tokens',
    'ไทย ×2',
    'KV Cache',
    'เรียงหัว',
    'พัง 0%',
    'Ctx Rot',
    'หลอน',
    'คัดคม',
    'สรุป',
  ],
  legend: [
    { label: 'Cache Hit/คม', color: '#2dd4bf' },
    { label: 'Token/Stateless', color: '#8b5cf6' },
    { label: 'เตือน/รก', color: '#f59e0b' },
    { label: 'Cache พัง/หลอน', color: '#fb7185' },
  ],
  objectives: [
    { id: 'stateless', labelTh: 'เข้าใจว่า LLM เป็น Stateless และส่งประวัติซ้ำทุกเทิร์น', unlockStep: 0 },
    { id: 'thai-tok', labelTh: 'รู้ว่าภาษาไทยแตกเป็น Token ถี่กว่าอังกฤษ ~2 เท่า', unlockStep: 2 },
    { id: 'kv-cache', labelTh: 'เรียง Static Prefix ไว้ต้น Prompt เพื่อเลี้ยง KV Cache', unlockStep: 4 },
    { id: 'context-rot', labelTh: 'แยกความต่างระหว่างหน้าต่างใหญ่กับ Context Rot / Hallucination', unlockStep: 7 },
    { id: 'compaction', labelTh: 'คัดข้อมูลให้คมและทำ Compaction เมื่อคุยยาว', unlockStep: 8 },
  ],
  renderStep: renderLlmStoryStep,
};

export default function LlmTokensContextStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
