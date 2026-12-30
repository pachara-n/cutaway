import { defineStory } from '@/stage/types';

const two = ['กระถางดินเผา ฿120', 'บัวรดน้ำ ฿180'];

export default defineStory({
  cast: {
    head: { kind: 'screen', at: [180, 190], color: 'amber', title: 'หัวเว็บ', lines: ['ร้านต้นไม้', 'ตะกร้า 3'], bad: [1], w: 230, what: 'แถบบนสุดของเว็บ แสดงจำนวนของในตะกร้า' },
    cart: { kind: 'screen', at: [540, 200], color: 'amber', title: 'หน้าตะกร้า', lines: two, button: 'จ่ายเงิน', w: 250, what: 'รายการที่ปลากำลังจะซื้อ เพิ่งลบออกไปหนึ่งชิ้น' },
    kinds: { kind: 'table', at: [360, 440], color: 'violet', title: 'จอต้องจำไหม', cols: ['เรื่อง', 'เปลี่ยนระหว่างใช้', 'ต้องจำ'], rows: [['ชื่อร้าน', 'ไม่', 'ไม่'], ['ของในตะกร้า', 'เปลี่ยน', 'จำ'], ['ข้อความที่พิมพ์', 'เปลี่ยน', 'จำ']], hot: [1, 2], w: 460, what: 'เฉพาะเรื่องที่เปลี่ยนได้เท่านั้นที่เป็น state' },
    memA: { kind: 'card', at: [180, 440], color: 'rose', title: 'หัวเว็บจำไว้เอง', lines: ['จำนวน = 3'], bad: [0], w: 220, what: 'เลขที่จดไว้ตอนหยิบของใส่ตะกร้า ไม่มีใครมาแก้ให้' },
    memB: { kind: 'card', at: [540, 440], color: 'teal', title: 'หน้าตะกร้าจำไว้เอง', lines: ['กระถาง, บัวรดน้ำ'], w: 240, what: 'รายการที่ถูกแก้แล้วตอนปลากดลบ' },
    owner: { kind: 'card', at: [360, 440], color: 'teal', title: 'รายการตะกร้า มีชุดเดียว', lines: ['กระถางดินเผา 120', 'บัวรดน้ำ 180'], w: 270, what: 'เจ้าของเพียงคนเดียวของเรื่องนี้ ทุกส่วนรับข้อมูลไปจากที่นี่' },
    calc: { kind: 'table', at: [500, 440], color: 'violet', title: 'คิดใหม่ทุกครั้งที่วาด', cols: ['ค่า', 'คิดจาก', 'ได้'], rows: [['จำนวน', 'นับรายการ', '2'], ['ราคารวม', '120 + 180', '300']], w: 350, what: 'ค่าที่ได้จากรายการเสมอ จึงไม่ต้องจดแยก' },
    homes: { kind: 'table', at: [360, 310], color: 'violet', title: 'ที่อยู่ของ state', cols: ['ที่อยู่', 'เหมาะกับ', 'หายเมื่อ'], rows: [['ในชิ้นส่วนนั้น', 'เมนูเปิดหรือปิด', 'ปิดส่วนนั้น'], ['จุดร่วม', 'ตะกร้า', 'รีเฟรช'], ['ที่อยู่เว็บ', 'ตัวกรอง หน้าที่เท่าไร', 'เปลี่ยนลิงก์'], ['เซิร์ฟเวอร์', 'ออเดอร์', 'ถูกลบจริง']], w: 580, what: 'ยิ่งลงล่าง ยิ่งมีคนเห็นร่วมกันมากและอยู่นานขึ้น' },
    mom: { kind: 'screen', at: [530, 440], color: 'teal', title: '/pots?type=clay&max=200', lines: ['กระถางดินเผา ฿120', 'กระถางดินเผา ฿190'], w: 290, label: 'เครื่องของแม่', what: 'เปิดลิงก์เดียวกันแล้วได้หน้าเดียวกัน' },
    server: { kind: 'server', at: [560, 210], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'ที่ที่ตัวจริงอยู่' },
    stock: { kind: 'table', at: [500, 440], color: 'teal', title: 'จำนวนจริง 10:30', cols: ['สินค้า', 'เหลือ'], rows: [['กระถางดินเผา', '0'], ['บัวรดน้ำ', '7']], hot: [0], w: 300, what: 'คนอื่นซื้อไปหมดแล้วระหว่างที่ปลาเปิดหน้าทิ้งไว้' },
    high: { kind: 'tree', at: [190, 300], color: 'rose', root: { id: 'app', text: 'แอป', kids: [{ id: 's', text: 'ค้นหา' }, { id: 'l', text: 'สินค้า' }, { id: 'c', text: 'ตะกร้า' }] }, bad: ['app', 's', 'l', 'c'], label: 'จำไว้บนสุด', what: 'พิมพ์หนึ่งตัว ทุกส่วนอาจต้องคิดใหม่ตาม' },
    near: { kind: 'tree', at: [530, 300], color: 'teal', root: { id: 'app', text: 'แอป', kids: [{ id: 's', text: 'ค้นหา' }, { id: 'l', text: 'สินค้า' }, { id: 'c', text: 'ตะกร้า' }] }, hot: ['s'], label: 'จำไว้ในช่องค้นหา', what: 'พิมพ์แล้วเปลี่ยนเฉพาะช่องค้นหา' },
    flags: { kind: 'table', at: [190, 440], color: 'rose', title: 'จำแยกสองเรื่อง', cols: ['กำลังส่ง', 'พลาด', 'แปลว่า'], rows: [['ใช่', 'ไม่', 'รออยู่'], ['ไม่', 'ใช่', 'ไม่สำเร็จ'], ['ใช่', 'ใช่', 'เป็นไปไม่ได้']], bad: [2], w: 310, what: 'สองช่องจับคู่กันได้ รวมถึงคู่ที่ไม่ควรมีอยู่จริง' },
    status: { kind: 'card', at: [545, 440], color: 'teal', title: 'จำเป็นสถานะเดียว', lines: ['รอกด', 'กำลังส่ง', 'สำเร็จ', 'ไม่สำเร็จ'], hot: [3], w: 230, what: 'เลือกได้ทีละอย่าง จึงขัดกันเองไม่ได้' },
    memory: { kind: 'card', at: [180, 440], color: 'rose', title: 'ในหน่วยความจำ', lines: ['ว่างเปล่า'], bad: [0], w: 220, what: 'เริ่มใหม่ทุกครั้งที่โหลดหน้า' },
    kept: { kind: 'card', at: [540, 440], color: 'teal', title: 'เก็บไว้ในเบราว์เซอร์', lines: two, w: 250, what: 'อยู่ต่อหลังรีเฟรช แต่อยู่แค่ในเครื่องนี้' },
  },
  wires: {
    down1: { from: 'owner', to: 'head', color: 'teal' },
    down2: { from: 'owner', to: 'cart', color: 'teal', flip: false },
  },
  steps: {
    mismatch: { show: ['head', 'cart'], focus: ['head', 'cart'], set: { head: { at: [180, 300] }, cart: { at: [540, 310] } }, hud: [{ label: 'หัวเว็บ', value: '3', tone: 'bad' }, { label: 'ในตะกร้า', value: '2' }] },
    'what-is-state': { show: ['head', 'cart', 'kinds'], focus: ['head', 'cart', 'kinds'], set: { head: { bad: [], hot: [1] } } },
    'two-copies': { show: ['head', 'cart', 'memA', 'memB'], focus: ['head', 'cart', 'memA', 'memB'], wires: { a: { from: 'memA', to: 'head', color: 'rose' }, b: { from: 'memB', to: 'cart', color: 'teal' } } },
    'one-owner': { show: ['head', 'cart', 'owner'], focus: ['head', 'cart', 'owner'], set: { head: { lines: ['ร้านต้นไม้', 'ตะกร้า 2'], bad: [], hot: [1] } }, wires: { down1: true, down2: true } },
    derive: { show: ['head', 'owner', 'calc'], focus: ['head', 'owner', 'calc'], set: { head: { at: [500, 180], lines: ['ร้านต้นไม้', 'ตะกร้า 2 · ฿300'], bad: [], hot: [1] }, owner: { at: [170, 300], w: 230, title: 'รายการ (จำไว้)' } }, wires: { a: { from: 'owner', to: 'calc', color: 'violet' }, b: { from: 'calc', to: 'head', color: 'teal' } } },
    'one-status': { show: ['head', 'flags', 'status'], focus: ['head', 'flags', 'status'], set: { head: { at: [360, 180], w: 270, title: 'สั่งซื้อ', lines: ['กำลังส่ง…', 'ส่งไม่สำเร็จ'], bad: [0, 1], what: 'ข้อความสองอย่างที่ขัดกันขึ้นมาพร้อมกัน' } }, wires: { a: { from: 'flags', to: 'head', color: 'rose' } } },
    homes: { show: ['head', 'homes'], focus: ['head', 'homes'], set: { head: { at: [360, 140], lines: ['ร้านต้นไม้', 'ตะกร้า 2 · ฿300'], bad: [], hot: [1] }, homes: { at: [360, 420], hot: [1] } } },
    'in-url': { show: ['head', 'mom'], focus: ['head', 'mom'], set: { head: { at: [190, 190], w: 290, title: '/pots?type=clay&max=200', lines: ['กระถางดินเผา ฿120', 'กระถางดินเผา ฿190'], bad: [], label: 'เครื่องของปลา', what: 'ตัวกรองถูกเขียนไว้ในที่อยู่เว็บ' } }, wires: { send: { from: 'head', to: 'mom', color: 'amber', label: 'ส่งลิงก์' } } },
    survive: { show: ['head', 'cart', 'memory', 'kept'], focus: ['head', 'cart', 'memory', 'kept'], set: { head: { at: [180, 200], w: 240, title: 'รีเฟรชแล้ว', lines: ['ตะกร้าว่าง'], bad: [0], label: 'จำในหน้าเว็บ', what: 'หน้าโหลดใหม่ ของที่จำไว้หายไปด้วย' }, cart: { at: [540, 200], title: 'รีเฟรชแล้ว', button: '', label: 'เก็บในเบราว์เซอร์ด้วย', what: 'หน้าโหลดใหม่ แล้วอ่านรายการที่เก็บไว้กลับมา' } }, wires: { a: { from: 'memory', to: 'head', color: 'rose' }, b: { from: 'kept', to: 'cart', color: 'teal' } } },
    'server-copy': { show: ['head', 'server', 'stock'], focus: ['head', 'server', 'stock'], set: { head: { at: [180, 220], w: 240, title: 'หน้าที่เปิดทิ้งไว้', lines: ['กระถางดินเผา', 'เหลือ 5 ใบ'], bad: [1], label: 'โหลดเมื่อ 10:00', what: 'สำเนาที่โหลดมาเมื่อครึ่งชั่วโมงก่อน' } }, wires: { t: { from: 'server', to: 'stock', color: 'teal', flow: 'none' }, r: { from: 'server', to: 'head', color: 'slate', dashed: true, label: 'ยังไม่ได้โหลดใหม่', flow: 'none' } } },
    optimistic: { show: ['head', 'server', 'cart'], focus: ['head', 'server', 'cart'], set: { head: { at: [170, 190], w: 240, title: 'ทันทีที่กด', lines: ['กระถางดินเผา', '♥ ถูกใจแล้ว'], bad: [], hot: [1], what: 'จอเปลี่ยนก่อน โดยเดาว่าจะสำเร็จ' }, cart: { at: [170, 440], w: 240, title: 'ถ้าไม่สำเร็จ', lines: ['กระถางดินเผา', '♡ ลองใหม่อีกครั้ง'], button: '', bad: [1], what: 'จอกลับเป็นแบบเดิม และบอกว่าไม่สำเร็จ' }, server: { at: [570, 310] } }, wires: { ask: { from: 'head', to: 'server', color: 'amber', label: 'ส่งตามไป' }, no: { from: 'server', to: 'cart', color: 'rose', label: 'ไม่สำเร็จ' } } },
    'too-high': { show: ['high', 'near'], focus: ['high', 'near'] },
    recap: { like: 'one-owner' },
  },
});
