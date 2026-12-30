/**
 * A small model of a database choosing between reading a whole table and using an index.
 * It counts pages opened, not time. Orders are appended by date, so one week sits together at the end of the table.
 */
export const PAGES = 240;
/** Pages holding Mint's orders. The last two are from this week */
export const MINT = [7, 23, 41, 58, 76, 90, 113, 131, 152, 170, 188, 207, 233, 238];
export const WEEK_FROM = 230;

export type IndexId = 'customer' | 'date' | 'both';
export type QueryId = 'mint' | 'mintWeek' | 'week' | 'year';

export const INDEXES: Record<IndexId, { nameTh: string; cols: string }> = {
  customer: { nameTh: 'เรียงตามลูกค้า', cols: '(customer_id)' },
  date: { nameTh: 'เรียงตามวันที่', cols: '(created_at)' },
  both: { nameTh: 'เรียงตามลูกค้า แล้ววันที่', cols: '(customer_id, created_at)' },
};

export const QUERIES: Record<QueryId, { nameTh: string; max?: number }> = {
  mint: { nameTh: 'ทุกออเดอร์ของมินต์', max: 20 },
  mintWeek: { nameTh: 'ออเดอร์ของมินต์สัปดาห์นี้', max: 5 },
  week: { nameTh: 'ทุกออเดอร์ของสัปดาห์นี้', max: 15 },
  year: { nameTh: 'ยอดรวมของทั้งตาราง' },
};
/** Places a new order may be written to: the table and two indexes */
export const MAX_WRITES = 3;

const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);
const WEEK = range(WEEK_FROM, PAGES);
/** Pages opened inside an index before reaching the right entry */
const DESCENT = 2;

export interface Plan { index?: IndexId; indexPages: number; table: number[]; total: number; whyTh: string }

const via = (index: IndexId, table: number[], whyTh: string): Plan => ({ index, indexPages: DESCENT, table, total: DESCENT + table.length, whyTh });

function options(q: QueryId): Plan[] {
  switch (q) {
    case 'mint': return [
      via('customer', MINT, 'ชื่อมินต์อยู่ติดกันในสารบัญ จึงรู้ทันทีว่าต้องเปิดหน้าไหนของตาราง'),
      via('both', MINT, 'สารบัญนี้เรียงตามลูกค้าก่อน จึงใช้หาลูกค้าอย่างเดียวได้ด้วย'),
    ];
    case 'mintWeek': return [
      via('both', MINT.filter((p) => p >= WEEK_FROM), 'ในสารบัญ ออเดอร์ของมินต์เรียงตามวันที่ต่ออีกชั้น จึงตรงไปที่สัปดาห์นี้ได้เลย'),
      via('date', WEEK, 'รู้ว่าสัปดาห์นี้อยู่ตรงไหน แต่ต้องเปิดออเดอร์ของทุกคนเพื่อดูว่าใบไหนเป็นของมินต์'),
      via('customer', MINT, 'รู้ว่าใบไหนเป็นของมินต์ แต่ต้องเปิดทุกใบเพื่อดูวันที่'),
    ];
    case 'week': return [via('date', WEEK, 'วันที่ใกล้กันอยู่ติดกันในสารบัญ และแถวจริงก็อยู่ใกล้กันด้วย')];
    case 'year': return [];
  }
}

/** The cheapest way to answer, given the indexes that exist */
export function plan(q: QueryId, have: ReadonlySet<IndexId>): Plan {
  const usable = options(q).filter((p) => have.has(p.index!)).sort((a, b) => a.total - b.total);
  if (usable[0]) return usable[0];
  let whyTh = 'ไม่มีสารบัญที่ช่วยได้ จึงต้องเปิดดูทุกหน้า';
  if (q === 'year') whyTh = 'คำถามนี้ต้องใช้ทุกแถวอยู่แล้ว สารบัญเหล่านี้จึงไม่ช่วย';
  else if (q === 'week' && have.has('both')) whyTh = 'สารบัญที่มีเรียงตามลูกค้าก่อน วันที่ของสัปดาห์นี้จึงกระจายอยู่ใต้ชื่อทุกคน';
  else if (have.size) whyTh = 'สารบัญที่มีเรียงด้วยเรื่องอื่น จึงใช้กับคำถามนี้ไม่ได้';
  return { indexPages: 0, table: range(0, PAGES), total: PAGES, whyTh };
}

export const writes = (have: ReadonlySet<IndexId>) => 1 + have.size;

export function solved(have: ReadonlySet<IndexId>): boolean {
  return writes(have) <= MAX_WRITES && (Object.keys(QUERIES) as QueryId[]).every((q) => plan(q, have).total <= (QUERIES[q].max ?? Infinity));
}
