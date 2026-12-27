import { useMemo, useState } from 'react';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';

type PreviewMode = 'healthy' | 'db_timeout' | 'indexed';

const MODE_META: Record<
  PreviewMode,
  { label: string; latency: string; tone: 'hit' | 'fault' | 'flow'; noteTh: string }
> = {
  healthy: {
    label: '1. วิ่งปกติ',
    latency: '128 ms',
    tone: 'flow',
    noteTh: 'คำขอวิ่งจากเบราว์เซอร์ ผ่านเซิร์ฟเวอร์ ไปหยิบข้อมูลจากฐานข้อมูลแล้วส่งหน้าเว็บกลับ',
  },
  db_timeout: {
    label: '2. ลองทำพัง (504)',
    latency: '4,200 ms!',
    tone: 'fault',
    noteTh: 'ไม่มี Index: ฐานข้อมูลต้องไล่อ่านครบ 100,000 แถวจนค้าง เซิร์ฟเวอร์รอไม่ไหวจึงส่ง 504 กลับ!',
  },
  indexed: {
    label: '3. ใส่ B+Tree Index',
    latency: '14 ms',
    tone: 'hit',
    noteTh: 'พอมีสารบัญ B+Tree: เปิดข้ามไปหาแถวเป้าหมายเจอใน 3 ก้าว เร็วขึ้นกว่า 300 เท่า!',
  },
};

export default function HeroDioramaPreview() {
  const [mode, setMode] = useState<PreviewMode>('healthy');

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isFault = mode === 'db_timeout';
    const isIndexed = mode === 'indexed';

    return {
      viewBox: [35, 38, 730, 355],
      ariaLabel: 'ตัวอย่างเวทีจำลอง 2.5D Diorama ของ Cutaway',
      nodes: [
        {
          id: 'client',
          x: 145,
          y: 225,
          kind: 'laptop',
          color: isFault ? 'rose' : 'blue',
          label: 'เบราว์เซอร์ผู้ใช้',
          sublabel: isFault ? 'หมุนค้างรอคำตอบ' : 'GET /orders',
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
          sublabel: isFault ? 'รอ DB จนหมดเวลา' : 'รับคำขอและดึงข้อมูล',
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
          sublabel: isFault ? 'Seq Scan 100,000 แถว!' : isIndexed ? 'หาเจอใน 3 ก้าว!' : 'ดึงรายการออเดอร์',
          badge: isFault ? 'CPU 100%!' : isIndexed ? '2 ms Seek' : '32 ms',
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
          label: isFault ? 'รอเกินเวลา (504)' : 'HTTPS Request',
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
          label: isFault ? 'Full Scan ช้ามาก!' : isIndexed ? 'Index Seek (3 hops)' : 'SQL Query',
          labelTone: isFault ? 'fault' : isIndexed ? 'teal' : 'violet',
          fault: isFault,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
      ],
    };
  }, [mode]);

  const info = MODE_META[mode];

  return (
    <div
      className="rounded-[18px] border overflow-hidden flex flex-col"
      style={{
        background: 'var(--sheet)',
        borderColor: 'var(--line-strong)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.34)',
      }}
    >
      {/* Top interactive status bar */}
      <div
        className="px-4 py-3 border-b flex items-center justify-between gap-3"
        style={{ borderColor: 'var(--line)', background: 'var(--paper)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              background:
                info.tone === 'fault' ? '#fb7185' : info.tone === 'hit' ? '#2dd4bf' : '#38bdf8',
            }}
            aria-hidden="true"
          />
          <span className="text-[12.5px] font-semibold truncate" style={{ color: 'var(--ink-2)' }}>
            ลองกดสลับสถานะดูเวที 2.5D ขยับจริง
          </span>
        </div>
        <span
          className={`dts-pill font-mono ${
            info.tone === 'fault' ? 'dts-pill--red' : info.tone === 'hit' ? 'dts-pill--brand' : 'dts-pill--blue'
          }`}
        >
          {info.latency}
        </span>
      </div>

      {/* Live 2.5D Isometric Stage */}
      <div className="h-[290px] sm:h-[320px] w-full" style={{ background: '#0b0d12' }}>
        <DioramaCanvas scene={scene} />
      </div>

      {/* Tactile Mode Switcher + 1-line explanation */}
      <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--line)', background: 'var(--sheet)' }}>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ลองเปลี่ยนสถานะจำลอง">
          {(Object.keys(MODE_META) as PreviewMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className="hw-radio px-3 py-1.5 text-[12.5px] cursor-pointer"
            >
              {MODE_META[m].label}
            </button>
          ))}
        </div>
        <p className="text-[13px] leading-[1.6]" style={{ color: 'var(--ink-2)' }}>
          {info.noteTh}
        </p>
      </div>
    </div>
  );
}
