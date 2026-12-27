import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  InteractiveDioramaStudio,
  type InteractiveDioramaConfig,
} from '@/components/diorama/InteractiveDioramaStudio';
import { simulateHttpEvolution, type HttpEvolutionMode } from './logic';

const CONFIG: InteractiveDioramaConfig<HttpEvolutionMode> = {
  meta: {
    breadcrumb: '04. เน็ตเวิร์กและเว็บ / บทที่ 4 จาก 5',
    titleTh: 'HTTP/1.1 → HTTP/2 → HTTP/3: แก้คอขวด Head-of-Line ยังไง',
    subtitleTh: 'เปรียบเทียบท่อเดี่ยว, HTTP/2 Multiplexing, จุดตาย TCP HoL ตอนเน็ตหลุด และ QUIC บน UDP ใน HTTP/3',
    durationLabel: '10 นาที',
    engineLabel: 'Intermediate',
  },
  stepShortLabels: ['HTTP/1.1 คิวตัน', 'HTTP/2 Mux', 'จุดตาย TCP HoL', 'HTTP/3 QUIC', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'],
  legend: [
    { label: 'ส่งหลาย Stream ฉลุย', color: '#2dd4bf' },
    { label: 'QUIC (UDP)', color: '#10b981' },
    { label: 'ติด Head-of-Line', color: '#fb7185' },
  ],
  modes: [
    { id: 'http1_hol', label: 'HTTP/1.1 (ต่อแถว)' },
    { id: 'http2_mux', label: 'HTTP/2 (Multiplex)' },
    { id: 'http2_tcp_hol', label: 'HTTP/2 + เน็ตหลุด' },
    { id: 'http3_quic', label: 'HTTP/3 (QUIC/UDP)' },
  ],
  defaultMode: 'http1_hol',
  toggle: {
    labelOff: 'เน็ตนิ่ง (0% Loss)',
    labelOn: 'เน็ตมือถือหลุด (2% Loss)',
    defaultOn: false,
  },
  presetToMode: {
    http1_hol: { mode: 'http1_hol', toggle: false },
    http2_mux: { mode: 'http2_mux', toggle: false },
    http2_tcp_hol: { mode: 'http2_tcp_hol', toggle: true },
    http3_quic: { mode: 'http3_quic', toggle: true },
  },
  simulate: simulateHttpEvolution,
};

export default function HttpEvolutionStudio(props: BaseStudioProps) {
  return <InteractiveDioramaStudio {...props} config={CONFIG} />;
}
