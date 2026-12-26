import { useEffect, useState, type ReactNode } from 'react';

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
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const statusColor = statusTone === 'neutral' ? 'var(--ink-muted)' : `var(--eng-${statusTone})`;

  return (
    <div
      data-studio-ready={ready ? 'true' : 'false'}
      className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[372px_1fr] lg:overflow-hidden"
    >
      {/* Left 34% Sculpted Matte Graphite Control Column */}
      <aside
        className="border-b lg:border-b-0 lg:border-r flex flex-col justify-between min-h-0"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">{leftDeck}</div>
        <div className="px-4 py-3 border-t shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
          {leftFooter}
        </div>
      </aside>

      {/* Right 66% Persistent Illuminated Cutaway Stage */}
      <section className="relative min-h-[460px] lg:min-h-0 flex flex-col overflow-hidden">
        <div className="relative flex-1 min-h-[420px] flex flex-col overflow-hidden">
          {rightStage}

          {/* Stacked Vertical Telemetry HUD Pills (bottom-left, Concept 1 matte graphite) */}
          {hud && hud.length > 0 && (
            <div className="pointer-events-none absolute left-6 bottom-6 flex flex-col gap-1.5 z-10">
              {hud.map((chip) => {
                const accent = `var(--eng-${chip.tone})`;
                return (
                  <div
                    key={chip.label}
                    className="rounded-[7px] border px-3 py-1.5 font-mono flex items-center justify-between gap-4 min-w-[152px]"
                    style={{
                      background: 'rgba(20, 22, 26, 0.9)',
                      borderColor: '#2d323c',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                    }}
                  >
                    <span className="flex items-center gap-2 text-[11px]" style={{ color: '#9ca3af' }}>
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
                      />
                      <span>{chip.label}</span>
                    </span>
                    <span className="text-xs font-bold" style={{ color: '#f2f4f7' }}>
                      {chip.value}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Crisp 36px Telemetry Footer Caption */}
        <div
          className="h-9 border-t px-4 flex items-center justify-between gap-3 font-mono text-[11px] shrink-0"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <span className="truncate" style={{ color: 'var(--ink-secondary)' }}>{narratorCaption}</span>
          <span className="shrink-0 font-bold tracking-wide" style={{ color: statusColor }}>{statusLabel}</span>
        </div>
      </section>
    </div>
  );
}
