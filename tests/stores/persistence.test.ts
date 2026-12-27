import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createSafeStorage } from '@/stores/storageAdapter';
import { deriveStreakStats, streakStoreSchema, toLocalDateKey } from '@/stores/streak';
import { $progress, markScenarioCompleted, progressStoreSchema, setLessonStatus, toggleRubricCheck } from '@/stores/progress';
import { prefsSchema } from '@/stores/preferences';
import { exportCutawayBackup, importCutawayBackup } from '@/stores/backup';

describe('storageAdapter', () => {
  it('falls back safely when JSON is corrupted', () => {
    const mem = new Map<string, string>([['k', '{broken json']]);
    const adapter = createSafeStorage({
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => { mem.set(k, v); },
      removeItem: (k) => { mem.delete(k); },
    });
    const schema = z.object({ count: z.number() });
    expect(adapter.read('k', schema, { count: 0 })).toEqual({ count: 0 });
  });

  it('survives throwing storage (Safari private mode / blocked iframe)', () => {
    const adapter = createSafeStorage({
      getItem: () => { throw new Error('SecurityError'); },
      setItem: () => { throw new Error('QuotaExceededError'); },
      removeItem: () => { throw new Error('SecurityError'); },
    });
    const schema = z.object({ ok: z.boolean() });
    adapter.write('k', { ok: true });
    expect(adapter.read('k', schema, { ok: false })).toEqual({ ok: true });
    expect(adapter.isMemoryFallback()).toBe(true);
  });
});

describe('local calendar streak derivation', () => {
  it('uses local calendar components instead of UTC ISO slice', () => {
    const d = new Date(2026, 11, 26, 0, 30, 0); // 2026-12-26 00:30 local
    expect(toLocalDateKey(d)).toBe('2026-12-26');
  });

  it('derives currentStreak = 0 when user missed 2+ days (no stale counter)', () => {
    const today = new Date(2026, 11, 26, 10, 0, 0);
    const stats = deriveStreakStats(['2026-12-20', '2026-12-21', '2026-12-22'], today);
    expect(stats.currentStreak).toBe(0);
    expect(stats.longestStreak).toBe(3);
  });

  it('counts consecutive days ending yesterday or today', () => {
    const today = new Date(2026, 11, 26, 10, 0, 0);
    const stats = deriveStreakStats(['2026-12-23', '2026-12-24', '2026-12-25'], today);
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
  });
});

describe('progress store transitions', () => {
  it('promotes not_started -> learning on rubric check, then practiced on scenario completion without downgrading mastered', () => {
    const slug = 'p06-indexing-deep-dive';
    toggleRubricCheck(slug, 'r1');
    expect($progress.get().lessons[slug]?.status).toBe('learning');
    expect($progress.get().lessons[slug]?.checkedRubricIds).toEqual(['r1']);

    markScenarioCompleted(slug);
    expect($progress.get().lessons[slug]?.status).toBe('practiced');
    expect($progress.get().lessons[slug]?.scenarioCompleted).toBe(true);

    setLessonStatus(slug, 'mastered');
    markScenarioCompleted(slug);
    expect($progress.get().lessons[slug]?.status).toBe('mastered');
  });

  it('rejects malformed store schemas safely', () => {
    expect(streakStoreSchema.safeParse({ schemaVersion: 2, activeDates: [] }).success).toBe(false);
    expect(streakStoreSchema.safeParse({ schemaVersion: 1, activeDates: ['not-a-date'] }).success).toBe(false);
    expect(prefsSchema.safeParse({ theme: 'neon', reducedMotion: false, stickyCramMode: false }).success).toBe(false);
    expect(progressStoreSchema.safeParse({ schemaVersion: 1, lastActiveSlug: null, lessons: { x: { status: 'invalid' } } }).success).toBe(false);
  });

  it('exports and imports progress JSON backups cleanly and rejects corrupted files', () => {
    setLessonStatus('p04-request-lifecycle-e2e', 'mastered');
    const json = exportCutawayBackup();
    const res = importCutawayBackup(json);
    expect(res.ok).toBe(true);
    expect($progress.get().lessons['p04-request-lifecycle-e2e']?.status).toBe('mastered');

    expect(importCutawayBackup('{not-json').ok).toBe(false);
    expect(importCutawayBackup(JSON.stringify({ app: 'other', schemaVersion: 1 })).ok).toBe(false);
  });
});
