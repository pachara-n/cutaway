import { defineStory } from '@/stage/types';

const good = ['function total(price) {', '  if (price >= 300)', '    return price * 0.9', '  return price', '}'];

export default defineStory({
  cast: {
    promo: { kind: 'card', at: [150, 150], color: 'amber', title: 'ป้ายหน้าร้าน', lines: ['ครบ 300 ลด 10%', 'ควรจ่าย 270 บาท'], w: 220, what: 'กติกาที่ร้านประกาศไว้' },
    code: { kind: 'code', at: [220, 410], color: 'violet', title: 'discount.ts', lines: ['function total(price) {', '  if (price > 300)', '    return price * 0.9', '  return price', '}'], bad: [1], w: 320, what: 'ฟังก์ชันที่คิดยอดหลังหักส่วนลด' },
    bill: { kind: 'screen', at: [560, 270], color: 'amber', title: 'ลูกค้าซื้อ 300 บาท', lines: ['ส่วนลด ฿0', 'จ่าย ฿300'], bad: [0, 1], button: 'จ่ายเงิน', w: 220, what: 'หน้าจอดูปกติดี ไม่มีข้อผิดพลาดขึ้นมา' },
    test: { kind: 'code', at: [220, 150], color: 'blue', title: 'discount.test.ts', lines: ['const got = total(300)', 'expect(got).toBe(270)'], w: 320, what: 'โค้ดที่เรียกฟังก์ชันแล้วเทียบผลกับที่คาดไว้' },
    result: { kind: 'card', at: [560, 290], color: 'rose', title: 'ไม่ผ่าน', lines: ['คาดไว้ 270', 'ได้จริง 300'], bad: [1], w: 190, what: 'บอกทันทีว่าผลไม่ตรงตรงไหน' },
    cases: { kind: 'table', at: [560, 290], color: 'emerald', title: 'Unit test ผ่านทั้งหมด', cols: ['ราคา', 'คาดไว้', 'ได้จริง'], rows: [['299', '299', '299'], ['300', '270', '270'], ['500', '450', '450']], hot: [0, 1], w: 250, what: 'ลองหลายค่า โดยเฉพาะค่ารอบเส้นแบ่ง' },
    save: { kind: 'code', at: [220, 420], color: 'violet', title: 'saveOrder.ts', lines: ['db.orders.insert({', '  total: 270', '})'], bad: [1], w: 280, what: 'โค้ดที่ส่งออเดอร์ไปเก็บ' },
    orders: { kind: 'table', at: [560, 430], color: 'teal', title: 'ตารางออเดอร์จริง', cols: ['id', 'total_price'], rows: [['81', '120']], w: 240, what: 'ตารางมีคอลัมน์ชื่อ total_price ไม่มี total' },
    test2: { kind: 'code', at: [260, 160], color: 'blue', title: 'saveOrder.test.ts', lines: ['await saveOrder(270)', 'const row = await lastOrder()', 'expect(row.total_price).toBe(270)'], w: 390, what: 'บันทึกแล้วอ่านกลับมาดู' },
    testDb: { kind: 'database', at: [590, 420], color: 'teal', label: 'ฐานข้อมูลทดสอบ', what: 'ชุดแยกที่ไม่มีข้อมูลของลูกค้า' },
    robot: { kind: 'robot', at: [120, 180], color: 'blue', label: 'โปรแกรมกดแทนคน', what: 'โปรแกรมที่สั่งเบราว์เซอร์ได้ เช่น Playwright' },
    site: { kind: 'screen', at: [380, 180], color: 'amber', title: 'เว็บร้านชา', lines: ['แบนเนอร์บังปุ่มอยู่', 'ชานม 2 แก้ว'], bad: [0], button: 'สั่งซื้อ', w: 230, what: 'หน้าเว็บจริงในเบราว์เซอร์จริง' },
    server: { kind: 'server', at: [600, 420], color: 'violet', label: 'เซิร์ฟเวอร์', what: 'คิดเงินและบันทึก' },
    gear: { kind: 'gear', at: [130, 170], color: 'violet', label: 'Unit', sub: 'ชิ้นเดียว', what: 'ตรวจฟังก์ชันเดียวโดยไม่ยุ่งกับส่วนอื่น' },
    kinds: { kind: 'table', at: [360, 450], color: 'blue', w: 660, cols: ['แบบ', 'ตรวจอะไร', 'ต่อหนึ่งตัว', 'เจอปัญหาแบบไหน'], rows: [['Unit', 'ฟังก์ชันเดียว', '5 ms', 'คิดส่วนลดผิด'], ['Integration', 'หลายส่วนต่อกัน', '200 ms', 'ชื่อคอลัมน์ไม่ตรง'], ['E2E', 'ทั้งเส้นทาง', '8 วินาที', 'ปุ่มถูกบัง']], what: 'เวลาเป็นตัวเลขของตัวอย่างนี้ แอปอื่นอาจต่างไป' },
    count: { kind: 'bars', at: [360, 190], color: 'blue', w: 620, title: 'จำนวนตัว', max: 200, bars: [{ label: 'E2E', value: 5, text: '5', tone: 'amber' }, { label: 'Integration', value: 30, text: '30', tone: 'teal' }, { label: 'Unit', value: 200, text: '200', tone: 'violet' }], what: 'ยอดแคบ ฐานกว้าง เหมือนพีระมิด' },
    time: { kind: 'bars', at: [360, 440], color: 'blue', w: 620, title: 'เวลารวม', max: 40, bars: [{ label: 'E2E', value: 40, text: '40 วินาที', tone: 'amber' }, { label: 'Integration', value: 6, text: '6 วินาที', tone: 'teal' }, { label: 'Unit', value: 1, text: '1 วินาที', tone: 'violet' }], what: 'E2E มีแค่ 5 ตัว แต่ใช้เวลามากที่สุด' },
    dev: { kind: 'laptop', at: [130, 180], color: 'amber', label: 'เครื่องของนัท', what: 'นัทแก้โค้ดแล้วส่งขึ้นไป' },
    repo: { kind: 'box', at: [370, 180], color: 'slate', label: 'ที่เก็บโค้ดกลาง', what: 'ที่รวมโค้ดของทุกคนในทีม เช่น GitHub' },
    ci: { kind: 'gear', at: [600, 180], color: 'blue', label: 'เครื่อง CI', what: 'เครื่องที่ดึงโค้ดไปรันการทดสอบเองทุกครั้ง' },
    report: { kind: 'table', at: [430, 460], color: 'rose', title: 'ผลตรวจ: ยังไม่ให้รวม', cols: ['แบบ', 'ผล'], rows: [['Unit', 'ผ่าน 200 จาก 200'], ['Integration', 'ผ่าน 29 จาก 30'], ['E2E', 'ผ่าน 5 จาก 5']], bad: [1], w: 380, what: 'บอกว่าตัวไหนไม่ผ่าน ก่อนโค้ดถึงมือลูกค้า' },
    runs: { kind: 'cells', at: [270, 150], color: 'slate', cells: ['ผ่าน', 'ผ่าน', 'ไม่ผ่าน', 'ผ่าน', 'ไม่ผ่าน'], cellW: 88, ok: [0, 1, 3], bad: [2, 4], label: 'รันโค้ดเดิม 5 รอบ', what: 'ไม่มีใครแก้โค้ด แต่ผลไม่เหมือนกัน' },
    wait1: { kind: 'code', at: [250, 285], color: 'rose', title: 'รอด้วยเวลาตายตัว', lines: ['await page.waitForTimeout(1000)'], bad: [0], w: 420, what: 'ถ้าหน้าเว็บใช้ 1.2 วินาที ก็ตรวจก่อนข้อความขึ้น' },
    wait2: { kind: 'code', at: [420, 480], color: 'teal', title: 'รอจนเห็นข้อความ', lines: ['const done = page.getByText("สำเร็จ")', 'await expect(done).toBeVisible()'], hot: [1], w: 460, what: 'Playwright จะคอยดูซ้ำจนเห็น หรือจนครบเวลาที่ตั้งไว้' },
    fix: { kind: 'table', at: [566, 290], color: 'blue', title: 'รันการทดสอบเดิมสองครั้ง', cols: ['ตอนไหน', 'คาดไว้', 'ได้จริง'], rows: [['ก่อนแก้', '0', '-15'], ['หลังแก้', '0', '0']], bad: [0], hot: [1], w: 250, what: 'เห็นว่าไม่ผ่านก่อน จึงมั่นใจว่าการทดสอบจับบั๊กนี้ได้' },
  },
  steps: {
    'silent-bug': {
      show: ['promo', 'code', 'bill'], focus: ['promo', 'code', 'bill'],
      wires: { a: { from: 'code', to: 'bill', color: 'rose' } },
    },
    'test-is-code': {
      show: ['test', 'code', 'result'], focus: ['test', 'code', 'result'],
      wires: { a: { from: 'test', to: 'code', color: 'blue', label: 'เรียก' }, b: { from: 'code', to: 'result', color: 'rose' } },
    },
    unit: {
      show: ['test', 'code', 'cases'], focus: ['code', 'cases'], set: { code: { lines: good, bad: [], hot: [1] } },
      wires: { a: { from: 'test', to: 'code', color: 'blue', label: 'เรียก' }, b: { from: 'code', to: 'cases', color: 'emerald' } },
    },
    gap: {
      show: ['cases', 'save', 'orders'], focus: ['save', 'orders'], set: { cases: { at: [220, 170] }, orders: { label: 'ไม่มีคอลัมน์ชื่อ total' } },
      wires: { a: { from: 'cases', to: 'save', color: 'emerald', label: '270 ถูกแล้ว' }, b: { from: 'save.1', to: 'orders', bad: true } },
    },
    integration: {
      show: ['test2', 'save', 'testDb'], focus: ['test2', 'save', 'testDb'], set: { save: { lines: ['db.orders.insert({', '  total_price: 270', '})'], bad: [], hot: [1] } },
      wires: { a: { from: 'test2', to: 'save', color: 'blue', label: 'บันทึก' }, b: { from: 'save', to: 'testDb', color: 'violet' }, c: { from: 'testDb', to: 'test2.2', color: 'teal', label: 'อ่านกลับมา 270' } },
    },
    e2e: {
      show: ['robot', 'site', 'server', 'testDb'], focus: ['robot', 'site', 'server', 'testDb'], set: { robot: { at: [105, 180] }, site: { at: [405, 180] }, testDb: { at: [340, 420] } },
      wires: { a: { from: 'robot', to: 'site', bad: true, label: 'กดไม่ได้' }, b: { from: 'site', to: 'server', color: 'slate', dashed: true }, c: { from: 'server', to: 'testDb', color: 'slate', dashed: true } },
    },
    compare: {
      show: ['gear', 'testDb', 'robot', 'kinds'], focus: ['gear', 'testDb', 'robot', 'kinds'],
      set: { gear: { badge: '5 ms', badgeTone: 'emerald' }, testDb: { at: [360, 170], label: 'Integration', sub: 'รอยต่อ', badge: '200 ms', badgeTone: 'amber' }, robot: { at: [590, 170], label: 'E2E', sub: 'ทั้งเส้นทาง', badge: '8 วินาที', badgeTone: 'rose' } },
    },
    'how-many': { show: ['count', 'time'], hud: [{ label: 'รวม', value: '47 วินาที', tone: 'good' }, { label: 'ถ้าเป็น E2E หมด', value: '31 นาที', tone: 'bad' }] },
    ci: {
      show: ['dev', 'repo', 'ci', 'report'], focus: ['dev', 'repo', 'ci', 'report'],
      wires: { a: { from: 'dev', to: 'repo', color: 'amber', label: 'ส่งโค้ด' }, b: { from: 'repo', to: 'ci', color: 'blue', label: 'ดึงไปรัน' }, c: { from: 'ci', to: 'report', color: 'rose' } },
    },
    flaky: { show: ['runs', 'ci', 'wait1', 'wait2'], focus: ['runs', 'ci', 'wait1', 'wait2'], set: { ci: { at: [610, 150] } }, wires: { a: { from: 'wait1', to: 'wait2', color: 'teal', label: 'เปลี่ยนเป็น' } } },
    'bug-first': {
      show: ['test', 'code', 'fix'], focus: ['test', 'code', 'fix'],
      set: { test: { title: '1. เขียนการทดสอบ', lines: ['const got = pay(35, 50)', 'expect(got).toBe(0)'] }, code: { title: '2. แก้โค้ด', lines: ['function pay(price, coupon) {', '  return Math.max(0,', '    price - coupon)', '}'], bad: [], hot: [1] } },
      wires: { a: { from: 'test.1', to: 'fix.0', color: 'rose' }, b: { from: 'code.1', to: 'fix.1', color: 'teal' } },
    },
    recap: { like: 'compare' },
  },
});
