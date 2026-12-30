import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    a: { kind: 'phone', at: [100, 190], color: 'amber', label: 'คำขอ A', sub: 'ถอน 800', what: 'คำขอถอนเงิน 800 บาทรายการแรก' },
    b: { kind: 'phone', at: [100, 440], color: 'violet', label: 'คำขอ B', sub: 'ถอน 800', what: 'คำขอถอนเงิน 800 บาทรายการที่สอง' },
    code: { kind: 'code', at: [250, 180], color: 'blue', title: 'ถอนเงิน', w: 400, lines: ['const bal = await readBalance()', 'if (bal < 800) return "ยอดไม่พอ"', 'await writeBalance(bal - 800)', 'payOut(800)'], what: 'โค้ดถอนเงินที่แยกเป็นหลายจังหวะ' },
    acct: { kind: 'table', at: [540, 460], color: 'teal', title: 'ฐานข้อมูล', w: 260, cols: ['บัญชี', 'ยอด'], rows: [['มะปราง', '1,000']], what: 'ยอดเงินที่ทุกเครื่องอ่านและเขียนร่วมกัน' },
    paid: { kind: 'card', at: [190, 460], color: 'slate', title: 'จ่ายเงินออกจริง', w: 240, lines: ['0 บาท'], what: 'เงินที่ออกจากระบบไปแล้ว' },
    time: { kind: 'lanes', at: [360, 210], color: 'blue', w: 670, span: 10, lanes: [], label: 'เวลาเดินจากซ้ายไปขวา', what: 'แต่ละแถวคือหนึ่งคำขอ กล่องคือสิ่งที่ทำในช่วงเวลานั้น' },
    results: { kind: 'bars', at: [225, 430], color: 'emerald', w: 380, title: 'ผลจาก 10 คำขอ', max: 10, bars: [{ label: 'สำเร็จ', value: 1, text: '1', tone: 'emerald' }, { label: 'ถูกปฏิเสธ', value: 9, text: '9', tone: 'slate' }], what: 'ผลที่ควรได้เมื่อแก้ถูกต้องแล้ว' },
    s1: { kind: 'server', at: [330, 180], color: 'blue', label: 'เครื่อง 1', sub: 'ล็อก = มีคนใช้', what: 'เซิร์ฟเวอร์เครื่องแรก ตัวแปรล็อกอยู่ในหน่วยความจำของเครื่องนี้' },
    s2: { kind: 'server', at: [330, 440], color: 'blue', label: 'เครื่อง 2', sub: 'ล็อก = ว่าง', what: 'เซิร์ฟเวอร์อีกเครื่อง มองไม่เห็นตัวแปรของเครื่องแรก' },
    formA: { kind: 'screen', at: [180, 150], color: 'amber', w: 250, title: 'นิดบันทึกก่อน', lines: ['แก้จากรุ่น 3', 'ชื่อ: แก้วกาแฟ', 'ราคา: 150'], hot: [2], what: 'นิดแก้ราคาจาก 120 เป็น 150' },
    formB: { kind: 'screen', at: [540, 150], color: 'violet', w: 250, title: 'โอ๊ตบันทึกทีหลัง', lines: ['แก้จากรุ่น 3', 'ชื่อ: แก้วเซรามิก', 'ราคา: 120'], bad: [0, 2], what: 'ฟอร์มนี้โหลดมาก่อนที่นิดจะบันทึก ราคาจึงเป็นค่าเก่า' },
  },
  wires: {
    askA: { from: 'a', to: 'acct', color: 'amber' },
    askB: { from: 'b', to: 'acct', color: 'violet' },
  },
  steps: {
    'lost-money': {
      show: ['a', 'b', 'acct', 'paid'], focus: ['a', 'b', 'acct', 'paid'],
      set: { acct: { at: [360, 315], w: 210, rows: [['มะปราง', '200']], hot: [0] }, paid: { at: [605, 315], w: 150, color: 'rose', lines: ['A ได้ 800', 'B ได้ 800', 'รวม 1,600'], bad: [2] } },
      wires: { askA: true, askB: true, out: { from: 'acct', to: 'paid', color: 'rose' } },
      hud: [{ label: 'เงินเดิม', value: '1,000' }, { label: 'จ่ายออก', value: '1,600', tone: 'bad' }],
    },
    'three-beats': {
      show: ['code', 'time'],
      set: {
        code: { at: [250, 170], hot: [0, 1, 2] },
        time: { at: [360, 420], lanes: [{ name: 'A', items: [{ at: 0, len: 1.7, text: 'อ่าน 1,000', tone: 'amber' }, { at: 1.8, len: 1.7, text: 'ช่องว่าง', tone: 'slate' }, { at: 3.6, len: 1.3, text: 'พอ', tone: 'emerald' }, { at: 5, len: 1.7, text: 'ช่องว่าง', tone: 'slate' }, { at: 6.8, len: 1.7, text: 'เขียน 200', tone: 'amber' }] }] },
      },
    },
    'one-by-one': {
      show: ['time', 'paid', 'acct'], focus: ['time', 'paid', 'acct'],
      set: {
        time: { lanes: [
          { name: 'A', items: [{ at: 0, len: 1.7, text: 'อ่าน 1,000', tone: 'amber' }, { at: 1.8, len: 1.3, text: 'พอ', tone: 'emerald' }, { at: 3.2, len: 1.7, text: 'เขียน 200', tone: 'amber' }] },
          { name: 'B', items: [{ at: 5.5, len: 1.7, text: 'อ่าน 200', tone: 'violet' }, { at: 7.3, len: 1.5, text: 'ไม่พอ', tone: 'slate' }] },
        ] },
        paid: { color: 'emerald', lines: ['800 บาท'], hot: [0] }, acct: { rows: [['มะปราง', '200']], hot: [0] },
      },
      hud: [],
    },
    interleave: {
      like: 'one-by-one',
      set: {
        time: { lanes: [
          { name: 'A', items: [{ at: 0, len: 1.7, text: 'อ่าน 1,000', tone: 'amber' }, { at: 2.6, len: 1.3, text: 'พอ', tone: 'emerald' }, { at: 5, len: 1.7, text: 'เขียน 200', tone: 'amber' }] },
          { name: 'B', items: [{ at: 1.5, len: 1.7, text: 'อ่าน 1,000', tone: 'rose' }, { at: 4, len: 1.3, text: 'พอ', tone: 'rose' }, { at: 7, len: 1.7, text: 'เขียน 200', tone: 'violet' }] },
        ], cursor: 1.7 },
        paid: { color: 'rose', lines: ['800 + 800 = 1,600'], hot: [], bad: [0] },
      },
    },
    'name-it': {
      like: 'interleave',
      set: {
        time: { lanes: [
          { name: 'A', items: [{ at: 0, len: 1.7, text: 'อ่าน 1,000', tone: 'amber' }, { at: 2.6, len: 1.3, text: 'พอ', tone: 'emerald' }, { at: 5, len: 1.7, text: 'เขียน 200', tone: 'amber' }] },
          { name: 'ช่วงเสี่ยง', items: [{ at: 0, len: 6.7, text: 'ใครอ่านตอนนี้ได้ยอดเก่า', tone: 'rose' }] },
          { name: 'B', items: [{ at: 1.5, len: 1.7, text: 'อ่าน 1,000', tone: 'rose' }] },
        ], cursor: undefined },
        paid: { title: 'ถ้า B มาหลัง A เขียน', color: 'emerald', lines: ['จ่าย 800'], bad: [], hot: [0] },
        acct: { title: 'ถ้า B มาในช่วงเสี่ยง', color: 'rose', cols: ['ผล', ''], rows: [['จ่าย', '1,600']], hot: [], bad: [0] },
      },
    },
    'one-thread': {
      show: ['code', 'time'],
      set: {
        code: { at: [230, 160], hot: [0, 2] },
        time: { at: [360, 430], lanes: [
          { name: 'เธรดเดียว', items: [{ at: 0, len: 1.2, text: 'A', tone: 'amber' }, { at: 1.4, len: 1.2, text: 'B', tone: 'violet' }, { at: 4.2, len: 1.2, text: 'A', tone: 'amber' }, { at: 5.6, len: 1.2, text: 'B', tone: 'violet' }] },
          { name: 'A รอ', items: [{ at: 1.2, len: 3, text: 'await อ่านยอด', tone: 'slate' }, { at: 5.4, len: 3, text: 'await เขียน', tone: 'slate' }] },
          { name: 'B รอ', items: [{ at: 2.6, len: 3, text: 'await อ่านยอด', tone: 'slate' }, { at: 6.8, len: 3, text: 'await เขียน', tone: 'slate' }] },
        ] },
      },
    },
    'local-lock': {
      show: ['a', 'b', 's1', 's2', 'acct'], focus: ['s1', 's2', 'acct'],
      set: { acct: { at: [570, 310], w: 220, bad: [0] } },
      wires: { a1: { from: 'a', to: 's1', color: 'amber' }, b1: { from: 'b', to: 's2', color: 'violet' }, w1: { from: 's1', to: 'acct', color: 'amber' }, w2: { from: 's2', to: 'acct', color: 'rose' } },
    },
    atomic: {
      show: ['code', 'time', 'acct'], focus: ['code', 'time', 'acct'],
      set: {
        code: { at: [230, 140], title: 'SQL คำสั่งเดียว', lines: ['UPDATE accounts', 'SET balance = balance - 800', 'WHERE id = 7 AND balance >= 800'], hot: [2] },
        time: { at: [360, 315], label: '', lanes: [
          { name: 'A', items: [{ at: 0, len: 4, text: 'เช็ก + หัก ได้ 1 แถว', tone: 'emerald' }] },
          { name: 'B', items: [{ at: 0.5, len: 3.5, text: 'รอ A', tone: 'slate' }, { at: 4.1, len: 4, text: 'เช็กใหม่ ได้ 0 แถว', tone: 'violet' }] },
        ] },
        acct: { at: [540, 480], rows: [['มะปราง', '200']], hot: [0] },
      },
      hud: [],
    },
    'row-lock': {
      like: 'atomic',
      set: {
        code: { at: [230, 150], title: 'หลายคำสั่งในชุดเดียว', lines: ['BEGIN', 'SELECT … FOR UPDATE', '-- เช็กหลายอย่าง แล้ว UPDATE', 'COMMIT'], hot: [1, 3] },
        time: { at: [360, 330], lanes: [
          { name: 'A', items: [{ at: 0, len: 1.8, text: 'จองแถว', tone: 'amber' }, { at: 1.9, len: 2.6, text: 'เช็ก + เขียน', tone: 'amber' }, { at: 4.6, len: 1, text: 'จบ', tone: 'emerald' }] },
          { name: 'B', items: [{ at: 0.8, len: 4.8, text: 'รอแถวว่าง', tone: 'slate' }, { at: 5.7, len: 1.8, text: 'อ่าน 200', tone: 'violet' }, { at: 7.6, len: 1.5, text: 'ไม่พอ', tone: 'slate' }] },
        ] },
        acct: { badge: 'แถวที่ถูกจอง', badgeTone: 'amber' },
      },
    },
    'stale-edit': {
      show: ['formA', 'formB', 'acct'], focus: ['formA', 'formB', 'acct'], hud: [],
      set: { acct: { at: [360, 440], w: 420, title: 'สินค้าในฐานข้อมูล', cols: ['ชื่อ', 'ราคา', 'รุ่น'], rows: [['แก้วกาแฟ', '150', '4']], hot: [0], what: 'พอนิดบันทึก เลขรุ่นขยับจาก 3 เป็น 4' } },
      wires: { ok: { from: 'formA', to: 'acct', color: 'emerald', label: 'รุ่นตรง' }, no: { from: 'formB', to: 'acct', color: 'rose', bad: true, label: 'รุ่นเก่าไปแล้ว' } },
    },
    'unique-rule': {
      show: ['a', 'b', 'acct'], focus: ['a', 'b', 'acct'], hud: [],
      set: { a: { at: [130, 170], sub: 'สมัครชื่อ mali', what: 'คนแรกที่มาถึงฐานข้อมูล' }, b: { at: [130, 440], sub: 'สมัครชื่อ mali', what: 'คนที่สอง มาถึงหลังกันนิดเดียว' }, acct: { at: [540, 310], w: 270, title: 'ผู้ใช้ (ชื่อห้ามซ้ำ)', cols: ['id', 'ชื่อ'], rows: [['81', 'mali']], hot: [0], what: 'ฐานข้อมูลเป็นคนตัดสิน จึงมีได้แค่แถวเดียว' } },
      wires: { ok: { from: 'a', to: 'acct', color: 'emerald', label: 'เพิ่มได้' }, no: { from: 'b', to: 'acct', color: 'rose', bad: true, label: 'ซ้ำ เพิ่มไม่ได้' } },
    },
    test: {
      show: ['code', 'results', 'acct'], focus: ['code', 'results', 'acct'],
      set: {
        code: { at: [240, 160], title: 'เทสต์', lines: ['await Promise.all(', '  Array.from({ length: 10 },', '    () => withdraw(800)))'], hot: [1, 2] },
        acct: { at: [560, 450], w: 220, rows: [['มะปราง', '200']], hot: [0] },
      },
      wires: { go: { from: 'code', to: 'results', color: 'blue', label: 'ยิงพร้อมกัน' } },
      hud: [],
    },
    recap: { like: 'atomic', set: { code: { title: 'เช็กและหักในคำสั่งเดียว' } } },
  },
});
