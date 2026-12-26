import { atom } from 'nanostores';
import { z } from 'zod';
import { defaultStorage } from './storageAdapter';
import { recordDailyActivity } from './streak';

const PROGRESS_KEY = 'cutaway:v1:progress';

export const masteryStatusSchema = z.enum(['not_started', 'learning', 'practiced', 'mastered']);
export type MasteryStatus = z.infer<typeof masteryStatusSchema>;

export const lessonProgressRecordSchema = z.object({
  status: masteryStatusSchema,
  checkedRubricIds: z.array(z.string()),
  scenarioCompleted: z.boolean(),
  lastVisitedAt: z.string(),
  updatedAt: z.string(),
  reviewMeta: z.object({
    nextReviewAt: z.string().optional(),
    intervalDays: z.number().optional(),
  }).optional(),
});

export const progressStoreSchema = z.object({
  schemaVersion: z.literal(1),
  lastActiveSlug: z.string().nullable(),
  lessons: z.record(z.string(), lessonProgressRecordSchema),
});

export type LessonProgressRecord = z.infer<typeof lessonProgressRecordSchema>;
export type CutawayProgressStore = z.infer<typeof progressStoreSchema>;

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
