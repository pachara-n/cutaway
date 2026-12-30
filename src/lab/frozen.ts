/** A real two-second job run three ways, and what the page felt while it ran. Every number shown is measured in the reader's browser. */
export type Way = 'all' | 'chunks' | 'worker';
export const JOB_MS = 2000;
export const CHUNK_MS = 12;

export const WAYS: Record<Way, { nameTh: string; noteTh: string }> = {
  all: { nameTh: 'ทำรวดเดียว', noteTh: 'คำนวณยาวจนจบ แล้วค่อยปล่อยมือ' },
  chunks: { nameTh: 'แบ่งเป็นช่วงสั้นๆ', noteTh: 'คำนวณทีละนิด แล้วเว้นช่องให้หน้าเว็บ' },
  worker: { nameTh: 'ย้ายไปทำเบื้องหลัง', noteTh: 'ส่งให้ Web Worker คำนวณแทน' },
};

/** Keeps the thread it runs on busy. This is the job itself, not a wait */
export function burn(ms: number): void {
  const end = performance.now() + ms;
  let x = 0;
  while (performance.now() < end) x = Math.sqrt(x + 1);
}

export interface Tap { at: number; answered: number }
export interface Result { total: number; stall: number; stallAt: number; taps: Tap[] }

/** Longest time between two drawn frames, and when it began. Times are milliseconds since the job started */
export function longestStall(frames: readonly number[]): { stall: number; stallAt: number } {
  let stall = 0, stallAt = 0;
  for (let i = 1; i < frames.length; i++) {
    const gap = frames[i]! - frames[i - 1]!;
    if (gap > stall) { stall = gap; stallAt = frames[i - 1]!; }
  }
  return { stall, stallAt };
}

export const slowest = (taps: readonly Tap[]) => Math.max(0, ...taps.map((t) => t.answered - t.at));

export const sayMs = (ms: number) => (ms < 10 ? 'ไม่ถึง 0.01 วินาที' : `${(ms / 1000).toFixed(ms >= 1000 ? 1 : 2)} วินาที`);

export function explain(way: Way, r: Result): string {
  if (way === 'all') return `หน้าเว็บนิ่งไป ${sayMs(r.stall)} ${r.taps.length ? 'การกดไม่ได้หายไปไหน แต่ไปต่อคิวรอ พองานจบจึงได้คำตอบพร้อมกันทีเดียว' : 'ลองอีกรอบ แล้วกดสั่งเพิ่มรัวๆ ระหว่างที่มันนิ่ง'}`;
  if (way === 'chunks') return `งานเสร็จใน ${sayMs(r.total)} ช้ากว่าทำรวดเดียวเพราะต้องเว้นช่องบ่อยๆ แต่หน้าเว็บแทรกเข้ามาตอบการกดได้ตลอด`;
  return 'หน้าเว็บว่างตลอดเพราะมีคนงานอีกคนคำนวณให้ แลกกับต้องส่งข้อมูลไปกลับ และคนงานนั้นแก้หน้าจอเองไม่ได้';
}
