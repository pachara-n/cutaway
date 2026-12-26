import { useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps, ScenarioNode } from '@/lib/studioTypes';
import {
  $progress,
  markScenarioCompleted,
  setLessonStatus,
  toggleRubricCheck,
  type MasteryStatus,
} from '@/stores/progress';
import { simulateDoubleSpend, type TimelineSlot } from './logic';

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
}

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

const OP_STYLE: Record<TimelineSlot['op'], { bg: string; border: string; text: string; label: string }> = {
  READ: { bg: 'rgba(56, 189, 248, 0.14)', border: 'var(--eng-flow)', text: 'var(--eng-flow)', label: 'READ' },
  CHECK: { bg: 'rgba(245, 158, 11, 0.14)', border: 'var(--eng-warn)', text: 'var(--eng-warn)', label: 'CHECK' },
  WRITE: { bg: 'rgba(16, 185, 129, 0.14)', border: 'var(--eng-hit)', text: 'var(--eng-hit)', label: 'WRITE' },
  WAIT_LOCK: { bg: 'rgba(167, 139, 250, 0.14)', border: 'var(--eng-ai)', text: 'var(--eng-ai)', label: 'WAIT LOCK' },
  REJECT: { bg: 'rgba(244, 63, 94, 0.16)', border: 'var(--eng-fault)', text: 'var(--eng-fault)', label: 'REJECT' },
};

