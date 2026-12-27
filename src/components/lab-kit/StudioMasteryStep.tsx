import { useEffect, useState } from 'react';
import type { RubricItem } from '@/lib/studioTypes';
import {
  $progress,
  setLessonStatus,
  toggleRubricCheck,
  type MasteryStatus,
} from '@/stores/progress';

const STATUS_OPTIONS: Array<{
  id: MasteryStatus;
  label: string;
  descTh: string;
  accent: string;
}> = [
  {
    id: 'not_started',
    label: 'ยังไม่เริ่ม',
    descTh: 'เพิ่งเข้ามาดูภาพรวมคร่าวๆ',
    accent: 'var(--muted)',
  },
  {
    id: 'learning',
    label: 'กำลังเรียน',
    descTh: 'พอเห็นภาพ แต่ยังต้องทวนซ้ำ',
    accent: '#38bdf8',
  },
  {
    id: 'practiced',
    label: 'ซ้อมแล้ว',
    descTh: 'เข้าใจกลไกและลองแก้เหตุจริงแล้ว',
    accent: '#f59e0b',
  },
  {
    id: 'mastered',
    label: 'คล่องแล้ว',
    descTh: 'อธิบายต่อและนำไปใช้ทำงานจริงได้',
    accent: 'var(--brand-solid)',
  },
];

export interface StudioMasteryStepProps {
  slug: string;
  rubrics?: RubricItem[];
  onJumpToScenario?: () => void;
  onJumpToRubric?: () => void;
  nextLesson?: { slug: string; labelTh: string };
  showInlineNext?: boolean;
}

export function StudioMasteryStep({
  slug,
  rubrics = [],
  onJumpToScenario,
  onJumpToRubric,
  nextLesson,
  showInlineNext = false,
}: StudioMasteryStepProps) {
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [scenarioDone, setScenarioDone] = useState(false);

  useEffect(() => {
    const sync = () => {
      const rec = $progress.get().lessons[slug];
      setMasteryStatus(rec?.status ?? 'not_started');
      setCheckedIds(rec?.checkedRubricIds ?? []);
      setScenarioDone(rec?.scenarioCompleted ?? false);
    };
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const totalRubrics = rubrics.length;
  const checkedCount = rubrics.filter((r) => checkedIds.includes(r.id)).length;
  const rubricPct = totalRubrics > 0 ? Math.round((checkedCount / totalRubrics) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Live Lesson Completion Telemetry Strip */}
      <section className="grid grid-cols-2 gap-2.5" aria-label="สรุปผลของบทนี้">
        <div
          className="rounded-[12px] p-3.5 space-y-2 border"
          style={{
            background: checkedCount === totalRubrics && totalRubrics > 0 ? 'var(--tint-brand)' : 'var(--recessed)',
            borderColor: checkedCount === totalRubrics && totalRubrics > 0 ? 'var(--brand-border)' : 'var(--line-soft)',
          }}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium" style={{ color: 'var(--muted)' }}>
              เช็กความเข้าใจ
            </span>
            {onJumpToRubric && checkedCount < totalRubrics && (
              <button
                type="button"
                onClick={onJumpToRubric}
                className="text-[11.5px] font-semibold cursor-pointer hover:underline"
                style={{ color: 'var(--brand-ink)' }}
              >
                ดู Rubric →
              </button>
            )}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[20px] font-bold leading-none" style={{ color: 'var(--ink)' }}>
              {checkedCount}
            </span>
            <span className="font-mono text-[12.5px]" style={{ color: 'var(--muted)' }}>
              / {totalRubrics || 4} ข้อ
            </span>
          </div>
          <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: 'var(--ctrl-bg)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${rubricPct}%`, background: 'var(--brand-solid)' }}
            />
          </div>
        </div>

        <div
          className="rounded-[12px] p-3.5 flex flex-col justify-between gap-2 border"
          style={{
            background: scenarioDone ? 'var(--tint-brand)' : 'var(--recessed)',
            borderColor: scenarioDone ? 'var(--brand-border)' : 'var(--line-soft)',
          }}
        >
          <span className="text-[12px] font-medium" style={{ color: 'var(--muted)' }}>
            ซ้อมเหตุการณ์จริง
          </span>
          {scenarioDone ? (
            <div className="flex items-center gap-1.5 text-[14px] font-bold" style={{ color: 'var(--brand-ink)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>ผ่านแล้ว</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-1">
              <span className="text-[13.5px] font-semibold" style={{ color: 'var(--ink-2)' }}>
                ยังไม่ซ้อม
              </span>
              {onJumpToScenario && (
                <button
                  type="button"
                  onClick={onJumpToScenario}
                  className="text-[11.5px] font-semibold cursor-pointer hover:underline"
                  style={{ color: 'var(--brand-ink)' }}
                >
                  ลองซ้อม →
                </button>
              )}
            </div>
          )}
          <span className="text-[11.5px]" style={{ color: 'var(--muted-2)' }}>
            {scenarioDone ? 'บันทึกการตัดสินใจแล้ว' : 'ฝึกแก้โจทย์ Production'}
          </span>
        </div>
      </section>

      {/* 2. Tactile 2×2 Confidence Selector */}
      <section className="space-y-3">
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
      </section>

      {/* 3. Scannable Key Takeaways Checklist (Directly Interactive) */}
      {rubrics.length > 0 && (
        <section className="pt-5 border-t space-y-2.5" style={{ borderColor: 'var(--line-soft)' }}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[13.5px] font-bold" style={{ color: 'var(--ink)' }}>
              สรุปแก่นสำคัญของบทนี้
            </h3>
            <span className="text-[11.5px]" style={{ color: 'var(--muted)' }}>
              กดติ๊กเพื่อเช็กทวนได้ทันที
            </span>
          </div>

          <ul className="divide-y" style={{ borderColor: 'var(--line-soft)' }}>
            {rubrics.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <li key={item.id} className="py-2 first:pt-0 last:pb-0" style={{ borderColor: 'var(--line-soft)' }}>
                  <button
                    type="button"
                    onClick={() => toggleRubricCheck(slug, item.id)}
                    className="w-full text-left flex items-start gap-2.5 py-0.5 cursor-pointer group"
                  >
                    <span
                      className="mt-0.5 w-4 h-4 rounded-[5px] flex items-center justify-center shrink-0 border transition-colors"
                      style={
                        checked
                          ? {
                              background: 'var(--brand-solid)',
                              borderColor: 'var(--brand-solid)',
                              color: 'var(--brand-on-solid)',
                            }
                          : {
                              background: 'transparent',
                              borderColor: 'var(--line-strong)',
                              color: 'transparent',
                            }
                      }
                      aria-hidden="true"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span
                      className="text-[13px] leading-[1.55] transition-colors"
                      style={{
                        color: checked ? 'var(--ink)' : 'var(--ink-2)',
                      }}
                    >
                      {item.labelTh}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {showInlineNext && nextLesson && (
        <a
          href={`/learn/${nextLesson.slug}`}
          className="dts-btn-pop w-full h-11 px-4 text-[14px] flex items-center justify-between"
        >
          <span>บทถัดไป: {nextLesson.labelTh}</span>
          <span aria-hidden="true">→</span>
        </a>
      )}
    </div>
  );
}
