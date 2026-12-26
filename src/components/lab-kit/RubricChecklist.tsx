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

  return (
    <div
      className="rounded-[8px] border p-4 space-y-2.5"
      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="flex items-center justify-between text-xs font-mono">
        <span>Rubric Checklist</span>
        <span style={{ color: 'var(--eng-hit)' }}>
          {checkedIds.length} / {items.length}
        </span>
      </div>
      <div className="space-y-2">
        {items.map((item) => {
          const checked = checkedIds.includes(item.id);
          const isOpen = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-[6px] border p-2.5 space-y-1.5"
              style={{ background: 'var(--bg-surface)', borderColor: checked ? 'var(--eng-hit)' : 'var(--border-subtle)' }}
            >
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleRubricCheck(slug, item.id)}
                  className="mt-1 accent-emerald-500 cursor-pointer"
                  aria-label={item.labelTh}
                />
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="text-left text-xs font-medium flex-1 cursor-pointer"
                >
                  {item.labelTh}
                </button>
              </div>
              {isOpen && (
                <p className="text-xs pl-6 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {item.detailTh}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
