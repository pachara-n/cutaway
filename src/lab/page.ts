/** What a visitor waits for when a page opens. A simple model: round trips, server work, and size over a 20 Mbit/s line. */
export interface PageSetup { place: number; together: boolean; image: number; repeat: boolean }

export const PLACES = [
  { nameTh: 'กรุงเทพ', trip: 10 },
  { nameTh: 'สิงคโปร์', trip: 35 },
  { nameTh: 'อเมริกา', trip: 220 },
] as const;
export const IMAGES = [
  { nameTh: 'ย่อแล้ว', kb: 120 },
  { nameTh: 'จากกล้อง', kb: 3000 },
] as const;
/** 20 Mbit/s, in KB per ms */
export const LINE = 2.5;

export type PartId = 'connect' | 'html' | 'css' | 'user' | 'menu' | 'image';
export interface Bar { id: PartId; from: number; to: number; kept: boolean }

/** Server work in ms, size in KB, and whether the browser may keep a copy */
const PARTS: Record<Exclude<PartId, 'connect' | 'image'>, { work: number; kb: number; keep: boolean }> = {
  html: { work: 30, kb: 20, keep: false },
  css: { work: 2, kb: 60, keep: true },
  user: { work: 40, kb: 2, keep: false },
  menu: { work: 60, kb: 8, keep: false },
};

export function load(s: PageSetup): { bars: Bar[]; seen: number; done: number } {
  const trip = PLACES[s.place]!.trip;
  const bars: Bar[] = [];
  const put = (id: PartId, from: number, ms: number, kept = false) => { bars.push({ id, from, to: from + ms, kept }); return from + ms; };
  const one = (id: keyof typeof PARTS, from: number) => {
    const p = PARTS[id];
    return s.repeat && p.keep ? put(id, from, 2, true) : put(id, from, trip + p.work + p.kb / LINE);
  };
  // Opening the line takes a trip for TCP and one for TLS
  const html = one('html', put('connect', 0, trip * 2));
  const css = one('css', html);
  // Data is asked for once the page's code runs. In a row, each request waits for the answer before it
  const user = one('user', css);
  const menu = one('menu', s.together ? css : user);
  const kb = IMAGES[s.image]!.kb;
  const image = s.repeat ? put('image', css, 2, true) : put('image', css, trip + 5 + kb / LINE);
  return { bars, seen: Math.max(user, menu), done: Math.max(user, menu, image) };
}
