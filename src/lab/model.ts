/**
 * A small model of one app under load. The numbers are round on purpose: they show which way things move,
 * not what a real machine would do.
 */
export interface Setup {
  /** Requests per second */
  rps: number;
  servers: number;
  /** Index into CACHE */
  cache: number;
  index: boolean;
}

export const RPS = [10, 50, 150, 300, 600, 900, 1100, 1400, 2000];
export const MAX_SERVERS = 6;
/** How long an answer is kept, and how many requests that lets us answer without asking the database */
export const CACHE = [
  { labelTh: 'ไม่จำ', seconds: 0, hit: 0 },
  { labelTh: '10 วินาที', seconds: 10, hit: 0.6 },
  { labelTh: '1 นาที', seconds: 60, hit: 0.9 },
  { labelTh: '5 นาที', seconds: 300, hit: 0.97 },
] as const;

const TRAVEL_MS = 40;
const SERVER_MS = 20;
const PER_SERVER = 250;
const CONNECTIONS = 20;
const QUERY_MS = { indexed: 8, scan: 120 };

export interface Result {
  /** Share of each part's capacity that is asked for. Above 1 it cannot keep up */
  server: number;
  data: number;
  hit: number;
  /** What a typical visitor waits, or null when requests pile up without end */
  ms: number | null;
  /** Share of requests that get an answer */
  ok: number;
  bottleneck: 'server' | 'data' | null;
}

export function run(s: Setup): Result {
  const { hit } = CACHE[s.cache]!;
  const server = s.rps / (s.servers * PER_SERVER);
  const query = s.index ? QUERY_MS.indexed : QUERY_MS.scan;
  // The database only meets requests that got past the servers and were not answered from the cache
  const asked = Math.min(s.rps, s.servers * PER_SERVER) * (1 - hit);
  const data = asked / ((CONNECTIONS * 1000) / query);
  const okServer = Math.min(1, 1 / server);
  const okData = Math.min(1, 1 / data);
  const ok = okServer * (hit + (1 - hit) * okData);
  const full = server >= 1 || data >= 1;
  const ms = full ? null : Math.round(TRAVEL_MS + SERVER_MS / (1 - server) + (1 - hit) * (query / (1 - data)));
  const top = Math.max(server, data);
  return { server, data, hit, ms, ok, bottleneck: top < 0.7 ? null : data > server ? 'data' : 'server' };
}

export interface Mission {
  id: string;
  titleTh: string;
  storyTh: string;
  start: Setup;
  /** Which controls may be used */
  allow: Array<'servers' | 'cache' | 'index'>;
  goalMs: number;
  maxServers: number;
  /** Oldest answer the story accepts, in seconds */
  maxAge: number;
  goalTh: string;
  winTh: string;
  link: { lesson: string; step: string };
}

export const MISSIONS: Mission[] = [
  {
    id: 'slow-shop', titleTh: 'คนไม่เยอะ แต่ช้า',
    storyTh: 'ร้านต้นไม้ออนไลน์มีคนเข้าวินาทีละ 150 คำขอ หน้าค้นหาใช้เวลาเกินหนึ่งวินาที ราคาต้องเป็นค่าล่าสุดเสมอ',
    start: { rps: 150, servers: 1, cache: 0, index: false }, allow: ['servers', 'cache', 'index'], goalMs: 300, maxServers: 6, maxAge: 0,
    goalTh: 'รอไม่เกิน 300 ms และข้อมูลต้องใหม่เสมอ',
    winTh: 'ฐานข้อมูลเคยอ่านทั้งตารางทุกครั้ง พอมีสารบัญก็หยิบเฉพาะแถวที่ใช้ เพิ่มเซิร์ฟเวอร์อย่างเดียวไม่ช่วย เพราะทุกเครื่องยังรอฐานข้อมูลตัวเดิม',
    link: { lesson: 'p06-indexing-deep-dive', step: 'book-index' },
  },
  {
    id: 'on-the-news', titleTh: 'ออกข่าวเมื่อเช้า',
    storyTh: 'คลินิกสัตว์ออกข่าว คนเข้าพุ่งเป็นวินาทีละ 900 คำขอ เซิร์ฟเวอร์เครื่องเดียวรับไม่ทัน งบมีให้ไม่เกิน 4 เครื่อง',
    start: { rps: 900, servers: 1, cache: 0, index: true }, allow: ['servers', 'cache', 'index'], goalMs: 300, maxServers: 4, maxAge: 300,
    goalTh: 'รอไม่เกิน 300 ms ด้วยเซิร์ฟเวอร์ไม่เกิน 4 เครื่อง',
    winTh: 'คราวนี้คอขวดคือเซิร์ฟเวอร์ หลายเครื่องจึงช่วยกันรับได้ ส่วนแคชในแบบจำลองนี้ลดแค่งานของฐานข้อมูล ซึ่งยังว่างอยู่แล้ว',
    link: { lesson: 'p07-load-balancing-scaling', step: 'more-machines' },
  },
  {
    id: 'ticket-night', titleTh: 'คืนเปิดจองตั๋ว',
    storyTh: 'หน้าสรุปที่นั่งว่างต้องรวมข้อมูลจากหลายตาราง เติมสารบัญไปแล้วก็ยังช้า คืนนี้คนเข้าวินาทีละ 1,100 คำขอ ข้อมูลช้ากว่าจริงได้ไม่เกิน 1 นาที',
    start: { rps: 1100, servers: 2, cache: 0, index: false }, allow: ['servers', 'cache'], goalMs: 300, maxServers: 6, maxAge: 60,
    goalTh: 'รอไม่เกิน 300 ms และข้อมูลเก่าได้ไม่เกิน 1 นาที',
    winTh: 'คำตอบเดียวกันถูกคิดครั้งเดียวแล้วใช้ซ้ำ ฐานข้อมูลจึงเหลืองานแค่ส่วนน้อย สิ่งที่แลกคือคนอาจเห็นตัวเลขที่ช้าไปถึงหนึ่งนาที',
    link: { lesson: 'p07-caching-strategies-pitfalls', step: 'board' },
  },
];

export const solved = (m: Mission, s: Setup) => {
  const r = run(s);
  return r.ms !== null && r.ms <= m.goalMs && s.servers <= m.maxServers && CACHE[s.cache]!.seconds <= m.maxAge;
};

/** One sentence on what is going on, and what would or would not help */
export function explain(s: Setup, r: Result): string {
  if (r.server >= 1 && r.data >= 1) return 'ทั้งเซิร์ฟเวอร์และฐานข้อมูลรับไม่ทัน แก้ส่วนเดียวจึงยังไม่พอ';
  if (r.bottleneck === 'data') return `${r.data >= 1 ? 'ฐานข้อมูลรับไม่ทัน' : 'ฐานข้อมูลเกือบเต็ม'} เซิร์ฟเวอร์ได้แต่ยืนรอ เพิ่มเครื่องตอนนี้ไม่ช่วย`;
  if (r.bottleneck === 'server') return s.servers < MAX_SERVERS ? `${r.server >= 1 ? 'เซิร์ฟเวอร์รับไม่ทัน' : 'เซิร์ฟเวอร์เกือบเต็ม'} คำขอจึงต่อแถวรออยู่ก่อนถึงฐานข้อมูล` : 'เซิร์ฟเวอร์เต็มทุกเครื่องแล้ว ต้องลดงานต่อคำขอ หรือหาเครื่องเพิ่มกว่านี้';
  return 'ทุกส่วนยังมีที่ว่าง คำขอผ่านไปโดยแทบไม่ต้องต่อแถว';
}
