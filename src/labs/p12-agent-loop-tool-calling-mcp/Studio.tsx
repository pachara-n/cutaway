import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateAgent, type AgentMode } from './logic';

const CONFIG: InteractiveDioramaConfig<AgentMode> = {
  meta: {
    breadcrumb: 'P12 · Software Engineering in the Agentic AI Era',
    titleTh: 'Agent Loop, Tool Calling, RAG/Hybrid Search และ MCP',
    subtitleTh: 'ผ่า ReAct Loop, เทียบ Vector RAG กับ Hybrid Search และรับมือ MCP Bloat & Poisoning',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Diorama',
  },
  stepShortLabels: [
    'ReAct Loop',
    'Hybrid Search',
    'MCP Bloat',
    'Tool Poison',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'ปลอดภัย / แม่น', color: '#2dd4bf' },
    { label: 'Schema / เตือน', color: '#f59e0b' },
    { label: 'พลาด / โดนหลอก', color: '#fb7185' },
  ],
  modes: [
    { id: 'react_loop', label: '1. ReAct Loop' },
    { id: 'vector_vs_hybrid', label: '2. Hybrid Search' },
    { id: 'mcp_bloat', label: '3. MCP Bloat' },
    { id: 'tool_poisoning', label: '4. Tool Poisoning' },
  ],
  defaultMode: 'react_loop',
  presetToMode: {
    react_loop: { mode: 'react_loop', slider: 12, toggle: true },
    vector_vs_hybrid: { mode: 'vector_vs_hybrid', slider: 12, toggle: true },
    mcp_bloat: { mode: 'mcp_bloat', slider: 60, toggle: false },
    tool_poisoning: { mode: 'tool_poisoning', slider: 12, toggle: false },
    scenario: { mode: 'mcp_bloat', slider: 64, toggle: false },
    rubric: { mode: 'react_loop', slider: 12, toggle: true },
    mastery: { mode: 'react_loop', slider: 12, toggle: true },
  },
  slider: {
    labelPrefix: 'MCP Tools:',
    unit: 'ตัว',
    min: 4,
    max: 80,
    step: 4,
    defaultValue: 12,
  },
  toggle: {
    labelOff: 'ปิดเกราะ / Vector เดี่ยว',
    labelOn: 'เปิด Allowlist / Hybrid',
    defaultOn: true,
  },
  simulate: ({ mode, sliderValue, toggleOn }) =>
    simulateAgent({ mode, sliderValue, toggleOn }),
};

export default function AgentLoopMcpStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
