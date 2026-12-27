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

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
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
        <div className="pt-6 border-t space-y-3.5" style={{ borderColor: 'var(--line-soft)' }}>
          <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
            บันทึกความมั่นใจของบทนี้
          </h3>
          <div className="dts-segmented grid grid-cols-4 gap-1" role="group" aria-label="สถานะความคล่อง">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLessonStatus(slug, opt.id)}
                aria-pressed={masteryStatus === opt.id}
                className="dts-segmented-btn py-2 px-1.5 text-[12px] cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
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
