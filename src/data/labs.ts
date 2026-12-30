/** Lessons whose idea can be tried out in one of the labs, offered at the end of the lesson */
const LOAD = { href: '/lab', titleTh: 'ลองปล่อยคนเข้าจนระบบล้น', noteTh: 'ปรับเครื่อง แคช และสารบัญเอง แล้วดูว่าติดตรงไหน' };
const SEAT = { href: '/lab/seats', titleTh: 'ลองสลับลำดับเอง', noteTh: 'สองคนจองที่นั่งสุดท้าย ใครขยับก่อนแล้วพัง' };

const PAGE = { href: '/lab/page-load', titleTh: 'ลองปรับให้หน้าเว็บเร็วขึ้น', noteTh: 'ระยะทาง ลำดับการขอ และขนาดรูป อะไรช่วยได้จริง' };
const INDEX = { href: '/lab/indexes', titleTh: 'ลองเลือกสารบัญเอง', noteTh: 'สร้างเล่มไหนแล้วทุกคำถามเร็วพอ โดยไม่ต้องเขียนหลายที่' };
const FROZEN = { href: '/lab/frozen', titleTh: 'ลองทำให้หน้านี้ค้างจริง', noteTh: 'กดปุ่มรัวๆ ระหว่างงานหนัก แล้วเทียบสามวิธี' };
const GROWTH = { href: '/lab/growth', titleTh: 'ลองให้สามวิธีแข่งกัน', noteTh: 'ข้อมูลเพิ่มจาก 100 เป็น 100,000 แล้ววิธีไหนไม่ไหว' };

export const LABS: Record<string, { href: string; titleTh: string; noteTh: string }> = {
  'p07-load-balancing-scaling': LOAD,
  'p07-caching-strategies-pitfalls': LOAD,
  'p06-indexing-deep-dive': INDEX,
  'p04-request-lifecycle-e2e': PAGE,
  'p04-http-evolution': PAGE,
  'p05-browser-event-loop-microtasks': FROZEN,
  'p02-big-o-intuition': GROWTH,
  'p02-hash-tables-collisions': GROWTH,
  'p01-concurrency-race-conditions': SEAT,
  'p06-acid-isolation-levels': SEAT,
};
