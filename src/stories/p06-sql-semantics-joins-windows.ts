import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    book: { kind: 'table', at: [330, 210], color: 'slate', title: 'ตารางเดียวของร้าน', cols: ['ออเดอร์', 'ลูกค้า', 'เบอร์โทร', 'ยอด'], rows: [['101', 'นิด', '…1111', '240'], ['102', 'นิด', '…2222', '300'], ['103', 'ปอ', '…3333', '150'], ['104', 'เอก', '…4444', '450']], w: 470, bad: [0, 1], what: 'ทุกเรื่องอยู่ในตารางเดียว ชื่อกับเบอร์จึงถูกจดซ้ำทุกออเดอร์' },
    edit: { kind: 'card', at: [480, 460], color: 'amber', title: 'พนักงานแก้เบอร์ให้นิด', lines: ['แก้ออเดอร์ 102 แล้ว', 'ลืมแก้ออเดอร์ 101'], bad: [1], w: 270, what: 'ข้อมูลเดียวกันมีหลายสำเนา แก้ไม่ครบก็ขัดกันเอง' },
    items: { kind: 'table', at: [360, 420], color: 'violet', title: 'order_items', cols: ['order_id', 'product_id', 'ถุง'], rows: [['101', '1', '2'], ['102', '1', '1'], ['102', '2', '1'], ['103', '2', '1'], ['104', '1', '3']], w: 320, what: 'ตารางตรงกลาง หนึ่งแถวคือสินค้าหนึ่งอย่างในออเดอร์หนึ่งใบ' },
    products: { kind: 'table', at: [570, 172], color: 'teal', title: 'products', cols: ['id', 'เมล็ดจาก'], rows: [['1', 'เชียงราย'], ['2', 'น่าน']], w: 210, what: 'ตารางสินค้า เมล็ดแต่ละแบบมีหนึ่งแถว' },
    stuffed: { kind: 'table', at: [190, 440], color: 'rose', title: 'ถ้าให้ลูกค้าจดออเดอร์', cols: ['name', 'orders'], rows: [['นิด', '101, 102, …'], ['ปอ', '103']], bad: [0], w: 300, what: 'ช่องเดียวต้องเก็บหลายค่า จะค้นหรือแก้ก็ลำบาก' },
    insert: { kind: 'card', at: [190, 440], color: 'amber', title: 'ออเดอร์ใหม่ที่ส่งเข้ามา', lines: ['id = 105', 'customer_id = 9'], hot: [1], w: 250, what: 'ข้อมูลที่โค้ดเก่าพยายามเพิ่มลงตาราง' },
    refuse: { kind: 'card', at: [540, 440], color: 'rose', title: 'ฐานข้อมูลไม่รับ', lines: ['ไม่มีลูกค้ารหัส 9', 'ตารางยังเหมือนเดิม'], w: 260, what: 'ฐานข้อมูลตรวจกฎก่อนบันทึก ถ้าไม่ผ่านก็ไม่เขียนอะไรลงไป' },
    scan: { kind: 'card', at: [560, 130], color: 'blue', title: 'วิธีที่ 1', lines: ['อ่านทุกแถว', 'แล้วเก็บแถวที่ตรง'], w: 230, what: 'เหมาะกับตารางเล็ก หรือเมื่อต้องใช้เกือบทุกแถว' },
    seek: { kind: 'card', at: [560, 300], color: 'blue', title: 'วิธีที่ 2', lines: ['เปิดสารบัญ', 'แล้วไปหยิบแถวที่ตรง'], w: 230, what: 'เหมาะเมื่อมีสารบัญ และต้องใช้ไม่กี่แถว' },
    sql: { kind: 'code', at: [195, 180], color: 'amber', title: 'คำสั่งของเรา', lines: ['SELECT id, price * qty AS total', 'FROM orders', 'WHERE total > 200'], what: 'คำสั่ง SQL ที่เราส่งให้ฐานข้อมูล' },
    orders: { kind: 'table', at: [555, 180], color: 'slate', title: 'orders', cols: ['id', 'customer_id', 'status'], rows: [['101', '1', 'paid'], ['102', '1', 'paid'], ['103', '2', 'pending'], ['104', '3', 'paid']], what: 'ตารางออเดอร์ หนึ่งแถวคือหนึ่งออเดอร์' },
    result: { kind: 'table', at: [540, 440], color: 'teal', title: 'ผลลัพธ์', cols: ['id', 'total'], rows: [['104', '450'], ['102', '300'], ['101', '240']], w: 220, what: 'แถวที่ฐานข้อมูลส่งกลับมาให้เรา' },
    customers: { kind: 'table', at: [110, 172], color: 'slate', title: 'customers', cols: ['id', 'name'], rows: [['1', 'นิด'], ['2', 'ปอ'], ['3', 'เอก'], ['4', 'วิว']], w: 150, what: 'ตารางลูกค้า มีทั้งหมด 4 คน' },
    kept: { kind: 'table', at: [330, 172], color: 'rose', title: 'หลัง WHERE เหลือ 3 แถว', cols: ['name', 'id', 'status'], rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['เอก', '104', 'paid']], w: 300, what: 'แถวที่ผ่าน WHERE ปอกับวิวไม่อยู่แล้ว' },
    truth: { kind: 'table', at: [360, 200], color: 'violet', title: 'เทียบแล้วได้อะไร', cols: ['เงื่อนไข', 'ผล', 'ผ่าน WHERE'], rows: [["'paid' = 'paid'", 'TRUE', 'ผ่าน'], ["'pending' = 'paid'", 'FALSE', 'ไม่ผ่าน'], ["NULL = 'paid'", 'UNKNOWN', 'ไม่ผ่าน'], ["NULL <> 'paid'", 'UNKNOWN', 'ไม่ผ่าน']], w: 600, bad: [2, 3], what: 'ผลการเทียบมีได้สามแบบ คือจริง เท็จ และไม่รู้' },
    bill: { kind: 'table', at: [150, 200], color: 'slate', title: 'bill', cols: ['id', 'customer', 'total'], rows: [['101', 'นิด', '240'], ['102', 'นิด', '300'], ['103', 'ปอ', '150'], ['104', 'เอก', '450']], hot: [0, 1], w: 230, what: 'ออเดอร์ทั้งหมดพร้อมชื่อลูกค้า' },
  },
  wires: {
    m1: { from: 'customers.0', to: 'orders.0', color: 'blue', flow: 'none' },
    m2: { from: 'customers.0', to: 'orders.1', color: 'blue', flow: 'none' },
    m3: { from: 'customers.1', to: 'orders.2', color: 'blue', flow: 'none' },
    m4: { from: 'customers.2', to: 'orders.3', color: 'blue', flow: 'none' },
  },
  steps: {
    'one-table': {
      show: ['book', 'edit'], focus: ['book', 'edit'],
      wires: { fix: { from: 'edit', to: 'book', color: 'amber', label: 'แก้แถวเดียว' } }, hud: [{ label: 'เบอร์ของนิด', value: '2 เบอร์', tone: 'bad' }],
    },
    split: {
      show: ['customers', 'orders'], focus: ['customers', 'orders'],
      set: {
        customers: { at: [200, 200], w: 260, cols: ['name', 'เบอร์โทร'], rows: [['นิด', '…2222'], ['ปอ', '…3333'], ['เอก', '…4444'], ['วิว', '…5555']], hot: [0] },
        orders: { at: [500, 420], w: 290, cols: ['id', 'ลูกค้า', 'ยอด'], rows: [['101', 'นิด', '240'], ['102', 'นิด', '300'], ['103', 'ปอ', '150'], ['104', 'เอก', '450']], hot: [0, 1] },
      },
      hud: [{ label: 'เบอร์ของนิด', value: '1 เบอร์', tone: 'good' }],
    },
    key: {
      show: ['customers', 'orders'], focus: ['customers', 'orders'],
      set: {
        customers: { at: [175, 230], w: 270, cols: ['id', 'name', 'เบอร์โทร'], rows: [['1', 'นิด', '…2222'], ['2', 'ปอ', '…3333'], ['3', 'เอก', '…4444'], ['4', 'วิว', '…5555']], hot: [0] },
        orders: { at: [545, 380], w: 290, hot: [0, 1] },
      },
      wires: { m1: true, m2: true },
    },
    many: {
      show: ['customers', 'orders', 'stuffed'], focus: ['customers', 'orders', 'stuffed'],
      set: { customers: { at: [130, 190], hot: [0] }, orders: { at: [540, 230], hot: [0, 1] } },
      wires: { m1: true, m2: true, m3: true, m4: true },
    },
    'many-many': {
      show: ['orders', 'items', 'products'], focus: ['items', 'orders', 'products'],
      set: { orders: { at: [160, 172], hot: [1] }, items: { hot: [1, 2] } },
      wires: { oi: { from: 'orders', to: 'items', color: 'violet', label: 'order_id' }, pi: { from: 'products', to: 'items', color: 'violet', label: 'product_id' } },
    },
    rules: {
      show: ['customers', 'orders', 'insert', 'refuse'], focus: ['customers', 'insert', 'refuse'],
      wires: { no: { from: 'insert', to: 'refuse', color: 'rose', bad: true } }, hud: [{ label: 'ออเดอร์ในตาราง', value: '4 แถว' }],
    },
    join: {
      show: ['customers', 'orders', 'sql', 'result'], focus: ['customers', 'orders', 'result'],
      set: {
        customers: { dim: [3] }, sql: { at: [180, 440], lines: ['SELECT c.name, o.id, o.status', 'FROM customers c', 'JOIN orders o', '  ON o.customer_id = c.id'], hot: [2, 3] },
        result: { at: [545, 440], w: 300, cols: ['name', 'id', 'status'], rows: [['นิด', '101', 'paid'], ['นิด', '102', 'paid'], ['ปอ', '103', 'pending'], ['เอก', '104', 'paid']], hot: [0, 1] },
      },
      wires: { m1: true, m2: true, m3: true, m4: true }, hud: [{ label: 'ลูกค้าในผลลัพธ์', value: '3 จาก 4', tone: 'warn' }],
    },
    'left-join': {
      show: ['customers', 'orders', 'sql', 'result'], focus: ['customers', 'orders', 'sql', 'result'],
      set: {
        sql: { at: [180, 440], lines: ['SELECT c.name, o.id, o.status', 'FROM customers c', 'LEFT JOIN orders o', '  ON o.customer_id = c.id'], hot: [2] },
        customers: { hot: [3] },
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
    declare: {
      show: ['sql', 'scan', 'seek', 'result'], focus: ['sql', 'scan', 'seek', 'result'],
      set: { sql: { at: [185, 215], title: 'สิ่งที่เราอยากได้', lines: ['SELECT id, status', 'FROM orders', 'WHERE customer_id = 1'], w: 300 }, result: { at: [360, 480], w: 240, cols: ['id', 'status'], rows: [['101', 'paid'], ['102', 'paid']] } },
      wires: { a: { from: 'sql', to: 'scan', color: 'blue', dashed: true }, b: { from: 'sql', to: 'seek', color: 'blue', dashed: true } },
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
      show: ['customers', 'orders', 'products', 'items'], focus: ['customers', 'orders', 'products', 'items'],
      set: { customers: { at: [130, 190] }, orders: { at: [390, 190], w: 260, title: 'orders' }, products: { at: [600, 440], w: 180 }, items: { at: [270, 450] } },
      wires: { co: { from: 'customers', to: 'orders', color: 'blue', flow: 'none' }, oi: { from: 'orders', to: 'items', color: 'violet', flow: 'none' }, pi: { from: 'products', to: 'items', color: 'violet', flow: 'none' } },
    },
  },
});
