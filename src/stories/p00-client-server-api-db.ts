import { defineStory } from '@/stage/types';

const placed = ['ออเดอร์ #42', 'ครัวซองต์ 2 ชิ้น', 'รวม ฿90'];

export default defineStory({
  cast: {
    stale: { kind: 'screen', at: [140, 440], color: 'amber', title: 'โน้ตบุ๊กที่เปิดค้างไว้', lines: ['ออเดอร์ #42', 'สถานะ: กำลังทำ'], bad: [1], w: 210, what: 'ภาพของข้อมูลตอนที่โหลดหน้ามา ยังไม่รู้ว่าของจริงเปลี่ยนไปแล้ว' },
    states: { kind: 'table', at: [470, 200], color: 'violet', title: 'หน้าจอเดียว มีได้สี่แบบ', cols: ['ตอนนี้', 'ควรเห็นอะไร'], rows: [['กำลังรอ', 'บอกว่ากำลังโหลด'], ['สำเร็จ', 'รายการออเดอร์'], ['สำเร็จแต่ว่าง', 'ยังไม่มีออเดอร์'], ['พลาด', 'บอกเหตุผลและปุ่มลองใหม่']], w: 400, what: 'สิ่งที่หน้าจอต้องเตรียมไว้ เพราะคำตอบอาจช้า ว่าง หรือไม่มา' },
    asks: { kind: 'table', at: [360, 440], color: 'amber', title: 'คำขอที่มาถึงเซิร์ฟเวอร์', cols: ['คำขอ', 'แนบอะไรมา', 'ผล'], rows: [['GET /orders/42', 'บัตรของฟ้า', 'เห็นออเดอร์'], ['GET /orders/42', 'ไม่มี', '401 คุณคือใคร']], hot: [0], bad: [1], w: 500, what: 'เซิร์ฟเวอร์ดูแต่ละคำขอแยกกัน ไม่ได้จำว่าใครเพิ่งถามไป' },
    split: { kind: 'table', at: [360, 440], color: 'violet', title: 'แยกกันแล้วได้อะไร', cols: ['อยากเปลี่ยน', 'แตะส่วนไหน'], rows: [['สีปุ่ม', 'หน้าจอ'], ['วิธีคิดส่วนลด', 'เซิร์ฟเวอร์'], ['รับลูกค้าเพิ่ม', 'เพิ่มเซิร์ฟเวอร์'], ['เพิ่มแอปมือถือ', 'หน้าจอใหม่ เซิร์ฟเวอร์เดิม']], w: 440, what: 'งานแต่ละแบบแตะส่วนเดียว ส่วนที่เหลือไม่ต้องรู้' },
    app: { kind: 'screen', at: [140, 190], color: 'amber', title: 'มือถือของฟ้า', lines: ['ครัวซองต์ ฿45', 'จำนวน 2 ชิ้น'], button: 'สั่งเลย', w: 200, what: 'หน้าจอที่ฟ้าเห็นและกดได้ ทำงานอยู่บนเครื่องของฟ้าเอง' },
    web: { kind: 'screen', at: [570, 440], color: 'amber', title: 'โน้ตบุ๊กของฟ้า', lines: placed, w: 210, what: 'อีกเครื่องหนึ่งของฟ้า เปิดเว็บเดียวกันแต่ไม่ได้ต่อกับมือถือ' },
    middle: { kind: 'cloud', at: [360, 310], color: 'slate', label: 'อะไรอยู่ตรงกลาง', what: 'ส่วนที่ฟ้ามองไม่เห็น เราจะเปิดดูในขั้นถัดไป' },
    server: { kind: 'server', at: [360, 310], color: 'blue', label: 'เซิร์ฟเวอร์', sub: 'server', what: 'คอมพิวเตอร์ของร้านที่เปิดรอรับคำขอ แล้วคิดหาคำตอบ' },
    db: { kind: 'database', at: [590, 450], color: 'teal', label: 'ฐานข้อมูล', sub: 'database', what: 'ที่เก็บข้อมูลของร้าน ปิดเปิดเครื่องใหม่ข้อมูลก็ยังอยู่' },
    page: { kind: 'code', at: [230, 440], color: 'amber', title: 'โค้ดที่รันบนเครื่องของฟ้า', lines: ['let qty = 2', 'show("฿" + 45 * qty)', 'button.onclick = sendOrder'], what: 'โค้ดฝั่งหน้าจอ เจ้าของเครื่องเปิดดูและแก้ได้' },
    req: { kind: 'card', at: [340, 450], color: 'amber', title: 'คำขอ (request)', lines: ['POST /orders', '{ "item": 7, "qty": 2 }'], hot: [0], what: 'ข้อความที่หน้าจอส่งไปบอกเซิร์ฟเวอร์ว่าอยากทำอะไร' },
    res: { kind: 'card', at: [340, 450], color: 'teal', title: 'คำตอบ (response)', lines: ['201 Created', '{ "id": 42, "total": 90 }'], hot: [0], what: 'ข้อความที่เซิร์ฟเวอร์ส่งกลับมา มีเลขบอกผลและข้อมูล' },
    code: { kind: 'code', at: [212, 430], color: 'violet', title: 'โค้ดบนเซิร์ฟเวอร์', lines: ['const item = await menu.find(7)', 'const total = item.price * 2', 'await orders.add({ total })'], hot: [0, 1, 2], what: 'กฎของร้าน ลูกค้าเข้ามาแก้ตรงนี้ไม่ได้' },
    menu: { kind: 'table', at: [560, 170], color: 'teal', title: 'ตารางเมนู', cols: ['รหัส', 'สินค้า', 'ราคา'], rows: [['6', 'สโคน', '60'], ['7', 'ครัวซองต์', '45']], hot: [1], w: 240, what: 'ราคาจริงของสินค้า เก็บอยู่ในฐานข้อมูลของร้าน' },
    orders: { kind: 'table', at: [560, 440], color: 'teal', title: 'ตารางออเดอร์', cols: ['เลขที่', 'สินค้า', 'รวม'], rows: [['41', 'สโคน', '60'], ['42', 'ครัวซองต์', '90']], hot: [1], w: 240, what: 'ออเดอร์ทั้งหมดที่บันทึกไว้ในฐานข้อมูล' },
    memory: { kind: 'card', at: [190, 440], color: 'rose', title: 'ตัวแปรในโปรแกรม', lines: ['orders = [ ]', 'ออเดอร์ 42 หายไปแล้ว'], bad: [0, 1], what: 'ตัวแปรอยู่ในหน่วยความจำ พอโปรแกรมเริ่มใหม่ก็กลับไปว่าง' },
    api: { kind: 'table', at: [470, 190], color: 'violet', title: 'API ของร้าน', cols: ['คำขอ', 'ใช้ทำอะไร'], rows: [['GET /menu', 'ดูเมนู'], ['POST /orders', 'สั่งซื้อ'], ['GET /orders/42', 'ดูออเดอร์'], ['PATCH /orders/42', 'แก้บางส่วน'], ['DELETE /orders/42', 'ยกเลิก']], w: 340, what: 'รายการที่ขอได้ เว็บและแอปมือถือใช้รายการเดียวกัน' },
    codes: { kind: 'table', at: [480, 200], color: 'violet', title: 'รหัสสถานะที่เจอบ่อย', cols: ['เลข', 'ความหมาย'], rows: [['200', 'สำเร็จ'], ['201', 'สร้างให้แล้ว'], ['400', 'คำขอไม่ถูกต้อง'], ['401', 'ยังไม่ล็อกอิน'], ['404', 'หาไม่เจอ'], ['500', 'เซิร์ฟเวอร์ทำงานพลาด']], w: 300, what: 'หลักแรกบอกกลุ่ม 2 สำเร็จ 4 คำขอมีปัญหา 5 เซิร์ฟเวอร์มีปัญหา' },
    fake: { kind: 'card', at: [140, 200], color: 'rose', title: 'คำขอที่ถูกแก้', lines: ['POST /orders', '"item": 7, "qty": 2', '"price": 1'], bad: [2], what: 'ผู้ใช้แก้ข้อความก่อนส่งได้ เพราะมันออกจากเครื่องของเขาเอง' },
    net: { kind: 'table', at: [500, 180], color: 'blue', title: 'F12 › Network', cols: ['Name', 'Status', 'Time'], rows: [['menu', '200', '31 ms'], ['orders', '201', '48 ms'], ['logo.png', '200', '12 ms']], hot: [1], w: 320, what: 'รายการคำขอที่หน้าเว็บส่งออกไป หนึ่งแถวคือหนึ่งคำขอ' },
  },
  wires: {
    ask: { from: 'app', to: 'server', color: 'amber', flow: 'both' },
    store: { from: 'server', to: 'db', color: 'teal', flow: 'both' },
    out1: { from: 'app', to: 'req', color: 'amber', flip: true },
    out2: { from: 'req', to: 'server', color: 'amber' },
    back1: { from: 'server', to: 'res', color: 'teal', flip: true },
    back2: { from: 'res', to: 'app', color: 'teal' },
  },
  steps: {
    'two-screens': {
      show: ['app', 'middle', 'web'], focus: ['app', 'middle', 'web'], set: { app: { lines: placed, button: undefined } },
      wires: { a: { from: 'app', to: 'middle', color: 'slate', dashed: true, flow: 'none' }, b: { from: 'middle', to: 'web', color: 'slate', dashed: true, flow: 'none' } },
    },
    'three-parts': {
      show: ['app', 'server', 'db'], focus: ['app', 'server', 'db'], set: { app: { label: 'หน้าจอ' } },
      wires: { ask: { flow: 'forward', label: 'ส่งออเดอร์' }, store: { flow: 'forward', label: 'เก็บไว้' } },
    },
    client: {
      show: ['app', 'page', 'server'], focus: ['app', 'page'], set: { app: { label: 'ไคลเอนต์ (client)' }, server: { at: [570, 260] }, page: { hot: [0, 1, 2] } },
      wires: { runs: { from: 'app', to: 'page', color: 'amber', flow: 'none' } },
    },
    request: {
      show: ['app', 'req', 'server'], focus: ['app', 'req', 'server'], set: { server: { at: [570, 220] } }, wires: { out1: true, out2: true },
    },
    'server-work': {
      show: ['server', 'code', 'menu', 'orders'], focus: ['code', 'menu', 'orders'], set: { server: { at: [170, 190] }, code: { at: [192, 430] }, menu: { at: [575, 170] }, orders: { at: [575, 440] } },
      wires: { run: { from: 'server', to: 'code', color: 'blue', flow: 'none' }, price: { from: 'menu.1', to: 'code.0', color: 'teal', label: '฿45' }, save: { from: 'code.2', to: 'orders.1', color: 'teal', label: '฿90' } },
      hud: [{ label: 'ราคาต่อชิ้น', value: '฿45' }, { label: 'ยอดรวม', value: '฿90', tone: 'good' }],
    },
    restart: {
      show: ['server', 'memory', 'orders', 'db'], focus: ['server', 'memory', 'orders', 'db'],
      set: { server: { at: [190, 180], badge: 'เพิ่งเริ่มใหม่', badgeTone: 'rose' }, db: { at: [560, 180], sub: 'อยู่บนดิสก์' }, orders: { label: 'ยังอยู่ครบ' } },
      wires: { lost: { from: 'server', to: 'memory', color: 'rose', flow: 'none' }, kept: { from: 'db', to: 'orders', color: 'teal', flow: 'none' } },
    },
    'truth': {
      show: ['db', 'orders', 'stale'], focus: ['orders', 'stale', 'db'],
      set: { db: { at: [190, 180] }, orders: { at: [540, 190], w: 280, cols: ['เลขที่', 'สินค้า', 'สถานะ'], rows: [['41', 'สโคน', 'ส่งแล้ว'], ['42', 'ครัวซองต์', 'พร้อมส่ง']], label: 'ตัวจริง' }, stale: { at: [470, 450], label: 'สำเนาเมื่อ 10 นาทีก่อน' } },
      wires: { kept: { from: 'db', to: 'orders', color: 'teal', flow: 'none' } },
    },
    response: {
      show: ['app', 'res', 'server'], focus: ['app', 'res', 'server'],
      set: { app: { lines: ['สั่งสำเร็จ', 'ออเดอร์ #42', 'รวม ฿90'], button: undefined, hot: [0] }, server: { at: [570, 220] } }, wires: { back1: true, back2: true },
    },
    'waiting': {
      show: ['app', 'states', 'server'], focus: ['app', 'states'],
      set: { app: { at: [130, 210], lines: ['ออเดอร์ของฉัน', 'กำลังโหลด…'], button: undefined, hot: [1] }, states: { hot: [0] }, server: { at: [470, 470] } },
      wires: { back: { from: 'server', to: 'app', color: 'slate', dashed: true } },
    },
    'forget': {
      show: ['app', 'server', 'asks'], focus: ['app', 'server', 'asks'],
      set: { app: { at: [160, 180], lines: ['ล็อกอินแล้ว', 'ออเดอร์ของฉัน'], button: undefined }, server: { at: [560, 180] } },
      wires: { ask: { label: 'แนบบัตรทุกครั้ง' } },
    },
    api: {
      show: ['app', 'web', 'api', 'server'], focus: ['app', 'web', 'api'], set: { app: { at: [140, 180] }, web: { at: [140, 450], lines: ['ครัวซองต์ ฿45', 'จำนวน 2 ชิ้น'], button: 'สั่งเลย' }, server: { at: [590, 470] }, api: { hot: [1] } },
      wires: { a: { from: 'app', to: 'api', color: 'amber' }, b: { from: 'web', to: 'api', color: 'amber' }, c: { from: 'api', to: 'server', color: 'blue' } },
    },
    status: {
      show: ['app', 'codes', 'server'], focus: ['app', 'codes'],
      set: { app: { at: [140, 180], lines: ['ขอดูออเดอร์ 99', 'ไม่พบออเดอร์นี้'], button: undefined, bad: [1] }, server: { at: [590, 480] }, codes: { hot: [4] } },
      wires: { miss: { from: 'server', to: 'app', color: 'rose', label: '404' } },
    },
    trust: {
      show: ['fake', 'server', 'menu'], focus: ['fake', 'server', 'menu'], set: { fake: { at: [150, 200] }, server: { at: [370, 320] }, menu: { at: [560, 480] } },
      wires: { send: { from: 'fake', to: 'server', color: 'rose' }, real: { from: 'server', to: 'menu', color: 'teal', flow: 'both', label: 'หาราคาจริง' } },
      hud: [{ label: 'ราคาที่แนบมา', value: '฿1', tone: 'bad' }, { label: 'ราคาที่ใช้', value: '฿45', tone: 'good' }],
    },
    'why-split': {
      show: ['app', 'server', 'db', 'split'], focus: ['app', 'server', 'db', 'split'],
      set: { app: { at: [130, 170], lines: ['ครัวซองต์ ฿45', 'จำนวน 2 ชิ้น'] }, server: { at: [370, 180] }, db: { at: [590, 180] }, split: { at: [360, 450] } },
      wires: { ask: true, store: true },
    },
    devtools: {
      show: ['web', 'net', 'res'], focus: ['web', 'net', 'res'], set: { web: { at: [150, 200], title: 'เว็บร้านขนม', lines: ['สั่งสำเร็จ', 'ออเดอร์ #42', 'รวม ฿90'] }, res: { at: [430, 440], title: 'คำตอบของแถว orders' } },
      wires: { a: { from: 'web', to: 'net', color: 'blue', flow: 'none' }, b: { from: 'net', to: 'res', color: 'teal' } },
    },
    recap: { like: 'three-parts', set: { app: { label: 'ไคลเอนต์', sub: 'แสดงผล' }, server: { sub: 'คิดและตรวจ' }, db: { sub: 'เก็บข้อมูล' } }, wires: { ask: { label: 'ตาม API', flow: 'both' }, store: { flow: 'both', label: '' } } },
  },
});
