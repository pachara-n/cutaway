import { defineStory } from '@/stage/types';

const menu = ['เมนูวันนี้', 'ก๋วยเตี๋ยว 45', 'เกาเหลา 55'];

export default defineStory({
  cast: {
    waves: { kind: 'lanes', at: [360, 200], color: 'violet', w: 660, span: 12, lanes: [{ name: 'หน้าเว็บ', items: [{ at: 0, len: 3, text: 'HTML', tone: 'teal' }] }, { name: 'โค้ด', items: [{ at: 3, len: 3, text: 'order.js', tone: 'amber' }] }, { name: 'ข้อมูล', items: [{ at: 6, len: 3, text: 'รายการโปรด', tone: 'rose' }] }, { name: 'รูป', items: [{ at: 9, len: 3, text: 'รูปในรายการ', tone: 'rose' }] }], label: 'รอกันเป็นทอด 4 รอบ', what: 'แต่ละแถวเริ่มได้เมื่อแถวบนเสร็จ เพราะเพิ่งรู้ว่าต้องขออะไรต่อ' },
    together: { kind: 'lanes', at: [360, 460], color: 'teal', w: 660, span: 12, lanes: [{ name: 'หน้าเว็บ', items: [{ at: 0, len: 3, text: 'HTML', tone: 'teal' }] }, { name: 'โค้ด', items: [{ at: 3, len: 3, text: 'order.js', tone: 'amber' }] }, { name: 'ข้อมูล', items: [{ at: 3, len: 3, text: 'รายการโปรด', tone: 'amber' }] }, { name: 'รูป', items: [{ at: 6, len: 3, text: 'รูปในรายการ', tone: 'teal' }] }], label: 'บอกตั้งแต่ใน HTML เหลือ 3 รอบ', what: 'สิ่งที่รู้อยู่แล้วว่าต้องใช้ ถูกขอไปพร้อมกัน' },
    kinds: { kind: 'table', at: [420, 440], color: 'violet', w: 500, title: 'คำตอบนี้ใช้ร่วมกันได้ไหม', cols: ['สิ่งที่ขอ', 'ทุกคนได้เหมือนกันไหม', 'ทำอย่างไร'], rows: [['โลโก้ร้าน', 'เหมือน', 'เตรียมไว้ก่อน'], ['หน้าเมนู', 'เหมือนทั้งวัน', 'สร้างแล้วเก็บไว้'], ['ออเดอร์ของฉัน', 'ไม่เหมือน', 'สร้างตอนขอ']], hot: [0, 1], what: 'ยิ่งคำตอบเหมือนกันสำหรับหลายคน ยิ่งเตรียมไว้ล่วงหน้าได้' },
    near: { kind: 'server', at: [360, 420], color: 'teal', label: 'เครื่องใกล้ฟ้า', sub: 'เก็บสำเนารูป', what: 'เครื่องของ CDN ที่เก็บสำเนาไฟล์ไว้ใกล้ผู้ใช้' },
    far: { kind: 'server', at: [600, 180], color: 'blue', label: 'เครื่องของร้าน', sub: 'อยู่อีกทวีป', what: 'เครื่องต้นทางที่มีไฟล์ตัวจริง' },
    browser: { kind: 'screen', at: [140, 300], color: 'amber', w: 200, title: 'krua.example', lines: ['', 'กำลังโหลด…', ''], label: 'เบราว์เซอร์ของฟ้า', what: 'โปรแกรมที่ส่งคำขอแทนเรา แล้ววาดคำตอบเป็นหน้าเว็บ' },
    dns: { kind: 'table', at: [520, 300], color: 'violet', w: 310, title: 'DNS: ชื่อไหนอยู่เลขอะไร', cols: ['ชื่อเว็บ', 'เลขไอพี'], rows: [['bakery.example', '198.51.100.4'], ['krua.example', '203.0.113.10'], ['music.example', '192.0.2.77']], hot: [1], what: 'ระบบที่ตอบได้ว่าชื่อเว็บนี้อยู่ที่เลขไอพีอะไร' },
    front: { kind: 'server', at: [400, 210], color: 'blue', label: 'เครื่องด่านหน้า', what: 'เครื่องที่รับคำขอจากข้างนอก แล้วส่งต่อให้แอปข้างหลัง' },
    app: { kind: 'gear', at: [612, 210], color: 'blue', label: 'แอปของร้าน', what: 'โค้ดที่เราเขียน อ่านคำขอแล้วสร้างคำตอบ' },
    db: { kind: 'database', at: [612, 460], color: 'blue', label: 'ฐานข้อมูล', what: 'ที่เก็บรายการอาหารและราคา' },
    pact: { kind: 'card', at: [440, 460], color: 'violet', title: 'ตกลงกันก่อนส่งข้อมูล', lines: ['1. สร้างการเชื่อมต่อ (TCP)', '2. ตกลงวิธีเข้ารหัส (TLS)'], what: 'สองเรื่องที่ต้องเรียบร้อยก่อนส่งคำขอ' },
    req: { kind: 'code', at: [440, 460], color: 'amber', title: 'คำขอ', lines: ['GET /menu HTTP/1.1', 'Host: krua.example'], w: 290, hot: [0], what: 'ข้อความที่บอกว่าอยากได้หน้าไหนของเว็บไหน' },
    rows: { kind: 'table', at: [330, 470], color: 'teal', w: 260, title: 'เมนูที่หาเจอ', cols: ['ชื่อ', 'ราคา'], rows: [['ก๋วยเตี๋ยว', '45'], ['เกาเหลา', '55']], hot: [0, 1], what: 'ข้อมูลที่ฐานข้อมูลส่งกลับให้แอป' },
    res: { kind: 'code', at: [430, 460], color: 'teal', title: 'คำตอบ', lines: ['HTTP/1.1 200 OK', 'Content-Type: text/html', '', '<h1>เมนูวันนี้</h1>'], hot: [0], what: 'เลขสถานะ ข้อมูลกำกับ และเนื้อหาของหน้า' },
    files: { kind: 'table', at: [510, 310], color: 'violet', w: 330, title: 'ไฟล์ที่ HTML บอกให้ขอเพิ่ม', cols: ['ไฟล์', 'ใช้ทำอะไร'], rows: [['style.css', 'สีและตำแหน่ง'], ['noodle.jpg', 'รูปอาหาร'], ['order.js', 'ปุ่มสั่งอาหาร']], hot: [0, 1, 2], what: 'ไฟล์ประกอบ แต่ละไฟล์คือคำขออีกหนึ่งครั้ง' },
    time: {
      kind: 'lanes', at: [360, 420], color: 'slate', w: 660, span: 600, what: 'เวลาของแต่ละขั้น หน่วยเป็นมิลลิวินาที',
      lanes: [
        { name: 'ถามที่อยู่', items: [{ at: 0, len: 40, text: '40', tone: 'violet' }] },
        { name: 'เชื่อมต่อ', items: [{ at: 40, len: 100, text: '100', tone: 'violet' }] },
        { name: 'ส่งไป ทำงาน ตอบกลับ', items: [{ at: 140, len: 25, text: '', tone: 'amber' }, { at: 165, len: 210, text: 'แอป 210', tone: 'blue' }, { at: 375, len: 25, text: '', tone: 'amber' }] },
        { name: 'รับเนื้อหา', items: [{ at: 400, len: 80, text: '80', tone: 'teal' }] },
        { name: 'วาดหน้าเว็บ', items: [{ at: 480, len: 120, text: '120', tone: 'teal' }] },
      ],
    },
    codes: { kind: 'table', at: [420, 470], color: 'rose', w: 400, title: 'เครื่องด่านหน้าตอบแทน', cols: ['รหัส', 'เกิดอะไรกับแอปข้างหลัง'], rows: [['502', 'ปิดอยู่ หรือตอบมาใช้ไม่ได้'], ['504', 'ยังไม่ตอบจนหมดเวลารอ']], what: 'สองรหัสที่เครื่องด่านหน้าสร้างขึ้นเอง' },
  },
  wires: {
    ask: { from: 'browser', to: 'dns.1', color: 'amber', flow: 'both' },
    go: { from: 'browser', to: 'front', color: 'amber' },
    pass: { from: 'front', to: 'app', color: 'amber', label: 'ส่งต่อ' },
    query: { from: 'app', to: 'db', color: 'violet', label: 'วันนี้มีอะไร', flow: 'both' },
    back1: { from: 'app', to: 'front', color: 'teal' },
    back2: { from: 'front', to: 'browser', color: 'teal', label: '200' },
  },
  steps: {
    enter: {
      show: ['browser', 'time'], focus: ['browser', 'time'],
      set: { browser: { at: [360, 210], w: 380, lines: ['krua.example/menu', '', 'กำลังโหลด…', '', ''], hot: [0] }, time: { at: [360, 480], lanes: [{ name: '600 ms', items: [{ at: 0, len: 600, text: 'ช่วงนี้เกิดอะไรขึ้นบ้าง', tone: 'amber' }] }] } },
    },
    address: { show: ['browser', 'dns'], focus: ['browser', 'dns'], set: { browser: { at: [150, 210], lines: ['ต้องไปที่', '203.0.113.10', ''], hot: [1] }, dns: { at: [500, 430] } }, wires: { ask: true }, hud: [{ label: 'ผ่านไป', value: '40 ms' }] },
    connect: { show: ['browser', 'front', 'pact'], focus: ['browser', 'front', 'pact'], wires: { go: { flow: 'both', color: 'violet' } }, set: { front: { at: [570, 210], label: 'เครื่องของร้าน', sub: '203.0.113.10' } }, hud: [{ label: 'ผ่านไป', value: '140 ms' }] },
    request: { show: ['browser', 'front', 'req'], focus: ['browser', 'front', 'req'], wires: { go: { label: 'GET /menu' } }, set: { front: { at: [570, 210], label: 'เครื่องของร้าน', sub: '203.0.113.10' } }, hud: [{ label: 'ผ่านไป', value: '140 ms' }] },
    'front-server': { show: ['browser', 'front', 'app', 'req'], focus: ['front', 'app'], wires: { go: true, pass: true }, hud: [{ label: 'ผ่านไป', value: '165 ms' }] },
    'app-db': { show: ['browser', 'front', 'app', 'db', 'rows'], focus: ['app', 'db', 'rows'], wires: { query: true, found: { from: 'db', to: 'rows', color: 'teal' } }, hud: [{ label: 'ผ่านไป', value: '375 ms' }] },
    response: { show: ['browser', 'front', 'app', 'res'], focus: ['browser', 'front', 'app', 'res'], set: { browser: { lines: ['ได้รับ HTML', 'กำลังอ่าน…', ''] } }, wires: { back1: true, back2: true }, hud: [{ label: 'ผ่านไป', value: '400 ms' }] },
    render: {
      show: ['res', 'browser', 'files'], focus: ['res', 'browser', 'files'],
      set: { browser: { at: [150, 390], w: 220, lines: menu, button: 'สั่งอาหาร' }, files: { at: [510, 400] }, res: { at: [510, 170], title: 'HTML ที่ได้มา', lines: ['<link href="style.css">', '<img src="noodle.jpg">', '<script src="order.js">'], hot: [0, 1, 2] } },
      wires: { read: { from: 'res', to: 'browser', color: 'teal', flip: false }, f1: { from: 'files.0', to: 'browser', color: 'teal' }, f2: { from: 'files.1', to: 'browser', color: 'teal' }, f3: { from: 'files.2', to: 'browser', color: 'teal' } }, hud: [{ label: 'ผ่านไป', value: '600 ms' }],
    },
    'waterfall': {
      show: ['waves', 'together'], focus: ['waves', 'together'],
      hud: [{ label: 'รอต่อกัน', value: '4 รอบ', tone: 'bad' }, { label: 'ขอพร้อมกัน', value: '3 รอบ', tone: 'good' }],
    },
    'where-time': {
      show: ['browser', 'time'], focus: ['time'], set: { browser: { at: [560, 150], lines: menu, label: undefined }, time: { cursor: 400 } },
      hud: [{ label: 'TTFB', value: '400 ms', tone: 'warn' }, { label: 'ทั้งหมด', value: '600 ms' }],
    },
    'second-visit': {
      like: 'where-time',
      set: { time: { cursor: 260, lanes: [
        { name: 'ถามที่อยู่', items: [{ at: 0, len: 90, text: 'จำได้แล้ว', tone: 'emerald' }] },
        { name: 'เชื่อมต่อ', items: [{ at: 0, len: 90, text: 'ใช้ต่อได้', tone: 'emerald' }] },
        { name: 'ส่งไป ทำงาน ตอบกลับ', items: [{ at: 0, len: 25, text: '', tone: 'amber' }, { at: 25, len: 210, text: 'แอป 210', tone: 'blue' }, { at: 235, len: 25, text: '', tone: 'amber' }] },
        { name: 'รับเนื้อหา', items: [{ at: 260, len: 30, text: '30', tone: 'teal' }] },
        { name: 'วาดหน้าเว็บ', items: [{ at: 290, len: 70, text: '70', tone: 'teal' }] },
      ] } },
      hud: [{ label: 'TTFB', value: '260 ms', tone: 'good' }, { label: 'ทั้งหมด', value: '360 ms', tone: 'good' }],
    },
    'static': {
      show: ['front', 'app', 'kinds'], focus: ['front', 'kinds'],
      set: { front: { at: [200, 180] }, app: { at: [560, 180] }, kinds: { at: [360, 450] } },
      wires: { pass: { label: 'เฉพาะที่ต้องสร้างสด' } },
    },
    'distance': {
      show: ['browser', 'near', 'far'], focus: ['browser', 'near', 'far'],
      set: { browser: { at: [140, 180], lines: menu, label: undefined } },
      wires: { a: { from: 'browser', to: 'near', color: 'teal', flow: 'both', straight: true, label: 'รูป 10 ms' }, b: { from: 'browser', to: 'far', color: 'amber', flow: 'both', straight: true, label: 'ออเดอร์ 200 ms' }, c: { from: 'far', to: 'near', color: 'slate', dashed: true, straight: true, label: 'ส่งสำเนา' } },
    },
    gateway: {
      show: ['browser', 'front', 'app', 'codes'], focus: ['browser', 'front', 'app', 'codes'],
      set: { browser: { at: [140, 240], lines: ['502', 'Bad Gateway', ''], bad: [0, 1] }, app: { fault: true, label: 'แอปปิดอยู่' } },
      wires: { pass: { bad: true, label: 'ต่อไม่ติด' }, back2: { label: '502', color: 'rose' } },
    },
    recap: { show: ['browser', 'front', 'app', 'db'], focus: ['browser', 'front', 'app', 'db'], set: { browser: { at: [150, 300], lines: menu, button: 'สั่งอาหาร' } }, wires: { go: { flow: 'both' }, pass: { flow: 'both' }, query: { label: '' } }, hud: [{ label: 'ครั้งแรก', value: '600 ms' }, { label: 'ครั้งที่สอง', value: '360 ms', tone: 'good' }] },
  },
});
