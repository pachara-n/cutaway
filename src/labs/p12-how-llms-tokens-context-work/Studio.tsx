import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { simulateLlm, type LlmMode } from './logic';

const CONFIG: InteractiveDioramaConfig<LlmMode> = {
  meta: {
    breadcrumb: 'P12 · Software Engineering in the Agentic AI Era',
    titleTh: 'กลไก LLM: Tokens, Context Window, KV Cache และอาการหลอน',
    subtitleTh: 'มองทะลุ Stateless Next-Token Predictor, Prefix KV Cache และอาการ Context Rot',
    durationLabel: '10 นาที',
    engineLabel: '2.5D Diorama',
  },
  stepShortLabels: [
    'Next-Token',
    'KV Cache',
    'Cache พัง',
    'Context Rot',
    'ซ้อมแก้จริง',
    'Rubric',
    'สรุป',
  ],
  legend: [
    { label: 'Cache Hit / ไว', color: '#2dd4bf' },
    { label: 'Token / คำเตือน', color: '#f59e0b' },
    { label: 'Cache พัง / หลอน', color: '#fb7185' },
  ],
  modes: [
    { id: 'next_token', label: '1. Next-Token' },
    { id: 'kv_cache_hit', label: '2. KV Cache Hit' },
    { id: 'prefix_busted', label: '3. Prefix พัง' },
    { id: 'context_rot', label: '4. Context Rot' },
  ],
  defaultMode: 'next_token',
  presetToMode: {
    next_token: { mode: 'next_token', slider: 24, toggle: true },
    kv_cache_hit: { mode: 'kv_cache_hit', slider: 48, toggle: false },
    prefix_busted: { mode: 'prefix_busted', slider: 48, toggle: false },
    context_rot: { mode: 'context_rot', slider: 112, toggle: false },
    scenario: { mode: 'prefix_busted', slider: 64, toggle: false },
    rubric: { mode: 'kv_cache_hit', slider: 32, toggle: false },
    mastery: { mode: 'kv_cache_hit', slider: 32, toggle: false },
  },
  slider: {
    labelPrefix: 'Context:',
    unit: 'k tok',
    min: 4,
    max: 128,
    step: 4,
    defaultValue: 32,
  },
  toggle: {
    labelOff: 'ข้อความอังกฤษ',
    labelOn: 'ข้อความไทย (~2x)',
    defaultOn: false,
  },
  simulate: ({ mode, sliderValue, toggleOn }) =>
    simulateLlm({ mode, sliderValue, toggleOn }),
};

export default function LlmTokensContextStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
