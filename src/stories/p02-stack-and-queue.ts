import { defineStory } from '@/stage/types';

const three = [['ใส่ข้อความ'], ['เพิ่มแสง'], ['ตัดขอบ']];

export default defineStory({
  cast: {
    photo: { kind: 'screen', at: [180, 300], color: 'amber', title: 'แต่งรูปหน้าร้าน', lines: ['ตัดขอบแล้ว', 'สว่างขึ้น', 'ข้อความบังป้าย'], bad: [2], button: 'ย้อนกลับ', w: 260, what: 'โปรแกรมแต่งรูปที่แพรวใช้อยู่' },
    done: { kind: 'table', at: [530, 300], color: 'violet', title: 'สิ่งที่ทำไป บนสุดคือล่าสุด', cols: ['ขั้น'], rows: three, hot: [0], w: 280, what: 'กองที่จำทุกอย่างที่แพรวทำ ของใหม่วางไว้บนสุด' },
    back: { kind: 'table', at: [560, 460], color: 'teal', title: 'กองทำซ้ำ', cols: ['ขั้น'], rows: [['ใส่ข้อความ']], hot: [0], w: 240, what: 'สิ่งที่ถูกย้อน เก็บไว้เผื่อเปลี่ยนใจ' },
    code: { kind: 'code', at: [190, 300], color: 'blue', title: 'โค้ดของร้าน', lines: ['function order() {', '  price()', '}', 'function price() {', '  discount()', '}'], hot: [4], w: 280, what: 'ฟังก์ชันที่เรียกต่อกันเป็นทอด' },
    eak: { kind: 'person', at: [590, 190], color: 'rose', label: 'เอก', sub: 'สั่งคนแรก', what: 'ลูกค้าที่สั่งก่อนใคร' },
    maker: { kind: 'person', at: [140, 190], color: 'teal', label: 'คนชง', what: 'คนที่หยิบออเดอร์ไปทำทีละใบ' },
    pile: { kind: 'table', at: [360, 430], color: 'rose', title: 'ออเดอร์วางซ้อน บนสุดได้ทำก่อน', cols: ['ใคร', 'สั่งเมื่อ'], rows: [['ดา', '12:09'], ['บีม', '12:04'], ['เอก', '12:00']], hot: [0], bad: [2], w: 400, what: 'ใบใหม่ทับใบเก่าไปเรื่อยๆ' },
    line: { kind: 'cells', at: [360, 420], color: 'teal', cells: ['เอก', 'บีม', 'ดา', 'ใหม่'], cellW: 120, hot: [0], label: 'หัวแถวอยู่ซ้าย ใบใหม่ต่อทางขวา', what: 'ออเดอร์เรียงตามเวลาที่สั่ง' },
    moved: { kind: 'cells', at: [360, 440], color: 'emerald', cells: ['ว่าง', 'บีม', 'ดา', 'ใหม่'], cellW: 120, dim: [0], pointers: { 'หัวแถว': 1 }, label: '', what: 'ไม่มีใครขยับ เปลี่ยนแค่ตัวเลขที่บอกหัวแถว' },
    growth: { kind: 'table', at: [360, 440], color: 'rose', title: 'ใบที่ค้างอยู่', cols: ['ผ่านไป', 'เข้า', 'ออก', 'ค้าง', 'คนใหม่รอ'], rows: [['10 นาที', '50', '40', '10', '2.5 นาที'], ['30 นาที', '150', '120', '30', '7.5 นาที'], ['60 นาที', '300', '240', '60', '15 นาที']], bad: [2], w: 580, what: 'เข้านาทีละ 5 ใบ ออกนาทีละ 4 ใบ' },
    pick: { kind: 'table', at: [360, 440], color: 'violet', title: 'ชิ้นต่อไปคือชิ้นไหน', cols: ['ต้องการ', 'ใช้', 'ตัวอย่าง'], rows: [['ชิ้นที่เพิ่งมา', 'สแตก', 'ปุ่มย้อนกลับ'], ['ชิ้นที่รอนานสุด', 'คิว', 'ออเดอร์ร้าน'], ['ชิ้นที่ด่วนสุด', 'คิวลำดับความสำคัญ', 'ห้องฉุกเฉิน']], hot: [0, 1], w: 580, what: 'เลือกจากคำถามเดียว' },
  },
  steps: {
    oops: { show: ['photo', 'done'], focus: ['photo', 'done'] },
    pile: { show: ['photo', 'done'], focus: ['done'], wires: { p: { from: 'photo', to: 'done.0', color: 'violet', label: 'วางบนสุด' } } },
    undo: { show: ['photo', 'done'], focus: ['photo', 'done'], set: { photo: { lines: ['ตัดขอบแล้ว', 'แสงเดิม', 'ไม่มีข้อความ'], bad: [], hot: [1, 2] }, done: { rows: [['ตัดขอบ']], hot: [0] } }, hud: [{ label: 'กดย้อนกลับ', value: '2 ครั้ง' }] },
    redo: { show: ['photo', 'done', 'back'], focus: ['photo', 'done', 'back'], set: { photo: { lines: ['ตัดขอบแล้ว', 'สว่างขึ้น', 'ไม่มีข้อความ'], bad: [] }, done: { at: [560, 180], w: 240, title: 'สิ่งที่ทำไป', rows: [['เพิ่มแสง'], ['ตัดขอบ']] } }, wires: { m: { from: 'done', to: 'back', color: 'teal', label: 'ย้อนกลับ', flow: 'forward' } } },
    hidden: { show: ['code', 'done'], focus: ['code', 'done'], set: { done: { title: 'กำลังทำ บนสุดคือตัวปัจจุบัน', cols: ['ฟังก์ชัน'], rows: [['discount'], ['price รออยู่'], ['order รออยู่']], what: 'กองที่เครื่องใช้จำว่าต้องกลับไปทำอะไรต่อ' } }, wires: { c: { from: 'code.4', to: 'done.0', color: 'violet', label: 'เรียก' } } },
    wrong: { show: ['eak', 'maker', 'pile'], focus: ['eak', 'maker', 'pile'], wires: { t: { from: 'pile', to: 'maker', color: 'teal' } } },
    queue: { show: ['eak', 'maker', 'line'], focus: ['eak', 'maker', 'line'], set: { eak: { label: 'ลูกค้าใหม่', sub: 'ต่อท้าย', color: 'amber', what: 'คนที่เพิ่งสั่ง ได้ที่สุดท้ายของแถว' } }, wires: { o: { from: 'line.0', to: 'maker', color: 'teal', label: 'ออก' }, i: { from: 'eak', to: 'line.3', color: 'amber', label: 'เข้า' } } },
    shift: { show: ['line', 'moved'], focus: ['line', 'moved'], set: { line: { at: [360, 180], color: 'rose', cells: ['บีม', 'ดา', 'ใหม่', 'ว่าง'], hot: [], bad: [0, 1, 2], label: 'ทุกคนเลื่อนมาหนึ่งช่อง', what: 'เอกออกไปแล้ว คนที่เหลือต้องขยับทั้งหมด' } } },
    growing: { show: ['line', 'growth'], focus: ['line', 'growth'], set: { line: { at: [360, 180], label: 'แถวยาวขึ้นนาทีละหนึ่งใบ', cells: ['ค้าง', 'ค้าง', 'ค้าง', 'ใหม่'], hot: [3] } } },
    choose: { show: ['line', 'pick'], focus: ['line', 'pick'], set: { line: { at: [360, 180], cells: ['มาก่อน', '', '', 'มาหลัง'], hot: [0, 3], label: 'คิวหยิบด้านซ้าย สแตกหยิบด้านขวา' } } },
    recap: { like: 'choose' },
  },
});
