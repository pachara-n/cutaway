/** Three ways to ask "does any code appear twice?", timed for real on growing lists. Every list has no repeats, so each way must finish its whole job. */
export type Method = 'pairs' | 'sort' | 'set';
export const SIZES = [100, 1000, 10000, 100000] as const;
/** The slow way is stopped here so a weak phone is not left working for a minute */
export const GIVE_UP_MS = 10000;

export const METHODS: Record<Method, { nameTh: string; noteTh: string }> = {
  pairs: { nameTh: 'เทียบทุกคู่', noteTh: 'หยิบหนึ่งรหัส แล้วไล่เทียบกับรหัสที่เหลือทั้งหมด' },
  sort: { nameTh: 'เรียงก่อน', noteTh: 'เรียงแล้วตัวซ้ำจะมาอยู่ติดกัน ดูแค่ตัวข้างๆ' },
  set: { nameTh: 'จดไว้ใน Set', noteTh: 'ผ่านรหัสไหนก็จดไว้ แล้วถามว่าเคยเจอหรือยัง' },
};

export function makeCodes(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i * 7 + 3);
  let seed = 41;
  for (let i = n - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export const comparisons = (n: number) => (n * (n - 1)) / 2;

export interface Outcome { ms: number; found: boolean; done: number }

/** `tell` hears how much of the job is finished, from 0 to 1 */
export function race(method: Method, codes: readonly number[], giveUp: number, tell: (done: number) => void): Outcome {
  const from = performance.now();
  const end = (found: boolean, done = 1): Outcome => ({ ms: performance.now() - from, found, done });
  if (method === 'set') {
    const seen = new Set<number>();
    for (const c of codes) { if (seen.has(c)) return end(true); seen.add(c); }
    return end(false);
  }
  if (method === 'sort') {
    const sorted = codes.slice().sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) if (sorted[i] === sorted[i - 1]) return end(true);
    return end(false);
  }
  const n = codes.length;
  let told = from;
  for (let i = 0; i < n; i++) {
    const c = codes[i];
    for (let j = i + 1; j < n; j++) if (codes[j] === c) return end(true);
    if (i % 64 === 0) {
      const now = performance.now();
      if (now - told > 60) {
        told = now;
        const done = 1 - comparisons(n - i) / comparisons(n);
        tell(done);
        if (now - from > giveUp) return end(false, done);
      }
    }
  }
  return end(false);
}

export function sayTime(o: Outcome): string {
  if (o.done < 1) return `เกิน ${GIVE_UP_MS / 1000} วินาที`;
  if (o.ms < 1) return '<1 ms';
  return o.ms < 1000 ? `${Math.round(o.ms)} ms` : `${(o.ms / 1000).toFixed(1)} วินาที`;
}

/** What to say after a race of `n`, given the slow way's time at the size before it, if that was tried */
export function explain(n: number, r: Record<Method, Outcome>, before?: Outcome): string {
  const all = Object.values(r);
  if (all.every((o) => o.ms < 50)) return n <= 1000 ? 'ทุกวิธีเร็วจนไม่รู้สึกต่างกัน ข้อมูลเท่านี้เลือกแบบที่อ่านง่ายได้เลย ลองเพิ่มข้อมูลดู' : 'ยังไม่มีวิธีไหนช้าจนคนรู้สึก แต่เทียบทุกคู่เริ่มทิ้งห่างแล้ว ลองเพิ่มอีกขั้น';
  if (r.pairs.done < 1) return `เทียบทุกคู่ยังไปได้แค่ ${Math.floor(r.pairs.done * 100)}% จึงหยุดไว้ก่อน อีกสองวิธีเสร็จไปนานแล้ว`;
  const grew = before && before.done === 1 && before.ms >= 1 ? ` ข้อมูลเพิ่ม 10 เท่า แต่เวลาเพิ่มราว ${Math.round(r.pairs.ms / before.ms)} เท่า` : '';
  return `เทียบทุกคู่ต้องเทียบถึง ${Math.round(comparisons(n) / 1e6).toLocaleString('en-US')} ล้านครั้ง${grew} ส่วนอีกสองวิธีต่างกันนิดเดียว จึงไม่ต้องคิดมากว่าจะเลือกอันไหน`;
}
