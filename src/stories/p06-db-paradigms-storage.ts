import { defineStory } from '@/stage/types';

const byRow = ['1', 'นิด', 'ตาก', '450', '2', 'ปอ', 'เลย', '120', '3', 'เอก', 'ตรัง', '300'];
const byCol = ['1', '2', '3', 'นิด', 'ปอ', 'เอก', 'ตาก', 'เลย', 'ตรัง', '450', '120', '300'];

export default defineStory({
  cast: {
    jobs: { kind: 'table', at: [360, 200], color: 'amber', title: 'งานของร้านต้นไม้', cols: ['งาน', 'ต้องใช้', 'ตอนนี้'], rows: [['เปิดออเดอร์ #1042', '1 แถว ทุกช่อง', 'เร็ว'], ['เช็กว่าใครล็อกอิน', '1 ค่า ทุกคำขอ', 'เร็ว'], ['ยอดขายทั้งปี', '50 ล้านแถว ช่องเดียว', 'ช้า']], bad: [2], w: 600, what: 'สามงานที่อ่านข้อมูลคนละแบบ' },
    pg: { kind: 'database', at: [360, 440], color: 'blue', label: 'PostgreSQL', sub: 'ตัวเดียวรับทุกงาน', what: 'ฐานข้อมูลเชิงสัมพันธ์ที่ร้านเริ่มใช้' },
    one: { kind: 'table', at: [190, 440], color: 'teal', title: 'หนึ่งแถว ทุกช่อง', cols: ['id', 'ชื่อ', 'จังหวัด', 'ยอด'], rows: [['1', 'นิด', 'ตาก', '450'], ['2', 'ปอ', 'เลย', '120'], ['3', 'เอก', 'ตรัง', '300']], hot: [1], dim: [0, 2], w: 310, what: 'อ่านแนวนอน ใช้ทุกช่องของแถวเดียว' },
    many: { kind: 'cells', dir: 'col', at: [580, 440], color: 'violet', cellW: 130, label: 'ช่องเดียว ทุกแถว', cells: ['450', '120', '300', '… 50 ล้าน'], hot: [0, 1, 2, 3], what: 'อ่านแนวตั้ง ใช้แค่ช่องยอดเงินของทุกแถว' },
    cust: { kind: 'table', at: [150, 190], color: 'slate', title: 'customers', cols: ['id', 'ชื่อ'], rows: [['7', 'นิด'], ['8', 'ปอ']], w: 210, what: 'ตารางลูกค้า' },
    ord: { kind: 'table', at: [530, 210], color: 'slate', title: 'orders', cols: ['id', 'customer_id', 'ยอด'], rows: [['1', '7', '450'], ['2', '8', '120'], ['3', '7', '300']], w: 320, what: 'ตารางออเดอร์ เก็บรหัสลูกค้าไว้เชื่อม' },
    rule: { kind: 'code', at: [360, 440], color: 'violet', title: 'กติกาที่ฐานข้อมูลช่วยตรวจ', lines: ['customer_id REFERENCES customers', 'ลูกค้า 99 ไม่มีจริง → ไม่ให้บันทึก'], hot: [0], bad: [1], w: 440, what: 'ออเดอร์ต้องอ้างถึงลูกค้าที่มีอยู่จริง' },
    ask: { kind: 'card', at: [200, 190], color: 'amber', title: 'คำถาม', lines: ['ขอดูออเดอร์ 2'], w: 240, what: 'สิ่งที่แอปอยากได้จากฐานข้อมูล' },
    disk: { kind: 'cells', at: [360, 400], color: 'blue', cellW: 54, label: 'ลำดับบนดิสก์: เก็บทีละแถว', cells: byRow, index: ['id', 'ชื่อ', 'จังหวัด', 'ยอด', 'id', 'ชื่อ', 'จังหวัด', 'ยอด', 'id', 'ชื่อ', 'จังหวัด', 'ยอด'], hot: [4, 5, 6, 7], what: 'ข้อมูล 3 ออเดอร์ ออเดอร์ละ 4 ช่อง เรียงตามที่เก็บจริงบนดิสก์' },
    answer: { kind: 'card', at: [540, 190], color: 'teal', title: 'อ่าน', lines: ['1 ช่วงติดกัน'], hot: [0], w: 200, what: 'ปริมาณที่ต้องอ่านเพื่อตอบคำถามนี้' },
    plant: { kind: 'code', at: [185, 240], color: 'teal', title: 'สินค้า: ต้นไม้', lines: ['{ name: "มอนสเตอร่า",', '  light: "แดดรำไร",', '  water: "3 วันครั้ง" }'], hot: [1, 2], w: 290, what: 'เอกสารหนึ่งก้อน มีช่องแสงและการรดน้ำ' },
    pot: { kind: 'code', at: [540, 380], color: 'teal', title: 'สินค้า: กระถาง', lines: ['{ name: "กระถางดินเผา",', '  size: "8 นิ้ว",', '  material: "ดินเผา" }'], hot: [1, 2], w: 290, what: 'เอกสารอีกก้อน ช่องไม่เหมือนต้นไม้ก็ได้' },
    kv: { kind: 'table', at: [500, 330], color: 'teal', title: 'Redis ในหน่วยความจำ', cols: ['กุญแจ', 'ค่า', 'หมดอายุใน'], rows: [['session:9f03', 'ปอ', '4 นาที'], ['session:ab12', 'นิด', '30 นาที'], ['session:c771', 'เอก', '12 นาที']], hot: [1], w: 380, what: 'คู่กุญแจกับค่า พร้อมเวลาหมดอายุ' },
    app: { kind: 'server', at: [120, 300], color: 'slate', label: 'แอปร้านต้นไม้', what: 'แอปที่เลือกว่าจะคุยกับฐานข้อมูลตัวไหน' },
    redis: { kind: 'database', at: [390, 140], color: 'amber', label: 'Redis', sub: 'session', what: 'เก็บข้อมูลชั่วคราวที่ต้องตอบเร็ว' },
    click: { kind: 'database', at: [620, 280], color: 'violet', label: 'ClickHouse', sub: 'รายงานยอดขาย', what: 'เก็บสำเนาออเดอร์แบบคอลัมน์ไว้ทำรายงาน' },
    guide: { kind: 'table', at: [360, 300], color: 'teal', title: 'เลือกจากงาน', cols: ['งาน', 'แบบ', 'ตัวอย่าง'], rows: [['ข้อมูลเชื่อมกัน', 'เชิงสัมพันธ์', 'PostgreSQL'], ['รวมยอดจากแถวจำนวนมาก', 'คอลัมน์', 'ClickHouse'], ['ก้อนที่อ่านพร้อมกัน', 'เอกสาร', 'MongoDB'], ['รู้กุญแจอยู่แล้ว', 'key-value', 'Redis']], hot: [0], w: 620, what: 'จุดเริ่มต้นในการเลือก ไม่ใช่กฎตายตัว' },
  },
  steps: {
    'three-questions': { show: ['jobs', 'pg'], focus: ['jobs', 'pg'], wires: { a: { from: 'jobs', to: 'pg', color: 'amber' } }, hud: [{ label: 'รวมยอดทั้งปี', value: '50 ล้านแถว', tone: 'bad' }] },
    'access-pattern': {
      show: ['jobs', 'one', 'many'], focus: ['jobs', 'one', 'many'], set: { jobs: { bad: [], hot: [0, 2] } },
      wires: { a: { from: 'jobs', to: 'one', color: 'teal' }, b: { from: 'jobs', to: 'many', color: 'violet' } },
    },
    relational: {
      show: ['cust', 'ord', 'rule'], focus: ['cust', 'ord', 'rule'],
      wires: { a: { from: 'ord.0', to: 'cust.0', color: 'blue' }, b: { from: 'ord.1', to: 'cust.1', color: 'blue' }, c: { from: 'ord.2', to: 'cust.0', color: 'blue' } },
    },
    'row-layout': {
      show: ['ask', 'disk', 'answer'], focus: ['ask', 'disk', 'answer'],
      wires: { a: { from: 'ask', to: 'disk.4', color: 'amber' }, b: { from: 'disk.7', to: 'answer', color: 'teal' } },
      hud: [{ label: 'ใช้จริง', value: '4 ช่อง' }, { label: 'อ่าน', value: '4 ช่อง', tone: 'good' }],
    },
    'sum-rows': {
      like: 'row-layout',
      set: { ask: { lines: ['ยอดรวมทั้งหมดเท่าไร'] }, disk: { hot: [3, 7, 11], bad: [0, 1, 2, 4, 5, 6, 8, 9, 10] }, answer: { color: 'rose', lines: ['ทุกช่อง'], hot: [], bad: [0] } },
      wires: { a: { to: 'disk.3' }, b: { from: 'disk.8', color: 'rose' } },
      hud: [{ label: 'ใช้จริง', value: '3 ช่อง' }, { label: 'อ่าน', value: '12 ช่อง', tone: 'bad' }],
    },
    'column-layout': {
      like: 'row-layout',
      set: { ask: { lines: ['ยอดรวมทั้งหมดเท่าไร'] }, disk: { label: 'ลำดับบนดิสก์: เก็บทีละคอลัมน์', cells: byCol, index: ['id', 'id', 'id', 'ชื่อ', 'ชื่อ', 'ชื่อ', 'จังหวัด', 'จังหวัด', 'จังหวัด', 'ยอด', 'ยอด', 'ยอด'], hot: [9, 10, 11] }, answer: { lines: ['เฉพาะก้อนยอด'] } },
      wires: { a: false, b: { from: 'disk.10' } },
      hud: [{ label: 'ใช้จริง', value: '3 ช่อง' }, { label: 'อ่าน', value: '3 ช่อง', tone: 'good' }],
    },
    'column-cost': {
      like: 'column-layout',
      set: { ask: { lines: ['ขอดูออเดอร์ 2'] }, disk: { hot: [], bad: [1, 4, 7, 10] }, answer: { color: 'rose', lines: ['4 ที่ แยกกัน'], hot: [], bad: [0] } },
      wires: { b: false, c1: { from: 'ask', to: 'disk.1', color: 'rose' }, c2: { from: 'ask', to: 'disk.4', color: 'rose' }, c3: { from: 'answer', to: 'disk.7', color: 'rose' }, c4: { from: 'answer', to: 'disk.10', color: 'rose' } },
      hud: [{ label: 'ต้องไป', value: '4 ที่', tone: 'warn' }],
    },
    document: { show: ['ask', 'plant', 'pot'], focus: ['ask', 'plant', 'pot'], set: { ask: { at: [540, 170], lines: ['เปิดหน้ามอนสเตอร่า'] }, pot: { at: [540, 420] }, plant: { at: [185, 300] } }, wires: { a: { from: 'ask', to: 'plant', color: 'amber' } }, hud: [{ label: 'อ่านต่อหน้าสินค้า', value: '1 เอกสาร', tone: 'good' }] },
    'document-cost': {
      show: ['ask', 'plant', 'pot'], focus: ['ask', 'plant', 'pot'],
      set: {
        ask: { at: [540, 150], title: 'ร้านเปลี่ยนชื่อ', lines: ['บ้านใบไม้ → ใบไม้ใหญ่'], w: 280 },
        plant: { at: [185, 380], color: 'rose', lines: ['{ name: "มอนสเตอร่า",', '  light: "แดดรำไร",', '  shop: "บ้านใบไม้" }'], hot: [], bad: [2] },
        pot: { color: 'rose', lines: ['{ name: "กระถางดินเผา",', '  size: "8 นิ้ว",', '  shop: "บ้านใบไม้" }'], hot: [], bad: [2], label: '… และอีก 498 ชิ้น' },
      },
      wires: { a: { from: 'ask', to: 'plant', color: 'rose' }, b: { from: 'ask', to: 'pot', color: 'rose' } },
      hud: [{ label: 'ต้องแก้', value: '500 เอกสาร', tone: 'bad' }],
    },
    'key-value': { show: ['ask', 'kv'], focus: ['ask', 'kv'], set: { ask: { at: [180, 160], title: 'คำขอส่งมา', lines: ['session:ab12'] }, kv: { at: [480, 390], w: 420 } }, wires: { a: { from: 'ask', to: 'kv.1', color: 'amber' } }, hud: [{ label: 'ต้องดู', value: '1 กุญแจ', tone: 'good' }] },
    together: {
      show: ['app', 'redis', 'pg', 'click'], focus: ['app', 'redis', 'pg', 'click'], set: { pg: { at: [390, 430], sub: 'ข้อมูลจริง' } },
      wires: { a: { from: 'app', to: 'pg', color: 'blue', flow: 'both' }, b: { from: 'app', to: 'redis', color: 'amber', flow: 'both' }, c: { from: 'pg', to: 'click', color: 'violet', dashed: true, label: 'ส่งสำเนา' } },
    },
    recap: { show: ['guide', 'pg'], focus: ['guide', 'pg'], set: { guide: { at: [360, 200] }, pg: { at: [360, 440], sub: 'เริ่มจากตัวนี้ก่อนได้' } } },
  },
});
