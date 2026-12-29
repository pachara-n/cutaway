import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    code: { kind: 'code', at: [200, 150], color: 'blue', title: 'JavaScript', w: 300, lines: ['let price = 500', 'const cart = { total: 500 }', 'addTax(price)', 'discount(cart)'], what: 'โค้ดที่กำลังทำงาน บรรทัดที่สว่างคือบรรทัดปัจจุบัน' },
    after: { kind: 'table', at: [500, 420], color: 'slate', title: 'ค่าข้างนอกฟังก์ชัน', w: 320, cols: ['ตัวแปร', 'ก่อน', 'หลัง'], rows: [['price', '500', '500'], ['cart.total', '500', '400']], what: 'ค่าของตัวแปรก่อนและหลังเรียกฟังก์ชัน' },
    stack: { kind: 'table', at: [200, 420], color: 'violet', title: 'สแตก (บนสุดคือตัวที่ทำงานอยู่)', w: 300, cols: ['ฟังก์ชัน', 'ตัวแปร'], rows: [['main', 'cart = กล่อง A']], what: 'ที่เก็บตัวแปรของฟังก์ชันที่กำลังทำงาน ซ้อนกันเป็นชั้น' },
    boxA: { kind: 'card', at: [570, 430], color: 'teal', title: 'กล่อง A', w: 180, lines: ['total: 500'], label: 'ฮีป', what: 'ตะกร้าตัวจริงที่อยู่ในฮีป' },
    boxB: { kind: 'card', at: [570, 200], color: 'teal', title: 'กล่อง B', w: 180, lines: ['total: 0'], label: 'ฮีป', what: 'Object อีกก้อนที่สร้างขึ้นใหม่' },
    items: { kind: 'cells', at: [180, 370], color: 'amber', cellW: 90, cells: ['กาแฟ', 'เค้ก', '+ ชา'], label: 'items ก้อนเดียว', what: 'รายการสินค้าที่ทั้งสองตะกร้าชี้มาหา' },
    cleaner: { kind: 'robot', at: [320, 200], color: 'emerald', label: 'ตัวเก็บขยะ', what: 'ส่วนของภาษาที่คอยคืนพื้นที่ของข้อมูลที่ไม่มีใครไปถึงแล้ว' },
    error: { kind: 'card', at: [540, 200], color: 'rose', title: 'RangeError', lines: ['Maximum call stack', 'size exceeded'], bad: [0, 1], what: 'ข้อผิดพลาดที่ JavaScript แจ้งเมื่อสแตกเต็ม' },
  },
  wires: {
    run: { from: 'code', to: 'after', color: 'slate', label: 'รันเสร็จ' },
    mainA: { from: 'stack.0', to: 'boxA', color: 'teal' },
    fnA: { from: 'stack.0', to: 'boxA', color: 'amber' },
  },
  steps: {
    mystery: { show: ['code', 'after'], set: { code: { hot: [2, 3] }, after: { hot: [0], bad: [1] } }, wires: { run: true } },
    'two-places': {
      show: ['code', 'stack', 'boxA'], focus: ['stack', 'boxA'],
      set: { code: { hot: [0, 1] }, stack: { title: 'สแตก (โต๊ะทำงาน)', rows: [['main', 'price = 500'], ['main', 'cart = กล่อง A']] }, boxA: { at: [570, 260], label: 'ฮีป (โกดัง)' } },
      wires: { mainA: { from: 'stack.1' } },
    },
    frames: {
      show: ['code', 'stack'], set: {
        code: { title: 'กำลังทำงานใน addTax', at: [185, 170], lines: ['function checkout(cart) {', '  addTax(500)', '}', 'function addTax(price) {', '  price = 535', '}'], hot: [3] },
        stack: { at: [530, 430], rows: [['addTax', 'price = 500'], ['checkout', 'cart = กล่อง A'], ['main', 'cart = กล่อง A']], hot: [0] },
      },
      wires: { call: { from: 'code.1', to: 'stack.0', color: 'amber', label: 'วางเพิ่ม', labelT: 0.62 } },
      hud: [],
    },
    pop: {
      like: 'frames',
      set: { code: { title: 'กลับมาที่ checkout', hot: [2] }, stack: { rows: [['checkout', 'cart = กล่อง A'], ['main', 'cart = กล่อง A']], hot: [0] } },
      wires: { call: { from: 'stack.0', to: 'code.2', label: 'กลับมาทำต่อ', color: 'teal', labelT: 0.36 } },
    },
    address: {
      show: ['code', 'stack', 'boxA'], focus: ['stack', 'boxA'],
      set: { code: { lines: ['const cart = { total: 500 }'], hot: [0], at: [200, 130] }, stack: { at: [200, 400], rows: [['main', 'cart = กล่อง A']], hot: [0] }, boxA: { at: [570, 260] } },
      wires: { mainA: { label: 'ชี้ไปหา' } },
    },
    mutate: {
      show: ['code', 'stack', 'boxA'], focus: ['code', 'stack', 'boxA'],
      set: {
        code: { lines: ['function discount(c) {', '  c.total = 400', '}'], hot: [1], at: [200, 140] },
        stack: { at: [200, 400], rows: [['discount', 'c = กล่อง A'], ['main', 'cart = กล่อง A']], hot: [0] },
        boxA: { at: [570, 260], lines: ['total: 400'], hot: [0] },
      },
      wires: { fnA: { to: 'boxA.0' }, mainA: { from: 'stack.1', to: 'boxA' } },
      hud: [],
    },
    reassign: {
      show: ['code', 'stack', 'boxA', 'boxB'], focus: ['code', 'stack', 'boxA', 'boxB'],
      set: {
        code: { lines: ['function reset(c) {', '  c = { total: 0 }', '}'], hot: [1], at: [200, 140] },
        stack: { at: [200, 360], rows: [['reset', 'c = กล่อง B'], ['main', 'cart = กล่อง A']], hot: [0] },
        boxA: { at: [570, 460] }, boxB: { hot: [0] },
      },
      wires: { mainA: { from: 'stack.1', to: 'boxA' }, fnB: { from: 'stack.0', to: 'boxB', color: 'amber' } },
    },
    shallow: {
      show: ['code', 'boxA', 'boxB', 'items'], focus: ['code', 'boxA', 'boxB', 'items'],
      set: {
        code: { lines: ['const copy = { ...cart }', 'copy.items.push("ชา")'], hot: [1], at: [190, 130] },
        boxA: { at: [560, 460], title: 'cart (กล่อง A)', lines: ['total: 500', 'items: ที่อยู่เดิม'], label: '' },
        boxB: { at: [560, 230], title: 'copy (กล่อง B)', lines: ['total: 500', 'items: ที่อยู่เดิม'], label: '' },
        items: { bad: [2] },
      },
      wires: { a: { from: 'boxA.1', to: 'items', color: 'teal' }, b: { from: 'boxB.1', to: 'items', color: 'amber' } },
    },
    garbage: {
      show: ['stack', 'boxA', 'boxB', 'cleaner'], focus: ['boxB', 'cleaner'],
      set: {
        stack: { at: [190, 430], title: 'สแตก', rows: [['main', 'cart = กล่อง A']] },
        boxB: { fault: true, badge: 'ไม่มีใครชี้มา', badgeTone: 'rose' }, cleaner: { at: [230, 200] },
      },
      wires: { mainA: true, sweep: { from: 'cleaner', to: 'boxB', color: 'emerald', label: 'คืนพื้นที่' } },
    },
    overflow: {
      show: ['code', 'stack', 'error'], focus: ['code', 'stack', 'error'],
      set: {
        code: { at: [190, 150], lines: ['function count(n) {', '  return count(n + 1)', '}'], bad: [1], hot: [] },
        stack: { at: [200, 420], title: 'สแตก', rows: [['count', 'n = 12000'], ['…', '…'], ['count', 'n = 3'], ['count', 'n = 2'], ['count', 'n = 1']], bad: [0], hot: [] },
        error: { at: [550, 300] },
      },
      wires: { boom: { from: 'stack.0', to: 'error', color: 'rose', label: 'เต็มแล้ว' } },
    },
    recap: {
      show: ['stack', 'boxA', 'boxB'], focus: ['stack', 'boxA', 'boxB'],
      set: { stack: { at: [200, 300], title: 'สแตก: หายเมื่อฟังก์ชันจบ', rows: [['main', 'other = กล่อง B'], ['main', 'price = 500'], ['main', 'cart = กล่อง A']] }, boxA: { label: 'ฮีป: อยู่ได้นานกว่า' } },
      wires: { mainA: { from: 'stack.2' }, fnB: { from: 'stack.0', to: 'boxB', color: 'teal' } },
    },
  },
});
