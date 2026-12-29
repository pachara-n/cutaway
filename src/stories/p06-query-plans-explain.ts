import { defineStory } from '@/stage/types';

const plan3 = { id: 'limit', text: 'หยิบ 20 แถวแรก', kids: [{ id: 'sort', text: 'เรียงตามวันที่', kids: [{ id: 'scan', text: 'อ่านตาราง orders' }] }] };

export default defineStory({
  cast: {
    page: { kind: 'screen', at: [160, 330], color: 'slate', title: 'ออเดอร์ของฉัน', lines: ['ล่าสุด 20 ใบ', 'กำลังโหลด…'], w: 220, what: 'หน้าเว็บที่ลูกค้าเปิดดูออเดอร์ของตัวเอง' },
    db: { kind: 'database', at: [590, 440], color: 'blue', label: 'ฐานข้อมูล', sub: 'orders 5 ล้านแถว', what: 'PostgreSQL ที่เก็บตาราง orders' },
    sql: { kind: 'code', at: [185, 190], color: 'amber', title: 'คำสั่งของเรา', lines: ['SELECT id, total FROM orders', 'WHERE customer_id = 42', 'ORDER BY created_at DESC', 'LIMIT 20'], w: 310, what: 'คำสั่งที่หน้าเว็บส่งไป' },
    out: { kind: 'code', at: [230, 450], color: 'violet', title: 'แผนที่ได้กลับมา', lines: ['Limit', '-> Sort', '   -> Seq Scan on orders'], w: 380, what: 'ข้อความที่ EXPLAIN แสดง หนึ่งบรรทัดคือหนึ่งขั้น' },
    plan: { kind: 'tree', at: [555, 240], color: 'violet', root: plan3, what: 'แถวไหลจากล่างขึ้นบน ขั้นล่างสุดทำงานก่อน' },
    rows: { kind: 'table', at: [185, 227], color: 'slate', title: 'orders 5,000,000 แถว', cols: ['id', 'customer_id', 'เก็บไหม'], rows: [['1', '87', 'ทิ้ง'], ['2', '15', 'ทิ้ง'], ['3', '42', 'เก็บ'], ['4', '63', 'ทิ้ง'], ['5', '9', 'ทิ้ง'], ['…', '…', '…']], hot: [2], w: 310, what: 'ตารางที่ถูกอ่านทีละแถวตั้งแต่ต้นจนจบ' },
    nums: { kind: 'table', at: [500, 190], color: 'blue', title: 'ตัวเลขในแผน', cols: ['คำ', 'ความหมาย'], rows: [['cost', 'คะแนนความหนักของงาน'], ['rows', 'จำนวนแถวที่คาดว่าจะได้']], hot: [1], w: 340, what: 'คำอธิบายตัวเลขที่อยู่ในวงเล็บ' },
    work: { kind: 'bars', at: [360, 190], color: 'slate', title: 'จำนวนแถว', w: 640, max: 5000000, bars: [{ label: 'อ่าน', value: 5000000, text: '5,000,000', tone: 'rose' }, { label: 'ใช้จริง', value: 60, text: '60', tone: 'teal' }], what: 'เทียบจำนวนแถวที่อ่านกับจำนวนที่ใช้' },
    sortMsg: { kind: 'table', at: [240, 450], color: 'violet', title: 'ข้อความเกี่ยวกับการเรียง', cols: ['เห็นคำว่า', 'แปลว่า'], rows: [['Memory: 27kB', 'เรียงในหน่วยความจำ'], ['Disk: 5200kB', 'ต้องใช้ดิสก์ช่วย']], hot: [0], bad: [1], w: 430, what: 'PostgreSQL บอกไว้ในบรรทัด Sort Method' },
    idx: { kind: 'table', at: [175, 200], color: 'blue', title: 'index (customer_id, created_at)', cols: ['customer_id', 'created_at'], rows: [['41', '30 มิ.ย.'], ['42', '18 มิ.ย.'], ['42', '16 มิ.ย.'], ['42', '09 มิ.ย.'], ['42', '…'], ['43', '27 มิ.ย.']], hot: [1, 2, 3, 4], w: 270, what: 'ออเดอร์ของลูกค้า 42 เรียงจากใหม่ไปเก่าอยู่แล้ว' },
    gap: { kind: 'bars', at: [360, 200], color: 'slate', title: 'จำนวนแถวที่คาดกับที่เจอจริง', w: 640, max: 70000, bars: [{ label: 'คาด', value: 12, text: '12', tone: 'violet' }, { label: 'จริง', value: 70000, text: '70,000', tone: 'rose' }], what: 'ตัวเลขสองชุดที่ควรใกล้กัน แต่ห่างกันมาก' },
    refresh: { kind: 'code', at: [530, 440], color: 'teal', title: 'เก็บสถิติใหม่', lines: ['ANALYZE orders;'], hot: [0], w: 240, what: 'คำสั่งที่ให้ PostgreSQL สุ่มดูข้อมูลแล้วจดสถิติใหม่' },
  },
  steps: {
    'slow-page': {
      show: ['page', 'sql', 'db'], focus: ['page', 'sql', 'db'], set: { sql: { at: [500, 190] } },
      wires: { ask: { from: 'page', to: 'sql', color: 'amber' }, run: { from: 'sql', to: 'db', color: 'rose', label: '900 ms', flow: 'both' } },
      hud: [{ label: 'รอฐานข้อมูล', value: '900 ms', tone: 'bad' }],
    },
    'ask-plan': {
      show: ['sql', 'db', 'out'], focus: ['sql', 'out'], set: { sql: { lines: ['EXPLAIN', 'SELECT id, total FROM orders', 'WHERE customer_id = 42', 'ORDER BY created_at DESC', 'LIMIT 20'], hot: [0], at: [205, 180] } },
      wires: { ask: { from: 'sql', to: 'db', color: 'amber' }, back: { from: 'db', to: 'out', color: 'violet' } },
    },
    'read-tree': {
      show: ['out', 'plan'], focus: ['out', 'plan'], set: { out: { hot: [2] }, plan: { hot: ['scan'] } },
      wires: { same: { from: 'out.2', to: 'plan.scan', color: 'violet', label: 'เริ่มตรงนี้' } },
    },
    'seq-scan': {
      show: ['rows', 'out', 'plan'], focus: ['rows', 'out', 'plan'], set: { out: { hot: [2] }, plan: { hot: ['scan'] } },
      wires: { read: { from: 'rows.5', to: 'plan.scan', color: 'rose' } },
      hud: [{ label: 'ต้องอ่าน', value: '5,000,000 แถว', tone: 'bad' }],
    },
    estimate: {
      show: ['out', 'nums'], focus: ['out', 'nums'], set: { out: { at: [260, 440], title: 'ขั้นอ่านตาราง', lines: ['Seq Scan on orders', '  (cost=0.00..98400.00 rows=55)'], hot: [1] } },
      wires: { mean: { from: 'nums', to: 'out', color: 'violet' } },
      hud: [{ label: 'รันจริงแล้วหรือยัง', value: 'ยัง' }],
    },
    analyze: {
      show: ['out', 'sql', 'nums'], focus: ['out', 'sql', 'nums'],
      set: {
        out: { at: [260, 450], title: 'ขั้นอ่านตาราง', lines: ['Seq Scan on orders', '  (cost=0.00..98400.00 rows=55)', '  (actual time=0.03..896.10 rows=60)'], hot: [2] },
        sql: { at: [160, 180], w: 250, lines: ['EXPLAIN ANALYZE', 'SELECT id, total …'], hot: [0] },
        nums: { at: [520, 190], title: 'เทียบสองชุด', cols: ['', 'คาด', 'จริง'], rows: [['แถว', '55', '60'], ['เวลา', 'ไม่บอก', '896 ms']], hot: [0, 1], w: 300 },
      },
      wires: { a: { from: 'sql', to: 'out', color: 'amber' }, b: { from: 'out', to: 'nums', color: 'violet' } },
      hud: [{ label: 'รันจริงแล้วหรือยัง', value: 'รันแล้ว', tone: 'warn' }],
    },
    removed: {
      show: ['work', 'out'], focus: ['work', 'out'],
      set: { out: { at: [260, 440], title: 'ขั้นอ่านตาราง', lines: ['Seq Scan on orders', '  (actual … rows=60)', '  Rows Removed by Filter: 4999940'], bad: [2] } },
      wires: { a: { from: 'out', to: 'work', color: 'rose' } },
      hud: [{ label: 'ทิ้งไป', value: '4,999,940 แถว', tone: 'bad' }],
    },
    'index-scan': {
      show: ['work', 'out'], focus: ['work', 'out'],
      set: {
        out: { at: [260, 440], title: 'ขั้นอ่านตาราง', color: 'teal', lines: ['Index Scan on orders', '  Index Cond: (customer_id = 42)', '  (actual … rows=60)'], hot: [0] },
        work: { title: 'จำนวนแถวที่อ่าน', bars: [{ label: 'ก่อน', value: 5000000, text: '5,000,000', tone: 'slate' }, { label: 'หลัง', value: 60, text: '60', tone: 'teal' }] },
      },
      wires: { a: { from: 'out', to: 'work', color: 'teal' } },
      hud: [{ label: 'อ่าน', value: '60 แถว', tone: 'good' }],
    },
    sort: {
      show: ['plan', 'sortMsg', 'out'], focus: ['out', 'plan', 'sortMsg'],
      set: {
        out: { at: [185, 180], w: 300, lines: ['Limit', '-> Sort', '   -> Index Scan on orders'], hot: [1] },
        plan: { at: [560, 240], hot: ['sort'], root: { id: 'limit', text: 'หยิบ 20 แถวแรก', kids: [{ id: 'sort', text: 'เรียง 60 แถว', kids: [{ id: 'scan', text: 'ค้นจาก index' }] }] } },
      },
      wires: { m: { from: 'out.1', to: 'plan.sort', color: 'violet' }, n: { from: 'out', to: 'sortMsg', color: 'violet' } },
      hud: [{ label: 'ต้องเรียง', value: '60 แถว' }],
    },
    'no-sort': {
      show: ['idx', 'out', 'plan'], focus: ['idx', 'out', 'plan'],
      set: {
        out: { at: [420, 450], w: 420, lines: ['Limit', '-> Index Scan on orders'], hot: [1], color: 'teal' },
        plan: { at: [560, 150], hot: ['limit', 'scan'], root: { id: 'limit', text: 'หยิบ 20 แถวแรก', kids: [{ id: 'scan', text: 'อ่านตามลำดับ index' }] } },
      },
      wires: { r: { from: 'idx.1', to: 'plan.scan', color: 'teal' } },
      hud: [{ label: 'อ่าน', value: '20 แถว', tone: 'good' }, { label: 'ต้องเรียง', value: 'ไม่ต้อง', tone: 'good' }],
    },
    stale: {
      show: ['gap', 'out', 'refresh'], focus: ['gap', 'out', 'refresh'],
      set: { out: { at: [195, 440], w: 300, title: 'แผนหลังนำเข้าข้อมูล', lines: ['(cost=… rows=12)', '(actual … rows=70000)'], bad: [1] } },
      wires: { a: { from: 'out', to: 'gap', color: 'rose' }, b: { from: 'out', to: 'refresh', color: 'teal' } },
      hud: [{ label: 'คาด', value: '12' }, { label: 'จริง', value: '70,000', tone: 'bad' }],
    },
    recap: {
      show: ['out', 'plan', 'work'], focus: ['out', 'plan', 'work'],
      set: {
        out: { at: [195, 440], w: 320, title: 'หลังแก้', lines: ['Limit', '-> Index Scan on orders'], color: 'teal', hot: [1] },
        plan: { at: [570, 440], hot: ['limit', 'scan'], label: 'อ่านจากล่างขึ้นบน', root: { id: 'limit', text: 'หยิบ 20 แถวแรก', kids: [{ id: 'scan', text: 'อ่านตามลำดับ index' }] } },
        work: { title: 'จำนวนแถวที่อ่าน', bars: [{ label: 'ก่อนแก้', value: 5000000, text: '5,000,000', tone: 'slate' }, { label: 'หลังแก้', value: 20, text: '20', tone: 'teal' }] },
      },
      wires: { a: { from: 'out.1', to: 'plan.scan', color: 'teal' } },
    },
  },
});
