import { useMemo, useState } from 'react';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';

type PreviewMode = 'healthy' | 'db_timeout' | 'indexed';

interface ModeSpec {
  id: PreviewMode;
  questionTh: string;
  latency: string;
  tone: 'flow' | 'fault' | 'hit';
  noteTh: string;
  lessonHref: string;
  lessonLabel: string;
}

const MODES: ModeSpec[] = [
  {
    id: 'healthy',
    questionTh: 'เวลาเปิดหน้าเว็บ ข้อมูลวิ่งผ่านอะไรบ้าง?',
    latency: '128 ms',
    tone: 'flow',
    noteTh: 'คำขอเดินทางจากเบราว์เซอร์ไปที่ Web Server แล้วดึงข้อมูลจาก Database กลับมาแสดงบนหน้าจอ',
    lessonHref: '/learn/p04-request-lifecycle-e2e',
    lessonLabel: 'เปิดบท Request Lifecycle',
  },
  {
    id: 'db_timeout',
    questionTh: 'ทำไมไม่มี Index แล้วเว็บหมุนค้างจนขึ้น 504?',
    latency: '4,200 ms',
    tone: 'fault',
    noteTh: 'ฐานข้อมูลต้องไล่อ่านครบ 100,000 แถวทีละบรรทัด จน Web Server รอไม่ไหวและตัดสายเป็น 504',
    lessonHref: '/learn/p06-indexing-deep-dive',
    lessonLabel: 'เปิดบท Database Indexing',
  },
  {
    id: 'indexed',
    questionTh: 'พอใส่ B+Tree Index แล้วเร็วขึ้น 300 เท่ายังไง?',
    latency: '14 ms',
    tone: 'hit',
    noteTh: 'ฐานข้อมูลเปิดข้ามตามสารบัญ B+Tree แค่ 3 ก้าวก็เจอแถวเป้าหมายทันที ไม่ต้องอ่านทั้งตาราง',
    lessonHref: '/learn/p06-indexing-deep-dive',
    lessonLabel: 'ทดลองเทียบ Index แบบละเอียด',
  },
];

