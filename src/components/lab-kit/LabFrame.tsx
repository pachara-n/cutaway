import type { ReactNode } from 'react';

export interface TelemetryChip {
  label: string;
  value: string;
  tone: 'flow' | 'hit' | 'warn' | 'fault';
}

export interface LabFrameProps {
  leftDeck: ReactNode;
  leftFooter: ReactNode;
  rightStage: ReactNode;
  hud?: TelemetryChip[];
  narratorCaption: string;
  statusLabel: string;
  statusTone?: 'flow' | 'hit' | 'warn' | 'fault' | 'neutral';
}

export function LabFrame({
  leftDeck,
  leftFooter,
  rightStage,
  hud,
  narratorCaption,
  statusLabel,
  statusTone = 'neutral',
}: LabFrameProps) {
  const statusColor = statusTone === 'neutral' ? 'var(--ink-muted)' : `var(--eng-${statusTone})`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] min-h-[calc(100vh-56px)]">
      <aside
        className="border-b lg:border-b-0 lg:border-r flex flex-col justify-between p-4 sm:p-5 gap-4 overflow-y-auto"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-4">{leftDeck}</div>
        {leftFooter}
      </aside>

      <section className="relative min-h-[460px] lg:min-h-0 flex flex-col">
        <div className="relative flex-1 min-h-[420px] flex flex-col">
          {rightStage}

          {hud && hud.length > 0 && (
            <div className="pointer-events-none absolute left-4 bottom-4 flex flex-wrap gap-2">
              {hud.map((chip) => (
                <div
                  key={chip.label}
                  className="rounded-[6px] border px-2.5 py-1.5 font-mono"
                  style={{ background: 'rgba(12, 15, 20, 0.88)', borderColor: 'var(--border-strong)' }}
                >
                  <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>{chip.label}</div>
                  <div className="text-xs font-bold" style={{ color: `var(--eng-${chip.tone})` }}>{chip.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="h-10 border-t px-4 flex items-center justify-between gap-3 font-mono text-xs shrink-0"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="truncate" style={{ color: 'var(--ink-primary)' }}>{narratorCaption}</span>
          <span className="shrink-0 text-[11px]" style={{ color: statusColor }}>{statusLabel}</span>
        </div>
      </section>
    </div>
  );
}
