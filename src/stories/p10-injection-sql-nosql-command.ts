import { defineStory } from '@/stage/types';

const albums = [['Rock \'n\' Roll', 'ใช่'], ['Rainy Street', 'ใช่'], ['Demo 01', 'ยังไม่ขาย'], ['Demo 02', 'ยังไม่ขาย']];

export default defineStory({
  cast: {
    form: { kind: 'screen', at: [122, 180], color: 'amber', title: 'ร้านแผ่นเสียง', lines: ['ค้นหาชื่อแผ่น', "Rock 'n' Roll"], button: 'ค้นหา', w: 200, what: 'ช่องที่ลูกค้าพิมพ์อะไรก็ได้' },
    tries: { kind: 'table', at: [480, 400], color: 'slate', title: 'ลองค้นหลายชื่อ', cols: ['คำค้น', 'ผลที่ได้'], rows: [['Rainy Street', 'เจอ 1 แผ่น'], ['Blue Night', 'เจอ 1 แผ่น'], ["Rock 'n' Roll", 'error 500']], bad: [2], w: 380, what: 'ผลของการค้นแต่ละครั้ง' },
    code: { kind: 'code', at: [485, 170], color: 'blue', title: 'โค้ดบนเซิร์ฟเวอร์', w: 400, lines: ['const sql = "SELECT title FROM albums"', '  + " WHERE public = true"', '  + " AND title = \'" + q + "\'"'], bad: [2], what: 'โค้ดที่ประกอบคำสั่งก่อนส่งให้ฐานข้อมูล' },
    sql: { kind: 'card', at: [200, 430], color: 'rose', title: 'ข้อความที่ฐานข้อมูลได้รับ', lines: ['SELECT title FROM albums', 'WHERE public = true', "AND title = 'Rock 'n' Roll'"], bad: [2], w: 310, what: 'คำสั่งที่ต่อเสร็จแล้ว ไม่มีรอยต่อบอกว่าส่วนไหนมาจากผู้ใช้' },
    rows: { kind: 'table', at: [555, 430], color: 'rose', title: 'แถวที่ได้กลับมา', cols: ['ชื่อ', 'เปิดขาย'], rows: albums, bad: [2, 3], w: 270, what: 'แผ่นที่ยังไม่เปิดขายไม่ควรออกมาให้ลูกค้าเห็น' },
    intent: { kind: 'cells', at: [360, 200], color: 'amber', cells: ["title = '", "x' OR '1'='1", "'"], hot: [1], cellW: 190, label: 'ที่เราตั้งใจ', index: ['คำสั่ง', 'ข้อมูล', 'คำสั่ง'], what: 'ช่องกลางคือสิ่งที่ผู้ใช้พิมพ์ เราอยากให้เป็นแค่ชื่อแผ่น' },
    read: { kind: 'cells', at: [360, 430], color: 'rose', cells: ["title = 'x'", 'OR', "'1'='1'"], bad: [1, 2], cellW: 190, label: 'ที่ฐานข้อมูลอ่านได้', index: ['เงื่อนไข', 'หรือ', 'จริงเสมอ'], what: 'ข้อมูลส่วนหนึ่งกลายเป็นเงื่อนไขใหม่ของคำสั่ง' },
    tmpl: { kind: 'card', at: [195, 390], color: 'violet', title: 'ช่องที่ 1: คำสั่ง', lines: ['… WHERE public = true', 'AND title = $1'], hot: [1], w: 280, what: 'โครงคำสั่งที่เราเขียนเอง $1 คือที่ว่างสำหรับค่า' },
    val: { kind: 'card', at: [195, 520], color: 'amber', title: 'ช่องที่ 2: ค่า', lines: ["$1 = Rock 'n' Roll"], w: 280, what: 'ค่าจากผู้ใช้ ส่งแยกจากคำสั่ง' },
    db: { kind: 'database', at: [570, 445], color: 'teal', label: 'ฐานข้อมูล', what: 'อ่านโครงคำสั่งจากช่องแรก แล้วใช้ช่องที่สองเป็นแค่ค่า' },
    map: { kind: 'table', at: [400, 440], color: 'violet', title: 'คำของลูกค้าใช้เลือกแถวเท่านั้น', cols: ['ลูกค้าส่งมา', 'ที่ใช้ใน ORDER BY'], rows: [['price', 'price'], ['newest', 'created_at DESC'], ['คำอื่นๆ', 'title']], w: 440, what: 'ค่าทางขวาเราเขียนเองทั้งหมด' },
    body: { kind: 'card', at: [150, 400], color: 'rose', title: 'สิ่งที่ส่งมา', lines: ['{ "code":', '  { "$ne": "" } }'], bad: [1], w: 230, what: 'ช่อง code ควรเป็นข้อความ แต่คนส่งใส่วัตถุมาแทน' },
    coupons: { kind: 'table', at: [530, 420], color: 'teal', title: 'คูปองในฐานข้อมูล', cols: ['code', 'ส่วนลด'], rows: [['VIP50', '50%'], ['STAFF30', '30%'], ['MAY10', '10%']], w: 300, what: 'คูปองทั้งหมดของร้าน' },
    stop: { kind: 'shield', at: [400, 440], color: 'emerald', label: 'ตอบ 400', what: 'คำขอถูกปฏิเสธก่อนไปถึงฐานข้อมูล' },
    file: { kind: 'card', at: [150, 400], color: 'amber', title: 'ชื่อไฟล์ที่ส่งมา', lines: ['cover.jpg; whoami'], w: 220, what: 'เครื่องหมาย ; มีความหมายพิเศษในเชลล์' },
    viaShell: { kind: 'card', at: [530, 360], color: 'rose', title: 'exec: เชลล์เห็น 2 คำสั่ง', lines: ['1) magick cover.jpg', '2) whoami out.png'], bad: [1], w: 290, what: 'เชลล์ตัดคำสั่งที่เครื่องหมาย ; แล้วรันส่วนหลังต่อ' },
    direct: { kind: 'card', at: [530, 505], color: 'emerald', title: 'execFile: ค่าเดียวทั้งก้อน', lines: ['ไฟล์ "cover.jpg; whoami"'], hot: [0], w: 290, what: 'โปรแกรมได้ชื่อไฟล์แปลกๆ หนึ่งชื่อ หาไฟล์ไม่เจอก็แค่ error' },
    sum: { kind: 'table', at: [440, 400], color: 'violet', title: 'ส่งค่าแยกจากคำสั่ง', cols: ['ที่ไหน', 'ทำอย่างไร'], rows: [['ค่าใน SQL', 'ใส่ผ่าน $1'], ['ชื่อคอลัมน์', 'เลือกจากรายการของเรา'], ['MongoDB', 'ตรวจว่าเป็นข้อความ'], ['โปรแกรมอื่น', 'execFile']], w: 460, what: 'วิธีส่งค่าให้เป็นแค่ข้อมูลในแต่ละที่' },
  },
  wires: {
    put: { from: 'form', to: 'code', color: 'amber', label: 'q' },
    made: { from: 'code', to: 'sql', color: 'rose' },
    got: { from: 'sql', to: 'rows', color: 'rose' },
  },
  steps: {
    'odd-title': { show: ['form', 'tries'], focus: ['form', 'tries'], set: { form: { at: [160, 190] } }, wires: { a: { from: 'form', to: 'tries', color: 'rose' } } },
    glue: { show: ['form', 'code', 'sql'], focus: ['form', 'code', 'sql'], set: { sql: { at: [360, 440], w: 420 } }, wires: { put: true, made: true } },
    injected: {
      show: ['form', 'code', 'sql', 'rows'], focus: ['form', 'sql', 'rows'],
      set: { form: { lines: ['ค้นหาชื่อแผ่น', "x' OR '1'='1"] }, sql: { lines: ['SELECT title FROM albums', 'WHERE public = true', "AND title = 'x' OR '1'='1'"] } },
      wires: { put: true, made: true, got: true },
    },
    mixed: { show: ['intent', 'read'], focus: ['intent', 'read'], wires: { a: { from: 'intent', to: 'read', color: 'rose', label: 'ต่อเป็นข้อความเดียว' } } },
    blocklist: {
      show: ['code', 'tries'], focus: ['code', 'tries'],
      set: { code: { at: [360, 160], w: 480, lines: ['const safe = q.replaceAll("\'", "")', '// ช่องที่เป็นตัวเลขไม่มี \' ครอบอยู่', '"… WHERE id = " + safe'], bad: [0] }, tries: { at: [360, 410], w: 580, title: 'หลังลบเครื่องหมายแล้ว', cols: ['พิมพ์มา', 'คำสั่งที่ได้', 'ผล'], rows: [["Rock 'n' Roll", "title = 'Rock n Roll'", 'หาไม่เจอ'], ['5 OR 1=1', 'id = 5 OR 1=1', 'ได้ทุกแถว']], bad: [0, 1] } },
      wires: { a: { from: 'code', to: 'tries', color: 'rose' } },
    },
    params: {
      show: ['code', 'tmpl', 'val', 'db'], focus: ['code', 'tmpl', 'val', 'db'],
      set: { code: { at: [360, 150], w: 480, lines: ['const sql = "SELECT title FROM albums"', '  + " WHERE public = true AND title = $1"', 'await db.query(sql, [q])'], bad: [], hot: [1, 2] } },
      wires: { a: { from: 'tmpl', to: 'db', color: 'violet', straight: true }, b: { from: 'val', to: 'db', color: 'amber', straight: true }, c: { from: 'code', to: 'tmpl', color: 'blue', flow: 'none' } },
    },
    literal: {
      show: ['tmpl', 'val', 'db', 'tries'], focus: ['tmpl', 'val', 'db', 'tries'],
      set: { tmpl: { at: [180, 140] }, val: { at: [180, 270], lines: ["$1 = x' OR '1'='1"] }, db: { at: [570, 190] }, tries: { at: [360, 470], w: 560, title: 'ลองค้นอีกครั้ง', rows: [["Rock 'n' Roll", 'เจอ 1 แผ่น'], ["x' OR '1'='1", 'ไม่เจอแผ่นชื่อนี้']], bad: [], hot: [0, 1] } },
      wires: { a: { from: 'tmpl', to: 'db', color: 'violet', straight: true }, b: { from: 'val', to: 'db', color: 'amber', straight: true }, c: { from: 'db', to: 'tries', color: 'teal' } },
    },
    'order-by': {
      show: ['code', 'map'], focus: ['code', 'map'],
      set: { code: { at: [360, 170], w: 520, lines: ['const allowed = new Map([', '  ["price", "price"],', '  ["newest", "created_at DESC"],', '])', 'const order = allowed.get(sort) ?? "title"'], bad: [], hot: [4] } },
      wires: { a: { from: 'code', to: 'map', color: 'violet' } },
    },
    mongo: {
      show: ['code', 'body', 'coupons'], focus: ['code', 'body', 'coupons'],
      set: { code: { at: [360, 170], w: 480, lines: ['const { code } = req.body', 'await coupons.findOne({ code })'], bad: [1] }, coupons: { hot: [0] } },
      wires: { a: { from: 'body', to: 'code', color: 'rose' }, b: { from: 'code', to: 'coupons', color: 'rose', label: 'รหัสใดก็ได้' } },
    },
    'type-check': {
      show: ['code', 'body', 'stop', 'coupons'], focus: ['code', 'body', 'stop'],
      set: { code: { at: [360, 160], w: 480, lines: ['const { code } = req.body', 'if (typeof code !== "string")', '  return res.status(400).end()', 'await coupons.findOne({ code })'], bad: [], hot: [1, 2] }, body: { at: [150, 440] }, coupons: { at: [590, 440], w: 200 } },
      wires: { a: { from: 'body', to: 'stop', color: 'rose' } },
    },
    shell: {
      show: ['code', 'file', 'viaShell', 'direct'], focus: ['code', 'file', 'viaShell', 'direct'],
      set: { code: { at: [360, 150], w: 520, lines: ['exec("magick " + file + " out.png")', 'execFile("magick", [file, "out.png"])'], bad: [0], hot: [1] }, file: { at: [150, 430] } },
      wires: { a: { from: 'file', to: 'viaShell', color: 'rose', straight: true }, b: { from: 'file', to: 'direct', color: 'emerald', straight: true } },
    },
    recap: { show: ['form', 'sum'], focus: ['form', 'sum'], wires: { a: { from: 'form', to: 'sum', color: 'amber', label: 'ข้อมูล' } } },
  },
});