export default function HeroDioramaPreview() {
  const [mode, setMode] = useState<PreviewMode>('healthy');

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isFault = mode === 'db_timeout';
    const isIndexed = mode === 'indexed';

    return {
      viewBox: [35, 38, 730, 355],
      ariaLabel: 'เวทีจำลองการทำงานของระบบแบบ 2.5 มิติ',
      nodes: [
        {
          id: 'client',
          x: 145,
          y: 225,
          kind: 'laptop',
          color: isFault ? 'rose' : 'blue',
          label: 'เบราว์เซอร์ผู้ใช้',
          sublabel: isFault ? 'รอคำตอบเกินเวลา' : 'GET /orders',
          badge: isFault ? '504 Timeout' : '200 OK',
          badgeTone: isFault ? 'fault' : 'teal',
          visible: true,
          fault: isFault,
        },
        {
          id: 'api',
          x: 400,
          y: 225,
          kind: 'server',
          color: isFault ? 'amber' : 'teal',
          label: 'Web Server',
          sublabel: isFault ? 'รอ DB จนตัดสาย' : 'รับคำขอและดึงข้อมูล',
          badge: isFault ? 'Waiting...' : isIndexed ? '14 ms' : '128 ms',
          badgeTone: isFault ? 'amber' : 'teal',
          visible: true,
        },
        {
          id: 'db',
          x: 655,
          y: 225,
          kind: isIndexed ? 'tree' : 'database',
          color: isFault ? 'rose' : isIndexed ? 'emerald' : 'violet',
          label: isIndexed ? 'DB + B+Tree Index' : 'Database',
          sublabel: isFault ? 'Seq Scan 100,000 แถว' : isIndexed ? 'หาเจอใน 3 ก้าว' : 'ดึงรายการออเดอร์',
          badge: isFault ? 'CPU 100%' : isIndexed ? '2 ms Seek' : '32 ms',
          badgeTone: isFault ? 'fault' : isIndexed ? 'teal' : 'violet',
          metaSlots: isIndexed ? ['1..30', '31..70', '71..99'] : undefined,
          visible: true,
          fault: isFault,
          highlight: isIndexed,
        },
      ],
      links: [
        {
          id: 'c-api',
          from: { x: 205, y: 225 },
          to: { x: 342, y: 225 },
          control: { x: 274, y: 185 },
          visible: true,
          color: isFault ? 'rose' : 'blue',
          label: isFault ? 'หมดเวลารอ (504)' : 'HTTPS Request',
          labelTone: isFault ? 'fault' : 'neutral',
          fault: isFault,
          packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' },
        },
        {
          id: 'api-db',
          from: { x: 458, y: 225 },
          to: { x: 595, y: 225 },
          control: { x: 526, y: 185 },
          visible: true,
          color: isFault ? 'rose' : isIndexed ? 'emerald' : 'violet',
          label: isFault ? 'Full Scan 100k แถว' : isIndexed ? 'Index Seek (3 hops)' : 'SQL Query',
          labelTone: isFault ? 'fault' : isIndexed ? 'teal' : 'violet',
          fault: isFault,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
      ],
    };
  }, [mode]);

  const activeSpec = MODES.find((m) => m.id === mode) ?? MODES[0]!;

  return (
    <div
      className="rounded-[14px] border overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_340px]"
      style={{
        background: 'var(--sheet)',
        borderColor: 'var(--line-strong)',
      }}
    >
      {/* Left: Wide Cinematic 2.5D Stage */}
      <div className="flex flex-col min-w-0" style={{ background: '#0b0d12' }}>
        <div className="h-[300px] sm:h-[360px] w-full">
          <DioramaCanvas scene={scene} />
        </div>
        <div
          className="px-5 py-3 border-t flex items-center justify-between gap-4 text-[13px]"
          style={{ borderColor: 'var(--line)', background: 'var(--paper)' }}
        >
          <p className="truncate" style={{ color: 'var(--ink-2)' }}>
            {activeSpec.noteTh}
          </p>
          <a
            href={activeSpec.lessonHref}
            className="shrink-0 font-semibold hover:underline"
            style={{ color: 'var(--brand-ink)' }}
          >
            {activeSpec.lessonLabel} →
          </a>
        </div>
      </div>

      {/* Right: Clean Interactive Scenario Selector List */}
      <div
        className="border-t lg:border-t-0 lg:border-l flex flex-col justify-between"
        style={{ borderColor: 'var(--line)', background: 'var(--sheet)' }}
      >
        <div className="divide-y" style={{ borderColor: 'var(--line-soft)' }} role="group" aria-label="เลือกสถานการณ์จำลองบนหน้าแรก">
          {MODES.map((item) => {
            const isActive = item.id === mode;
            const latencyColor =
              item.tone === 'fault'
                ? 'var(--tone-red-ink)'
                : item.tone === 'hit'
                  ? 'var(--brand-ink)'
                  : 'var(--tone-blue-ink)';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                aria-pressed={isActive}
                className="w-full text-left px-5 py-4.5 transition-colors cursor-pointer space-y-1.5"
                style={{
                  borderColor: 'var(--line-soft)',
                  background: isActive ? 'var(--tint-brand)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-[12px] font-semibold"
                    style={{ color: latencyColor }}
                  >
                    {item.latency}
                  </span>
                  {isActive && (
                    <span className="text-[11.5px] font-semibold" style={{ color: 'var(--brand-ink)' }}>
                      กำลังแสดง
                    </span>
                  )}
                </div>
                <div
                  className="text-[14.5px] font-semibold leading-snug"
                  style={{ color: isActive ? 'var(--ink)' : 'var(--ink-2)' }}
                >
                  {item.questionTh}
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-5 py-3.5 border-t text-[12.5px]" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
          กดสลับแต่ละหัวข้อด้านบนเพื่อดูการเปลี่ยนแปลงของระบบแบบเรียลไทม์
        </div>
      </div>
    </div>
  );
}
