import { useMemo, useState } from 'react';
import type { BranchingScenario, ScenarioNode } from '@/lib/studioTypes';
import { markScenarioCompleted } from '@/stores/progress';
import { createInitialBranchingState, stepBranchingState } from './branchingEngine';

export interface BranchingSimulatorProps {
  slug: string;
  scenario: BranchingScenario;
}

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
    <section
      className="rounded-[8px] border p-4 space-y-3"
      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="flex items-center justify-between text-xs font-mono">
        <span style={{ color: 'var(--eng-warn)' }}>Turn {state.turnNumber}</span>
        <div className="flex items-center gap-2">
          {(state.trail.length > 0 || state.phase === 'outcome_revealed') && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'UNDO' })}
              className="underline cursor-pointer"
              style={{ color: 'var(--ink-secondary)' }}
            >
              ย้อน 1 ขั้น
            </button>
          )}
          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET', startNodeId: scenario.startNodeId })}
            className="underline cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
          >
            เริ่มใหม่
          </button>
        </div>
      </div>

      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        {scenario.briefingTh}
      </p>

      <div
        className="p-3 rounded-[6px] border space-y-2"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        <p className="text-sm font-medium">{node.contextTh}</p>
        {node.evidenceSnippet && (
          <pre
            className="text-[11px] font-mono overflow-x-auto p-2 rounded"
            style={{ background: 'var(--bg-canvas)', color: 'var(--eng-flow)' }}
          >
            {node.evidenceSnippet}
          </pre>
        )}
      </div>

      {state.phase === 'choosing' ? (
        <div className="space-y-2">
          {node.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => dispatch({ type: 'PICK_OPTION', optionId: opt.id })}
              className="tactile-switch w-full text-left p-3 rounded-[6px] text-xs leading-relaxed cursor-pointer"
              style={{ color: 'var(--ink-primary)' }}
            >
              {opt.labelTh}
            </button>
          ))}
        </div>
      ) : selectedOpt ? (
        <div className="space-y-3">
          <div
            className="p-3 rounded-[6px] border space-y-2"
            style={{
              background: 'var(--bg-surface)',
              borderColor:
                selectedOpt.outcomeQuality === 'optimal'
                  ? 'var(--eng-hit)'
                  : selectedOpt.outcomeQuality === 'pitfall'
                    ? 'var(--eng-fault)'
                    : 'var(--eng-warn)',
            }}
          >
            <div className="font-mono text-xs font-bold">
              {selectedOpt.outcomeQuality === 'optimal'
                ? 'ตัดสินใจถูกจุด'
                : selectedOpt.outcomeQuality === 'pitfall'
                  ? 'ติดกับดัก (Dead End)'
                  : 'พอใช้ได้ แต่ยังไม่สุด'}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {selectedOpt.consequenceTh}
            </p>
            {selectedOpt.telemetryDelta && (
              <div className="flex flex-wrap gap-1.5">
                {selectedOpt.telemetryDelta.map((d) => (
                  <span
                    key={d.metric}
                    className="font-mono text-[11px] px-2 py-0.5 rounded border"
                    style={{ borderColor: `var(--eng-${d.tone})`, color: `var(--eng-${d.tone})` }}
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
              className="tactile-switch tactile-switch-active w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer"
            >
              ไปสถานการณ์ถัดไป →
            </button>
          ) : state.resolved ? (
            <div
              className="p-3 rounded-[6px] border space-y-1.5"
              style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}
            >
              <div className="font-mono text-xs font-bold" style={{ color: 'var(--eng-hit)' }}>
                ปิดเคสสำเร็จ (อัปเดตสถานะเป็น ซ้อมแล้ว)
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {scenario.debrief.optimalPathSummaryTh}
              </p>
              <p className="text-xs font-medium">{scenario.debrief.keyLessonTh}</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => dispatch({ type: 'UNDO' })}
              className="tactile-switch w-full py-2 rounded-[6px] text-xs font-mono cursor-pointer"
              style={{ color: 'var(--eng-warn)' }}
            >
              ย้อนกลับไปเลือกทางใหม่ ↺
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}
