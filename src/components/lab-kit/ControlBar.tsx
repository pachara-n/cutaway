import type { ReactNode } from 'react';

export interface ControlBarProps {
  children: ReactNode;
}

export function ControlBar({ children }: ControlBarProps) {
  return <section className="hw-deck p-4 space-y-4">{children}</section>;
}
