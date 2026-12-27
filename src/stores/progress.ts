import { atom } from 'nanostores';
import { defaultStorage, type SafeParser } from './storageAdapter';
import { recordDailyActivity } from './streak';

const PROGRESS_KEY = 'cutaway:v1:progress';

export type MasteryStatus = 'not_started' | 'learning' | 'practiced' | 'mastered';

const VALID_STATUSES = new Set<MasteryStatus>(['not_started', 'learning', 'practiced', 'mastered']);

export interface LessonProgressRecord {
  status: MasteryStatus;
  checkedRubricIds: string[];
  scenarioCompleted: boolean;
  lastVisitedAt: string;
  updatedAt: string;
  reviewMeta?: {
    nextReviewAt?: string;
    intervalDays?: number;
  };
}

export interface CutawayProgressStore {
  schemaVersion: 1;
  lastActiveSlug: string | null;
  lessons: Record<string, LessonProgressRecord>;
}

function parseLessonRecord(input: unknown): LessonProgressRecord | null {
  if (!input || typeof input !== 'object') return null;
  const rec = input as Record<string, unknown>;
  if (typeof rec.status !== 'string' || !VALID_STATUSES.has(rec.status as MasteryStatus)) return null;
  if (!Array.isArray(rec.checkedRubricIds) || !rec.checkedRubricIds.every((x) => typeof x === 'string')) return null;
  if (typeof rec.scenarioCompleted !== 'boolean') return null;
  if (typeof rec.lastVisitedAt !== 'string' || typeof rec.updatedAt !== 'string') return null;

  let reviewMeta: LessonProgressRecord['reviewMeta'];
  if (rec.reviewMeta !== undefined) {
    if (!rec.reviewMeta || typeof rec.reviewMeta !== 'object') return null;
    const rm = rec.reviewMeta as Record<string, unknown>;
    if (rm.nextReviewAt !== undefined && typeof rm.nextReviewAt !== 'string') return null;
    if (rm.intervalDays !== undefined && typeof rm.intervalDays !== 'number') return null;
    reviewMeta = {
      ...(rm.nextReviewAt !== undefined ? { nextReviewAt: rm.nextReviewAt } : {}),
      ...(rm.intervalDays !== undefined ? { intervalDays: rm.intervalDays } : {}),
    };
  }

  return {
    status: rec.status as MasteryStatus,
    checkedRubricIds: rec.checkedRubricIds,
    scenarioCompleted: rec.scenarioCompleted,
    lastVisitedAt: rec.lastVisitedAt,
    updatedAt: rec.updatedAt,
    ...(reviewMeta ? { reviewMeta } : {}),
  };
}

export const progressStoreSchema: SafeParser<CutawayProgressStore> = {
  safeParse(input: unknown) {
    if (!input || typeof input !== 'object') return { success: false };
    const obj = input as Record<string, unknown>;
    if (obj.schemaVersion !== 1) return { success: false };
    if (obj.lastActiveSlug !== null && typeof obj.lastActiveSlug !== 'string') return { success: false };
    if (!obj.lessons || typeof obj.lessons !== 'object' || Array.isArray(obj.lessons)) return { success: false };

    const lessons: Record<string, LessonProgressRecord> = {};
    for (const [slug, raw] of Object.entries(obj.lessons as Record<string, unknown>)) {
      const parsed = parseLessonRecord(raw);
      if (!parsed) return { success: false };
      lessons[slug] = parsed;
    }

    return {
      success: true,
      data: {
        schemaVersion: 1,
        lastActiveSlug: obj.lastActiveSlug,
        lessons,
      },
    };
  },
};

const DEFAULT_PROGRESS: CutawayProgressStore = {
  schemaVersion: 1,
  lastActiveSlug: null,
  lessons: {},
};

export const $progress = atom<CutawayProgressStore>(
  defaultStorage.read(PROGRESS_KEY, progressStoreSchema, DEFAULT_PROGRESS)
);

function persist(next: CutawayProgressStore) {
  $progress.set(next);
  defaultStorage.write(PROGRESS_KEY, next);
}

function getOrInit(store: CutawayProgressStore, slug: string): LessonProgressRecord {
  const now = new Date().toISOString();
  return store.lessons[slug] ?? {
    status: 'not_started',
    checkedRubricIds: [],
    scenarioCompleted: false,
    lastVisitedAt: now,
    updatedAt: now,
  };
}

export function touchLessonVisit(slug: string): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const now = new Date().toISOString();
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: { ...cur.lessons, [slug]: { ...rec, lastVisitedAt: now } },
  });
}

export function setLessonStatus(slug: string, status: MasteryStatus): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const now = new Date().toISOString();
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: { ...cur.lessons, [slug]: { ...rec, status, updatedAt: now } },
  });
  if (status === 'practiced' || status === 'mastered') {
    recordDailyActivity();
  }
}

export function toggleRubricCheck(slug: string, rubricId: string): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const exists = rec.checkedRubricIds.includes(rubricId);
  const checkedRubricIds = exists
    ? rec.checkedRubricIds.filter((id) => id !== rubricId)
    : [...rec.checkedRubricIds, rubricId];
  const nextStatus: MasteryStatus = rec.status === 'not_started' ? 'learning' : rec.status;
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: {
      ...cur.lessons,
      [slug]: { ...rec, status: nextStatus, checkedRubricIds, updatedAt: new Date().toISOString() },
    },
  });
}

export function replaceProgressStore(next: CutawayProgressStore): void {
  persist(next);
}

export function markScenarioCompleted(slug: string): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const nextStatus: MasteryStatus = rec.status === 'mastered' ? 'mastered' : 'practiced';
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: {
      ...cur.lessons,
      [slug]: { ...rec, status: nextStatus, scenarioCompleted: true, updatedAt: new Date().toISOString() },
    },
  });
  recordDailyActivity();
}
