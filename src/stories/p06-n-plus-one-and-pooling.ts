import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    walk: { kind: 'lanes', at: [360, 440], color: 'slate', w: 660, span: 24, lanes: [{ name: 'ถามทีละคน', items: [0, 4, 8, 12, 16, 20].flatMap((at) => [{ at, len: 3.2, text: 'เดินทาง', tone: 'rose' as const }, { at: at + 3.2, len: 0.6, text: '', tone: 'amber' as const }]) }, { name: 'ถามรวม', items: [{ at: 0, len: 3.2, text: 'เดินทาง', tone: 'rose' as const }, { at: 3.2, len: 1.4, text: '', tone: 'amber' as const }] }], label: 'สีเหลืองคือเวลาที่ฐานข้อมูลค้นจริง', what: 'หกคำถามแรกของแบบถามทีละคน เวลาเกือบทั้งหมดหมดไปกับการเดินทาง' },
    wide: { kind: 'table', at: [360, 430], color: 'rose', w: 540, title: 'ดึงมาทั้งหมด แต่ใช้แค่ชื่อ', cols: ['ลูกค้า', 'ที่อยู่', 'ประวัติ', 'รูป'], rows: [['ก้อย', '4 บรรทัด', '320 ใบ', '2 MB'], ['บาส', '3 บรรทัด', '85 ใบ', '1 MB']], bad: [0, 1], what: 'รอบเดียวจริง แต่ขนของที่ไม่ได้ใช้มาด้วย' },
    flood: { kind: 'bars', at: [360, 450], color: 'violet', w: 600, title: 'ตอนคนเข้าพร้อมกัน 500 คำขอ', max: 500, bars: [{ label: 'ไม่มี pool', value: 500, text: '500 สายพร้อมกัน', tone: 'rose' }, { label: 'pool 20 สาย', value: 20, text: '20 สาย ที่เหลือต่อคิว', tone: 'teal' }], what: 'จำนวนงานที่ฐานข้อมูลต้องทำในเวลาเดียวกัน' },
    code: { kind: 'code', at: [215, 200], color: 'amber', title: 'โค้ดของเรา', lines: ['const orders = await db.orders()', 'for (const o of orders) {', '  o.customer =', '    await db.customer(o.customerId)', '}'], what: 'โค้ดที่เตรียมข้อมูลให้หน้าเว็บ' },
    log: { kind: 'code', at: [400, 455], color: 'slate', title: 'log ของฐานข้อมูล', lines: ['SELECT * FROM orders … LIMIT 20', 'SELECT * FROM customers WHERE id = 7', 'SELECT * FROM customers WHERE id = 12', 'SELECT * FROM customers WHERE id = 7', '… อีก 17 คำสั่ง'], what: 'รายการคำสั่งที่ฐานข้อมูลได้รับจริง' },
    page: { kind: 'screen', at: [150, 200], color: 'slate', title: 'แอดมิน', lines: ['#501 ก้อย ฿320', '#502 บาส ฿90', '#503 ก้อย ฿450', '… รวม 20 ใบ'], w: 230, what: 'หน้ารายการออเดอร์ที่เปิดดูอยู่' },
    db: { kind: 'database', at: [610, 200], color: 'blue', label: 'ฐานข้อมูล', what: 'เครื่องที่เก็บข้อมูล อยู่คนละที่กับแอป' },
    app: { kind: 'server', at: [110, 190], color: 'blue', label: 'แอป', what: 'โปรแกรมของเราที่ส่งคำสั่งไปหาฐานข้อมูล' },
    time: { kind: 'bars', at: [360, 450], color: 'amber', title: 'เวลารวม ถ้ารอบละ 2 ms', w: 600, max: 402, bars: [{ label: '5 ออเดอร์', value: 12, text: '12 ms', tone: 'teal' }, { label: '20 ออเดอร์', value: 42, text: '42 ms', tone: 'amber' }, { label: '200 ออเดอร์', value: 402, text: '402 ms', tone: 'rose' }], what: 'จำนวนรอบคือ 1 บวกจำนวนออเดอร์ แล้วคูณ 2 มิลลิวินาที' },
    orders: { kind: 'table', at: [150, 180], color: 'slate', title: 'รอบที่ 1: orders', cols: ['id', 'customer_id'], rows: [['501', '7'], ['502', '12'], ['503', '7'], ['504', '31']], w: 230, what: 'ออเดอร์ที่ดึงมาในรอบแรก ลูกค้า 7 ซื้อสองใบ' },
    names: { kind: 'table', at: [565, 180], color: 'teal', title: 'รอบที่ 2: customers', cols: ['id', 'name'], rows: [['7', 'ก้อย'], ['12', 'บาส'], ['31', 'เมย์']], w: 230, what: 'ชื่อลูกค้าที่ได้กลับมาพร้อมกัน' },
    setup: { kind: 'lanes', at: [360, 420], color: 'slate', w: 660, span: 34, label: 'เวลาเป็นมิลลิวินาที', lanes: [{ name: 'เปิดใหม่', items: [{ at: 0, len: 10, text: 'ต่อสาย', tone: 'rose' }, { at: 10, len: 10, text: 'เข้ารหัส', tone: 'rose' }, { at: 20, len: 10, text: 'เข้าสู่ระบบ', tone: 'rose' }, { at: 30, len: 2, text: 'ค้น', tone: 'teal' }] }, { name: 'ใช้สายเดิม', items: [{ at: 0, len: 2, text: 'ค้น', tone: 'teal' }] }], what: 'เทียบเวลาที่ใช้เตรียมสายกับเวลาที่ใช้ค้นจริง' },
    pool: { kind: 'cells', dir: 'col', at: [360, 220], color: 'teal', cellW: 150, label: 'connection pool', cells: ['สาย 1', 'สาย 2', 'สาย 3'], what: 'กลุ่มสายที่เปิดไว้แล้ว รอให้ยืม' },
    reqs: { kind: 'cells', at: [360, 460], color: 'amber', cellW: 110, label: 'คำขอที่เข้ามา', cells: ['คำขอ A', 'คำขอ B', 'คำขอ C', 'คำขอ D', 'คำขอ E'], what: 'งานที่ต้องใช้สายไปหาฐานข้อมูล' },
    hold: { kind: 'lanes', at: [360, 460], color: 'slate', w: 660, span: 32, label: 'เวลาที่ถือสาย (ย่อส่วน)', lanes: [{ name: 'แบบเดิม', items: [{ at: 0, len: 5, text: 'บันทึก', tone: 'teal' }, { at: 5, len: 22, text: 'ถือสายรออีเมล 3 วินาที', tone: 'rose' }, { at: 27, len: 5, text: 'จบงาน', tone: 'teal' }] }, { name: 'แบบใหม่', items: [{ at: 0, len: 5, text: 'บันทึก', tone: 'teal' }, { at: 5, len: 5, text: 'คืนสาย', tone: 'emerald' }, { at: 10, len: 22, text: 'ส่งอีเมลโดยไม่ถือสาย', tone: 'slate' }] }], what: 'แถบสีแดงคือเวลาที่สายถูกจองไว้เฉยๆ' },
  },
  steps: {
    'many-queries': {
      show: ['page', 'log', 'db'], focus: ['page', 'log', 'db'], set: { log: { bad: [1, 2, 3, 4] } },
      wires: { a: { from: 'page', to: 'db', color: 'amber', label: 'เปิดหน้า 1 ครั้ง' } },
      hud: [{ label: 'คำสั่งที่ส่ง', value: '21 ครั้ง', tone: 'bad' }],
    },
    'loop-code': {
      show: ['code', 'log'], focus: ['code', 'log'], set: { code: { hot: [0], bad: [3] }, log: { hot: [0], bad: [1, 2, 3, 4] } },
      wires: { b: { from: 'code', to: 'log', color: 'rose', label: 'วนถาม 20 ครั้ง', labelT: 0.4 } },
      hud: [{ label: 'ดึงออเดอร์', value: '1' }, { label: 'ถามชื่อ', value: '20', tone: 'bad' }],
    },
    'round-trip': {
      show: ['app', 'db', 'time'], focus: ['app', 'db', 'time'],
      wires: { go: { from: 'app', to: 'db', color: 'amber', flow: 'both', label: 'ไปกลับรอบละ 2 ms' } },
      hud: [{ label: '200 ออเดอร์', value: '201 รอบ', tone: 'bad' }],
    },
    'distance': {
      show: ['app', 'db', 'walk'], focus: ['app', 'db', 'walk'],
      wires: { go: { from: 'app', to: 'db', color: 'amber', flow: 'both', label: 'ค่าเดินทางเท่าเดิมทุกรอบ' } },
    },
    hidden: {
      show: ['code', 'db', 'log'], focus: ['code', 'db', 'log'],
      set: { code: { at: [235, 190], title: 'ใช้ ORM', lines: ['const orders = await Order.latest(20)', 'orders.map(o => {', '  return o.customer.name', '})'], bad: [2] }, log: { bad: [1, 2, 3, 4] }, db: { at: [625, 190] } },
      wires: { b: { from: 'code.2', to: 'db', color: 'rose', label: 'ส่งเงียบๆ' } },
      hud: [{ label: 'คำสั่งที่ส่ง', value: '21 ครั้ง', tone: 'bad' }],
    },
    batch: {
      show: ['orders', 'names', 'log'], focus: ['orders', 'names', 'log'],
      set: { log: { at: [360, 440], color: 'teal', lines: ['SELECT * FROM orders … LIMIT 20', 'SELECT * FROM customers', '  WHERE id IN (7, 12, 31, …)'], hot: [1, 2] } },
      wires: { m1: { from: 'orders.0', to: 'names.0', color: 'teal' }, m2: { from: 'orders.1', to: 'names.1', color: 'teal' }, m3: { from: 'orders.2', to: 'names.0', color: 'teal' }, m4: { from: 'orders.3', to: 'names.2', color: 'teal' } },
      hud: [{ label: 'คำสั่งที่ส่ง', value: '2 ครั้ง', tone: 'good' }],
    },
    include: {
      show: ['code', 'db', 'log'], focus: ['code', 'log', 'db'],
      set: { code: { at: [215, 190], title: 'Prisma', color: 'teal', lines: ['await prisma.order.findMany({', '  take: 20,', '  include: { customer: true }', '})'], hot: [2] }, log: { at: [360, 440], color: 'teal', lines: ['SELECT * FROM orders … LIMIT 20', 'SELECT * FROM customers', '  WHERE id IN (7, 12, 31, …)'] } },
      wires: { b: { from: 'code.2', to: 'db', color: 'teal', label: 'รวบให้แล้ว' } },
      hud: [{ label: 'คำสั่งที่ส่ง', value: '2 ครั้ง', tone: 'good' }],
    },
    'too-much': {
      show: ['app', 'db', 'wide'], focus: ['app', 'db', 'wide'],
      wires: { go: { from: 'db', to: 'app', color: 'rose', label: 'รอบเดียว แต่หนัก' } },
      hud: [{ label: 'รอบ', value: '1', tone: 'good' }, { label: 'ที่ใช้จริง', value: '1 จาก 4 ช่อง', tone: 'bad' }],
    },
    connect: {
      show: ['app', 'db', 'setup'], focus: ['app', 'db', 'setup'],
      wires: { go: { from: 'app', to: 'db', color: 'rose', label: 'เปิดสายใหม่', flow: 'both' } },
      hud: [{ label: 'เตรียมสาย', value: '30 ms', tone: 'bad' }, { label: 'ค้นจริง', value: '2 ms', tone: 'good' }],
    },
    pool: {
      show: ['app', 'pool', 'db', 'reqs'], focus: ['app', 'pool', 'db', 'reqs'],
      set: { pool: { hot: [0], ok: [1, 2], cells: ['A ยืมอยู่', 'ว่าง', 'ว่าง'] }, reqs: { at: [360, 460], cells: ['คำขอ A'], label: 'ยืม ใช้ แล้วคืน', cellW: 160 } },
      wires: { take: { from: 'reqs', to: 'pool', color: 'amber', flow: 'both' }, use: { from: 'pool.0', to: 'db', color: 'teal', flow: 'both' }, own: { from: 'app', to: 'pool', color: 'blue', flow: 'none' } },
      hud: [{ label: 'เตรียมสาย', value: '0 ms', tone: 'good' }, { label: 'สายว่าง', value: '2 จาก 3' }],
    },
    queue: {
      show: ['pool', 'db', 'reqs'], focus: ['pool', 'reqs'],
      set: { pool: { hot: [0, 1, 2], cells: ['A ยืมอยู่', 'B ยืมอยู่', 'C ยืมอยู่'] }, reqs: { hot: [0, 1, 2], bad: [3, 4], index: ['ได้สาย', 'ได้สาย', 'ได้สาย', 'รอ', 'รอ'] } },
      wires: { use: { from: 'pool', to: 'db', color: 'teal', flow: 'both' }, take: { from: 'reqs.2', to: 'pool', color: 'amber' } },
      hud: [{ label: 'สายว่าง', value: '0 จาก 3', tone: 'warn' }, { label: 'รออยู่', value: '2 คำขอ', tone: 'warn' }],
    },
    'shield': {
      show: ['pool', 'db', 'flood'], focus: ['pool', 'db', 'flood'],
      set: { pool: { at: [220, 200], hot: [0, 1, 2], cells: ['ใช้อยู่', 'ใช้อยู่', 'ใช้อยู่'] } }, wires: { use: { from: 'pool', to: 'db', color: 'teal', flow: 'both', label: 'เข้าทีละจำนวน' } },
    },
    'slow-hold': {
      show: ['pool', 'code', 'hold'], focus: ['pool', 'code', 'hold'],
      set: { pool: { at: [580, 200], bad: [0, 1, 2], cells: ['รออีเมล', 'รออีเมล', 'รออีเมล'] }, code: { at: [200, 200], title: 'ถือสายนานเกินไป', lines: ['BEGIN', 'INSERT INTO orders …', 'await sendEmail()', 'COMMIT'], bad: [2], w: 280 } },
      wires: { b: { from: 'code.2', to: 'pool', color: 'rose', label: 'สายค้าง' } },
      hud: [{ label: 'ถือสาย', value: '3 วินาที', tone: 'bad' }],
    },
    release: {
      show: ['pool', 'code'], focus: ['pool', 'code'],
      set: { pool: { at: [600, 330], hot: [], ok: [0, 1, 2], cells: ['ว่าง', 'ว่าง', 'ว่าง'] }, code: { at: [205, 330], title: 'คืนสายใน finally', color: 'teal', lines: ['const c = await pool.connect()', 'try {', '  await c.query(sql1)', '  await c.query(sql2)', '} finally {', '  c.release()', '}'], hot: [5] } },
      wires: { b: { from: 'code.5', to: 'pool', color: 'teal', label: 'คืนสาย' } },
      hud: [{ label: 'สายว่าง', value: '3 จาก 3', tone: 'good' }],
    },
    recap: {
      like: 'pool', show: ['app', 'pool', 'db', 'reqs'],
      set: { pool: { cells: ['สาย 1', 'สาย 2', 'สาย 3'] }, reqs: { cells: ['ถามน้อยรอบ', 'ยืม', 'คืนเร็ว'], label: 'ทุกคำขอ', cellW: 140 } },
      wires: { take: { from: 'reqs', to: 'pool' } },
      hud: [{ label: 'คำสั่งต่อหน้า', value: '21 → 2', tone: 'good' }, { label: 'เตรียมสาย', value: '30 → 0 ms', tone: 'good' }],
    },
  },
});
