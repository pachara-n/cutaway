/**
 * What a crowd of retries does to a service that has just come back.
 * One tick is one second. The service falls over with a crowd inside, so all of them fail in the same second.
 */
export type Wait = 'now' | 'longer' | 'spread';

export const CAPACITY = 40;
export const DOWN_AT = 4;
export const SECONDS = 60;
const CROWD = 160;
const NEW_PER_SECOND = 10;
const LONGEST = 16;
/** Turning a request away costs the server work too */
const REFUSAL_COST = 0.2;

export interface Second {
  arrivals: number;
  served: number;
  up: boolean;
}

export interface Run {
  seconds: Second[];
  /** Requests in the busiest second after the service came back */
  peak: number;
  /** Seconds from the service coming back until it stops turning people away, or null if that never happens here */
  recovery: number | null;
  calls: number;
  /** People who ran out of tries */
  gaveUp: number;
}

/** Same numbers on every run, so two ways of waiting can be compared */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seconds to wait before the next try. `tries` counts the ones that already failed */
export function pause(wait: Wait, tries: number, rnd: () => number): number {
  if (wait === 'now') return 1;
  const most = Math.min(LONGEST, 2 ** (tries - 1));
  return wait === 'longer' ? most : 1 + Math.floor(rnd() * most * 2);
}

/** `most` is how many times one person tries, 0 for no limit */
export function simulate(wait: Wait, outage: number, most = 0): Run {
  const rnd = random(7);
  const back = DOWN_AT + outage;
  const due: number[][] = Array.from({ length: SECONDS + LONGEST * 2 + 2 }, () => []);
  const seconds: Second[] = [];
  let gaveUp = 0;
  let lastRefusal = -1;
  for (let t = 0; t < SECONDS; t++) {
    const fresh = NEW_PER_SECOND + (t === DOWN_AT ? CROWD : 0);
    // Whoever has been trying longest is not favoured: the queue is whoever arrives this second, shuffled
    const now = [...due[t]!, ...Array<number>(fresh).fill(0)];
    for (let i = now.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [now[i], now[j]] = [now[j]!, now[i]!];
    }
    const up = t < DOWN_AT || t >= back;
    const extra = Math.max(0, now.length - CAPACITY);
    const served = up ? Math.min(now.length, Math.max(4, Math.round(CAPACITY - extra * REFUSAL_COST))) : 0;
    for (const failed of now.slice(served)) {
      if (most && failed + 1 >= most) gaveUp++;
      else due[t + pause(wait, failed + 1, rnd)]!.push(failed + 1);
    }
    if (up && served < now.length) lastRefusal = t;
    seconds.push({ arrivals: now.length, served, up });
  }
  const after = seconds.slice(back);
  // The longest pause is 16 seconds, so a quiet spell shorter than that does not mean the crowd is gone
  const recovery = SECONDS - lastRefusal <= LONGEST + 1 ? null : Math.max(0, lastRefusal - back + 1);
  return { seconds, peak: Math.max(...after.map((s) => s.arrivals)), recovery, gaveUp, calls: seconds.reduce((n, s) => n + s.arrivals, 0) };
}

export function explain(wait: Wait, most: number, r: Run): { textTh: string; mood: 'good' | 'bad' } {
  const lost = r.gaveUp ? ` แต่มี ${r.gaveUp.toLocaleString('en-US')} คนที่ลองครบแล้วยังไม่ได้คำตอบ` : '';
  if (r.recovery === null) {
    return wait === 'now'
      ? { textTh: 'ระบบกลับมาแล้วแต่ใช้งานไม่ได้ เพราะคนเก่ายังลองซ้ำทุกวินาที และมีคนใหม่มาสมทบเรื่อยๆ', mood: 'bad' }
      : { textTh: 'คนที่พลาดพร้อมกันรอนานเท่ากัน จึงกลับมาพร้อมกันอีกทุกรอบ ระหว่างรอบเงียบ แล้วก็ล้นใหม่', mood: 'bad' };
  }
  if (wait === 'spread') return { textTh: 'แต่ละคนรอไม่เท่ากัน ยอดจึงกระจายออก ระบบค่อยๆ รับจนหมด' + lost, mood: 'good' };
  return { textTh: `จำกัดไว้ ${most} ครั้ง คนที่ลองซ้ำจึงหมดไปเอง` + lost, mood: r.gaveUp ? 'bad' : 'good' };
}
