import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  GuidedStoryStudio,
  type GuidedStoryConfig,
} from '@/components/diorama/GuidedStoryStudio';
import { renderAgentStoryStep } from './story';

const CONFIG: GuidedStoryConfig = {
  meta: {
    breadcrumb: '09. AI-Era Engineering / บทที่ 2 จาก 4',
    titleTh: 'Agent Loop, Tool Calling, RAG/Hybrid Search และ MCP',
    subtitleTh: 'ดูกลไก ReAct Loop, ทำไมงานโค้ดต้อง Hybrid Search และวิธีคุม MCP ให้ปลอดภัย',
    durationLabel: '10 นาที',
    engineLabel: 'Guided Story',
  },
  stepShortLabels: [
    'ไม่มีมือ',
    'ReAct',
    'Vector',
    'Hybrid',
    'MCP',
    'Bloat',
    'Lazy',
    'Poison',
    'Gate',
    'สรุป',
  ],
  legend: [
    { label: 'ปลอดภัย/แม่น', color: '#2dd4bf' },
    { label: 'LLM/Vector', color: '#8b5cf6' },
    { label: 'Schema/เตือน', color: '#f59e0b' },
    { label: 'พลาด/Injection', color: '#fb7185' },
  ],
  objectives: [
    { id: 'react', labelTh: 'แยกบทบาท LLM (ส่ง JSON) กับ Host Harness (รันจริง)', unlockStep: 1 },
    { id: 'hybrid', labelTh: 'รู้ว่าทำไม Hybrid Search (Vector + grep/BM25) ชนะในงานโค้ด', unlockStep: 3 },
    { id: 'mcp-bloat', labelTh: 'แก้ MCP Schema Bloat ด้วยการเปิดเฉพาะที่ใช้ / Lazy Load', unlockStep: 6 },
    { id: 'host-gate', labelTh: 'กัน Tool Poisoning ที่ชั้น Host ด้วย Allowlist + Human Approval', unlockStep: 8 },
  ],
  renderStep: renderAgentStoryStep,
};

export default function AgentLoopMcpStudio(props: BaseStudioProps) {
  return <GuidedStoryStudio {...props} config={CONFIG} />;
}
