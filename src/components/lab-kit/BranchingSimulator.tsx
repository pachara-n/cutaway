import { useMemo, useState } from 'react';
import type { BranchingScenario, ScenarioNode } from '@/lib/studioTypes';
import { markScenarioCompleted } from '@/stores/progress';
import { createInitialBranchingState, stepBranchingState } from './branchingEngine';

export interface BranchingSimulatorProps {
  slug: string;
  scenario: BranchingScenario;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function BranchingSimulator({ slug, scenario }: BranchingSimulatorProps) {
  const nodesById = useMemo(
    () => new Map<string, ScenarioNode>(scenario.nodes.map((n) => [n.id, n])),
    [scenario.nodes]
  );

  const [state, setState] = useState(() => createInitialBranchingState(scenario.startNodeId));
  const node = nodesById.get(state.currentNodeId);
  const selectedOpt = node?.options.find((o) => o.id === state.selectedOptionId) ?? null;

  if (!node) return null;

  const dispatch = (action: Parameters<typeof stepBranchingState>[1]) => {
    setState((prev) => {
      const next = stepBranchingState(prev, action, nodesById);
      if (next.resolved && !prev.resolved) {
        markScenarioCompleted(slug);
      }
      return next;
    });
  };

  return (
    <section className="space-y-4">
      {/* Quiet Status Header (no outer card box!) */}
      <div className="flex items-center justify-between text-[12.5px]">
        <span className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--tone-amber-ink)' }}>
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--eng-warn)' }} aria-hidden="true" />
          <span>สถานการณ์ช่วงที่ {state.turnNumber}</span>
        </span>
        <div className="flex items-center gap-3">
          {(state.trail.length > 0 || state.phase === 'outcome_revealed') && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'UNDO' })}
              className="font-medium cursor-pointer transition-colors hover:text-[var(--ink)]"
              style={{ color: 'var(--muted)' }}
            >
              ย้อนกลับ
            </button>
          )}
          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET', startNodeId: scenario.startNodeId })}
            className="font-medium cursor-pointer transition-colors hover:text-[var(--ink)]"
            style={{ color: 'var(--muted)' }}
          >
            เริ่มใหม่
          </button>
        </div>
      </div>

      {state.turnNumber === 1 && (
        <p className="text-[13.5px] leading-[1.72]" style={{ color: 'var(--muted)' }}>
          {scenario.briefingTh}
        </p>
      )}

      {/* Open Editorial Prompt + Recessed Borderless Evidence Strip */}
      <div className="space-y-3">
        <p className="text-[15.5px] font-semibold leading-[1.6]" style={{ color: 'var(--ink)' }}>
          {node.contextTh}
        </p>
        {node.evidenceSnippet && (
          <pre
            className="text-[12.5px] font-mono whitespace-pre-wrap break-words px-3.5 py-3 rounded-[10px] leading-[1.65]"
            style={{ background: 'var(--recessed)', color: 'var(--eng-flow)' }}
          >
            {node.evidenceSnippet}
          </pre>
        )}
      </div>

      {/* Choice Rows or Calm Borderless Outcome */}
      {state.phase === 'choosing' ? (
        <div className="space-y-2 pt-1">
          {node.options.map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => dispatch({ type: 'PICK_OPTION', optionId: opt.id })}
              className="w-full text-left px-3.5 py-3 rounded-[12px] flex items-start gap-3 cursor-pointer transition-colors hover:bg-[var(--ctrl-hover)]"
              style={{ background: 'var(--ctrl-bg)' }}
            >
              <span
                className="w-6 h-6 mt-0.5 rounded-[7px] font-mono text-[12px] font-bold flex items-center justify-center shrink-0"
                style={{ background: 'var(--sheet)', color: 'var(--muted)' }}
                aria-hidden="true"
              >
                {OPTION_KEYS[idx] ?? idx + 1}
              </span>
              <span className="text-[14px] leading-[1.62] font-medium" style={{ color: 'var(--ink)' }}>
                {opt.labelTh}
              </span>
            </button>
          ))}
        </div>
      ) : selectedOpt ? (
        <div className="space-y-3.5 anim-value-in">
          <div
            className="p-4 rounded-[12px] space-y-2.5"
            style={{
              background:
                selectedOpt.outcomeQuality === 'optimal'
                  ? 'var(--tint-brand)'
                  : selectedOpt.outcomeQuality === 'pitfall'
                    ? 'var(--tint-fault)'
                    : 'var(--tint-amber)',
            }}
          >
            <div className="flex items-center gap-2 text-[14px] font-bold">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  background:
                    selectedOpt.outcomeQuality === 'optimal'
                      ? 'var(--brand-solid)'
                      : selectedOpt.outcomeQuality === 'pitfall'
                        ? 'var(--eng-fault)'
                        : 'var(--eng-warn)',
                }}
                aria-hidden="true"
              />
              <span style={{ color: 'var(--ink)' }}>
                {selectedOpt.outcomeQuality === 'optimal'
                  ? 'ตัดสินใจตรงจุด'
                  : selectedOpt.outcomeQuality === 'pitfall'
                    ? 'แก้ผิดจุด ลองดูเหตุผล'
                    : 'พอใช้ได้ แต่มีจุดที่ตรงกว่า'}
              </span>
            </div>

            <p className="text-[14px] leading-[1.72]" style={{ color: 'var(--ink-2)' }}>
              {selectedOpt.consequenceTh}
            </p>

            {selectedOpt.telemetryDelta && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {selectedOpt.telemetryDelta.map((d) => (
                  <span
                    key={d.metric}
                    className="font-mono text-[12px] font-semibold px-2.5 py-1 rounded-[7px]"
                    style={{ background: 'var(--sheet)', color: `var(--eng-${d.tone})` }}
                  >
                    {d.metric}: {d.value}
                  </span>
                ))}
              </div>
            )}
          </div>

          {selectedOpt.nextNodeId ? (
            <button
              type="button"
              onClick={() => dispatch({ type: 'CONTINUE' })}
              className="dts-btn-pop w-full h-10 text-[13.5px] cursor-pointer"
            >
              ไปสถานการณ์ถัดไป →
            </button>
          ) : state.resolved ? (
            <div className="pt-4 border-t space-y-2" style={{ borderColor: 'var(--line-soft)' }}>
              <div className="text-[14px] font-bold" style={{ color: 'var(--brand-ink)' }}>
                ✓ ปิดเคสสำเร็จ (อัปเดตสถานะเป็น ซ้อมแล้ว)
              </div>
              <p className="text-[14px] leading-[1.72]" style={{ color: 'var(--ink-2)' }}>
                {scenario.debrief.optimalPathSummaryTh}
              </p>
              <p className="text-[14px] font-semibold leading-[1.65]" style={{ color: 'var(--ink)' }}>
                {scenario.debrief.keyLessonTh}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => dispatch({ type: 'UNDO' })}
              className="dts-btn-ghost w-full h-10 text-[13.5px] font-semibold cursor-pointer"
            >
              ย้อนกลับไปเลือกทางใหม่ ↺
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}
