import { useState } from 'react';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';

interface ExplorerTopic {
  num: string;
  slug: string;
  title: string;
  subtitleTh: string;
  whyTh: string;
  scene: DioramaSceneSpec;
}

const TOPICS: ExplorerTopic[] = [
  {
    num: '01',
    slug: 'p04-request-lifecycle-e2e',
    title: 'Request Lifecycle',
    subtitleTh: 'พิมพ์ชื่อเว็บแล้วกด Enter',
    whyTh: 'ตามรอยคำขอจากเบราว์เซอร์ ผ่าน DNS, HTTPS และ Web Server จนถึง Database พร้อมแยกให้ออกระหว่าง 502 กับ 504',
    scene: {
      viewBox: [35, 35, 730, 340],
      ariaLabel: 'ตัวอย่างบทเรียน Request Lifecycle',
      nodes: [
        {
          id: 'req',
          x: 135,
          y: 225,
          kind: 'laptop',
          color: 'blue',
          label: 'HTTP Request',
          sublabel: 'shop.example',
          visible: true,
        },
        {
          id: 'dns',
          x: 340,
          y: 155,
          kind: 'tower',
          color: 'amber',
          label: 'DNS Lookup',
          badge: '18 ms',
          badgeTone: 'amber',
          visible: true,
        },
        {
          id: 'srv',
          x: 470,
          y: 265,
          kind: 'server',
          color: 'teal',
          label: 'Web Server',
          badge: 'HTTPS OK',
          badgeTone: 'teal',
          visible: true,
        },
        {
          id: 'db',
          x: 665,
          y: 205,
          kind: 'database',
          color: 'violet',
          label: 'DB Query',
          badge: '32 ms',
          badgeTone: 'violet',
          visible: true,
        },
      ],
      links: [
        {
          id: 'r-dns',
          from: { x: 192, y: 200 },
          to: { x: 284, y: 168 },
          visible: true,
          color: 'amber',
          label: 'ถาม IP',
          labelTone: 'amber',
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'r-srv',
          from: { x: 198, y: 242 },
          to: { x: 412, y: 268 },
          visible: true,
          color: 'teal',
          label: 'TLS 1.3',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'srv-db',
          from: { x: 526, y: 252 },
          to: { x: 610, y: 218 },
          visible: true,
          color: 'violet',
          label: 'SELECT',
          labelTone: 'violet',
          packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
        },
      ],
    },
  },
  {
    num: '02',
    slug: 'p01-memory-stack-heap',
    title: 'Stack & Heap',
    subtitleTh: 'หน่วยความจำและป้ายชี้ Object',
    whyTh: 'เห็นชัดว่าทำไมแก้ค่า Object ในฟังก์ชันแล้วตัวนอกเปลี่ยนตาม และ Stack Overflow เกิดขึ้นตอนไหน',
    scene: {
      viewBox: [35, 35, 730, 340],
      ariaLabel: 'ตัวอย่างบทเรียน Stack vs Heap',
      nodes: [
        {
          id: 'stack',
          x: 225,
          y: 225,
          kind: 'stack',
          color: 'teal',
          label: 'Stack · คิวฟังก์ชัน',
          sublabel: 'เข้าทีหลังออกก่อน (LIFO)',
          badge: '3 เฟรม',
          badgeTone: 'teal',
          metaSlots: ['main()', 'checkout()', 'applyTax()'],
          visible: true,
        },
        {
          id: 'heap',
          x: 565,
          y: 225,
          kind: 'heap',
          color: 'violet',
          label: 'Heap · ก้อน Object #0x4A',
          sublabel: 'ยอด 500 ฿',
          badge: 'Shared Ref',
          badgeTone: 'violet',
          metaSlots: ['0x4A', '500฿'],
          visible: true,
        },
      ],
      links: [
        {
          id: 'ref',
          from: { x: 295, y: 215 },
          to: { x: 495, y: 215 },
          control: { x: 395, y: 185 },
          visible: true,
          color: 'teal',
          label: 'main → 0x4A',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa' },
        },
      ],
    },
  },
  {
    num: '03',
    slug: 'p06-indexing-deep-dive',
    title: 'B+Tree Index',
    subtitleTh: 'ทำไมมี Index แล้วเร็วขึ้น 300 เท่า',
    whyTh: 'เปรียบเทียบการไล่อ่านทั้งตาราง (Seq Scan) กับการกระโดดลงต้นไม้ B+Tree แค่ 3 ก้าว พร้อมกฎ ESR vs ERS',
    scene: {
      viewBox: [35, 35, 730, 340],
      ariaLabel: 'ตัวอย่างบทเรียน B+Tree Index',
      nodes: [
        {
          id: 'root',
          x: 400,
          y: 120,
          kind: 'tree',
          color: 'amber',
          label: 'Root Node',
          badge: '3 Hops',
          badgeTone: 'amber',
          metaSlots: ['1..40', '41..99'],
          visible: true,
        },
        {
          id: 'leaf',
          x: 240,
          y: 275,
          kind: 'bucket',
          color: 'teal',
          label: 'Leaf Page เป้าหมาย',
          sublabel: 'user_id = 42',
          metaSlots: ['*#1', '*#2', '#3'],
          visible: true,
          highlight: true,
        },
        {
          id: 'disk',
          x: 565,
          y: 275,
          kind: 'disk',
          color: 'violet',
          label: 'ตารางจริงบนดิสก์',
          sublabel: 'หยิบเฉพาะ 20 แถว',
          badge: '2 ms',
          badgeTone: 'teal',
          visible: true,
        },
      ],
      links: [
        {
          id: 'r-l',
          from: { x: 355, y: 155 },
          to: { x: 275, y: 230 },
          visible: true,
          color: 'amber',
          label: 'user=42',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'l-d',
          from: { x: 305, y: 275 },
          to: { x: 495, y: 275 },
          visible: true,
          color: 'teal',
          label: 'Fetch 20 rows',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa' },
        },
      ],
    },
  },
  {
    num: '04',
    slug: 'p01-concurrency-race-conditions',
    title: 'Race Condition',
    subtitleTh: 'เมื่อ 2 คนกดถอนเงินพร้อมกัน',
    whyTh: 'เห็นจังหวะแทรกคิวที่ทำให้เงิน 1,000 ถูกถอนออก 1,600 บาท และพิสูจน์การป้องกันด้วย Atomic Conditional Update',
    scene: {
      viewBox: [35, 35, 730, 340],
      ariaLabel: 'ตัวอย่างบทเรียน Race Condition',
      nodes: [
        {
          id: 'req-a',
          x: 155,
          y: 145,
          kind: 'laptop',
          color: 'teal',
          label: 'Req A (ถอน 800)',
          visible: true,
        },
        {
          id: 'req-b',
          x: 155,
          y: 295,
          kind: 'laptop',
          color: 'rose',
          label: 'Req B (ถอน 800)',
          visible: true,
          fault: true,
        },
        {
          id: 'guard',
          x: 415,
          y: 220,
          kind: 'shield',
          color: 'teal',
          label: 'Atomic Guard',
          sublabel: 'WHERE balance >= 800',
          badge: 'LOCKED',
          badgeTone: 'teal',
          visible: true,
        },
        {
          id: 'vault',
          x: 655,
          y: 220,
          kind: 'database',
          color: 'violet',
          label: 'Accounts DB',
          sublabel: 'คงเหลือ 200 ฿',
          visible: true,
        },
      ],
      links: [
        {
          id: 'a-g',
          from: { x: 215, y: 162 },
          to: { x: 358, y: 205 },
          visible: true,
          color: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'b-g',
          from: { x: 215, y: 280 },
          to: { x: 358, y: 235 },
          visible: true,
          color: 'rose',
          dashed: true,
          label: 'รอคิว',
          labelTone: 'fault',
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
        {
          id: 'g-v',
          from: { x: 472, y: 220 },
          to: { x: 598, y: 220 },
          visible: true,
          color: 'violet',
          label: 'Atomic CAS',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa' },
        },
      ],
    },
  },
  {
    num: '05',
    slug: 'p12-agent-loop-tool-calling-mcp',
    title: 'Agent Loop & MCP',
    subtitleTh: 'เบื้องหลัง AI Agent และ Tool Calling',
    whyTh: 'เข้าใจว่า LLM ไม่ได้รันโค้ดเอง แต่ส่ง JSON ผ่าน Agent Harness พร้อมวิธีป้องกัน Tool Poisoning',
    scene: {
      viewBox: [35, 35, 730, 340],
      ariaLabel: 'ตัวอย่างบทเรียน Agent Loop & MCP',
      nodes: [
        {
          id: 'llm',
          x: 150,
          y: 215,
          kind: 'cpu',
          color: 'violet',
          label: 'LLM (Think)',
          badge: 'Plan + JSON',
          badgeTone: 'violet',
          metaSlots: ['ReAct'],
          visible: true,
        },
        {
          id: 'host',
          x: 400,
          y: 215,
          kind: 'shield',
          color: 'teal',
          label: 'Agent Harness',
          badge: 'Policy OK',
          badgeTone: 'teal',
          visible: true,
        },
        {
          id: 'tool',
          x: 650,
          y: 215,
          kind: 'server',
          color: 'blue',
          label: 'MCP Tool',
          badge: 'Sandbox',
          badgeTone: 'neutral',
          visible: true,
        },
      ],
      links: [
        {
          id: 'l1',
          from: { x: 210, y: 205 },
          to: { x: 342, y: 205 },
          control: { x: 276, y: 165 },
          visible: true,
          color: 'violet',
          label: 'tool_call',
          labelTone: 'violet',
          packet: { mode: 'forward', outboundColor: '#a78bfa' },
        },
        {
          id: 'l2',
          from: { x: 458, y: 205 },
          to: { x: 590, y: 205 },
          control: { x: 524, y: 165 },
          visible: true,
          color: 'teal',
          label: 'Execute',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'l3',
          from: { x: 590, y: 240 },
          to: { x: 210, y: 240 },
          control: { x: 400, y: 345 },
          visible: true,
          color: 'blue',
          label: 'Observation กลับไปคิดต่อ',
          labelTone: 'neutral',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
      ],
    },
  },
];

export default function SplitCourseExplorer() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = TOPICS[activeIdx] ?? TOPICS[0]!;

  return (
    <div
      className="rounded-[16px] border overflow-hidden grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)]"
      style={{
        background: 'var(--sheet)',
        borderColor: 'var(--line-strong)',
      }}
    >
      {/* Left: Clean Selectable Topic List */}
      <div
        className="p-3 border-b lg:border-b-0 lg:border-r flex flex-col justify-between gap-2"
        style={{ borderColor: 'var(--line)', background: 'var(--paper)' }}
      >
        <div className="space-y-1" role="tablist" aria-label="เลือกดูตัวอย่างบทเรียนเด่น">
          {TOPICS.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIdx(idx)}
                className="w-full text-left px-3.5 py-3 rounded-[10px] transition-colors cursor-pointer flex items-center gap-3 border"
                style={
                  isSelected
                    ? {
                        background: 'var(--tint-brand)',
                        borderColor: 'var(--brand-border)',
                        color: 'var(--ink)',
                      }
                    : {
                        background: 'transparent',
                        borderColor: 'transparent',
                        color: 'var(--ink-2)',
                      }
                }
              >
                <span
                  className="font-mono text-[12px] font-semibold shrink-0"
                  style={{ color: isSelected ? 'var(--brand-ink)' : 'var(--muted-2)' }}
                >
                  {item.num}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-bold truncate" style={{ color: isSelected ? 'var(--ink)' : 'var(--ink-2)' }}>
                    {item.title}
                  </span>
                  <span className="block text-[12px] truncate" style={{ color: 'var(--muted)' }}>
                    {item.subtitleTh}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <a
          href="/curriculum"
          className="px-3.5 py-2.5 text-[12.5px] font-semibold rounded-[9px] flex items-center justify-between transition-colors hover:bg-[var(--ctrl-bg)]"
          style={{ color: 'var(--muted)' }}
        >
          <span>ดูครบทั้ง 50 บท (12 หมวด)</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>

      {/* Right: Live 2.5D Preview Canvas + 1-line Thai context & Direct Open CTA */}
      <div className="flex flex-col min-w-0" style={{ background: 'var(--diorama-bg)' }}>
        <div className="h-[300px] sm:h-[340px] w-full">
          <DioramaCanvas key={active.slug} scene={active.scene} />
        </div>

        <div
          className="px-5 py-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ borderColor: 'var(--line)', background: 'var(--sheet)' }}
        >
          <p className="text-[13.5px] leading-[1.65]" style={{ color: 'var(--ink-2)' }}>
            {active.whyTh}
          </p>
          <a
            href={`/learn/${active.slug}`}
            className="dts-btn-pop h-10 px-4 text-[13.5px] inline-flex items-center gap-2 shrink-0 self-start sm:self-center"
          >
            <span>เปิดบทนี้</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
