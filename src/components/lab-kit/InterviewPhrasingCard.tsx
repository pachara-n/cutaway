import { useState } from 'react';

export interface InterviewPhrasingCardProps {
  th: string;
  en: string;
}

export function InterviewPhrasingCard({ th, en }: InterviewPhrasingCardProps) {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lang === 'th' ? th : en);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
          ประโยคสรุปไว้ตอบสัมภาษณ์
        </h3>
        <div className="flex items-center gap-2">
          <div className="dts-segmented inline-flex gap-0.5" role="tablist" aria-label="เลือกภาษา">
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'th'}
              onClick={() => setLang('th')}
              className="dts-segmented-btn px-2.5 py-0.5 font-mono text-[11.5px] cursor-pointer"
            >
              TH
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'en'}
              onClick={() => setLang('en')}
              className="dts-segmented-btn px-2.5 py-0.5 font-mono text-[11.5px] cursor-pointer"
            >
              EN
            </button>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="dts-btn-ghost h-7 px-2.5 text-[12px] font-medium cursor-pointer"
          >
            {copied ? 'คัดลอกแล้ว ✓' : 'คัดลอก'}
          </button>
        </div>
      </div>

      {/* Borderless Recessed Quote Block */}
      <blockquote
        key={lang}
        className="rounded-[12px] p-4 text-[14.5px] leading-[1.8] anim-value-in"
        style={{ background: 'var(--recessed)', color: 'var(--ink)' }}
      >
        {lang === 'th' ? th : en}
      </blockquote>
    </section>
  );
}