export default function RaceConditionStudio({
  slug,
  steps,
  scenario,
  rubrics,
  comparison,
  phrasing,
  aiPitfall,
  nextLesson,
}: BaseStudioProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [reqBOffsetSlots, setReqBOffsetSlots] = useState(1);
  const [atomicGuard, setAtomicGuard] = useState(false);
  const [cursorTick, setCursorTick] = useState(5);

  // Step 5: Branching scenario state
  const nodesById = useMemo(
    () => new Map<string, ScenarioNode>(scenario.nodes.map((n) => [n.id, n])),
    [scenario.nodes]
  );
  const [scNodeId, setScNodeId] = useState(scenario.startNodeId);
  const [scPhase, setScPhase] = useState<'choosing' | 'outcome_revealed'>('choosing');
  const [scSelectedOptId, setScSelectedOptId] = useState<string | null>(null);
  const [scTrail, setScTrail] = useState<Array<{ nodeId: string; optionId: string }>>([]);

  // Step 6 & 7: Progress + UI states
  const [checkedRubrics, setCheckedRubrics] = useState<string[]>([]);
  const [expandedRubric, setExpandedRubric] = useState<string | null>(rubrics[0]?.id ?? null);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');
  const [phrasingLang, setPhrasingLang] = useState<'th' | 'en'>('th');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      const rec = $progress.get().lessons[slug];
      setCheckedRubrics(rec?.checkedRubricIds ?? []);
      setMasteryStatus(rec?.status ?? 'not_started');
    };
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const sim = useMemo(
    () =>
      simulateDoubleSpend({
        initialBalance: 1000,
        withdrawAmount: 800,
        reqBOffsetSlots,
        atomicGuard,
      }),
    [reqBOffsetSlots, atomicGuard]
  );

  const maxTick = useMemo(() => Math.max(5, ...sim.timeline.map((s) => s.tick)), [sim.timeline]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const preset = activeStep.stagePreset;
    if (preset === 'serial_safe') {
      setAtomicGuard(false);
      setReqBOffsetSlots(3);
      setCursorTick(5);
    } else if (preset === 'race_interleave') {
      setAtomicGuard(false);
      setReqBOffsetSlots(1);
      setCursorTick(5);
    } else if (preset === 'same_tick') {
      setAtomicGuard(false);
      setReqBOffsetSlots(0);
      setCursorTick(5);
    } else if (preset === 'atomic_guard') {
      setAtomicGuard(true);
      setReqBOffsetSlots(1);
      setCursorTick(5);
    }
  }, [activeStep.stagePreset]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'r' || e.key === 'R') {
        setReqBOffsetSlots(1);
        setAtomicGuard(false);
        setCursorTick(5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length]);

  const ticks = Array.from({ length: maxTick + 1 }, (_, i) => i);
  const slotAt = (actor: 'A' | 'B', tick: number) =>
    sim.timeline.find((s) => s.actor === actor && s.tick === tick);

  const balanceAtCursor = useMemo(() => {
    const past = sim.timeline.filter((s) => s.tick <= cursorTick);
    const last = past[past.length - 1];
    return last ? last.dbBalanceAfter : 1000;
  }, [sim.timeline, cursorTick]);

  const narratorCaption = useMemo(() => {
    if (atomicGuard) {
      return 'Atomic CAS / Row Lock: Req B ต้องรอคิวหลัง Req A จบ พอเห็นยอดเหลือ 200 จึง REJECT ทันที';
    }
    if (sim.doubleSpendOccurred) {
      return 'Double-Spend เกิดแล้ว! Req B อ่านยอดเก่า 1,000 ก่อน Req A เขียนเสร็จ เงินจึงออก 1,600 บาท';
    }
    return 'ตารางเวลานี้รอดหวุดหวิดเพราะ Req B มาอ่านหลัง Req A เขียน 200 เสร็จแล้ว (Flaky Race!)';
  }, [atomicGuard, sim.doubleSpendOccurred]);

  // Scenario handlers
  const scNode = nodesById.get(scNodeId);
  const scSelectedOpt = scNode?.options.find((o) => o.id === scSelectedOptId) ?? null;

  const pickScenarioOption = (optionId: string) => {
    const opt = scNode?.options.find((o) => o.id === optionId);
    if (!opt) return;
    setScSelectedOptId(optionId);
    setScPhase('outcome_revealed');
    if (opt.nextNodeId === null && opt.endingType === 'resolved') {
      markScenarioCompleted(slug);
    }
  };

  const continueScenario = () => {
    if (!scSelectedOpt || scSelectedOpt.nextNodeId === null) return;
    setScTrail((t) => [...t, { nodeId: scNodeId, optionId: scSelectedOpt.id }]);
    setScNodeId(scSelectedOpt.nextNodeId);
    setScSelectedOptId(null);
    setScPhase('choosing');
  };

  const undoScenario = () => {
    if (scPhase === 'outcome_revealed') {
      setScPhase('choosing');
      setScSelectedOptId(null);
      return;
    }
    const prev = scTrail[scTrail.length - 1];
    if (!prev) return;
    setScTrail((t) => t.slice(0, -1));
    setScNodeId(prev.nodeId);
    setScSelectedOptId(null);
    setScPhase('choosing');
  };

  const resetScenario = () => {
    setScNodeId(scenario.startNodeId);
    setScPhase('choosing');
    setScSelectedOptId(null);
    setScTrail([]);
  };

  const handleCopyPhrasing = async () => {
    const text = phrasingLang === 'th' ? phrasing.th : phrasing.en;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] min-h-[calc(100vh-56px)]">
      {/* Left 34% Step Deck + Controls */}
      <aside
        className="border-b lg:border-b-0 lg:border-r flex flex-col justify-between p-4 sm:p-5 gap-4 overflow-y-auto"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="ลำดับขั้นตอนบทเรียน">
              {steps.map((s, idx) => {
                const isActive = idx === stepIdx;
                const roleSuffix = idx === 4 ? 'Scenario' : idx === 5 ? 'Rubric' : idx === 6 ? 'Mastery' : s.eyebrowTh;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    aria-label={`Step ${idx + 1}: ${roleSuffix}`}
                    aria-pressed={isActive}
                    className={`tactile-switch h-7 min-w-7 px-2 rounded-[5px] font-mono text-[11px] cursor-pointer ${
                      isActive ? 'tactile-switch-active' : ''
                    }`}
                    style={{ color: isActive ? 'var(--brand-ink)' : 'var(--ink-secondary)' }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] shrink-0" style={{ color: 'var(--ink-muted)' }}>
              Step {stepIdx + 1} / {steps.length}
            </span>
          </div>

          <section className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
            <div className="font-mono text-[11px] tracking-wide" style={{ color: 'var(--brand-signal)' }}>
              {activeStep.eyebrowTh}
            </div>
            <h1 className="text-lg font-bold leading-snug">{activeStep.headingTh}</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{activeStep.bodyTh}</p>
            {activeStep.predictPromptTh && (
              <div
                className="rounded-[6px] border px-3 py-2 text-xs flex items-start gap-2"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--ink-primary)' }}
              >
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: 'var(--eng-fault)' }} aria-hidden="true" />
                <span>{activeStep.predictPromptTh}</span>
              </div>
            )}
          </section>

          {stepIdx <= 3 && (
            <section className="rounded-[8px] border p-4 space-y-4" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span style={{ color: 'var(--ink-secondary)' }}>จังหวะเริ่มของ Request B (Offset)</span>
                  <span>Tick T+{reqBOffsetSlots}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={reqBOffsetSlots}
                  onChange={(e) => setReqBOffsetSlots(Number(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono" style={{ color: 'var(--ink-muted)' }}>
                  <span>T+0 (ชนพร้อมกัน)</span>
                  <span>T+1 (แทรกกลาง)</span>
                  <span>T+3 (ต่อคิว)</span>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAtomicGuard(false)}
                  aria-pressed={!atomicGuard}
                  className={`tactile-switch rounded-[6px] px-3 py-2 text-left cursor-pointer ${!atomicGuard ? 'tactile-switch-active' : ''}`}
                >
                  <div className="text-xs font-mono font-bold">Non-Atomic</div>
                  <div className="text-[10px] font-mono opacity-80">Check-Then-Act</div>
                </button>
                <button
                  type="button"
                  onClick={() => setAtomicGuard(true)}
                  aria-pressed={atomicGuard}
                  className={`tactile-switch rounded-[6px] px-3 py-2 text-left cursor-pointer ${atomicGuard ? 'tactile-switch-active' : ''}`}
                >
                  <div className="text-xs font-mono font-bold">Atomic CAS</div>
                  <div className="text-[10px] font-mono opacity-80">WHERE balance &gt;= 800</div>
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span style={{ color: 'var(--ink-secondary)' }}>Step Scrubber (ดูค่า DB ทีละ Tick)</span>
                  <span>T{cursorTick}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxTick}
                  step={1}
                  value={Math.min(cursorTick, maxTick)}
                  onChange={(e) => setCursorTick(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </label>

              <pre
                className="rounded-[6px] border p-2.5 text-[11px] font-mono overflow-x-auto leading-relaxed"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--ink-secondary)' }}
              >
{atomicGuard
  ? `-- Atomic Conditional Update (กัน Race ทุกตารางเวลา)
UPDATE accounts
SET balance = balance - 800
WHERE id = 1 AND balance >= 800;`
  : `// Check-Then-Act ที่ดูปกติแต่พังเมื่อมี 2 งานพร้อมกัน
const bal = await db.getBalance(1); // READ
if (bal >= 800) {                   // CHECK
  await db.setBalance(1, bal - 800);// WRITE (ทับค่าใหม่!)
}`}
              </pre>
            </section>
          )}

          {stepIdx === 4 && scNode && (
            <section className="rounded-[8px] border p-4 space-y-3" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs font-mono">
                <span style={{ color: 'var(--eng-warn)' }}>Turn {scTrail.length + 1}</span>
                <div className="flex items-center gap-2">
                  {(scTrail.length > 0 || scPhase === 'outcome_revealed') && (
                    <button type="button" onClick={undoScenario} className="underline cursor-pointer" style={{ color: 'var(--ink-secondary)' }}>ย้อน 1 ขั้น</button>
                  )}
                  <button type="button" onClick={resetScenario} className="underline cursor-pointer" style={{ color: 'var(--ink-muted)' }}>เริ่มใหม่</button>
                </div>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{scenario.briefingTh}</p>
              <div className="p-3 rounded-[6px] border space-y-2" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}>
                <p className="text-sm font-medium">{scNode.contextTh}</p>
                {scNode.evidenceSnippet && (
                  <pre className="text-[11px] font-mono overflow-x-auto p-2 rounded" style={{ background: 'var(--bg-canvas)', color: 'var(--eng-flow)' }}>
                    {scNode.evidenceSnippet}
                  </pre>
                )}
              </div>

              {scPhase === 'choosing' ? (
                <div className="space-y-2">
                  {scNode.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => pickScenarioOption(opt.id)}
                      className="tactile-switch w-full text-left p-3 rounded-[6px] text-xs leading-relaxed cursor-pointer"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {opt.labelTh}
                    </button>
                  ))}
                </div>
              ) : scSelectedOpt ? (
                <div className="space-y-3">
                  <div
                    className="p-3 rounded-[6px] border space-y-2"
                    style={{
                      background: 'var(--bg-surface)',
                      borderColor:
                        scSelectedOpt.outcomeQuality === 'optimal'
                          ? 'var(--eng-hit)'
                          : scSelectedOpt.outcomeQuality === 'pitfall'
                            ? 'var(--eng-fault)'
                            : 'var(--eng-warn)',
                    }}
                  >
                    <div className="font-mono text-xs font-bold">
                      {scSelectedOpt.outcomeQuality === 'optimal'
                        ? 'แก้ถูกชั้น'
                        : scSelectedOpt.outcomeQuality === 'pitfall'
                          ? 'ยังเปิดช่อง Race (Dead End)'
                          : 'ลดโอกาสชนได้ แต่ยังไม่ 100%'}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{scSelectedOpt.consequenceTh}</p>
                  </div>
                  {scSelectedOpt.nextNodeId ? (
                    <button type="button" onClick={continueScenario} className="tactile-switch tactile-switch-active w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer">
                      ไปสถานการณ์ถัดไป →
                    </button>
                  ) : scSelectedOpt.endingType === 'resolved' ? (
                    <div className="p-3 rounded-[6px] border space-y-1.5" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}>
                      <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-hit)' }}>ปิดเคสสำเร็จ (อัปเดตสถานะเป็น ซ้อมแล้ว)</div>
                      <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>{scenario.debrief.optimalPathSummaryTh}</p>
                      <p className="text-xs font-medium">{scenario.debrief.keyLessonTh}</p>
                    </div>
                  ) : (
                    <button type="button" onClick={undoScenario} className="tactile-switch w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer" style={{ color: 'var(--eng-warn)' }}>
                      ย้อนกลับไปเลือกทางใหม่ ↺
                    </button>
                  )}
                </div>
              ) : null}
            </section>
          )}

          {stepIdx === 5 && (
            <section className="space-y-3">
              <div className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span>Rubric Checklist</span>
                  <span style={{ color: 'var(--eng-hit)' }}>{checkedRubrics.length} / {rubrics.length}</span>
                </div>
                <div className="space-y-2">
                  {rubrics.map((item) => {
                    const checked = checkedRubrics.includes(item.id);
                    const isOpen = expandedRubric === item.id;
                    return (
                      <div key={item.id} className="rounded-[6px] border p-2.5 space-y-1.5" style={{ background: 'var(--bg-surface)', borderColor: checked ? 'var(--eng-hit)' : 'var(--border-subtle)' }}>
                        <div className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRubricCheck(slug, item.id)}
                            className="mt-1 accent-emerald-500 cursor-pointer"
                            aria-label={item.labelTh}
                          />
                          <button type="button" onClick={() => setExpandedRubric(isOpen ? null : item.id)} className="text-left text-xs font-medium flex-1 cursor-pointer">
                            {item.labelTh}
                          </button>
                        </div>
                        {isOpen && <p className="text-xs pl-6 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{item.detailTh}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="p-2.5 rounded-[6px] border text-xs space-y-1" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-fault)' }}>
                  <div className="font-mono font-bold" style={{ color: 'var(--eng-fault)' }}>คำตอบผิวๆ ที่มักพลาด</div>
                  <p style={{ color: 'var(--ink-secondary)' }}>{comparison.juniorTh}</p>
                </div>
                <div className="p-2.5 rounded-[6px] border text-xs space-y-1" style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}>
                  <div className="font-mono font-bold" style={{ color: 'var(--eng-hit)' }}>คำตอบระดับ Solid Mid</div>
                  <p>{comparison.solidMidTh}</p>
                </div>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--eng-ai)' }}>
                <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-ai)' }}>AI-Era Pitfall: {aiPitfall.titleTh}</div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>{aiPitfall.explanationTh}</p>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  {aiPitfall.reviewChecklistTh.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>

              <div className="rounded-[8px] border p-4 space-y-2.5" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => setPhrasingLang('th')} aria-pressed={phrasingLang === 'th'} className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer">TH</button>
                    <button type="button" onClick={() => setPhrasingLang('en')} aria-pressed={phrasingLang === 'en'} className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer">EN</button>
                  </div>
                  <button type="button" onClick={handleCopyPhrasing} className="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer">
                    {copied ? 'คัดลอกแล้ว' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs leading-relaxed">{phrasingLang === 'th' ? phrasing.th : phrasing.en}</p>
              </div>
            </section>
          )}

          {stepIdx === 6 && (
            <section className="rounded-[8px] border p-4 space-y-3" style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
              <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>บันทึกสถานะความคล่องของบทนี้</div>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLessonStatus(slug, opt.id)}
                    aria-pressed={masteryStatus === opt.id}
                    className={`tactile-switch py-2 px-3 rounded-[6px] text-xs font-mono cursor-pointer ${masteryStatus === opt.id ? 'tactile-switch-active' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {nextLesson && (
                <a href={`/learn/${nextLesson.slug}`} className="tactile-switch w-full py-2.5 px-3 rounded-[6px] text-xs font-mono flex items-center justify-between" style={{ color: 'var(--ink-primary)' }}>
                  <span>บทถัดไป: {nextLesson.labelTh}</span>
                  <span>→</span>
                </a>
              )}
            </section>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button type="button" disabled={stepIdx === 0} onClick={() => setStepIdx((i) => Math.max(0, i - 1))} className="tactile-switch px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40">
            ← ก่อนหน้า
          </button>
          <span className="font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>←/→ เปลี่ยนขั้น · R รีเซ็ต</span>
          <button type="button" disabled={stepIdx === steps.length - 1} onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))} className="tactile-switch tactile-switch-active px-3 py-1.5 rounded-[6px] text-xs font-mono cursor-pointer disabled:opacity-40">
            ถัดไป →
          </button>
        </div>
      </aside>

      {/* Right 66% Precision 2D Hardware Execution Timeline Stage */}
      <section className="relative flex flex-col workbench-grid">
        <span className="pointer-events-none absolute top-3 left-3 font-mono text-xs select-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true">+</span>
        <span className="pointer-events-none absolute top-3 right-3 font-mono text-xs select-none" style={{ color: 'var(--ink-muted)' }} aria-hidden="true">+</span>

        <div className="flex-1 p-6 sm:p-8 flex flex-col justify-center gap-6">
          {/* Status Banner */}
          <div
            className="rounded-[8px] border p-4 flex flex-wrap items-center justify-between gap-4"
            style={{
              background: 'rgba(19, 24, 34, 0.94)',
              borderColor: sim.doubleSpendOccurred ? 'var(--eng-fault)' : 'var(--eng-hit)',
            }}
          >
            <div className="space-y-1">
              <div className="font-mono text-xs" style={{ color: sim.doubleSpendOccurred ? 'var(--eng-fault)' : 'var(--eng-hit)' }}>
                {sim.doubleSpendOccurred
                  ? 'ALERT · DOUBLE-SPEND RACE DETECTED'
                  : atomicGuard
                    ? 'SAFE · ATOMIC GUARD SERIALIZED'
                    : 'SAFE (BY LUCK) · NON-ATOMIC SCHEDULE'}
              </div>
              <div className="text-sm font-bold" style={{ color: '#f3f6fc' }}>
                บัญชีเริ่มต้น 1,000 บาท · ถอนพร้อมกัน 2 คำขอ (800 + 800)
              </div>
            </div>
            <div className="flex items-center gap-3 font-mono">
              <div className="px-3 py-1.5 rounded-[6px] border" style={{ background: '#0c0f14', borderColor: '#394863' }}>
                <div className="text-[10px]" style={{ color: '#99a6be' }}>DB ที่ Tick T{cursorTick}</div>
                <div className="text-base font-bold" style={{ color: '#38bdf8' }}>{balanceAtCursor.toLocaleString()} ฿</div>
              </div>
              <div className="px-3 py-1.5 rounded-[6px] border" style={{ background: '#0c0f14', borderColor: sim.doubleSpendOccurred ? '#f43f5e' : '#10b981' }}>
                <div className="text-[10px]" style={{ color: '#99a6be' }}>จ่ายออกรวม</div>
                <div className="text-base font-bold" style={{ color: sim.doubleSpendOccurred ? '#f43f5e' : '#10b981' }}>
                  {sim.totalPaidOut.toLocaleString()} ฿
                </div>
              </div>
            </div>
          </div>

          {/* Dual-Track Precision Execution Timeline */}
          <div className="rounded-[8px] border p-4 sm:p-5 space-y-4 overflow-x-auto" style={{ background: 'rgba(19, 24, 34, 0.94)', borderColor: '#394863' }}>
            <div className="min-w-[540px] space-y-3">
              {/* Tick Header */}
              <div className="grid gap-2 items-center font-mono text-[11px]" style={{ gridTemplateColumns: `110px repeat(${ticks.length}, minmax(74px, 1fr))` }}>
                <div style={{ color: '#99a6be' }}>EXECUTION</div>
                {ticks.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCursorTick(t)}
                    className="py-1 rounded-[4px] border text-center cursor-pointer"
                    style={{
                      background: cursorTick === t ? '#f97316' : '#1a2130',
                      borderColor: cursorTick === t ? '#f97316' : '#242e40',
                      color: cursorTick === t ? '#0b0f17' : '#99a6be',
                      fontWeight: cursorTick === t ? 700 : 400,
                    }}
                  >
                    T{t}
                  </button>
                ))}
              </div>

              {/* Request A & Request B Lanes */}
              {(['A', 'B'] as const).map((actor) => {
                const approved = actor === 'A' ? sim.reqAApproved : sim.reqBApproved;
                return (
                  <div
                    key={actor}
                    className="grid gap-2 items-stretch"
                    style={{ gridTemplateColumns: `110px repeat(${ticks.length}, minmax(74px, 1fr))` }}
                  >
                    <div className="rounded-[6px] border px-2.5 py-2 flex flex-col justify-center font-mono" style={{ background: '#0c0f14', borderColor: '#242e40' }}>
                      <span className="text-xs font-bold" style={{ color: '#f3f6fc' }}>Req {actor}</span>
                      <span className="text-[10px]" style={{ color: approved ? '#10b981' : '#f43f5e' }}>
                        {approved ? 'จ่าย 800 ฿' : 'ปฏิเสธ'}
                      </span>
                    </div>

                    {ticks.map((t) => {
                      const slot = slotAt(actor, t);
                      const dimmed = t > cursorTick;
                      if (!slot) {
                        return (
                          <div
                            key={t}
                            className="rounded-[6px] border border-dashed min-h-[60px]"
                            style={{ borderColor: 'rgba(148,163,184,0.12)', opacity: dimmed ? 0.35 : 0.7 }}
                          />
                        );
                      }
                      const style = OP_STYLE[slot.op];
                      return (
                        <div
                          key={t}
                          className="rounded-[6px] border p-2 flex flex-col justify-between font-mono min-h-[60px] transition-opacity"
                          style={{
                            background: style.bg,
                            borderColor: style.border,
                            opacity: dimmed ? 0.3 : 1,
                          }}
                        >
                          <span className="text-[10px] font-bold" style={{ color: style.text }}>{style.label}</span>
                          <span className="text-[10px]" style={{ color: '#f3f6fc' }}>
                            {slot.op === 'WAIT_LOCK'
                              ? 'รอ Lock'
                              : slot.op === 'WRITE'
                                ? `DB=${slot.dbBalanceAfter}`
                                : `เห็น ${slot.seenBalance}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Telemetry Chips */}
          <div className="flex flex-wrap gap-2 font-mono">
            {[
              { label: 'Initial Vault', value: '1,000 ฿', tone: 'flow' },
              { label: 'Final DB Balance', value: `${sim.finalBalance} ฿`, tone: 'warn' },
              { label: 'Total Paid Out', value: `${sim.totalPaidOut} ฿`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
              { label: 'Req A / Req B', value: `${sim.reqAApproved ? 'OK' : 'NO'} / ${sim.reqBApproved ? 'OK' : 'NO'}`, tone: sim.doubleSpendOccurred ? 'fault' : 'hit' },
            ].map((chip) => (
              <div key={chip.label} className="rounded-[6px] border px-3 py-1.5" style={{ background: 'rgba(12, 15, 20, 0.88)', borderColor: '#394863' }}>
                <div className="text-[10px]" style={{ color: '#99a6be' }}>{chip.label}</div>
                <div className="text-xs font-bold" style={{ color: `var(--eng-${chip.tone})` }}>{chip.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Narrator Caption */}
        <div className="h-10 border-t px-4 flex items-center justify-between gap-3 font-mono text-xs shrink-0" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
          <span className="truncate">{narratorCaption}</span>
          <span className="shrink-0 text-[11px]" style={{ color: sim.doubleSpendOccurred ? 'var(--eng-fault)' : 'var(--eng-hit)' }}>
            {atomicGuard ? 'ATOMIC' : sim.doubleSpendOccurred ? 'RACE FAULT' : 'LUCKY RUN'}
          </span>
        </div>
      </section>
    </div>
  );
}
