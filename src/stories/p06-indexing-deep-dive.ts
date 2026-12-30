import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    latest: { kind: 'cells', at: [360, 420], color: 'blue', cellW: 78, label: 'index ของวันที่ เรียงไว้แล้ว', cells: ['…', '3 มี.ค.', '4 มี.ค.', '5 มี.ค.', '6 มี.ค.', '7 มี.ค.', '8 มี.ค.'], hot: [4, 5, 6], pointers: { 'เริ่มจากท้าย': 6 }, what: 'ใบล่าสุดอยู่ท้ายสุดเสมอ หยิบครบแล้วหยุดได้เลย' },
    asks: { kind: 'table', at: [360, 200], color: 'amber', w: 600, title: 'คำถามที่หน้าเว็บถามจริง', cols: ['หน้า', 'ถามว่า', 'วันละ'], rows: [['ออเดอร์ของฉัน', 'ของลูกค้าคนนี้ ใหม่สุดก่อน', '40,000'], ['ติดตามพัสดุ', 'ของลูกค้าคนนี้ ที่ยังไม่ส่ง', '9,000'], ['รายงานปลายปี', 'ทุกใบ แยกตามจังหวัด', '1']], hot: [0, 1], bad: [2], what: 'จำนวนครั้งบอกว่าคำถามไหนควรได้ index ก่อน' },
    ask: { kind: 'code', at: [180, 170], color: 'amber', title: 'คำสั่งค้น', lines: ['SELECT id, total', 'FROM orders', 'WHERE customer_id = 42'], what: 'คำสั่งที่ขอออเดอร์ของลูกค้าเบอร์ 42' },
    orders: {
      kind: 'table', at: [540, 310], color: 'slate', title: 'ตาราง orders', cols: ['แถวที่', 'customer_id', 'total'], w: 310,
      rows: [['1', '87', '320'], ['2', '15', '90'], ['3', '42', '450'], ['4', '63', '210'], ['5', '42', '120'], ['6', '9', '75'], ['…', '…', '…'], ['88214', '42', '680'], ['100000', '31', '55']], what: 'ข้อมูลจริง แถวไม่ได้เรียงตามลูกค้า',
    },
    index: { kind: 'table', at: [170, 430], color: 'blue', title: 'index ของ customer_id', cols: ['customer_id', 'อยู่แถวที่'], rows: [['41', '7'], ['42', '3'], ['42', '5'], ['42', '88214'], ['43', '19']], hot: [1, 2, 3], w: 270, what: 'สารบัญที่เรียงตามเลขลูกค้า พร้อมที่อยู่ของแถวจริง' },
    tree: {
      kind: 'tree', at: [360, 390], color: 'blue', w: 620, label: 'index แบบ B+Tree', hot: ['root', 'a', 'a2'],
      root: { id: 'root', text: '1 ถึง 1000', kids: [{ id: 'a', text: '1–300', kids: [{ id: 'a1', text: '1–20' }, { id: 'a2', text: '21–60' }, { id: 'a3', text: '61–300' }] }, { id: 'b', text: '301–650', kids: [{ id: 'b1', text: '301–480' }, { id: 'b2', text: '481–650' }] }, { id: 'c', text: '651–1000', kids: [{ id: 'c1', text: '…' }] }] },
      what: 'แต่ละกล่องบอกว่าเลขช่วงไหนอยู่กิ่งไหน',
    },
    leaves: { kind: 'cells', at: [360, 420], color: 'blue', cellW: 58, label: 'ชั้นล่างสุดของต้นไม้ เรียงไว้แล้ว', cells: ['38', '39', '40', '41', '42', '42', '42', '43', '44', '45', '46'], hot: [2, 3, 4, 5, 6, 7], what: 'ชั้นล่างสุดเก็บเลขลูกค้าเรียงต่อกัน อ่านไปทางขวาได้เรื่อยๆ' },
    q1: { kind: 'card', at: [160, 180], color: 'teal', title: 'ลูกค้า 42 เรียงตามวันที่', lines: ['3 แถวอยู่ติดกัน'], hot: [0], what: 'คำถามที่เริ่มจากคอลัมน์แรก' },
    q2: { kind: 'card', at: [160, 440], color: 'rose', title: 'ทุกคนในเดือน มี.ค.', lines: ['กระจายหลายที่'], bad: [0], what: 'คำถามที่ข้ามคอลัมน์แรกไป' },
    slow: { kind: 'code', at: [225, 170], color: 'rose', title: 'ใช้สารบัญไม่ได้', lines: ['WHERE YEAR(created_at) = 2026'], bad: [0], what: 'เงื่อนไขที่คำนวณจากคอลัมน์ก่อนเทียบ' },
    fast: { kind: 'code', at: [225, 430], color: 'teal', title: 'ใช้สารบัญได้', lines: ["WHERE created_at >= '2026-01-01'", "  AND created_at < '2027-01-01'"], hot: [0, 1], what: 'เงื่อนไขเดียวกัน เขียนเป็นช่วงวันที่' },
    names: { kind: 'cells', at: [360, 310], color: 'blue', cellW: 104, label: 'index ของชื่อสินค้า', cells: ['กาแฟ', 'ชาเขียว', 'ชาไทย', 'ชาอู่หลง', 'นมสด', 'น้ำชา'], hot: [1, 2, 3], what: 'ชื่อสินค้าเรียงจากตัวอักษรแรก' },
    front: { kind: 'card', at: [190, 150], color: 'teal', title: "LIKE 'ชา%'", lines: ['ขึ้นต้นด้วย ชา', 'อ่าน 3 ชื่อ'], hot: [1], w: 210, what: 'รู้ตัวอักษรหน้า จึงรู้ว่าจะเริ่มตรงไหน' },
    back: { kind: 'card', at: [530, 480], color: 'rose', title: "LIKE '%ชา'", lines: ['ลงท้ายด้วย ชา', 'อ่านครบทั้ง 6 ชื่อ'], bad: [1], w: 230, what: 'ไม่รู้ตัวอักษรหน้า จึงต้องดูทุกชื่อ' },
    share: { kind: 'bars', at: [360, 190], color: 'slate', title: 'ตาราง 100,000 แถว แบ่งตาม status', w: 640, max: 100000, bars: [{ label: 'paid', value: 90000, text: '90,000', tone: 'rose' }, { label: 'pending', value: 9200, text: '9,200', tone: 'slate' }, { label: 'refund', value: 800, text: '800', tone: 'teal' }], what: 'จำนวนแถวของแต่ละสถานะ' },
    most: { kind: 'card', at: [190, 440], color: 'rose', title: "status = 'paid'", lines: ['กระโดด 90,000 ครั้ง', 'อ่านเรียงทั้งตารางดีกว่า'], bad: [0], what: 'ตรงเงื่อนไขเกือบทั้งตาราง' },
    few: { kind: 'card', at: [540, 440], color: 'teal', title: "status = 'refund'", lines: ['กระโดด 800 ครั้ง', 'ใช้ index คุ้ม'], hot: [1], w: 230, what: 'ตรงเงื่อนไขเพียงส่วนน้อย' },
    insert: { kind: 'code', at: [170, 200], color: 'amber', title: 'เพิ่มออเดอร์ 1 ใบ', lines: ['INSERT INTO orders', 'VALUES (…)'], what: 'คำสั่งเพิ่มแถวใหม่หนึ่งแถว' },
    places: { kind: 'cells', dir: 'col', at: [540, 320], color: 'blue', cellW: 240, label: 'ที่ที่ต้องเขียน', cells: ['ตาราง orders', 'index: id', 'index: customer_id', 'index: created_at', 'index: status', 'index: coupon'], hot: [0, 1, 2, 3, 4], bad: [5], what: 'ทุกช่องต้องถูกเขียนเมื่อมีแถวใหม่' },
    unused: { kind: 'card', at: [170, 460], color: 'rose', title: 'index: coupon', lines: ['ไม่มีคำสั่งไหนใช้', 'แต่ยังต้องเขียนทุกครั้ง'], what: 'index ที่สร้างไว้เผื่อ แต่ไม่มีใครใช้' },
  },
  wires: {
    p1: { from: 'index.1', to: 'orders.2', color: 'teal' },
    p2: { from: 'index.2', to: 'orders.4', color: 'teal' },
    p3: { from: 'index.3', to: 'orders.7', color: 'teal' },
  },
  steps: {
    'full-scan': {
      show: ['ask', 'orders'], focus: ['ask', 'orders'], set: { ask: { at: [150, 170] }, orders: { hot: [2, 4, 7] } },
      wires: { read: { from: 'ask', to: 'orders', color: 'rose', label: 'ทุกแถว' } },
      hud: [{ label: 'อ่าน', value: '100,000 แถว', tone: 'bad' }, { label: 'ใช้จริง', value: '3 แถว' }],
    },
    'book-index': {
      show: ['ask', 'index', 'orders'], focus: ['ask', 'index'], set: { orders: { hot: [2, 4, 7] } },
      wires: { look: { from: 'ask', to: 'index', color: 'amber' } },
      hud: [{ label: 'เบอร์ 42 ในสารบัญ', value: '3 รายการติดกัน', tone: 'good' }],
    },
    tree: {
      show: ['ask', 'tree'], focus: ['ask', 'tree'], set: { ask: { title: 'หาเบอร์ 42' } },
      wires: { go: { from: 'ask', to: 'tree.root', color: 'amber' } },
      hud: [{ label: 'เปิดดู', value: '3 กล่อง', tone: 'good' }],
    },
    range: {
      show: ['ask', 'leaves'], focus: ['ask', 'leaves'],
      set: { ask: { at: [225, 180], title: 'หาเป็นช่วง', lines: ['WHERE customer_id', '  BETWEEN 40 AND 43'] }, leaves: { pointers: { 'เริ่ม': 2, 'เลย 43 แล้วหยุด': 8 } } },
      wires: { go: { from: 'ask', to: 'leaves.2', color: 'amber' } },
      hud: [{ label: 'ลงต้นไม้', value: '1 ครั้ง', tone: 'good' }, { label: 'ได้', value: '6 รายการ' }],
    },
    'already-sorted': {
      show: ['ask', 'latest'], focus: ['ask', 'latest'], set: { ask: { at: [225, 180], title: '10 ใบล่าสุด', lines: ['ORDER BY created_at DESC', 'LIMIT 10'] } },
      wires: { go: { from: 'ask', to: 'latest.6', color: 'amber' } },
      hud: [{ label: 'อ่าน', value: '10 รายการ', tone: 'good' }],
    },
    'to-table': {
      show: ['ask', 'index', 'orders'], focus: ['index', 'orders'], set: { orders: { hot: [2, 4, 7] }, ask: { hot: [0] } },
      wires: { p1: true, p2: true, p3: true },
      hud: [{ label: 'เปิดแถวจริง', value: '3 แถว', tone: 'good' }, { label: 'แทนที่จะอ่าน', value: '100,000' }],
    },
    covering: {
      show: ['ask', 'index', 'orders'], focus: ['ask', 'index'], set: { ask: { lines: ['SELECT total', 'FROM orders', 'WHERE customer_id = 42'], hot: [0] }, orders: { label: 'ไม่ต้องเปิด' }, index: { at: [185, 430], color: 'blue', title: 'index (customer_id) + total', cols: ['customer_id', 'total', 'แถว'], rows: [['41', '260', '7'], ['42', '450', '3'], ['42', '120', '5'], ['42', '680', '88214'], ['43', '95', '19']], hot: [1, 2, 3], w: 310, what: 'สารบัญที่พก total ไว้ด้วย จึงตอบได้โดยไม่เปิดตาราง' } },
      wires: { look: { from: 'ask', to: 'index', color: 'teal', flow: 'both' } },
      hud: [{ label: 'ไปหยิบจากตาราง', value: '0 แถว', tone: 'good' }],
    },
    'column-order': {
      show: ['q1', 'q2', 'index'], focus: ['q1', 'q2', 'index'], set: { index: { at: [510, 320], color: 'blue', title: 'index (customer_id, created_at)', cols: ['customer_id', 'created_at'], rows: [['41', '02 มี.ค.'], ['41', '20 เม.ย.'], ['42', '05 ม.ค.'], ['42', '11 ก.พ.'], ['42', '09 มี.ค.'], ['43', '08 ม.ค.'], ['43', '27 มี.ค.']], hot: [2, 3, 4], w: 330, what: 'เรียงตามลูกค้าก่อน แล้วเรียงตามวันที่ในลูกค้าคนเดียวกัน' } },
      wires: { a: { from: 'q1', to: 'index.2', color: 'teal' }, b1: { from: 'q2', to: 'index.4', color: 'rose' }, b2: { from: 'q2', to: 'index.6', color: 'rose' } },
    },
    wrapped: { show: ['slow', 'fast', 'index'], focus: ['slow', 'fast', 'index'], set: { index: { at: [595, 300], color: 'blue', title: 'index created_at', cols: ['created_at'], rows: [['2025-11-19'], ['2025-12-30'], ['2026-01-02'], ['2026-03-20'], ['2026-11-08'], ['2027-01-04']], hot: [2, 3, 4], w: 180, what: 'สารบัญที่เรียงตามวันที่เต็ม' } }, wires: { ok: { from: 'fast.0', to: 'index.2', color: 'teal' }, no: { from: 'slow', to: 'index', color: 'rose', bad: true } } },
    like: {
      show: ['front', 'names', 'back'], focus: ['front', 'names', 'back'],
      wires: { a: { from: 'front', to: 'names.1', color: 'teal' }, b: { from: 'back', to: 'names.5', color: 'rose', dashed: true, label: 'ต้องดูจนครบ' } },
    },
    'most-rows': { show: ['share', 'most', 'few'], focus: ['share', 'most', 'few'] },
    'write-cost': {
      show: ['insert', 'places', 'unused'], focus: ['insert', 'places', 'unused'],
      wires: { w0: { from: 'insert', to: 'places.0', color: 'amber' }, w1: { from: 'insert', to: 'places.2', color: 'amber' }, w2: { from: 'insert', to: 'places.4', color: 'amber' }, u: { from: 'unused', to: 'places.5', color: 'rose', flow: 'none' } },
      hud: [{ label: 'เพิ่ม 1 ออเดอร์', value: 'เขียน 6 ที่', tone: 'warn' }],
    },
    'from-questions': {
      show: ['asks', 'index'], focus: ['asks', 'index'], set: { index: { at: [360, 460], title: 'index (customer_id, created_at)', cols: ['customer_id', 'created_at'], rows: [['42', '05 ม.ค.'], ['42', '11 ก.พ.']], hot: [0, 1], w: 340, label: 'ช่วยได้ทั้งสองคำถามแรก', what: 'index ตัวเดียวที่ตอบคำถามที่ถามบ่อยที่สุดได้ทั้งสองข้อ' } },
      wires: { a: { from: 'asks', to: 'index', color: 'teal' } },
    },
    recap: { like: 'to-table', focus: ['ask', 'index', 'orders'], hud: [{ label: 'อ่าน', value: 'น้อยลง', tone: 'good' }, { label: 'เขียน', value: 'มากขึ้น', tone: 'warn' }] },
  },
});
