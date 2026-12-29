import type { Story } from '@/stage/types';

export interface StepLink { lesson: string; step: string }

interface Base {
  /** Unique, kebab-case, starts with the pillar id: 'p02-slow-search' */
  id: string;
  titleTh: string;
  /** One line shown on the index card */
  hookTh: string;
  minutes: number;
  takeawayTh: string;
}

/** Choose a remedy; the picture and the numbers change with every choice, right or wrong */
export interface FixSet extends Base {
  type: 'fix';
  story: Story;
  start: string;
  promptTh: string;
  options: Array<{ textTh: string; step: string; result: 'solved' | 'partial' | 'worse'; titleTh: string; whyTh: string; link: StepLink }>;
}

/** Tap the faulty object, or a single line/cell/row ('code.3') */
export interface SpotSet extends Base {
  type: 'spot';
  story: Story;
  start: string;
  promptTh: string;
  hintTh: string;
  targets: Array<{ pick: string; titleTh: string; whyTh: string; step?: string; link: StepLink }>;
  /** Why the most tempting wrong picks are fine */
  misses?: Record<string, string>;
}

/** Predict what happens next, then watch it happen */
export interface TraceSet extends Base {
  type: 'trace';
  story: Story;
  rounds: Array<{ step: string; askTh: string; choices: string[]; answer: number; after: string; whyTh: string }>;
  link: StepLink;
}

export interface QuizSet extends Base {
  type: 'quiz';
  questions: Array<{ askTh: string; choices: string[]; answer: number; whyTh: string; link: StepLink }>;
}

export type PracticeSet = FixSet | SpotSet | TraceSet | QuizSet;
export const definePractice = (sets: PracticeSet[]): PracticeSet[] => sets;
