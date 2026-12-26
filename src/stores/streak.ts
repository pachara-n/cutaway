import { atom } from 'nanostores';
import { z } from 'zod';
import { defaultStorage } from './storageAdapter';

const STREAK_KEY = 'cutaway:v1:streak';
const MAX_DAYS_RETAINED = 400;

export const streakStoreSchema = z.object({
  schemaVersion: z.literal(1),
  activeDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
});

export type CutawayStreakStore = z.infer<typeof streakStoreSchema>;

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

export function recordDailyActivity(now: Date = new Date()): void {
  const key = toLocalDateKey(now);
  const cur = $streak.get();
  if (cur.activeDates.includes(key)) return;
  const nextDates = [...cur.activeDates, key].sort().slice(-MAX_DAYS_RETAINED);
  const next: CutawayStreakStore = { schemaVersion: 1, activeDates: nextDates };
  $streak.set(next);
  defaultStorage.write(STREAK_KEY, next);
}
