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
    <div
      className="rounded-[8px] border p-4 space-y-2.5"
      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setLang('th')}
            aria-pressed={lang === 'th'}
            className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
          >
            TH
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
            className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
          >
            EN
          </button>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
        >
          {copied ? 'คัดลอกแล้ว' : 'Copy'}
        </button>
      </div>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-primary)' }}>
        {lang === 'th' ? th : en}
      </p>
    </div>
  );
}
