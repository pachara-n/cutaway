import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type IsolationMode =
  | 'read_committed'
  | 'repeatable_read'
  | 'row_lock'
  | 'serializable';

export interface IsolationParams {
  mode: IsolationMode;
  sliderValue: number; // concurrent transactions: 2..20
  toggleOn: boolean; // false = PostgreSQL, true = MySQL InnoDB
  stepIdx: number;
}

export interface IsolationMetrics {
  anomalyRisk: string;
  hasAnomaly: boolean;
  retryRatePct: number;
  lockWaitMs: number;
  onCallDoctorsLeft: number;
}

export function computeIsolationMetrics(
  mode: IsolationMode,
  concurrency: number,
  isMySql: boolean
): IsolationMetrics {
  const tx = Math.max(2, Math.min(20, concurrency));

  if (mode === 'read_committed') {
    return {
      anomalyRisk: 'Non-Rep / Lost Upd',
      hasAnomaly: true,
      retryRatePct: 0,
      lockWaitMs: +(1.5 + tx * 0.4).toFixed(1),
      onCallDoctorsLeft: 0,
    };
  }

  if (mode === 'repeatable_read') {
    // MVCC Snapshot prevents non-repeatable reads, but still allows Write Skew!
    return {
      anomalyRisk: 'Write Skew!',
      hasAnomaly: true,
      retryRatePct: isMySql ? 0 : Math.min(18, Math.round(tx * 0.8)),
      lockWaitMs: +(isMySql ? 4.5 + tx * 1.1 : 2.0 + tx * 0.5).toFixed(1),
      onCallDoctorsLeft: 0,
    };
  }

  if (mode === 'row_lock') {
    return {
      anomalyRisk: 'Safe (Locked)',
      hasAnomaly: false,
      retryRatePct: 0,
      lockWaitMs: +(6.0 + tx * 2.4).toFixed(1),
      onCallDoctorsLeft: 1,
    };
  }

  // serializable
  return {
    anomalyRisk: 'Safe (SSI)',
    hasAnomaly: false,
    retryRatePct: Math.min(48, Math.round(tx * 2.2)),
    lockWaitMs: +(3.5 + tx * 1.4).toFixed(1),
    onCallDoctorsLeft: 1,
  };
}

