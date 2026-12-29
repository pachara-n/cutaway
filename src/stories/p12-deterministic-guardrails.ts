import { defineStory } from '@/stage/types';

const gt = ['function shippingFee(total: number) {', '  return total > 500 ? 0 : 40', '}'];

export default defineStory({
  cast: {
    prompt: { kind: 'card', at: [170, 160], color: 'amber', title: 'คำสั่งที่นนท์เขียน', w: 270, lines: ['ห้ามใช้ any', 'ต้องมีเทสต์'], what: 'กฎที่เขียนเป็นข้อความ โมเดลอ่านแล้วอาจทำหรือไม่ทำตาม' },
    ai: { kind: 'robot', at: [540, 170], color: 'blue', label: 'AI', what: 'ผู้ช่วยที่เขียนโค้ดให้ ผลแต่ละครั้งต่างกันได้' },
    jobs: { kind: 'table', at: [360, 440], color: 'slate', title: 'ทำตามคำสั่งไหม', cols: ['งาน', 'ไม่ใช้ any', 'มีเทสต์'], rows: [['หน้าเมนู', 'ใช่', 'ใช่'], ['ตะกร้า', 'ใช่', 'ใช่'], ['ค่าส่ง', 'มี any', 'ใช่']], bad: [2], w: 540, what: 'ผลจากการสั่งแบบเดียวกันสามครั้ง' },
    checker: { kind: 'gear', at: [540, 170], color: 'violet', label: 'ตัวตรวจ', what: 'โปรแกรมที่ตรวจตามกฎตายตัว โค้ดเดิมได้ผลเดิม' },
    code: { kind: 'code', at: [270, 190], color: 'blue', title: 'โค้ดที่ AI เขียน', w: 460, lines: ['type Item = { price: number }', 'function total(item: Item) {', '  return item.prise * 2', '}'], what: 'โค้ดที่กำลังถูกตรวจ' },
    msg: { kind: 'card', at: [360, 460], color: 'rose', title: 'ผลจากตัวตรวจ', w: 560, lines: ['บรรทัด 3: ไม่มีช่องชื่อ prise', 'หมายถึง price หรือเปล่า'], bad: [0], what: 'ข้อความที่บอกจุดผิด ใช้แก้โค้ดต่อได้' },
    body: { kind: 'card', at: [150, 440], color: 'amber', title: 'ข้อมูลที่ส่งมาจริง', w: 230, lines: ['"price": "120"'], bad: [0], what: 'ข้อมูลจากข้างนอก เรากำหนดไม่ได้ว่าจะส่งอะไรมา' },
    zod: { kind: 'shield', at: [410, 420], color: 'violet', label: 'Zod ตรวจตอนรัน', what: 'เทียบข้อมูลจริงกับรูปแบบที่กำหนดไว้' },
    reject: { kind: 'card', at: [610, 440], color: 'emerald', title: 'ผลตรวจ', w: 160, lines: ['ไม่ตรง', 'ปฏิเสธ'], hot: [1], what: 'ข้อมูลผิดรูปแบบไม่ได้เข้าไปถึงส่วนคิดเงิน' },
    cases: { kind: 'table', at: [360, 440], color: 'teal', title: 'เทสต์ค่าส่ง', cols: ['ยอดซื้อ', 'ควรได้', 'ได้จริง', 'ผล'], rows: [['300', '40', '40', 'ผ่าน'], ['800', '0', '0', 'ผ่าน']], hot: [0, 1], w: 560, what: 'แต่ละแถวคือหนึ่งกรณีที่เทสต์ลองให้' },
    diff: { kind: 'code', at: [360, 440], color: 'rose', title: 'สิ่งที่ AI แก้ในไฟล์เทสต์', w: 540, lines: ['- expect(shippingFee(300)).toBe(40)', '+ expect(shippingFee(300)).toBe(0)'], bad: [1], what: 'เครื่องหมายลบคือของเดิม บวกคือของใหม่ เลขที่ควรได้ถูกเปลี่ยน' },
    gate: { kind: 'table', at: [270, 400], color: 'violet', title: 'CI บนเครื่องกลาง', cols: ['ด่าน', 'ผล'], rows: [['ชนิดข้อมูล', 'ผ่าน'], ['ลินต์', 'ผ่าน'], ['เทสต์', 'ไม่ผ่าน'], ['คนอนุมัติ', 'รออยู่']], bad: [2], w: 380, what: 'ทุกด่านต้องผ่านก่อนรวมโค้ด' },
    main: { kind: 'box', at: [600, 400], color: 'teal', label: 'สาขาหลัก', what: 'โค้ดชุดที่ทีมใช้ร่วมกันและนำไปใช้งานจริง' },
    owner: { kind: 'person', at: [600, 180], color: 'amber', label: 'เจ้าของร้าน', sub: 'ถึง 500 ส่งฟรี', what: 'คนที่รู้ว่ากฎของร้านคืออะไร' },
    map: { kind: 'table', at: [360, 330], color: 'violet', title: 'ใครจับอะไร', cols: ['ด่าน', 'จับอะไร', 'ตัวอย่าง'], rows: [['TypeScript', 'โค้ดใช้ชนิดผิด', 'item.prise'], ['Zod', 'ข้อมูลจริงผิดรูปแบบ', '"price": "120"'], ['ลินต์', 'รูปแบบเสี่ยง', 'ลืม await'], ['เทสต์', 'ผลลัพธ์ผิด', 'ค่าส่งที่ยอด 500'], ['คน', 'กฎที่ยังไม่มีใครบอก', '"ถึง 500" คือ >=']], hot: [4], w: 640, what: 'แต่ละด่านเห็นปัญหาคนละชนิด' },
  },
  wires: {
    check: { from: 'code', to: 'checker', color: 'blue' },
    say: { from: 'checker', to: 'msg', color: 'rose' },
  },
  steps: {
    'only-asked': {
      show: ['prompt', 'ai', 'jobs'], focus: ['prompt', 'ai', 'jobs'],
      wires: { tell: { from: 'prompt', to: 'ai', color: 'amber', label: 'ขอไว้' }, make: { from: 'ai', to: 'jobs', color: 'blue' } },
    },
    'same-result': {
      show: ['ai', 'checker', 'jobs'], focus: ['ai', 'checker', 'jobs'],
      set: { ai: { at: [170, 160], label: 'AI เขียนโค้ด' }, checker: { label: 'ตัวตรวจ' }, jobs: { title: 'ตรวจโค้ดหน้าค่าส่งซ้ำ 3 ครั้ง', cols: ['ครั้งที่', 'พบ', 'ผล'], rows: [['1', 'any 1 จุด', 'ไม่ผ่าน'], ['2', 'any 1 จุด', 'ไม่ผ่าน'], ['3', 'any 1 จุด', 'ไม่ผ่าน']], bad: [], hot: [0, 1, 2] } },
      wires: { a: { from: 'ai', to: 'checker', color: 'blue', label: 'ส่งโค้ด' }, b: { from: 'checker', to: 'jobs', color: 'violet' } },
      hud: [],
    },
    types: { show: ['code', 'checker', 'msg'], focus: ['code', 'checker', 'msg'], set: { checker: { at: [610, 190], label: 'TypeScript', sub: 'ก่อนรัน' }, code: { bad: [2] } }, wires: { check: true, say: true } },
    'outside-data': {
      show: ['code', 'checker', 'body', 'zod', 'reject'], focus: ['body', 'zod', 'reject'],
      set: { checker: { at: [610, 180], label: 'TypeScript', sub: 'ก่อนรัน: ผ่าน' }, code: { at: [260, 170], lines: ['type Item = { price: number }', 'function total(item: Item) {', '  return item.price * 2', '}'], hot: [0] } },
      wires: { check: true, a: { from: 'body', to: 'zod', color: 'amber' }, b: { from: 'zod', to: 'reject', color: 'emerald' } },
    },
    lint: {
      show: ['code', 'checker', 'msg'], focus: ['code', 'checker', 'msg'],
      set: { checker: { at: [610, 190], label: 'ESLint', sub: 'ก่อนรัน' }, code: { lines: ['async function checkout(order) {', '  db.orders.add(order)', '  return "สั่งซื้อสำเร็จ"', '}'], bad: [1] }, msg: { lines: ['บรรทัด 2: ไม่มีใครรอผลของ Promise', 'เพิ่ม await หน้า db.orders.add'] } },
      wires: { check: true, say: true },
    },
    test: { show: ['code', 'checker', 'cases'], focus: ['code', 'cases'], set: { checker: { at: [610, 190], label: 'ตัวรันเทสต์' }, code: { lines: gt, hot: [1] } }, wires: { check: true, out: { from: 'checker', to: 'cases', color: 'teal' } } },
    feedback: {
      show: ['ai', 'code', 'checker', 'msg'], focus: ['ai', 'code', 'checker', 'msg'],
      set: { ai: { at: [130, 190] }, code: { at: [430, 130], w: 0, title: 'โค้ดรอบแรก', lines: ['return total > 500 ? 0 : 0'], bad: [0] }, checker: { at: [590, 320], label: 'ตัวตรวจ' }, msg: { at: [270, 480], w: 420, lines: ['shipping.test.ts บรรทัด 4', 'ยอด 300 ควรได้ 40 แต่ได้ 0'], bad: [1] } },
      wires: { w: { from: 'ai', to: 'code', color: 'blue', label: 'เขียน' }, check: true, say: { label: 'ไม่ผ่าน' }, back: { from: 'msg', to: 'ai', color: 'amber', label: 'อ่านแล้วแก้' } },
    },
    loosened: {
      show: ['code', 'checker', 'diff'], focus: ['code', 'diff'], set: { code: { title: 'โค้ดยังเหมือนเดิม', lines: ['function shippingFee(total: number) {', '  return total > 500 ? 0 : 0', '}'], bad: [1] }, checker: { at: [610, 190], label: 'ตัวรันเทสต์', sub: 'ผ่านหมด' } },
      wires: { check: true, edit: { from: 'diff', to: 'checker', color: 'rose', label: 'แก้คำตอบ' } },
    },
    gate: {
      show: ['ai', 'gate', 'main'], focus: ['gate', 'main'], set: { main: { badge: 'ยังรวมไม่ได้', badgeTone: 'rose' }, ai: { at: [150, 140], label: 'งานที่ส่งมา' } },
      wires: { a: { from: 'ai', to: 'gate', color: 'blue' }, b: { from: 'gate', to: 'main', color: 'rose', dashed: true, flow: 'none' } },
    },
    'wrong-rule': {
      show: ['code', 'owner', 'cases'], focus: ['code', 'owner', 'cases'], set: { code: { at: [260, 200], lines: gt, bad: [1] }, cases: { at: [360, 450], title: 'เทสต์ที่มีอยู่ ผ่านหมด' } },
      hud: [{ label: 'ซื้อพอดี', value: '฿500' }, { label: 'ถูกคิดค่าส่ง', value: '฿40', tone: 'bad' }],
    },
    'add-case': {
      show: ['code', 'owner', 'cases'], focus: ['code', 'cases'],
      set: { code: { at: [260, 200], title: 'โค้ดที่แก้แล้ว', lines: ['function shippingFee(total: number) {', '  return total >= 500 ? 0 : 40', '}'], hot: [1] }, cases: { at: [360, 450], title: 'เทสต์ค่าส่ง', rows: [['300', '40', '40', 'ผ่าน'], ['500', '0', '0', 'ผ่าน'], ['800', '0', '0', 'ผ่าน']], hot: [1] } },
      hud: [{ label: 'ซื้อพอดี', value: '฿500' }, { label: 'ถูกคิดค่าส่ง', value: '฿0', tone: 'good' }],
    },
    recap: { show: ['map'], focus: ['map'] },
  },
});
