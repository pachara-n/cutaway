import { atom } from 'nanostores';
import { defaultStorage, type SafeParser } from './storageAdapter';

const STREAK_KEY = 'cutaway:v1:streak';
const MAX_DAYS_RETAINED = 400;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface CutawayStreakStore {
  schemaVersion: 1;
  activeDates: string[];
}

export const streakStoreSchema: SafeParser<CutawayStreakStore> = {
  safeParse(input: unknown) {
    if (!input || typeof input !== 'object') return { success: false };
    const obj = input as Record<string, unknown>;
    if (obj.schemaVersion !== 1) return { success: false };
    if (!Array.isArray(obj.activeDates)) return { success: false };
    if (!obj.activeDates.every((d): d is string => typeof d === 'string' && DATE_KEY_RE.test(d))) {
      return { success: false };
    }
    return {
      success: true,
      data: { schemaVersion: 1, activeDates: obj.activeDates },
    };
  },
};

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function stepPrevDay(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y!, m! - 1, d!);
  dt.setDate(dt.getDate() - 1);
  return toLocalDateKey(dt);
}

export function deriveStreakStats(
  activeDates: string[],
  now: Date = new Date()
): { currentStreak: number; longestStreak: number } {
  const uniqueSorted = Array.from(new Set(activeDates)).sort();
  if (uniqueSorted.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const set = new Set(uniqueSorted);
  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueSorted.length; i++) {
    const prev = uniqueSorted[i - 1]!;
    const cur = uniqueSorted[i]!;
    if (stepPrevDay(cur) === prev) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const todayKey = toLocalDateKey(now);
  const yesterdayKey = stepPrevDay(todayKey);
  let cursor = set.has(todayKey) ? todayKey : set.has(yesterdayKey) ? yesterdayKey : null;
  let current = 0;
  while (cursor && set.has(cursor)) {
    current++;
    cursor = stepPrevDay(cursor);
  }
  return { currentStreak: current, longestStreak: longest };
}

const DEFAULT_STREAK: CutawayStreakStore = { schemaVersion: 1, activeDates: [] };
export const $streak = atom<CutawayStreakStore>(
  defaultStorage.read(STREAK_KEY, streakStoreSchema, DEFAULT_STREAK)
);

export function replaceStreakStore(next: CutawayStreakStore): void {
  $streak.set(next);
  defaultStorage.write(STREAK_KEY, next);
}

export function recordDailyActivity(now: Date = new Date()): void {
  const key = toLocalDateKey(now);
  const cur = $streak.get();
  if (cur.activeDates.includes(key)) return;
  const nextDates = [...cur.activeDates, key].sort().slice(-MAX_DAYS_RETAINED);
  const next: CutawayStreakStore = { schemaVersion: 1, activeDates: nextDates };
  $streak.set(next);
  defaultStorage.write(STREAK_KEY, next);
}
