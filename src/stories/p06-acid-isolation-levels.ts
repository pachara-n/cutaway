import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    code: { kind: 'code', at: [200, 200], color: 'amber', title: 'โอน 300 บาท', lines: ['UPDATE … balance - 300  -- นิด', 'UPDATE … balance + 300  -- ปอ'], what: 'คำสั่งที่แอปส่งให้ฐานข้อมูล' },
    acc: { kind: 'table', at: [500, 430], color: 'slate', title: 'accounts', cols: ['ชื่อ', 'ก่อน', 'หลัง'], rows: [['นิด', '1000', '700'], ['ปอ', '200', '200']], w: 340, what: 'ตารางบัญชี เก็บยอดเงินของแต่ละคน' },
    server: { kind: 'server', at: [590, 180], color: 'blue', label: 'แอป', what: 'โปรแกรมที่ส่งคำสั่งทีละบรรทัด' },
    db: { kind: 'database', at: [590, 190], color: 'blue', label: 'ฐานข้อมูล', what: 'ที่เก็บตารางบัญชี' },
    wal: { kind: 'table', at: [210, 200], color: 'violet', title: 'สมุดบันทึกบนดิสก์', cols: ['ลำดับ', 'จดว่า'], rows: [['1', 'นิด 1000 → 700'], ['2', 'ปอ 200 → 500'], ['3', 'COMMIT']], hot: [2], w: 320, what: 'บันทึกการเปลี่ยนแปลง เขียนลงดิสก์ก่อนตอบว่าสำเร็จ' },
    time: {
      kind: 'lanes', at: [360, 210], color: 'slate', w: 660, span: 12, label: 'เวลาเดินจากซ้ายไปขวา',
      lanes: [{ name: 'งาน 1', items: [{ at: 0, len: 3, text: 'อ่าน 1000', tone: 'blue' }, { at: 4, len: 3, text: 'เขียน 200', tone: 'amber' }] }, { name: 'งาน 2', items: [{ at: 1, len: 3, text: 'อ่าน 1000', tone: 'blue' }, { at: 8, len: 3, text: 'เขียน 200', tone: 'rose' }] }],
      what: 'สองงานที่เกิดในช่วงเวลาเดียวกัน',
    },
    sum: { kind: 'table', at: [360, 440], color: 'rose', title: 'บัญชีของนิด', cols: ['รายการ', 'บาท'], rows: [['ยอดเริ่มต้น', '1000'], ['จ่ายเงินออกไปแล้ว', '1600'], ['ยอดในตาราง', '200']], bad: [1], w: 380, what: 'ตัวเลขที่ไม่ลงตัว ยอด 1000 จ่ายออกได้ไม่ควรเกิน 1000' },
    level: { kind: 'card', at: [360, 440], color: 'blue', title: 'Read Committed', lines: ['ค่าเริ่มต้นของ PostgreSQL', 'ทุกคำสั่งเห็นค่าที่ COMMIT ล่าสุด'], hot: [1], w: 380, what: 'ระดับการแยกที่กำหนดว่างานหนึ่งเห็นงานอื่นแค่ไหน' },
    compare: { kind: 'table', at: [360, 440], color: 'violet', title: 'งาน 2 เขียน 200 ทับ ที่ระดับ Repeatable Read', cols: ['ฐานข้อมูล', 'เกิดอะไรขึ้น'], rows: [['MySQL (InnoDB)', 'เขียนได้ ทับของงาน 1'], ['PostgreSQL', 'error ให้เริ่มงานใหม่']], bad: [0], hot: [1], w: 480, what: 'ระดับชื่อเดียวกัน แต่สองฐานข้อมูลทำต่างกัน' },
    seats: { kind: 'table', at: [500, 430], color: 'slate', title: 'seats', cols: ['ที่นั่ง', 'ผู้จอง'], rows: [['A4', 'ก้อย'], ['A5', 'เมย์'], ['A6', 'NULL']], hot: [1], w: 300, what: 'ตารางที่นั่ง ช่องผู้จองว่างแปลว่ายังจองได้' },
  },
  steps: {
    'half-transfer': {
      show: ['code', 'server', 'acc'], focus: ['code', 'server', 'acc'], set: { code: { hot: [0], bad: [1] }, server: { fault: true, badge: 'ดับกลางทาง' }, acc: { bad: [1] } },
      wires: { w1: { from: 'code.0', to: 'server', color: 'amber' }, w2: { from: 'server', to: 'acc', color: 'rose', bad: true } },
      hud: [{ label: 'เงินรวมก่อน', value: '1,200' }, { label: 'ตอนนี้', value: '900', tone: 'bad' }],
    },
    transaction: {
      show: ['code', 'server', 'acc'], focus: ['code', 'server', 'acc'],
      set: { code: { lines: ['BEGIN', 'UPDATE … balance - 300  -- นิด', 'UPDATE … balance + 300  -- ปอ', 'COMMIT'], hot: [0, 3] }, server: { fault: true, badge: 'ดับกลางทาง' }, acc: { rows: [['นิด', '1000', '1000'], ['ปอ', '200', '200']], hot: [0, 1], color: 'teal' } },
      wires: { w1: { from: 'code', to: 'server', color: 'amber' }, back: { from: 'server', to: 'acc', color: 'teal', label: 'ยกเลิกทั้งชุด' } },
      hud: [{ label: 'เงินรวม', value: '1,200 เท่าเดิม', tone: 'good' }],
    },
    rules: {
      show: ['code', 'db', 'acc'], focus: ['code', 'db', 'acc'],
      set: { code: { title: 'โอน 1,500 บาท', lines: ['CHECK (balance >= 0)', 'UPDATE … balance - 1500', 'ERROR: violates check'], hot: [0], bad: [2], w: 300 }, acc: { rows: [['นิด', '1000', '1000'], ['ปอ', '200', '200']] } },
      wires: { w1: { from: 'code.1', to: 'db', color: 'rose', bad: true }, keep: { from: 'db', to: 'acc', color: 'teal', label: 'ไม่เปลี่ยน' } },
      hud: [{ label: 'ยอดจะเป็น', value: '-500 จึงไม่ผ่าน', tone: 'warn' }],
    },
    durable: {
      show: ['wal', 'db', 'acc'], focus: ['wal', 'db', 'acc'],
      set: { acc: { cols: ['ชื่อ', 'ก่อนไฟดับ', 'เปิดใหม่'], rows: [['นิด', '700', '700'], ['ปอ', '500', '500']], hot: [0, 1], color: 'teal', w: 360 }, db: { badge: 'เปิดเครื่องใหม่', badgeTone: 'emerald' } },
      wires: { r: { from: 'wal', to: 'db', color: 'violet', label: 'อ่านบันทึก' }, k: { from: 'db', to: 'acc', color: 'teal' } },
      hud: [{ label: 'ข้อมูลที่ COMMIT แล้ว', value: 'อยู่ครบ', tone: 'good' }],
    },
    'lost-update': {
      show: ['time', 'sum'], focus: ['time', 'sum'],
      hud: [{ label: 'ถอนได้รวม', value: '1,600', tone: 'bad' }, { label: 'ยอดที่เหลือ', value: '200', tone: 'warn' }],
    },
    'read-committed': {
      show: ['time', 'level'], focus: ['time', 'level'],
      set: { time: { lanes: [{ name: 'งาน 1', items: [{ at: 3, len: 3, text: 'เขียน 200', tone: 'amber' }, { at: 6, len: 2.4, text: 'COMMIT', tone: 'emerald' }] }, { name: 'งาน 2', items: [{ at: 0, len: 3, text: 'อ่าน 1000', tone: 'blue' }, { at: 9, len: 3, text: 'อ่าน 200', tone: 'violet' }] }] } },
      hud: [{ label: 'อ่านครั้งแรก', value: '1,000' }, { label: 'ครั้งที่สอง', value: '200', tone: 'warn' }],
    },
    'repeatable-read': {
      like: 'read-committed',
      set: {
        time: { lanes: [{ name: 'งาน 1', items: [{ at: 3, len: 3, text: 'เขียน 200', tone: 'amber' }, { at: 6, len: 2.4, text: 'COMMIT', tone: 'emerald' }] }, { name: 'งาน 2', items: [{ at: 0, len: 3, text: 'อ่าน 1000', tone: 'blue' }, { at: 9, len: 3, text: 'อ่าน 1000', tone: 'blue' }] }] },
        level: { title: 'Repeatable Read', lines: ['ค่าเริ่มต้นของ MySQL (InnoDB)', 'SELECT เห็นภาพจากการอ่านครั้งแรก'] },
      },
      hud: [{ label: 'อ่านครั้งแรก', value: '1,000' }, { label: 'ครั้งที่สอง', value: '1,000', tone: 'good' }],
    },
    'still-lost': { like: 'lost-update', show: ['time', 'compare'], focus: ['time', 'compare'], hud: [{ label: 'ระดับ', value: 'Repeatable Read' }] },
    'atomic-update': {
      show: ['time', 'code'], focus: ['time', 'code'],
      set: {
        time: { lanes: [{ name: 'งาน 1', items: [{ at: 0, len: 4, text: 'หัก 800 ได้', tone: 'teal' }] }, { name: 'งาน 2', items: [{ at: 1, len: 3, text: 'รอ', tone: 'slate' }, { at: 4, len: 6, text: 'เช็กยอด 200 แก้ 0 แถว', tone: 'amber' }] }] },
        code: { at: [360, 440], title: 'เช็กและหักพร้อมกัน', color: 'teal', lines: ['UPDATE accounts', 'SET balance = balance - 800', "WHERE name = 'นิด'", '  AND balance >= 800'], hot: [1, 3], w: 400 },
      },
      hud: [{ label: 'ถอนได้รวม', value: '800', tone: 'good' }, { label: 'ยอดที่เหลือ', value: '200', tone: 'good' }],
    },
    'for-update': {
      show: ['time', 'code'], focus: ['time', 'code'],
      set: {
        time: { lanes: [{ name: 'งาน 1', items: [{ at: 0, len: 2.4, text: 'จองแถว', tone: 'violet' }, { at: 2.4, len: 1.8, text: 'ตรวจ', tone: 'blue' }, { at: 4.2, len: 2.4, text: 'COMMIT', tone: 'emerald' }] }, { name: 'งาน 2', items: [{ at: 1, len: 5.6, text: 'รอแถวเดียวกัน', tone: 'slate' }, { at: 6.6, len: 3.4, text: 'อ่านได้ 200', tone: 'blue' }] }] },
        code: { at: [360, 440], title: 'อ่านพร้อมจองแถว', color: 'violet', lines: ['BEGIN', "SELECT … WHERE name = 'นิด' FOR UPDATE", '-- ตรวจวงเงิน ตรวจสถานะบัญชี', 'UPDATE …', 'COMMIT'], hot: [1], w: 400 },
      },
      hud: [{ label: 'งาน 2 เห็นยอด', value: '200', tone: 'good' }],
    },
    seat: {
      show: ['time', 'code', 'seats'], focus: ['time', 'code', 'seats'],
      set: {
        time: { at: [360, 180], lanes: [{ name: 'เมย์', items: [{ at: 0, len: 4, text: 'จอง แก้ 1 แถว', tone: 'teal' }] }, { name: 'บาส', items: [{ at: 1, len: 3, text: 'รอ', tone: 'slate' }, { at: 4, len: 4, text: 'จอง แก้ 0 แถว', tone: 'amber' }] }] },
        code: { at: [185, 430], title: 'คำสั่งของแต่ละคน', color: 'teal', lines: ['UPDATE seats', 'SET booked_by = …', "WHERE seat = 'A5'", '  AND booked_by IS NULL'], hot: [3] }, seats: { at: [540, 430] },
      },
      wires: { w: { from: 'code.3', to: 'seats.1', color: 'teal' } },
      hud: [{ label: 'คนกดจอง', value: '2 คน' }, { label: 'ได้ที่นั่ง', value: '1 คน', tone: 'good' }],
    },
    recap: {
      show: ['time', 'code'], focus: ['time', 'code'],
      set: {
        time: { lanes: [{ name: 'งาน 1', items: [{ at: 0, len: 4, text: 'หัก 800 ได้', tone: 'teal' }] }, { name: 'งาน 2', items: [{ at: 1, len: 3, text: 'รอ', tone: 'slate' }, { at: 4, len: 6, text: 'เงินไม่พอ แก้ 0 แถว', tone: 'amber' }] }] },
        code: { at: [360, 440], title: 'ทำครบทั้งชุด และเช็กในคำสั่งเดียว', color: 'teal', lines: ['BEGIN', 'UPDATE … WHERE balance >= 800', '-- แก้ 0 แถว: ROLLBACK แล้วหยุด', 'INSERT INTO withdrawals …', 'COMMIT'], hot: [0, 1, 4], w: 400 },
      },
      hud: [{ label: 'ยอดเริ่มต้น', value: '1,000' }, { label: 'ยอดที่เหลือ', value: '200', tone: 'good' }],
    },
  },
});
