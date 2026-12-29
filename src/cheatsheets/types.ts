import type { StepLink } from '@/practice/types';

export interface CheatSheet {
  introTh: string;
  /** Situation -> what to reach for */
  picks: Array<{ whenTh: string; useTh: string; link: StepLink }>;
  /** A sequence worth remembering, 3-6 items */
  flow?: { titleTh: string; items: Array<{ nameTh: string; noteTh: string }> };
  tables: Array<{ titleTh: string; cols: string[]; rows: string[][]; noteTh?: string }>;
  /** One per lesson or key idea. The picture is taken from the linked lesson step */
  cards: Array<{ titleTh: string; points: string[]; code?: string; watchTh?: string; link: StepLink }>;
}
export const defineSheet = (s: CheatSheet): CheatSheet => s;
