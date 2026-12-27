import { useEffect, useState } from 'react';
import type { RubricItem } from '@/lib/studioTypes';
import { $progress, toggleRubricCheck } from '@/stores/progress';

export interface RubricChecklistProps {
  slug: string;
  items: RubricItem[];
}

export function RubricChecklist({ slug, items }: RubricChecklistProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const sync = () => {
      setCheckedIds($progress.get().lessons[slug]?.checkedRubricIds ?? []);
    };
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const allDone = items.length > 0 && checkedIds.length === items.length;

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
          เช็กความเข้าใจก่อนไปต่อ
        </h3>
        <span
          className="font-mono text-[12px] font-semibold"
          style={{ color: allDone ? 'var(--brand-ink)' : 'var(--muted)' }}
        >
          {checkedIds.length} / {items.length}
        </span>
      </div>

      {/* Apple-Style Borderless Hairline Checklist Rows (zero nested boxes!) */}
      <div
        className="divide-y border-y"
        style={{ borderColor: 'var(--line-soft)' }}
      >
        {items.map((item) => {
          const checked = checkedIds.includes(item.id);
          const isOpen = expandedId === item.id;
          return (
            <div key={item.id} className="py-3" style={{ borderColor: 'var(--line-soft)' }}>
              <div className="flex items-start gap-3">
                {/* Accessible native checkbox styled as clean Apple circular toggle */}
                <label className="relative mt-0.5 w-5 h-5 flex items-center justify-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRubricCheck(slug, item.id)}
                    aria-label={item.labelTh}
                    className="appearance-none w-5 h-5 rounded-full border-[1.5px] cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-solid)] focus-visible:outline-offset-2"
                    style={
                      checked
                        ? {
                            background: 'var(--brand-solid)',
                            borderColor: 'var(--brand-solid)',
                          }
                        : {
                            background: 'transparent',
                            borderColor: 'var(--stroke-hi)',
                          }
                    }
                  />
                  {checked && (
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="pointer-events-none absolute anim-check-pop"
                      style={{ color: 'var(--brand-on-solid)' }}
                      aria-hidden="true"
                    >
                      <polyline points="3 8.5 6.5 12 13 4.5" />
                    </svg>
                  )}
                </label>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="flex-1 flex items-start justify-between gap-2 text-left cursor-pointer group"
                >
                  <span
                    className="text-[14px] font-semibold leading-[1.5] transition-opacity"
                    style={{ color: 'var(--ink)', opacity: checked ? 0.72 : 1 }}
                  >
                    {item.labelTh}
                  </span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`mt-1 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-90' : ''}`}
                    style={{ color: 'var(--muted)' }}
                    aria-hidden="true"
                  >
                    <path d="M6 3.5L10.5 8L6 12.5" />
                  </svg>
                </button>
              </div>

              {isOpen && (
                <p className="pt-2 pl-8 text-[13.5px] leading-[1.72]" style={{ color: 'var(--ink-2)' }}>
                  {item.detailTh}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
