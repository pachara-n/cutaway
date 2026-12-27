import { useState } from 'react';

export interface AnswerComparisonProps {
  juniorTh: string;
  solidMidTh: string;
}

export function AnswerComparison({ juniorTh, solidMidTh }: AnswerComparisonProps) {
  const [tab, setTab] = useState<'mid' | 'junior'>('mid');

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
          เทียบคำตอบสัมภาษณ์
        </h3>
        <div
          className="dts-segmented inline-grid grid-cols-2 gap-0.5"
          role="tablist"
          aria-label="เลือกดูตัวอย่างคำตอบ"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'junior'}
            onClick={() => setTab('junior')}
            className="dts-segmented-btn px-2.5 py-1 text-[12px] cursor-pointer"
          >
            คำตอบทั่วไป
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mid'}
            onClick={() => setTab('mid')}
            className="dts-segmented-btn px-2.5 py-1 text-[12px] cursor-pointer"
          >
            ระดับ Solid Mid
          </button>
        </div>
      </div>

      {/* Single Calm Borderless Recessed Surface (zero nested neon boxes!) */}
      <div
        key={tab}
        className="rounded-[12px] p-4 space-y-2 anim-value-in"
        style={{
          background: tab === 'mid' ? 'var(--tint-brand)' : 'var(--tint-fault)',
        }}
      >
        <div className="flex items-center gap-2 text-[12.5px] font-semibold">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: tab === 'mid' ? 'var(--brand-solid)' : 'var(--eng-fault)' }}
            aria-hidden="true"
          />
          <span style={{ color: tab === 'mid' ? 'var(--brand-ink)' : 'var(--tone-red-ink)' }}>
            {tab === 'mid' ? 'สิ่งที่คนสัมภาษณ์อยากได้ยิน' : 'จุดที่มักตอบสั้นหรือผิวเกินไป'}
          </span>
        </div>
        <p className="text-[14.5px] leading-[1.78]" style={{ color: 'var(--ink)' }}>
          {tab === 'mid' ? solidMidTh : juniorTh}
        </p>
      </div>
    </section>
  );
}
