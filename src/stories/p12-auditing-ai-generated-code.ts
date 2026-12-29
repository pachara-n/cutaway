import { defineStory } from '@/stage/types';

const loose = ['const { id } = req.params', 'if (!session.userId) return res.status(401).end()', 'const loan = await db.loans.findOne({ id })', 'res.json(loan)'];
const scoped = [
  'const { id } = req.params',
  'if (!session.userId) return res.status(401).end()',
  'const loan = await db.loans.findOne({ id, userId: session.userId })',
  'if (!loan) return res.status(404).end()',
  'res.json(loan)',
];

export default defineStory({
  cast: {
    page: { kind: 'screen', at: [170, 180], color: 'amber', title: 'ประวัติยืมหนังสือ', w: 270, lines: ['ป่าสนในฤดูฝน', 'ทำขนมปังวันหยุด'], what: 'หน้าเว็บที่ AI ช่วยเขียน' },
    code: { kind: 'code', at: [360, 440], color: 'violet', title: 'โค้ดที่ได้มา', w: 640, lines: loose, what: 'โค้ดบนเซิร์ฟเวอร์ที่กำลังรีวิว' },
    env: { kind: 'table', at: [530, 180], color: 'slate', title: 'ในเครื่อง กับ ของจริง', cols: ['', 'เครื่องมิว', 'ของจริง'], rows: [['ผู้ใช้', '1', '3,000'], ['รายการยืม', '2', '40,000'], ['กดพร้อมกัน', 'ไม่มี', 'มี']], w: 320, what: 'เงื่อนไขตอนลองต่างจากตอนใช้งานจริง ตัวเลขเป็นตัวอย่าง' },
    list: { kind: 'table', at: [500, 200], color: 'violet', title: 'คำถามตอนรีวิว', cols: ['ถามว่า', 'ผล'], rows: [['ข้อมูลนี้ของใคร', '?'], ['ข้อมูลเยอะขึ้นไหวไหม', '?'], ['พังแล้วใครรู้', '?'], ['กดพร้อมกันได้ไหม', '?'], ['แพ็กเกจและเทสต์เชื่อได้ไหม', '?']], hot: [0, 1, 2, 3, 4], w: 370, what: 'ห้าคำถามที่จะใช้อ่านโค้ดชุดนี้' },
    loans: { kind: 'table', at: [530, 170], color: 'teal', title: 'ตารางการยืม', cols: ['เลขที่', 'ผู้ยืม', 'หนังสือ'], rows: [['81', 'ฝ้าย', 'ดาวตกกลางทุ่ง'], ['82', 'มิว', 'ป่าสนในฤดูฝน']], w: 320, what: 'ข้อมูลจริงในฐานข้อมูล แต่ละแถวมีเจ้าของ' },
    calls: { kind: 'bars', at: [510, 190], w: 380, color: 'rose', title: 'จำนวนคำถามต่อหนึ่งหน้า', max: 21, bars: [{ label: 'ถามในลูป', value: 21, text: '21', tone: 'rose' }, { label: 'ถามรวม', value: 1, text: '1', tone: 'teal' }], what: 'นับจำนวนครั้งที่ถามฐานข้อมูลเมื่อมี 20 แถว' },
    db: { kind: 'database', at: [560, 180], color: 'teal', label: 'ฐานข้อมูล', what: 'ที่เก็บข้อมูลการยืม' },
    time: { kind: 'lanes', at: [360, 220], w: 660, span: 100, lanes: [{ name: 'มิว', items: [{ at: 4, len: 26, text: 'อ่าน เหลือ 1', tone: 'amber' }, { at: 50, len: 26, text: 'ยืมสำเร็จ', tone: 'rose' }] }, { name: 'ฝ้าย', items: [{ at: 16, len: 26, text: 'อ่าน เหลือ 1', tone: 'amber' }, { at: 66, len: 26, text: 'ยืมสำเร็จ', tone: 'rose' }] }], label: 'เวลาเดินจากซ้ายไปขวา', what: 'ฝ้ายอ่านจำนวนก่อนที่มิวจะลดมัน ทั้งคู่จึงเห็นเลขเดียวกัน' },
    npm: { kind: 'code', at: [360, 200], color: 'rose', title: 'ค้นในคลังก่อนติดตั้ง', w: 560, lines: ['npm view thai-date-kit-demo', 'npm error code E404'], bad: [1], what: 'E404 แปลว่าคลังของ npm ไม่พบแพ็กเกจชื่อนี้ ชื่อนี้เป็นชื่อสมมติ' },
    found: { kind: 'table', at: [360, 440], color: 'teal', title: 'ถ้าค้นเจอ ดูต่ออีก 3 อย่าง', cols: ['ดูอะไร', 'เพื่อรู้ว่า'], rows: [['ผู้ดูแลและที่เก็บโค้ด', 'ใครรับผิดชอบ'], ['วันที่ออกรุ่นล่าสุด', 'ยังดูแลอยู่ไหม'], ['คำอธิบายและตัวอย่าง', 'ตรงกับงานไหม']], hot: [0, 1, 2], w: 540, what: 'การมีชื่ออยู่ในคลังไม่ได้แปลว่าเชื่อถือได้' },
    test: { kind: 'code', at: [360, 190], color: 'amber', title: 'เทสต์ที่ได้มา', w: 600, lines: ['db.loans.findOne = async () => loanOfMew', 'const got = await getLoan(82)', 'expect(got).toEqual(loanOfMew)'], hot: [0], what: 'บรรทัดแรกสั่งให้ฐานข้อมูลจำลองคืนรายการของมิวเสมอ' },
    verdict: { kind: 'table', at: [360, 430], color: 'rose', title: 'เทสต์เดียวกัน กับโค้ดสองแบบ', cols: ['โค้ดที่ทดสอบ', 'ผลเทสต์', 'ใช้จริง'], rows: [['มีบรรทัดเช็กเจ้าของ', 'ผ่าน', 'ถูก'], ['ลบบรรทัดนั้นออก', 'ผ่าน', 'เห็นของคนอื่น']], bad: [1], w: 600, what: 'เทสต์ให้ผลเหมือนกันทั้งสองแบบ จึงแยกถูกผิดไม่ได้' },
    big: { kind: 'card', at: [170, 210], color: 'rose', title: 'งานก้อนเดียว', w: 260, lines: ['แก้ 300 บรรทัด', '"ทำหน้าประวัติ"'], bad: [0], what: 'งานใหญ่ที่คนตรวจอ่านตามได้ยาก' },
    parts: { kind: 'table', at: [500, 390], color: 'teal', title: 'แบ่งเป็น 3 งาน', cols: ['งาน', 'บรรทัด', 'ลองแล้ว'], rows: [['ดึงรายการยืม', '100', 'สองบัญชี'], ['หน้าแสดงผล', '120', 'รายการว่าง'], ['ปุ่มยืม', '80', 'กดพร้อมกัน']], hot: [0, 1, 2], w: 370, what: 'แต่ละงานเล็กพอจะอ่านจบ และบอกว่าลองกรณีไหนแล้ว' },
  },
  steps: {
    'works-here': { show: ['page', 'env', 'code'], focus: ['page', 'env', 'code'], set: { env: { hot: [0, 1, 2] }, page: { label: 'แสดงถูกต้อง' } } },
    questions: { show: ['page', 'list', 'code'], focus: ['list', 'code'], set: { page: { at: [160, 200], w: 240 } } },
    'other-id': {
      show: ['page', 'loans', 'code'], focus: ['page', 'loans', 'code'], set: { page: { title: '/loans/81', lines: ['ล็อกอิน: มิว', 'ดาวตกกลางทุ่ง'], bad: [1] }, loans: { bad: [0] }, code: { bad: [2] } },
      wires: { leak: { from: 'loans.0', to: 'page.1', color: 'rose' } },
    },
    'owner-check': {
      like: 'other-id', set: { page: { lines: ['ล็อกอิน: มิว', '404 ไม่พบรายการ'], bad: [], hot: [1] }, loans: { bad: [], hot: [1], dim: [0] }, code: { title: 'โค้ดที่แก้แล้ว', lines: scoped, bad: [], hot: [2, 3] } },
      wires: { leak: false },
    },
    'loop-query': {
      show: ['page', 'calls', 'code'], focus: ['calls', 'code'],
      set: { page: { at: [160, 190], w: 240, lines: ['รายการยืม', '20 แถว'] }, code: { lines: ['const loans = await db.loans.list(userId)', 'for (const loan of loans) {', '  loan.book = await db.books.find(loan.bookId)', '}'], hot: [0], bad: [2] } },
      hud: [{ label: 'รอบแรก', value: '1 ครั้ง' }, { label: 'ในลูป', value: '20 ครั้ง', tone: 'bad' }],
    },
    'silent-catch': {
      show: ['page', 'db', 'code'], focus: ['page', 'db', 'code'],
      set: { page: { lines: ['ประวัติของมิว', 'ยังไม่เคยยืมหนังสือ'], bad: [1] }, db: { fault: true, sub: 'ล่ม' }, code: { lines: ['try {', '  return await db.loans.list(userId)', '} catch {', '  return []', '}'], bad: [3] } },
      wires: { a: { from: 'db', to: 'page', color: 'rose', dashed: true, flow: 'none', label: 'ไม่มีข้อมูลส่งมา' } },
    },
    'last-copy': {
      show: ['time', 'code'], focus: ['time', 'code'], set: { code: { at: [360, 450], w: 600, lines: ['const book = await db.books.find(5)', 'if (book.copies > 0) {', '  await db.books.update(5, { copies: book.copies - 1 })', '  await db.loans.add({ bookId: 5, userId })', '}'], bad: [0, 2] } },
      hud: [{ label: 'หนังสือมี', value: '1 เล่ม' }, { label: 'ยืมสำเร็จ', value: '2 คน', tone: 'bad' }],
    },
    'unknown-package': { show: ['npm', 'found'], focus: ['npm', 'found'], set: { npm: { at: [360, 170] } } },
    'weak-test': { show: ['test', 'verdict'], focus: ['test', 'verdict'] },
    'small-diff': { show: ['big', 'parts'], focus: ['big', 'parts'], wires: { split: { from: 'big', to: 'parts', color: 'teal', label: 'แบ่ง' } }, hud: [{ label: 'ก้อนเดียว', value: '300 บรรทัด', tone: 'bad' }, { label: 'ใหญ่สุดหลังแบ่ง', value: '120', tone: 'good' }] },
    recap: {
      show: ['list', 'code'], focus: ['list', 'code'],
      set: { list: { at: [360, 170], w: 620, title: 'คำถามตอนรีวิว', cols: ['ถามว่า', 'ลองอย่างไร'], rows: [['ข้อมูลนี้ของใคร', 'ใช้สองบัญชี'], ['ข้อมูลเยอะขึ้นไหวไหม', 'นับคำถามในลูป'], ['พังแล้วใครรู้', 'ปิดฐานข้อมูลดู'], ['กดพร้อมกันได้ไหม', 'ส่งสองคำขอพร้อมกัน'], ['แพ็กเกจและเทสต์เชื่อได้ไหม', 'ค้นคลัง ลบบรรทัดแล้วรันเทสต์']], hot: [] }, code: { at: [360, 450], title: 'โค้ดที่แก้แล้ว', lines: scoped, hot: [2, 3] } },
    },
  },
});