export function simulateIsolation({
  mode,
  sliderValue,
  toggleOn,
}: IsolationParams): StudioSimOutput {
  const tx = Math.max(2, Math.min(20, sliderValue || 6));
  const isMySql = toggleOn;
  const m = computeIsolationMetrics(mode, tx, isMySql);

  const isRC = mode === 'read_committed';
  const isRR = mode === 'repeatable_read';
  const isLock = mode === 'row_lock';
  const isSer = mode === 'serializable';

  const engineName = isMySql ? 'MySQL InnoDB' : 'PostgreSQL';
  const guardLabel = isRC
    ? 'Per-Query Read'
    : isRR
      ? isMySql
        ? 'MVCC + Gap Lock'
        : 'MVCC Snapshot'
      : isLock
        ? 'FOR UPDATE Lock'
        : isMySql
          ? 'Shared Lock All'
          : 'SSI Conflict Check';

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'tx-a',
      x: 150,
      y: 145,
      kind: 'laptop',
      color: 'blue',
      label: 'Tx A (หมอ A ออกเวร)',
      sublabel: 'อ่าน: เหลือหมอ 2 คน → OK',
      badge: 'COMMIT OK',
      badgeTone: 'teal',
      visible: true,
    },
    {
      id: 'tx-b',
      x: 150,
      y: 315,
      kind: 'laptop',
      color: isSer ? 'amber' : m.hasAnomaly ? 'rose' : 'teal',
      label: 'Tx B (หมอ B ออกเวร)',
      sublabel: isSer
        ? 'ชน SSI! ยกเลิกแล้ว Retry'
        : isLock
          ? 'รอ Tx A เสร็จแล้วเห็นเหลือ 1'
          : 'อ่านภาพเก่าเห็น 2 คน → ออกด้วย!',
      badge: isSer ? '40001 Retry' : isLock ? 'Waited → Deny' : 'Conflict!',
      badgeTone: isSer ? 'amber' : isLock ? 'teal' : 'fault',
      visible: true,
      fault: m.hasAnomaly,
    },
    {
      id: 'guard',
      x: 395,
      y: 225,
      kind: 'shield',
      color: m.hasAnomaly ? 'rose' : isLock ? 'amber' : 'teal',
      label: guardLabel,
      sublabel: `${engineName} · ${tx} Tx พร้อมกัน`,
      badge: m.hasAnomaly ? 'หลุดกฎธุรกิจ!' : 'รักษากฎสำเร็จ',
      badgeTone: m.hasAnomaly ? 'fault' : 'teal',
      visible: true,
      fault: m.hasAnomaly,
    },
    {
      id: 'db',
      x: 635,
      y: 225,
      kind: 'database',
      color: m.hasAnomaly ? 'rose' : 'teal',
      label: 'On-Call Table + WAL',
      sublabel: m.hasAnomaly ? 'หมอเข้าเวรเหลือ 0 คน!' : 'เหลือหมอเข้าเวร 1 คน',
      badge: m.hasAnomaly ? 'on_call = 0!' : 'on_call = 1',
      badgeTone: m.hasAnomaly ? 'fault' : 'teal',
      visible: true,
      fault: m.hasAnomaly,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'txa-guard',
      from: { x: 205, y: 165 },
      to: { x: 342, y: 210 },
      visible: true,
      color: 'blue',
      label: 'UPDATE A=off',
      packet: { mode: 'forward', outboundColor: '#38bdf8' },
    },
    {
      id: 'txb-guard',
      from: { x: 205, y: 295 },
      to: { x: 342, y: 245 },
      visible: true,
      color: isSer ? 'amber' : m.hasAnomaly ? 'rose' : 'teal',
      dashed: isLock || isSer,
      fault: m.hasAnomaly,
      label: isSer ? 'Aborted 40001' : isLock ? 'Wait Lock' : 'UPDATE B=off',
      labelTone: isSer ? 'amber' : m.hasAnomaly ? 'fault' : 'teal',
      packet: {
        mode: isSer ? 'bounce' : 'forward',
        outboundColor: m.hasAnomaly ? '#fb7185' : '#f59e0b',
        returnColor: '#fb7185',
      },
    },
    {
      id: 'guard-db',
      from: { x: 452, y: 225 },
      to: { x: 575, y: 225 },
      visible: true,
      color: m.hasAnomaly ? 'rose' : 'teal',
      fault: m.hasAnomaly,
      label: m.hasAnomaly ? 'Write Skew!' : 'ACID Commit',
      labelTone: m.hasAnomaly ? 'fault' : 'teal',
      packet: { mode: 'forward', outboundColor: m.hasAnomaly ? '#fb7185' : '#2dd4bf' },
    },
  ];

  const captionByMode: Record<IsolationMode, string> = {
    read_committed: `${engineName} โหมด Read Committed: อ่านค่าล่าสุดทุกคำสั่ง จึงเกิด Non-Repeatable Read และเขียนทับกันได้ง่าย`,
    repeatable_read: isMySql
      ? 'MySQL InnoDB (ค่าเริ่มต้น Repeatable Read): อ่านซ้ำได้ภาพเดิมด้วย MVCC และมี Gap Lock กัน Phantom แต่ Write Skew จาก 2 แถวคนละใบยังหลุดได้!'
      : 'PostgreSQL โหมด Repeatable Read ใช้ MVCC Snapshot แยกชุด แต่หมอ A กับ B แก้คนละแถวพร้อมกันจึงยังหลุดเป็น Write Skew (เหลือหมอ 0 คน!)',
    row_lock: `ล็อกแถวด้วย SELECT ... FOR UPDATE บังคับให้ Tx B รอ Tx A จบก่อน (รอ ~${m.lockWaitMs} ms) จึงเห็นว่าเหลือหมอแค่ 1 คนและปฏิเสธได้ถูกต้อง`,
    serializable: `Serializable (${isMySql ? 'Locking' : 'SSI'}) ตรวจจับวงจรขัดแย้งข้ามแถวได้ 100% ยกเลิก Tx B ด้วย Error 40001 เพื่อให้แอป Retry (${m.retryRatePct}%)`,
  };

  const codeByMode: Record<IsolationMode, { caption: string; code: string }> = {
    read_committed: {
      caption: 'Read Committed — ค่าเริ่มต้นของ PostgreSQL (ระวัง Read-Modify-Write)',
      code: `BEGIN TRANSACTION ISOLATION LEVEL READ COMMITTED;
-- Tx A และ Tx B อ่านยอดเงิน 1000 พร้อมกัน -> หัก 800 ทั้งคู่ -> ยอดเพี้ยน!
SELECT count(*) FROM doctors WHERE on_call = true; -- เห็น 2 ทั้งคู่`,
    },
    repeatable_read: {
      caption: 'Write Skew ใน Repeatable Read — แก้คนละแถวแต่ละเมิดกฎรวม!',
      code: `BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;
-- Tx A และ Tx B เห็น Snapshot เดียวกัน (มีหมอเข้าเวร 2 คน)
-- Tx A: UPDATE doctors SET on_call = false WHERE id = 'A'; -- COMMIT OK
-- Tx B: UPDATE doctors SET on_call = false WHERE id = 'B'; -- COMMIT OK -> เหลือ 0 คน!`,
    },
    row_lock: {
      caption: 'SELECT ... FOR UPDATE — ล็อกแถวที่เกี่ยวข้องแบบตรงจุด',
      code: `BEGIN;
-- ล็อกแถวหมอที่เข้าเวรอยู่ทั้งหมดก่อนตัดสินใจ
SELECT id FROM doctors WHERE on_call = true FOR UPDATE;
-- Tx B ต้องรอจน Tx A COMMIT ก่อน แล้วค่อยเห็นว่าเหลือแค่ 1 คนจึงไม่ออกเวร
COMMIT;`,
    },
    serializable: {
      caption: 'Serializable (SSI) — กัน Write Skew ข้ามแถว แต่แอปต้องมี Retry Loop',
      code: `BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) FROM doctors WHERE on_call = true;
UPDATE doctors SET on_call = false WHERE id = 'B';
COMMIT;
-- Postgres จะโยน SQLSTATE 40001 (serialization_failure) -> แอปต้องจับแล้ว Retry!`,
    },
  };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: `จำลอง ACID และ Isolation Levels โหมด ${mode}`,
      nodes,
      links,
    },
    hud: [
      {
        label: 'หมอเหลือเวร',
        value: `${m.onCallDoctorsLeft} คน`,
        tone: m.onCallDoctorsLeft === 0 ? 'fault' : 'hit',
      },
      {
        label: 'ความเสี่ยง',
        value: m.anomalyRisk,
        tone: m.hasAnomaly ? 'fault' : 'hit',
      },
      {
        label: 'รอ Lock',
        value: `${m.lockWaitMs} ms`,
        tone: m.lockWaitMs > 25 ? 'warn' : 'flow',
      },
      {
        label: 'Retry Rate',
        value: `${m.retryRatePct}%`,
        tone: m.retryRatePct > 20 ? 'warn' : 'flow',
      },
    ],
    captionTh: captionByMode[mode],
    codeSnippet: {
      language: 'sql',
      caption: codeByMode[mode].caption,
      code: codeByMode[mode].code,
    },
  };
}
