import { useEffect, useState } from 'react';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

export interface StudioMasteryStepProps {
  slug: string;
  nextLesson?: { slug: string; labelTh: string };
}

export function StudioMasteryStep({ slug, nextLesson }: StudioMasteryStepProps) {
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');

  useEffect(() => {
    const sync = () => setMasteryStatus($progress.get().lessons[slug]?.status ?? 'not_started');
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  return (
    <section className="space-y-3.5">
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
    </section>
  );
}
