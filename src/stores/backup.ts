import { $progress, progressStoreSchema, replaceProgressStore, type CutawayProgressStore } from './progress';
import { $streak, streakStoreSchema, replaceStreakStore, type CutawayStreakStore } from './streak';

export interface CutawayBackupPayload {
  app: 'cutaway';
  schemaVersion: 1;
  exportedAt: string;
  progress: CutawayProgressStore;
  streak: CutawayStreakStore;
}

export function exportCutawayBackup(): string {
  const payload: CutawayBackupPayload = {
    app: 'cutaway',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    progress: $progress.get(),
    streak: $streak.get(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importCutawayBackup(rawJson: string): { ok: true; lessonCount: number } | { ok: false; errorTh: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errorTh: 'ไฟล์ไม่ใช่รูปแบบ JSON ที่ถูกต้อง' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errorTh: 'โครงสร้างไฟล์สำรองไม่ถูกต้อง' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app !== 'cutaway' || obj.schemaVersion !== 1) {
    return { ok: false, errorTh: 'ไฟล์นี้ไม่ใช่ไฟล์สำรองของ Cutaway v1' };
  }

  const progRes = progressStoreSchema.safeParse(obj.progress);
  const streakRes = streakStoreSchema.safeParse(obj.streak);
  if (!progRes.success || !progRes.data || !streakRes.success || !streakRes.data) {
    return { ok: false, errorTh: 'ข้อมูลความคืบหน้าในไฟล์ไม่สมบูรณ์' };
  }

  replaceProgressStore(progRes.data);
  replaceStreakStore(streakRes.data);
  return { ok: true, lessonCount: Object.keys(progRes.data.lessons).length };
}
