import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    page: { kind: 'screen', at: [200, 300], color: 'amber', title: 'จองคิวทำฟัน', lines: ['ชื่อ: นุ่น', 'เบอร์: 081…', 'ลิงก์: ติดต่อเรา'], button: 'จองคิว', w: 270, what: 'หน้าเว็บที่นุ่นพยายามใช้ด้วยคีย์บอร์ด' },
    tab: { kind: 'table', at: [540, 300], color: 'rose', title: 'กด Tab แล้วไปไหน', cols: ['ครั้งที่', 'หยุดที่'], rows: [['1', 'ช่องชื่อ'], ['2', 'ช่องเบอร์'], ['3', 'ลิงก์ติดต่อเรา'], ['-', 'ปุ่มจอง ไม่เคยถึง']], bad: [3], w: 280, what: 'ลำดับที่คีย์บอร์ดพาไป' },
    html: { kind: 'code', at: [360, 470], color: 'rose', title: 'โค้ดของปุ่ม', lines: ['<div class="btn" onclick="book()">', '  จองคิว', '</div>'], bad: [0], w: 420, what: 'โค้ดที่บอกเบราว์เซอร์ว่านี่คืออะไร' },
    list: { kind: 'table', at: [540, 200], color: 'violet', title: 'รายการที่โปรแกรมอ่านจอใช้', cols: ['เป็นอะไร', 'ชื่อ'], rows: [['ช่องกรอก', 'ชื่อ'], ['ช่องกรอก', 'เบอร์'], ['ข้อความ', 'จองคิว'], ['ลิงก์', 'ติดต่อเรา']], bad: [2], w: 290, what: 'หน้าเว็บในแบบที่ไม่มีภาพ มีแค่ชื่อและหน้าที่' },
    names: { kind: 'table', at: [530, 300], color: 'violet', title: 'โปรแกรมอ่านจอพูดว่า', cols: ['เห็นบนจอ', 'ไม่มีชื่อ', 'มีชื่อ'], rows: [['X', '"ปุ่ม"', '"ปิดหน้าต่าง ปุ่ม"'], ['ช่องว่างๆ', '"ช่องกรอก"', '"เบอร์โทร ช่องกรอก"']], w: 350, what: 'สิ่งที่คนฟังได้ยินจริง' },
    slots: { kind: 'cells', at: [360, 180], color: 'slate', cells: ['9:00', '10:00', '11:00', '13:00'], cellW: 120, ok: [0, 3], bad: [1, 2], label: 'บอกด้วยสีอย่างเดียว', what: 'ตารางคิวที่ต้องแยกสีให้ออกจึงจะรู้' },
    better: { kind: 'cells', at: [360, 420], color: 'teal', cells: ['9:00 ว่าง', '10:00 เต็ม', '11:00 เต็ม', '13:00 ว่าง'], cellW: 140, ok: [0, 3], bad: [1, 2], label: 'มีคำบอกด้วย', what: 'สีเหมือนเดิม แต่อ่านรู้โดยไม่ต้องดูสี' },
    ratio: { kind: 'bars', at: [360, 420], color: 'violet', title: 'ความต่างของสีตัวหนังสือกับพื้นขาว', w: 560, bars: [{ label: 'เทาจาง #aaaaaa', value: 2.3, text: '2.3 ต่อ 1 ไม่ผ่าน', tone: 'rose' }, { label: 'เทาเข้ม #595959', value: 7, text: '7 ต่อ 1 ผ่าน', tone: 'teal' }], what: 'ตัวหนังสือปกติต้องได้อย่างน้อย 4.5' },
    check: { kind: 'table', at: [540, 300], color: 'teal', title: 'หนึ่งนาที ไม่ใช้เมาส์', cols: ['ลองทำ', 'ควรเห็น'], rows: [['กด Tab ไล่ทั้งหน้า', 'ถึงทุกปุ่ม'], ['มองหากรอบ', 'รู้ว่าอยู่ไหน'], ['กด Enter', 'จองสำเร็จ'], ['ขยาย 200%', 'อ่านได้ครบ']], w: 310, what: 'สี่อย่างที่ลองเองได้เลย' },
  },
  steps: {
    stuck: { show: ['page', 'tab'], focus: ['page', 'tab'] },
    'looks-like': { show: ['page', 'html'], focus: ['page', 'html'], set: { page: { at: [360, 190] } } },
    'two-views': { show: ['page', 'list', 'html'], focus: ['page', 'list', 'html'], set: { page: { at: [180, 190] } }, wires: { a: { from: 'html', to: 'page', color: 'amber' }, b: { from: 'html', to: 'list', color: 'violet' } } },
    'real-button': { show: ['page', 'list', 'html'], focus: ['page', 'list', 'html'], set: { page: { at: [180, 190] }, list: { rows: [['ช่องกรอก', 'ชื่อ'], ['ช่องกรอก', 'เบอร์'], ['ปุ่ม', 'จองคิว'], ['ลิงก์', 'ติดต่อเรา']], bad: [], hot: [2] }, html: { color: 'teal', lines: ['<button onclick="book()">', '  จองคิว', '</button>'], bad: [], hot: [0] } }, wires: { a: { from: 'html', to: 'page', color: 'amber' }, b: { from: 'html', to: 'list', color: 'teal' } } },
    'where-am-i': { show: ['page', 'tab'], focus: ['page', 'tab'], set: { page: { hot: [1] }, tab: { color: 'violet', title: 'กรอบบอกว่าอยู่ตรงไหน', cols: ['กรอบ', 'นุ่นรู้ไหม'], rows: [['ลบทิ้ง', 'ไม่รู้ ต้องเดา'], ['เห็นชัด', 'รู้ว่าอยู่ช่องเบอร์']], bad: [0], hot: [1], what: 'เทียบสองแบบเมื่อใช้คีย์บอร์ด' } } },
    name: { show: ['page', 'names'], focus: ['page', 'names'], set: { page: { at: [170, 300], w: 230, title: 'หน้าต่างจองคิว', lines: ['X', '[            ]'], hot: [0, 1] } } },
    'color-only': { show: ['slots', 'better'], focus: ['slots', 'better'] },
    contrast: { show: ['page', 'ratio'], focus: ['page', 'ratio'], set: { page: { at: [360, 170], lines: ['โปรดมาก่อนเวลา 10 นาที'], title: 'ข้อความสำคัญ', hot: [0] } } },
    'tell-error': { show: ['page', 'tab'], focus: ['page', 'tab'], set: { page: { lines: ['ชื่อ: นุ่น', 'เบอร์: 081', 'เบอร์ต้องมี 10 หลัก'], bad: [1, 2] }, tab: { color: 'teal', title: 'เมื่อกรอกผิด', cols: ['ทำ', 'เพื่อให้'], rows: [['เขียนว่าผิดอะไร', 'แก้ถูกตั้งแต่ครั้งแรก'], ['ผูกกับช่องนั้น', 'คนฟังได้ยินด้วย'], ['พาไปช่องที่ผิด', 'ไม่ต้องเลื่อนหา']], bad: [], hot: [0], w: 320, what: 'สามอย่างที่ช่วยให้แก้ได้เอง' } } },
    'try-it': { show: ['page', 'check'], focus: ['page', 'check'] },
    recap: { like: 'real-button' },
  },
});
