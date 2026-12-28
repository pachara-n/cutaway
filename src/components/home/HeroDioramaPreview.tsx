import { useMemo, useState, type CSSProperties } from 'react';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';

type HeroTab = 'request_flow' | 'cache_hit' | 'timeout_recovery';

const TABS: Array<{ id: HeroTab; label: string }> = [
  { id: 'request_flow', label: 'Request Flow' },
  { id: 'cache_hit', label: 'Cache Hit' },
  { id: 'timeout_recovery', label: 'Timeout 504' },
];

export default function HeroDioramaPreview() {
  const [tab, setTab] = useState<HeroTab>('request_flow');

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isCache = tab === 'cache_hit';
    const isFault = tab === 'timeout_recovery';

    return {
      viewBox: [30, 35, 740, 345],
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงการไหลของคำขอระหว่าง Client, API Gateway และ Postgres DB',
      nodes: [
        {
          id: 'client',
          x: 145,
          y: 220,
          kind: 'laptop',
          color: isFault ? 'rose' : 'teal',
          label: 'Client',
          sublabel: isFault ? 'Timeout 504' : 'GET /orders',
          badge: isFault ? '504 Error' : '200 OK',
          badgeTone: isFault ? 'fault' : 'teal',
          visible: true,
          fault: isFault,
        },
        {
          id: 'gateway',
          x: 400,
          y: 220,
          kind: 'server',
          color: isFault ? 'amber' : isCache ? 'teal' : 'blue',
          label: 'API Gateway',
          sublabel: isCache ? 'ตอบจาก Cache ทันที' : isFault ? 'รอ DB จนตัดสาย' : 'ตรวจสอบและส่งต่อ',
          badge: isCache ? '8 ms · HIT' : isFault ? 'Waiting...' : '128 ms',
          badgeTone: isCache ? 'teal' : isFault ? 'amber' : 'teal',
          visible: true,
          highlight: isCache,
        },
        {
          id: 'db',
          x: 655,
          y: 220,
          kind: 'database',
          color: isFault ? 'rose' : isCache ? 'slate' : 'emerald',
          label: 'Postgres DB',
          sublabel: isCache ? 'ไม่ต้องแตะดิสก์' : isFault ? 'Seq Scan 100k แถว' : 'Index Seek 3 hops',
          badge: isCache ? 'Bypassed' : isFault ? '4,200 ms!' : '14 ms',
          badgeTone: isCache ? 'neutral' : isFault ? 'fault' : 'teal',
          visible: true,
          dimmed: isCache,
          fault: isFault,
        },
      ],
      links: [
        {
          id: 'c-gw-out',
          from: { x: 205, y: 205 },
          to: { x: 342, y: 205 },
          control: { x: 274, y: 158 },
          visible: true,
          color: isFault ? 'rose' : 'teal',
          label: isCache ? 'GET /orders' : '200 OK',
          labelTone: isFault ? 'fault' : 'teal',
          fault: isFault,
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'gw-c-ret',
          from: { x: 342, y: 238 },
          to: { x: 205, y: 238 },
          control: { x: 274, y: 282 },
          visible: true,
          color: isFault ? 'rose' : 'amber',
          fault: isFault,
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'gw-db-out',
          from: { x: 458, y: 205 },
          to: { x: 595, y: 205 },
          control: { x: 526, y: 158 },
          visible: true,
          color: isFault ? 'rose' : 'amber',
          dashed: isCache,
          dimmed: isCache,
          label: isCache ? '0 DB calls' : isFault ? 'Seq Scan ช้ามาก' : '128 ms',
          labelTone: isFault ? 'fault' : isCache ? 'neutral' : 'amber',
          fault: isFault,
          packet: { mode: isCache ? 'none' : 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'db-gw-ret',
          from: { x: 595, y: 238 },
          to: { x: 458, y: 238 },
          control: { x: 526, y: 282 },
          visible: !isCache,
          color: isFault ? 'rose' : 'teal',
          label: isFault ? 'หมดเวลารอ' : '14 ms',
          labelTone: isFault ? 'fault' : 'teal',
          fault: isFault,
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
      ],
    };
  }, [tab]);

  return (
    <div className="relative flex flex-col items-center">
      {/* Subtle Isometric Diamond Floor Behind the Floating 2.5D Stage */}
      <div className="relative w-full max-w-[920px] h-[300px] sm:h-[360px] flex items-center justify-center">
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          viewBox="0 0 920 360"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern id="hero-iso-grid" width="48" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 48 14 L 24 28 L 0 14 Z"
                fill="none"
                style={{ stroke: 'var(--hero-iso-stroke)' }}
                strokeWidth="0.8"
              />
            </pattern>
            <radialGradient id="hero-iso-fade" cx="50%" cy="52%" r="48%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="72%" stopColor="white" stopOpacity="0.45" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id="hero-iso-mask">
              <rect width="920" height="360" fill="url(#hero-iso-fade)" />
            </mask>
          </defs>
          <rect width="920" height="360" fill="url(#hero-iso-grid)" mask="url(#hero-iso-mask)" />
        </svg>

        <div className="relative z-10 w-full h-full" style={{ '--diorama-halo': 'var(--hero-bg)' } as CSSProperties}>
          <DioramaCanvas scene={scene} transparent />
        </div>
      </div>

      {/* Minimal Floating 3-Tab Switcher Pill Directly Underneath */}
      <div
        className="relative z-10 -mt-2 inline-flex items-center gap-1 p-1 rounded-[12px] border"
        style={{
          background: 'var(--hero-tab-bg)',
          borderColor: 'var(--hero-tab-border)',
          backdropFilter: 'blur(10px)',
        }}
        role="tablist"
        aria-label="สลับสถานะจำลองบนหน้าแรก"
      >
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className="px-4 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer"
              style={
                active
                  ? {
                      background: 'var(--tint-brand)',
                      color: 'var(--brand-ink)',
                      border: '1px solid var(--brand-border)',
                    }
                  : {
                      background: 'transparent',
                      color: 'var(--muted)',
                      border: '1px solid transparent',
                    }
              }
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
