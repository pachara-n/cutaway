import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    app: { kind: 'screen', at: [150, 180], color: 'amber', title: '/receipts/319', lines: ['ใบเสร็จ 319', 'ผู้จอง: แพร', 'โทร 08x-xxx-2210'], w: 230, label: 'หน้าจอของนนท์', what: 'นนท์ล็อกอินอยู่ แต่กำลังดูใบเสร็จของแพร' },
    receipts: { kind: 'table', at: [540, 420], color: 'teal', title: 'ตารางใบเสร็จ', cols: ['เลข', 'เจ้าของ', 'ยอด'], rows: [['318', 'นนท์', '240'], ['319', 'แพร', '360'], ['320', 'โอ๊ต', '240']], w: 290, what: 'ใบเสร็จของลูกค้าทุกคนอยู่ในตารางเดียวกัน' },
    server: { kind: 'server', at: [540, 170], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'เครื่องที่ตัดสินว่าจะให้ข้อมูลหรือไม่' },
    ask: { kind: 'table', at: [270, 460], color: 'violet', title: 'สองคำถามที่ต้องผ่าน', cols: ['คำถาม', 'นนท์ขอใบ 319'], rows: [['คุณเป็นใคร', 'นนท์ ล็อกอินแล้ว'], ['ดูใบนี้ได้ไหม', 'ไม่มีใครถาม']], hot: [0], bad: [1], w: 420, what: 'ยืนยันตัวตนกับตรวจสิทธิ์เป็นคนละขั้น' },
    code: { kind: 'code', at: [360, 150], color: 'blue', title: 'โค้ดบนเซิร์ฟเวอร์', w: 520, lines: ['app.get("/receipts/:id", requireLogin,', '  async (req, res) => {', '    const r = await db.receipts.find({', '      id: req.params.id })', '    res.json(r) })'], hot: [0], bad: [3], what: 'โค้ดที่ทำงานเมื่อมีคนขอดูใบเสร็จ' },
    nont: { kind: 'card', at: [150, 420], color: 'amber', title: 'คำขอของนนท์', lines: ['GET /receipts/319'], w: 230, what: 'คำขอที่นนท์ส่งมา เลขแก้ได้ตามใจ' },
    link: { kind: 'card', at: [360, 420], color: 'amber', title: 'ลิงก์ที่แพรส่งในกลุ่มแชต', lines: ['/receipts/7c9e6679-7425-40de-…'], w: 360, what: 'รหัสเดายาก แต่ถูกส่งต่อได้เหมือนลิงก์ทั่วไป' },
    sess: { kind: 'card', at: [560, 430], color: 'teal', title: 'เซสชันบนเซิร์ฟเวอร์', lines: ['userId: 71 (นนท์)'], hot: [0], w: 250, what: 'ตัวตนที่เซิร์ฟเวอร์บันทึกไว้ตอนล็อกอิน' },
    routes: { kind: 'table', at: [270, 400], color: 'violet', title: 'ทุกทางเข้าถึงใบเสร็จ', cols: ['ทาง', 'งาน', 'ตรวจเจ้าของ'], rows: [['GET', 'ดู', 'ตรวจ'], ['PATCH', 'แก้', 'ตรวจ'], ['DELETE', 'ลบ', 'ลืม'], ['GET …/pdf', 'ดาวน์โหลด', 'ลืม']], bad: [2, 3], w: 400, what: 'ต้องตรวจทุกแถว ไม่ใช่เฉพาะหน้าดู' },
    rules: { kind: 'table', at: [270, 420], color: 'violet', title: 'ใครเข้าได้บ้าง', cols: ['ทาง', 'เปิดให้'], rows: [['GET /receipts/:id', 'เจ้าของ'], ['GET /revenue', 'ผู้ดูแล'], ['GET /export (ใหม่)', 'ยังไม่ได้ตั้ง = ปิด']], hot: [2], w: 410, what: 'ทางที่ไม่ได้ระบุไว้จะปฏิเสธทุกคน' },
    saved: { kind: 'table', at: [510, 420], color: 'teal', title: 'ข้อมูลที่บันทึก', cols: ['ช่อง', 'ก่อน', 'หลัง'], rows: [['name', 'nont', 'นนท์'], ['role', 'member', 'member']], hot: [0], w: 330, what: 'ช่อง role ไม่เปลี่ยน เพราะไม่อยู่ในรายการที่แก้ได้' },
    result: { kind: 'table', at: [360, 440], color: 'emerald', title: 'ล็อกอินเป็นนนท์ แล้วลองกับใบ 319 ของแพร', cols: ['คำขอ', 'คาดว่า', 'ได้จริง'], rows: [['GET', '404', '404'], ['PATCH', '404', '404'], ['DELETE', '404', '404']], hot: [0, 1, 2], w: 500, what: 'ผลเทสต์ที่ยืนยันว่านนท์แตะของแพรไม่ได้' },
  },
  wires: {
    get: { from: 'app', to: 'server', color: 'amber', label: 'ขอใบ 319' },
    look: { from: 'server', to: 'receipts', color: 'teal', flow: 'both' },
  },
  steps: {
    'change-id': { show: ['app', 'server', 'receipts'], focus: ['app', 'server', 'receipts'], set: { app: { bad: [1, 2] }, receipts: { bad: [1] } }, wires: { get: { flow: 'both' }, look: true } },
    'two-questions': { show: ['app', 'server', 'ask'], focus: ['app', 'server', 'ask'], set: { app: { lines: ['ใบเสร็จ 319', 'ผู้จอง: แพร'], bad: [1] } }, wires: { get: { label: '' }, q: { from: 'server', to: 'ask', color: 'violet', flow: 'none', flip: true } } },
    missing: {
      show: ['code', 'nont', 'receipts'], focus: ['code', 'nont', 'receipts'], set: { code: { at: [360, 170] }, nont: { at: [150, 450] }, receipts: { at: [540, 450], bad: [1] } },
      wires: { a: { from: 'nont', to: 'code', color: 'amber' }, b: { from: 'code', to: 'receipts', color: 'rose', label: 'เลขตรงก็พอ' } },
    },
    'long-id': {
      show: ['app', 'server', 'link'], focus: ['app', 'server', 'link'], set: { app: { title: '/receipts/7c9e66…', lines: ['ใบเสร็จของแพร', 'โทร 08x-xxx-2210'], bad: [0, 1] }, server: { badge: 'ยังไม่ตรวจเจ้าของ', badgeTone: 'rose' } },
      wires: { a: { from: 'link', to: 'app', color: 'rose', label: 'กดลิงก์' }, get: { label: '', flow: 'both' } },
    },
    'hidden-button': {
      show: ['app', 'nont', 'server'], focus: ['app', 'nont', 'server'],
      set: { app: { title: 'หน้าจอของนนท์', label: undefined, lines: ['ใบเสร็จ 318', 'ไม่มีปุ่มลบให้กด'] }, nont: { at: [230, 440], w: 310, color: 'rose', title: 'คำขอที่นนท์พิมพ์ส่งเอง', lines: ['DELETE /receipts/319'], bad: [0] }, server: { at: [570, 260], badge: 'ต้องตรวจที่นี่', badgeTone: 'blue' } },
      wires: { a: { from: 'app', to: 'server', color: 'slate', dashed: true, flow: 'none' }, b: { from: 'nont', to: 'server', color: 'rose', label: 'ส่งตรง' } },
    },
    scoped: {
      show: ['code', 'nont', 'receipts'], focus: ['code', 'nont', 'receipts'],
      set: { code: { at: [360, 170], lines: ['const r = await db.receipts.find({', '  id: req.params.id,', '  ownerId: req.session.userId })', 'if (!r) return res.status(404).end()', 'res.json(r)'], bad: [], hot: [2, 3] }, nont: { at: [150, 450], badge: 'ได้ 404', badgeTone: 'emerald' }, receipts: { at: [540, 450], hot: [0], dim: [1, 2], label: 'นนท์เห็นได้แค่ใบ 318' } },
      wires: { b: { from: 'code', to: 'receipts', color: 'teal' } },
    },
    'from-session': {
      show: ['code', 'nont', 'sess'], focus: ['code', 'nont', 'sess'],
      set: { code: { at: [360, 160], title: 'เลขเจ้าของมาจากไหน', lines: ['// ผู้ใช้แก้ได้', 'ownerId: req.body.userId', '// เซิร์ฟเวอร์จำไว้เอง', 'ownerId: req.session.userId'], bad: [1], hot: [3] }, nont: { at: [160, 440], color: 'rose', title: 'คำขอที่ถูกแก้', lines: ['"userId": 88 (แพร)'], bad: [0], w: 240 } },
      wires: { a: { from: 'nont', to: 'code', color: 'rose', bad: true }, b: { from: 'sess', to: 'code', color: 'teal' } },
    },
    'every-route': {
      show: ['nont', 'routes', 'receipts'], focus: ['nont', 'routes', 'receipts'],
      set: { nont: { at: [160, 130], lines: ['DELETE /receipts/319'], w: 250 }, routes: { at: [250, 380] }, receipts: { at: [590, 200], w: 220, cols: ['เลข', 'เจ้าของ'], rows: [['318', 'นนท์'], ['319', 'แพร']], bad: [1] } },
      wires: { a: { from: 'nont', to: 'routes', color: 'amber' }, b: { from: 'routes', to: 'receipts', color: 'rose', label: 'ลบได้' } },
    },
    'deny-default': {
      show: ['nont', 'server', 'rules'], focus: ['nont', 'server', 'rules'], set: { nont: { at: [160, 170], lines: ['GET /export'], badge: 'ได้ 403', badgeTone: 'emerald' }, rules: { at: [330, 440] } },
      wires: { get: { from: 'nont', label: 'ขอ /export' }, q: { from: 'server', to: 'rules', color: 'violet', flow: 'none' } },
    },
    'extra-field': {
      show: ['code', 'nont', 'saved'], focus: ['code', 'nont', 'saved'],
      set: { nont: { title: 'PATCH /me', lines: ['"name": "นนท์"', '"role": "admin"'], bad: [1], w: 220 }, code: { at: [360, 160], w: 560, title: 'แบบเสี่ยง และแบบที่ใช้ได้', lines: ['db.users.update(me, req.body)', 'const { name, phone } = req.body', 'db.users.update(me, { name, phone })'], hot: [1, 2], bad: [0] } },
      wires: { a: { from: 'nont', to: 'code', color: 'amber' }, b: { from: 'code', to: 'saved', color: 'teal', label: 'เหลือแค่ชื่อ' } },
    },
    test: {
      show: ['code', 'result'], focus: ['code', 'result'],
      set: { code: { at: [360, 160], title: 'เทสต์', lines: ['const nont = await loginAs("nont")', 'const res = await nont.get("/receipts/319")', 'expect(res.status).toBe(404)'], hot: [2], bad: [] } },
      wires: { a: { from: 'code', to: 'result', color: 'emerald' } },
    },
    recap: { show: ['app', 'server', 'ask'], focus: ['app', 'server', 'ask'], set: { app: { lines: ['404 ไม่พบใบเสร็จนี้'], hot: [0] }, ask: { rows: [['คุณเป็นใคร', 'นนท์ ล็อกอินแล้ว'], ['ดูใบนี้ได้ไหม', 'ไม่ได้ เป็นของแพร']], hot: [0, 1], bad: [] } }, wires: { get: { label: '' }, q: { from: 'server', to: 'ask', color: 'violet', flow: 'none', flip: true } } },
  },
});
