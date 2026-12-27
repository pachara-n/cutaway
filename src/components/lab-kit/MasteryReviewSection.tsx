import { useEffect, useState } from 'react';
import type {
  AiEraPitfall,
  AnswerComparisonData,
  InterviewPhrasingData,
  RubricItem,
} from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { RubricChecklist } from './RubricChecklist';
import { AnswerComparison } from './AnswerComparison';
import { AiPitfallNote } from './AiPitfallNote';
import { InterviewPhrasingCard } from './InterviewPhrasingCard';

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string; descTh: string; accent: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม', descTh: 'เพิ่งเข้ามาดูภาพรวมคร่าวๆ', accent: 'var(--muted)' },
  { id: 'learning', label: 'กำลังเรียน', descTh: 'พอเห็นภาพ แต่ยังต้องทวนซ้ำ', accent: '#38bdf8' },
  { id: 'practiced', label: 'ซ้อมแล้ว', descTh: 'เข้าใจกลไกและลองแก้เหตุจริงแล้ว', accent: '#f59e0b' },
  { id: 'mastered', label: 'คล่องแล้ว', descTh: 'อธิบายต่อและนำไปใช้ทำงานจริงได้', accent: 'var(--brand-solid)' },
];

export interface MasteryReviewSectionProps {
  slug: string;
  rubrics: RubricItem[];
  comparison: AnswerComparisonData;
  aiPitfall: AiEraPitfall;
  phrasing: InterviewPhrasingData;
  showStatusPicker?: boolean;
  nextLesson?: { slug: string; labelTh: string };
}

export function MasteryReviewSection({
  slug,
  rubrics,
  comparison,
  aiPitfall,
  phrasing,
  showStatusPicker = false,
  nextLesson,
}: MasteryReviewSectionProps) {
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');

  useEffect(() => {
    const sync = () => setMasteryStatus($progress.get().lessons[slug]?.status ?? 'not_started');
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  return (
    <div className="space-y-6">
      <RubricChecklist slug={slug} items={rubrics} />

      <div className="pt-6 border-t" style={{ borderColor: 'var(--line-soft)' }}>
        <AnswerComparison juniorTh={comparison.juniorTh} solidMidTh={comparison.solidMidTh} />
      </div>

      <div className="pt-6 border-t" style={{ borderColor: 'var(--line-soft)' }}>
        <AiPitfallNote pitfall={aiPitfall} />
      </div>

      <div className="pt-6 border-t" style={{ borderColor: 'var(--line-soft)' }}>
        <InterviewPhrasingCard th={phrasing.th} en={phrasing.en} />
      </div>

      {showStatusPicker && (
        <div className="pt-6 border-t space-y-3" style={{ borderColor: 'var(--line-soft)' }}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
              ประเมินระดับความคล่องของคุณ
            </h3>
            {masteryStatus === 'mastered' && (
              <span className="dts-pill dts-pill--brand">นับในความคืบหน้าแล้ว</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="สถานะความคล่อง">
            {STATUS_OPTIONS.map((opt) => {
              const active = masteryStatus === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLessonStatus(slug, opt.id)}
                  aria-pressed={active}
                  className="text-left rounded-[11px] p-3 border transition-all duration-150 cursor-pointer flex flex-col gap-1"
                  style={
                    active
                      ? {
                          background: 'var(--tint-brand)',
                          borderColor: 'var(--brand-border)',
                          boxShadow: '0 2px 10px rgba(20, 184, 166, 0.12)',
                        }
                      : {
                          background: 'var(--recessed)',
                          borderColor: 'var(--line-soft)',
                        }
                  }
                >
                  <span className="flex items-center justify-between gap-1.5">
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: active ? 'var(--brand-solid)' : opt.accent }}
                        aria-hidden="true"
                      />
                      <span
                        className="text-[13.5px] font-bold leading-snug"
                        style={{ color: active ? 'var(--brand-ink)' : 'var(--ink)' }}
                      >
                        {opt.label}
                      </span>
                    </span>
                    {active && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--brand-solid)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </span>
                  <span className="text-[12px] leading-snug" style={{ color: active ? 'var(--ink-2)' : 'var(--muted)' }}>
                    {opt.descTh}
                  </span>
                </button>
              );
            })}
          </div>
          {nextLesson && (
            <a
              href={`/learn/${nextLesson.slug}`}
              className="dts-btn-pop w-full h-11 px-4 text-[14px] flex items-center justify-between"
            >
              <span>บทถัดไป: {nextLesson.labelTh}</span>
              <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
