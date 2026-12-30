/** Lessons whose idea can be tried out in one of the labs, offered at the end of the lesson */
const LOAD = { href: '/lab', titleTh: 'ลองปล่อยคนเข้าจนระบบล้น', noteTh: 'ปรับเครื่อง แคช และสารบัญเอง แล้วดูว่าติดตรงไหน' };
const SEAT = { href: '/lab/seats', titleTh: 'ลองสลับลำดับเอง', noteTh: 'สองคนจองที่นั่งสุดท้าย ใครขยับก่อนแล้วพัง' };

const PAGE = { href: '/lab/page-load', titleTh: 'ลองปรับให้หน้าเว็บเร็วขึ้น', noteTh: 'ระยะทาง ลำดับการขอ และขนาดรูป อะไรช่วยได้จริง' };
const INDEX = { href: '/lab/indexes', titleTh: 'ลองเลือกสารบัญเอง', noteTh: 'สร้างเล่มไหนแล้วทุกคำถามเร็วพอ โดยไม่ต้องเขียนหลายที่' };
const FROZEN = { href: '/lab/frozen', titleTh: 'ลองทำให้หน้านี้ค้างจริง', noteTh: 'กดปุ่มรัวๆ ระหว่างงานหนัก แล้วเทียบสามวิธี' };
const GROWTH = { href: '/lab/growth', titleTh: 'ลองให้สามวิธีแข่งกัน', noteTh: 'ข้อมูลเพิ่มจาก 100 เป็น 100,000 แล้ววิธีไหนไม่ไหว' };
const PAY = { href: '/lab/payment', titleTh: 'ลองกดจ่ายซ้ำตอนเน็ตหลุด', noteTh: 'ใส่กับไม่ใส่เลขกำกับ ลูกค้าโดนตัดเงินกี่รอบ' };
const RETRY = { href: '/lab/retry', titleTh: 'ลองให้ทุกคนลองใหม่พร้อมกัน', noteTh: 'เปลี่ยนวิธีรอ แล้วดูว่าทำไมระบบที่กลับมาแล้วล่มต่อ' };

/** Every lab. Practice shows them all, the home page the first six */
export const ROOMS = [
  { id: 'system', href: '/lab', nameTh: 'คนเยอะแล้วระบบล้น', noteTh: 'ปล่อยคนเข้าเว็บ แล้วหาว่าคำขอไปติดที่ชั้นไหน' },
  { id: 'frozen', href: '/lab/frozen', nameTh: 'กดแล้วทำไมไม่ตอบ', noteTh: 'ทำให้หน้าเว็บค้างจริง แล้วดูว่าการกดหายไปไหน' },
  { id: 'payment', href: '/lab/payment', nameTh: 'จ่ายเงินแล้วเน็ตหลุด', noteTh: 'กดจ่ายซ้ำแล้วเมื่อไรโดนตัดเงินสองรอบ' },
  { id: 'seats', href: '/lab/seats', nameTh: 'ที่นั่งสุดท้าย', noteTh: 'สองคนกดจองพร้อมกัน ใครขยับก่อนแล้วพัง' },
  { id: 'retry', href: '/lab/retry', nameTh: 'กลับมาแล้วล่มอีก', noteTh: 'ทุกคนลองใหม่พร้อมกัน แบบไหนทำให้ล่มต่อ' },
  { id: 'indexes', href: '/lab/indexes', nameTh: 'ควรสร้างสารบัญไหน', noteTh: 'เลือกสารบัญ แล้วดูว่าฐานข้อมูลต้องเปิดกี่หน้า' },
  { id: 'growth', href: '/lab/growth', nameTh: 'ข้อมูลโตขึ้น', noteTh: 'ให้สามวิธีแข่งกันในเครื่องของคุณ' },
  { id: 'page-load', href: '/lab/page-load', nameTh: 'หน้าเว็บโหลดช้า', noteTh: 'ปรับทีละอย่าง แล้วดูว่าอะไรช่วยได้จริง' },
] as const;

export const LABS: Record<string, { href: string; titleTh: string; noteTh: string }> = {
  'p00-think-before-code': { href: '/plan', titleTh: 'ลองกับฟีเจอร์ที่กำลังจะทำ', noteTh: 'เลือกฟีเจอร์ แล้วดูคำถามที่ควรตอบก่อนลงมือ' },
  'p07-load-balancing-scaling': LOAD,
  'p07-caching-strategies-pitfalls': LOAD,
  'p06-indexing-deep-dive': INDEX,
  'p04-request-lifecycle-e2e': PAGE,
  'p04-http-evolution': PAGE,
  'p05-browser-event-loop-microtasks': FROZEN,
  'p07-api-design-idempotency': PAY,
  'p09-resilience-timeouts-retries': RETRY,
  'p02-big-o-intuition': GROWTH,
  'p02-hash-tables-collisions': GROWTH,
  'p01-concurrency-race-conditions': SEAT,
  'p06-acid-isolation-levels': SEAT,
};

/** Causes on the Fix page that a lab can reproduce */
export const CAUSE_LABS: Record<string, { href: string; titleTh: string; noteTh: string }> = {
  'slow-query': INDEX,
  'big-file': PAGE,
  chain: PAGE,
  'busy-screen': FROZEN,
  crowd: LOAD,
  twice: PAY,
  race: SEAT,
};
