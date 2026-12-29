import { defineStory } from '@/stage/types';

/** "What happens when you press Order once" in five beats. Each beat leads to a lesson. */
export const HERO_BEATS = [
  { step: 'tap', captionTh: 'ลูกค้ากดสั่งซื้อ', lesson: 'p00-client-server-api-db' },
  { step: 'ask', captionTh: 'เบราว์เซอร์ส่งคำขอไปหาเซิร์ฟเวอร์', lesson: 'p04-request-lifecycle-e2e' },
  { step: 'work', captionTh: 'โค้ดของเราทำงานทีละบรรทัด', lesson: 'p01-event-loop-vs-thread-pool' },
  { step: 'save', captionTh: 'ฐานข้อมูลเพิ่มแถวใหม่', lesson: 'p06-sql-semantics-joins-windows' },
  { step: 'back', captionTh: 'คำตอบกลับมาถึงหน้าจอ', lesson: 'p05-browser-rendering-pipeline' },
];

export const heroStory = defineStory({
  cast: {
    screen: { kind: 'screen', at: [150, 190], color: 'amber', title: 'ร้านกาแฟ', lines: ['ลาเต้เย็น', '60 บาท'], button: 'สั่งซื้อ', w: 190, what: 'หน้าจอที่ผู้ใช้เห็นและกดได้' },
    server: { kind: 'server', at: [560, 178], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'เครื่องที่รันโค้ดของเราและรอรับคำขอ' },
    code: { kind: 'code', at: [186, 442], color: 'blue', title: 'order.js', lines: ['const o = await read(req)', 'const id = await save(o)', 'res.json({ id })'], what: 'โค้ดที่เซิร์ฟเวอร์รันเมื่อมีคำขอเข้ามา' },
    orders: { kind: 'table', at: [554, 446], color: 'teal', title: 'orders', cols: ['id', 'เมนู', 'บาท'], rows: [['41', 'ชาไทย', '50'], ['42', 'โกโก้', '65']], w: 230, what: 'ตารางในฐานข้อมูล หนึ่งแถวคือหนึ่งคำสั่งซื้อ' },
  },
  wires: {
    req: { from: 'screen', to: 'server', label: 'POST /orders', color: 'amber' },
    res: { from: 'server', to: 'screen', label: '201 · id 43', color: 'teal' },
    run: { from: 'server', to: 'code.0', color: 'blue' },
    sql: { from: 'code.1', to: 'orders', label: 'INSERT', color: 'teal' },
  },
  steps: {
    tap: { show: ['screen'], set: { screen: { at: [360, 290] } } },
    ask: { show: ['screen', 'server'], wires: { req: true } },
    work: { show: ['screen', 'server', 'code'], focus: ['server', 'code'], set: { code: { hot: [0] } }, wires: { run: true } },
    save: { show: ['screen', 'server', 'code', 'orders'], focus: ['code', 'orders'], set: { code: { hot: [1] }, orders: { rows: [['41', 'ชาไทย', '50'], ['42', 'โกโก้', '65'], ['43', 'ลาเต้เย็น', '60']], hot: [2] } }, wires: { sql: true } },
    back: { like: 'save', focus: [], set: { screen: { lines: ['สั่งแล้ว', 'เลขที่ 43'], button: 'ดูคำสั่งซื้อ' }, code: { hot: [2] } }, wires: { sql: false, res: true } },
  },
});
