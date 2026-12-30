import { useEffect, useMemo, useRef, useState } from 'react';
import { GLOSSARY_ENTRIES, type GlossaryEntry } from '@/data/glossary';

interface Segment {
  text: string;
  entry?: GlossaryEntry;
}

const MATCH_TABLE: Array<{ token: string; entry: GlossaryEntry }> = GLOSSARY_ENTRIES.flatMap(
  (entry) => entry.match.map((token) => ({ token, entry }))
).sort((a, b) => b.token.length - a.token.length);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const COMBINED_REGEX = new RegExp(
  `(${MATCH_TABLE.map((m) => escapeRegex(m.token)).join('|')})`,
  'g'
);

const TOKEN_TO_ENTRY = new Map<string, GlossaryEntry>(
  MATCH_TABLE.map((m) => [m.token, m.entry])
);

// "500" is a status in "ตอบ 500" but a plain number in "500 ms"
const isStatus = (before: string, after: string) =>
  /(ตอบ|รหัส|เลข|เจอ|ขึ้น|HTTP)\s*$/.test(before) && !/^\s*(ms|บาท|คน|แถว|ครั้ง|คำขอ|วินาที|รายการ|ใบ|ชิ้น|MB|KB|GB)/.test(after);

function tokenizeWithGlossary(text: string, lesson?: string, maxHighlights = 3): Segment[] {
  const segments: Segment[] = [];
  const seenKeys = new Set<string>();
  let lastIndex = 0;

  for (const match of text.matchAll(COMBINED_REGEX)) {
    const token = match[0];
    const start = match.index ?? 0;
    const end = start + token.length;

    // Avoid matching inside larger Latin words (e.g. "GC" inside "AGCY")
    const prevChar = start > 0 ? text[start - 1]! : '';
    const nextChar = end < text.length ? text[end]! : '';
    const isAsciiWord = /^[A-Za-z0-9]/.test(token);
    if (isAsciiWord && (/[A-Za-z0-9]/.test(prevChar) || /[A-Za-z0-9]/.test(nextChar))) {
      continue;
    }

    const entry = TOKEN_TO_ENTRY.get(token);
    if (!entry || (lesson && entry.lesson === lesson) || (entry.status && !isStatus(text.slice(0, start), text.slice(end)))) continue;
    if (seenKeys.has(entry.key) || seenKeys.size >= maxHighlights) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ text: text.slice(lastIndex, start) });
    }
    segments.push({ text: token, entry });
    seenKeys.add(entry.key);
    lastIndex = end;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }
  return segments;
}

function GlossaryPopoverTerm({ text, entry }: { text: string; entry: GlossaryEntry }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === 'Escape') setOpen(false);
        return;
      }
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onOutside);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onOutside);
    };
  }, [open]);

  return (
    <span ref={wrapRef} className="relative inline">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title={`กดดูความหมายของ ${entry.label}`}
        className="inline whitespace-nowrap font-semibold border-b-[1.5px] border-dotted cursor-help transition-colors hover:text-[var(--brand-ink)]"
        style={{
          color: open ? 'var(--brand-ink)' : 'var(--ink)',
          borderColor: 'var(--brand-solid)',
        }}
      >
        {text}
      </button>

      {open && (
        <span
          role="tooltip"
          className="block my-2.5 p-3.5 rounded-[12px] border text-left space-y-1.5 shadow-xl"
          style={{
            background: 'var(--sheet-elevated)',
            borderColor: 'var(--brand-border)',
            boxShadow: 'var(--popover-shadow)',
          }}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-bold" style={{ color: 'var(--brand-ink)' }}>
              {entry.label}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="ปิดคำอธิบายศัพท์"
              className="text-[11px] font-medium px-1.5 py-0.5 rounded cursor-pointer hover:bg-[var(--ctrl-bg)]"
              style={{ color: 'var(--muted)' }}
            >
              ปิด
            </button>
          </span>
          <span className="block text-[14.5px] leading-[1.7]" style={{ color: 'var(--ink)' }}>
            {entry.plainTh}
          </span>
          {entry.lesson && <span className="block text-[13px]" style={{ color: 'var(--brand-ink)' }}>
            <a href={`/learn/${entry.lesson}`} className="underline underline-offset-4">อ่านบทนี้</a>
          </span>}
        </span>
      )}
    </span>
  );
}

// Browsers break these Thai compounds in the middle ("ฐาน / ข้อมูล"), which reads as two words
const KEEP_WHOLE = /(ฐานข้อมูล|เซิร์ฟเวอร์|เบราว์เซอร์|หน่วยความจำ|รหัสผ่าน|หน้าเว็บ|หน้าจอ)/;

function Plain({ text }: { text: string }) {
  return (
    <>
      {text.split(KEEP_WHOLE).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}
    </>
  );
}

export function GlossaryText({ text, lesson }: { text: string; lesson?: string }) {
  const segments = useMemo(() => tokenizeWithGlossary(text, lesson), [text, lesson]);
  return (
    <>
      {segments.map((seg, i) =>
        seg.entry ? (
          <GlossaryPopoverTerm key={`${seg.entry.key}-${i}`} text={seg.text} entry={seg.entry} />
        ) : (
          <Plain key={i} text={seg.text} />
        )
      )}
    </>
  );
}
