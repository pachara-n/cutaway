import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    sql: { kind: 'code', at: [195, 180], color: 'amber', title: 'คำสั่งของเรา', lines: ['SELECT id, price * qty AS total', 'FROM orders', 'WHERE total > 200'], what: 'คำสั่ง SQL ที่เราส่งให้ฐานข้อมูล' },
    orders: { kind: 'table', at: [555, 180], color: 'slate', title: 'orders', cols: ['id', 'customer_id', 'price', 'qty'], rows: [['101', '1', '120', '2'], ['102', '1', '300', '1'], ['103', '2', '150', '1'], ['104', '3', '90', '5']], what: 'ตารางออเดอร์ หนึ่งแถวคือหนึ่งออเดอร์' },
    err: { kind: 'card', at: [240, 440], color: 'rose', title: 'ฐานข้อมูลตอบว่า', lines: ['ERROR: column "total"', 'does not exist'], bad: [0, 1], w: 300, what: 'ข้อความจาก PostgreSQL บอกว่าหาคอลัมน์ total ไม่เจอ' },
    flow: { kind: 'cells', dir: 'col', at: [510, 390], color: 'violet', cellW: 150, index: ['1', '2', '3', '4', '5'], label: 'ลำดับที่ฐานข้อมูลคิด', cells: ['FROM / JOIN', 'WHERE', 'GROUP BY', 'SELECT', 'ORDER BY'], what: 'ลำดับความคิดที่ใช้ตัดสินว่าผลลัพธ์ควรเป็นอะไร' },
    result: { kind: 'table', at: [540, 440], color: 'teal', title: 'ผลลัพธ์', cols: ['id', 'total'], rows: [['104', '450'], ['102', '300'], ['101', '240']], w: 220, what: 'แถวที่ฐานข้อมูลส่งกลับมาให้เรา' },
    customers: { kind: 'table', at: [110, 172], color: 'slate', title: 'customers', cols: ['id', 'name'], rows: [['1', 'นิด'], ['2', 'ปอ'], ['3', 'เอก'], ['4', 'วิว']], w: 150, what: 'ตารางลูกค้า มีทั้งหมด 4 คน' },
    kept: { kind: 'table', at: [330, 172], color: 'rose', title: 'หลัง WHERE เหลือ 3 แถว', cols: ['name', 'id', 'status'], rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['เอก', '104', 'paid']], w: 300, what: 'แถวที่ผ่าน WHERE ปอกับวิวไม่อยู่แล้ว' },
    truth: { kind: 'table', at: [360, 200], color: 'violet', title: 'เทียบแล้วได้อะไร', cols: ['เงื่อนไข', 'ผล', 'ผ่าน WHERE'], rows: [["'paid' = 'paid'", 'TRUE', 'ผ่าน'], ["'pending' = 'paid'", 'FALSE', 'ไม่ผ่าน'], ["NULL = 'paid'", 'UNKNOWN', 'ไม่ผ่าน'], ["NULL <> 'paid'", 'UNKNOWN', 'ไม่ผ่าน']], w: 600, bad: [2, 3], what: 'ผลการเทียบมีได้สามแบบ คือจริง เท็จ และไม่รู้' },
    blocked: { kind: 'table', at: [560, 172], color: 'slate', title: 'blocked', cols: ['customer_id', 'เหตุผล'], rows: [['2', 'ขอพักบัญชี'], ['NULL', 'ข้อมูลไม่ครบ']], bad: [1], what: 'ตารางลูกค้าที่ถูกระงับ มีหนึ่งแถวที่ไม่รู้ว่าเป็นใคร' },
    check: { kind: 'table', at: [545, 440], color: 'rose', title: 'ตรวจทีละคน', cols: ['คน', 'ไม่ใช่ 2', 'ไม่ใช่ NULL', 'สรุป'], rows: [['นิด', 'จริง', 'ไม่รู้', 'ไม่ผ่าน'], ['ปอ', 'เท็จ', 'ไม่รู้', 'ไม่ผ่าน'], ['เอก', 'จริง', 'ไม่รู้', 'ไม่ผ่าน'], ['วิว', 'จริง', 'ไม่รู้', 'ไม่ผ่าน']], bad: [0, 1, 2, 3], what: 'ผลการตรวจของแต่ละคน ไม่มีใครได้ผลเป็นจริงครบ' },
    bill: { kind: 'table', at: [150, 200], color: 'slate', title: 'bill', cols: ['id', 'customer', 'total'], rows: [['101', 'นิด', '240'], ['102', 'นิด', '300'], ['103', 'ปอ', '150'], ['104', 'เอก', '450']], hot: [0, 1], w: 230, what: 'ออเดอร์ทั้งหมดพร้อมชื่อลูกค้า' },
  },
  wires: {
    m1: { from: 'customers.0', to: 'orders.0', color: 'blue', flow: 'none' },
    m2: { from: 'customers.0', to: 'orders.1', color: 'blue', flow: 'none' },
    m3: { from: 'customers.1', to: 'orders.2', color: 'blue', flow: 'none' },
    m4: { from: 'customers.2', to: 'orders.3', color: 'blue', flow: 'none' },
  },
  steps: {
    'alias-error': {
      show: ['sql', 'orders', 'err'], focus: ['sql', 'err'], set: { sql: { bad: [2] } },
      wires: { fail: { from: 'sql.2', to: 'err', color: 'rose', bad: true } },
    },
    'run-order': {
      show: ['sql', 'flow'], focus: ['sql', 'flow'], set: { sql: { hot: [0], bad: [2] }, flow: { hot: [3], bad: [1], pointers: { 'ยังไม่มี total': 1, 'total เกิดที่นี่': 3 } } },
      wires: { w: { from: 'sql.2', to: 'flow.1', color: 'rose' } },
    },
    'fix-alias': {
      show: ['sql', 'orders', 'result'], focus: ['sql', 'result'],
      set: { sql: { lines: ['SELECT id, price * qty AS total', 'FROM orders', 'WHERE price * qty > 200', 'ORDER BY total DESC'], hot: [2, 3] }, orders: { dim: [2] }, result: { at: [400, 440], w: 280 } },
      wires: { get: { from: 'sql', to: 'result', color: 'teal', flip: true } },
      hud: [{ label: 'แถวก่อนกรอง', value: '4' }, { label: 'เหลือ', value: '3', tone: 'good' }],
    },
    'left-join': {
      show: ['customers', 'orders', 'sql', 'result'], focus: ['customers', 'orders', 'sql', 'result'],
      set: {
        sql: { at: [180, 440], lines: ['SELECT c.name, o.id, o.status', 'FROM customers c', 'LEFT JOIN orders o', '  ON o.customer_id = c.id'], hot: [2] },
        customers: { hot: [3] },
        orders: { cols: ['id', 'customer_id', 'status'], rows: [['101', '1', 'paid'], ['102', '1', 'paid'], ['103', '2', 'pending'], ['104', '3', 'paid']], at: [555, 172] },
        result: { at: [545, 440], w: 300, cols: ['name', 'id', 'status'], rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['ปอ', '103', 'pending'], ['เอก', '104', 'paid'], ['วิว', 'NULL', 'NULL']], hot: [4] },
      },
      wires: { m1: true, m2: true, m3: true, m4: true }, hud: [{ label: 'ลูกค้าในผลลัพธ์', value: '4 คน', tone: 'good' }],
    },
    'where-drops': {
      show: ['sql', 'result', 'kept'], focus: ['sql', 'result', 'kept'],
      set: {
        sql: { at: [180, 440], lines: ['SELECT c.name, o.id, o.status', 'FROM customers c', 'LEFT JOIN orders o', '  ON o.customer_id = c.id', "WHERE o.status = 'paid'"], bad: [4] },
        result: { title: 'หลังจับคู่ 5 แถว', color: 'slate', at: [545, 440], w: 300, cols: ['name', 'id', 'status'], rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['ปอ', '103', 'pending'], ['เอก', '104', 'paid'], ['วิว', 'NULL', 'NULL']], bad: [2, 4] },
      },
      wires: { cut: { from: 'result', to: 'kept', color: 'rose', label: 'ผ่าน WHERE' } },
      hud: [{ label: 'ลูกค้าในผลลัพธ์', value: '2 จาก 4', tone: 'bad' }],
    },
    'on-fix': {
      like: 'left-join', focus: ['customers', 'orders', 'sql', 'result'],
      set: {
        sql: { lines: ['SELECT c.name, o.id, o.status', 'FROM customers c', 'LEFT JOIN orders o', '  ON o.customer_id = c.id', "  AND o.status = 'paid'"], hot: [4] },
        customers: { hot: [1, 3] }, orders: { dim: [2] },
        result: { rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['ปอ', 'NULL', 'NULL'], ['เอก', '104', 'paid'], ['วิว', 'NULL', 'NULL']], hot: [2, 4] },
      },
      wires: { m3: false }, hud: [{ label: 'ลูกค้าในผลลัพธ์', value: '4 จาก 4', tone: 'good' }],
    },
    'null-unknown': {
      show: ['sql', 'truth'], focus: ['truth', 'sql'],
      set: { sql: { at: [250, 450], title: 'หาช่องที่ว่าง', lines: ['WHERE status = NULL', 'WHERE status IS NULL'], bad: [0], hot: [1], w: 380 } },
    },
    'not-in': {
      show: ['customers', 'blocked', 'sql', 'check'], focus: ['blocked', 'sql', 'check'],
      set: { sql: { at: [175, 440], lines: ['SELECT name', 'FROM customers', 'WHERE id NOT IN (', '  SELECT customer_id', '  FROM blocked)'], bad: [2] } },
      wires: { why: { from: 'blocked', to: 'check', color: 'rose', label: 'NULL ทำให้ไม่รู้' } },
      hud: [{ label: 'ผลลัพธ์', value: '0 แถว', tone: 'bad' }],
    },
    'not-exists': {
      show: ['customers', 'blocked', 'sql', 'result'], focus: ['customers', 'blocked', 'sql', 'result'],
      set: {
        sql: { at: [205, 440], lines: ['SELECT name FROM customers c', 'WHERE NOT EXISTS (', '  SELECT 1 FROM blocked b', '  WHERE b.customer_id = c.id)'], hot: [1] },
        customers: { hot: [0, 2, 3], dim: [1] }, blocked: { bad: [], dim: [1] }, result: { at: [570, 440], cols: ['name'], rows: [['นิด'], ['เอก'], ['วิว']] },
      },
      wires: { hit: { from: 'customers.1', to: 'blocked.0', color: 'rose', label: 'ตรงกัน' }, out: { from: 'sql', to: 'result', color: 'teal' } },
      hud: [{ label: 'ผลลัพธ์', value: '3 แถว', tone: 'good' }],
    },
    'group-by': {
      show: ['bill', 'sql', 'result'], focus: ['bill', 'sql', 'result'],
      set: {
        sql: { at: [225, 450], lines: ['SELECT customer, SUM(total)', 'FROM bill', 'GROUP BY customer'], hot: [2] },
        result: { at: [560, 300], w: 240, cols: ['customer', 'sum'], rows: [['นิด', '540'], ['ปอ', '150'], ['เอก', '450']], hot: [0] },
      },
      wires: { a: { from: 'bill.0', to: 'result.0', color: 'teal' }, b: { from: 'bill.1', to: 'result.0', color: 'teal' } },
      hud: [{ label: 'จาก', value: '4 แถว' }, { label: 'เหลือ', value: '3 แถว', tone: 'warn' }],
    },
    window: {
      show: ['bill', 'sql', 'result'], focus: ['bill', 'sql', 'result'],
      set: {
        sql: { at: [225, 450], lines: ['SELECT id, customer, total,', '  SUM(total) OVER (', '    PARTITION BY customer)', 'FROM bill'], hot: [1, 2] },
        result: { at: [540, 230], w: 300, cols: ['id', 'customer', 'total', 'sum'], rows: [['101', 'นิด', '240', '540'], ['102', 'นิด', '300', '540'], ['103', 'ปอ', '150', '150'], ['104', 'เอก', '450', '450']], hot: [0, 1] },
      },
      wires: { a: { from: 'bill.0', to: 'result.0', color: 'teal' }, b: { from: 'bill.1', to: 'result.1', color: 'teal' } },
      hud: [{ label: 'จาก', value: '4 แถว' }, { label: 'ยังอยู่', value: '4 แถว', tone: 'good' }],
    },
    recap: {
      show: ['flow', 'sql', 'result'], focus: ['flow', 'sql', 'result'],
      set: {
        sql: { at: [225, 450], title: 'ผลลัพธ์แปลก ให้ไล่ทีละขั้น', lines: ['SELECT c.name, o.id, o.status', 'FROM customers c', 'LEFT JOIN orders o', '  ON o.customer_id = c.id', "  AND o.status = 'paid'"] },
        flow: { at: [170, 190], hot: [0, 1], pointers: {} },
        result: { at: [540, 250], w: 300, cols: ['name', 'id', 'status'], rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['ปอ', 'NULL', 'NULL'], ['เอก', '104', 'paid'], ['วิว', 'NULL', 'NULL']] },
      },
      wires: { get: { from: 'sql', to: 'result', color: 'teal' } },
    },
  },
});
