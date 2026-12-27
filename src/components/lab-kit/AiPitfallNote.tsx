import type { AiEraPitfall } from '@/lib/studioTypes';

export interface AiPitfallNoteProps {
  pitfall: AiEraPitfall;
}

export function AiPitfallNote({ pitfall }: AiPitfallNoteProps) {
  return (
    <section
      className="rounded-[12px] p-4 space-y-2.5"
      style={{ background: 'var(--tint-violet)' }}
    >
      <div className="flex items-center gap-2 text-[13.5px] font-bold" style={{ color: 'var(--tone-violet-ink)' }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
        </svg>
        <span>ข้อควรระวังเมื่อใช้ AI ช่วยแก้บั๊ก</span>
      </div>
      <p className="text-[14px] leading-[1.72]" style={{ color: 'var(--ink-2)' }}>
        {pitfall.explanationTh}
      </p>
      <ul className="space-y-1.5 pt-1">
        {pitfall.reviewChecklistTh.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-[1.65]" style={{ color: 'var(--ink)' }}>
            <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--tone-violet-ink)' }} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
