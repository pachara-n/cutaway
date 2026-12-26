import type { ReactNode } from 'react';

export interface ControlBarProps {
  children: ReactNode;
}

export function ControlBar({ children }: ControlBarProps) {
  return (
    <section
      className="rounded-[8px] border p-4 space-y-4"
      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
    >
      {children}
    </section>
  );
}
