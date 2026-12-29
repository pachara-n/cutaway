import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createSafeStorage } from '@/stores/storageAdapter';
import { $progress, progressStoreSchema, setLessonStatus, touchLessonVisit } from '@/stores/progress';
import { $steps, setLastStep } from '@/stores/reading';
import { prefsSchema } from '@/stores/preferences';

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

describe('reading progress', () => {
  it('keeps the read mark when a lesson is opened again', () => {
    setLessonStatus('p06-indexing-deep-dive', 'mastered');
    touchLessonVisit('p06-indexing-deep-dive');
    expect($progress.get().lessons['p06-indexing-deep-dive']?.status).toBe('mastered');
    expect($progress.get().lastActiveSlug).toBe('p06-indexing-deep-dive');
  });

  it('remembers the last step of each lesson', () => {
    setLastStep('a', 4);
    setLastStep('b', 2);
    expect($steps.get()).toMatchObject({ a: 4, b: 2 });
  });

  it('rejects malformed saved data', () => {
    expect(prefsSchema.safeParse({ theme: 'neon', reducedMotion: false, stickyCramMode: false }).success).toBe(false);
    expect(progressStoreSchema.safeParse({ schemaVersion: 1, lastActiveSlug: null, lessons: { x: { status: 'invalid' } } }).success).toBe(false);
  });
});
