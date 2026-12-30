/** Two people want the last seat. Each runs a short list of moves, and the reader decides who moves next. */
export type Who = 'a' | 'b';
export type Way = 'naive' | 'atomic' | 'lock';

export const WAYS: Record<Way, { nameTh: string; noteTh: string; moves: string[] }> = {
  naive: { nameTh: 'อ่านก่อน แล้วค่อยเขียน', noteTh: 'ดูว่าเหลือไหม จำไว้ แล้วกลับมาเขียนทีหลัง', moves: ['อ่านว่าเหลือกี่ที่', 'เขียนผลการจอง'] },
  atomic: { nameTh: 'เช็กและจองในคำสั่งเดียว', noteTh: 'ให้ฐานข้อมูลลดจำนวนเฉพาะตอนที่ยังเหลือ', moves: ['จองถ้ายังเหลือ'] },
  lock: { nameTh: 'ล็อกแถวก่อนอ่าน', noteTh: 'ใครมาก่อนถือแถวไว้ อีกคนรอจนกว่าจะเสร็จ', moves: ['ล็อกแล้วอ่าน', 'เขียนแล้วปล่อย'] },
};

export interface Person { at: number; saw: number | null; got: boolean | null }
export interface World { left: number; held: Who | null; a: Person; b: Person }

const fresh = (): Person => ({ at: 0, saw: null, got: null });
export const start = (): World => ({ left: 1, held: null, a: fresh(), b: fresh() });

export const finished = (way: Way, w: World, who: Who) => w[who].at >= WAYS[way].moves.length;
export const waiting = (way: Way, w: World, who: Who) => way === 'lock' && w.held !== null && w.held !== who && !finished(way, w, who);
export const over = (way: Way, w: World) => finished(way, w, 'a') && finished(way, w, 'b');
export const sold = (w: World) => Number(w.a.got === true) + Number(w.b.got === true);

export function move(way: Way, w: World, who: Who): World {
  if (finished(way, w, who) || waiting(way, w, who)) return w;
  const next: World = { ...w, a: { ...w.a }, b: { ...w.b } };
  const p = next[who];
  p.at++;
  if (way === 'atomic') { p.saw = w.left; p.got = w.left > 0; if (p.got) next.left = w.left - 1; return next; }
  if (p.at === 1) { p.saw = w.left; if (way === 'lock') next.held = who; return next; }
  // The decision rests on what was read earlier, which may no longer be true
  p.got = (p.saw ?? 0) > 0;
  if (p.got) next.left = p.saw! - 1;
  if (way === 'lock') next.held = null;
  return next;
}

/** Every order the moves can happen in, with how many people walk away believing they have the seat */
export function orders(way: Way): Array<{ order: Who[]; sold: number }> {
  const out: Array<{ order: Who[]; sold: number }> = [];
  const go = (w: World, order: Who[]) => {
    if (over(way, w)) { out.push({ order, sold: sold(w) }); return; }
    for (const who of ['a', 'b'] as const) if (!finished(way, w, who) && !waiting(way, w, who)) go(move(way, w, who), [...order, who]);
  };
  go(start(), []);
  return out;
}
