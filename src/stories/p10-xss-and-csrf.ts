import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    page: { kind: 'screen', at: [170, 200], color: 'amber', title: 'เว็บบอร์ดต้นไม้', lines: ['ฝ้าย: ใบเหลืองทำไงดี', 'ต้นข้าว: รดน้ำน้อยลง', 'คนแปลกหน้า: [รูปเสีย]'], w: 250, what: 'หน้าเว็บบอร์ดในเบราว์เซอร์ของฝ้าย' },
    profile: { kind: 'card', at: [530, 420], color: 'teal', title: 'โปรไฟล์ของฝ้าย', lines: ['ชื่อเดิม: ฝ้าย', 'ชื่อใหม่: ซื้อปุ๋ยราคาถูก'], bad: [1], w: 280, what: 'ข้อมูลที่ฝ้ายไม่ได้แก้เอง' },
    raw: { kind: 'card', at: [170, 180], color: 'amber', title: 'ความเห็นที่ส่งมา', lines: ['<b>รดน้ำน้อยลง</b>'], w: 260, what: 'ข้อความที่คนอื่นพิมพ์เข้ามา' },
    code: { kind: 'code', at: [470, 320], color: 'blue', lines: ['box.innerHTML = comment'], w: 270, what: 'โค้ดของเว็บบอร์ดที่นำความเห็นไปแสดง' },
    tree: { kind: 'tree', at: [250, 460], color: 'blue', root: { id: 'box', text: 'กล่องความเห็น', kids: [{ id: 'b', text: 'แท็ก b', kids: [{ id: 't', text: 'รดน้ำน้อยลง' }] }] }, label: 'สิ่งที่อยู่ในหน้าเว็บ', what: 'ชิ้นส่วนที่เบราว์เซอร์สร้างขึ้นจากข้อความ' },
    can: { kind: 'table', at: [500, 200], color: 'rose', title: 'โค้ดแปลกปลอมทำได้', cols: ['ทำอะไร', 'ตัวอย่าง'], rows: [['อ่านหน้า', 'ข้อความส่วนตัว'], ['แก้หน้า', 'ใส่ข้อความหลอก'], ['ส่งคำขอ', 'เปลี่ยนชื่อฝ้าย']], bad: [0, 1, 2], w: 340, what: 'สิทธิ์ทั้งหมดนี้เท่ากับโค้ดของเว็บบอร์ดเอง' },
    filter: { kind: 'shield', at: [400, 170], color: 'violet', label: 'DOMPurify', what: 'ไลบรารีที่ตัดส่วนรันโค้ดได้ออกจาก HTML' },
    clean: { kind: 'card', at: [580, 400], color: 'emerald', title: 'หลังกรอง', lines: ['<b>รดน้ำน้อยลง</b>', '<img src="x">'], w: 220, what: 'เหลือแท็กที่จัดหน้าตา ไม่มี onerror แล้ว' },
    cookie: { kind: 'card', at: [150, 450], color: 'violet', title: 'คุกกี้ในเบราว์เซอร์', lines: ['sid=f41c'], w: 220, label: 'เบราว์เซอร์แนบให้เอง', what: 'ข้อความที่เว็บบอร์ดฝากไว้ ใช้จำว่าใครล็อกอินอยู่' },
    req: { kind: 'card', at: [420, 390], color: 'amber', title: 'คำขอ', lines: ['GET /home', 'Cookie: sid=f41c'], hot: [1], w: 230, what: 'ข้อความที่เบราว์เซอร์ส่งไปหาเซิร์ฟเวอร์' },
    server: { kind: 'server', at: [600, 190], color: 'blue', label: 'เว็บบอร์ด', what: 'เซิร์ฟเวอร์ของเว็บบอร์ด อ่านคุกกี้แล้วรู้ว่าเป็นใคร' },
    evil: { kind: 'screen', at: [150, 190], color: 'rose', title: 'เว็บแจกรางวัล', lines: ['ยินดีด้วย', 'คุณได้รับสิทธิ์'], button: 'รับรางวัล', w: 220, what: 'เว็บของคนอื่น ไม่เกี่ยวกับเว็บบอร์ด แต่ส่งคำขอไปหาได้' },
    good: { kind: 'card', at: [390, 170], color: 'teal', title: 'คำขอจากหน้าเรา', lines: ['POST /email', 'csrf: 9b2e'], hot: [1], w: 200, what: 'หน้าเว็บบอร์ดแนบรหัสที่เซิร์ฟเวอร์ฝังไว้ให้' },
    forged: { kind: 'card', at: [390, 440], color: 'rose', title: 'คำขอจากเว็บอื่น', lines: ['POST /email', 'csrf: ไม่มี'], bad: [1], w: 200, what: 'เว็บอื่นอ่านรหัสในหน้าเว็บบอร์ดไม่ได้' },
    sum: { kind: 'table', at: [420, 430], color: 'violet', title: 'สองเรื่องนี้ต่างกันที่จุดเริ่ม', cols: ['', 'โค้ดหรือคำขอมาจาก', 'กันด้วย'], rows: [['XSS', 'หน้าของเราเอง', 'textContent หรือกรอง'], ['CSRF', 'หน้าเว็บอื่น', 'SameSite และ token']], w: 520, what: 'สรุปต้นทางและวิธีกันของแต่ละเรื่อง' },
  },
  wires: {
    use: { from: 'raw', to: 'code', color: 'amber' },
    build: { from: 'code', to: 'tree.box', color: 'blue' },
    send: { from: 'page', to: 'req', color: 'amber' },
    attach: { from: 'cookie', to: 'req', color: 'violet' },
    arrive: { from: 'req', to: 'server', color: 'blue' },
  },
  steps: {
    'strange-comment': { show: ['page', 'profile'], focus: ['page', 'profile'], set: { page: { bad: [2] } }, wires: { a: { from: 'page', to: 'profile', color: 'rose', label: 'เปลี่ยนเอง' } } },
    'as-html': { show: ['raw', 'code', 'tree'], focus: ['raw', 'code', 'tree'], set: { code: { at: [530, 180], bad: [0] }, tree: { at: [360, 440], hot: ['b'] } }, wires: { use: true, build: true } },
    onerror: {
      show: ['raw', 'code', 'tree'], focus: ['raw', 'code', 'tree'],
      set: { raw: { color: 'rose', lines: ['<img src="x"', '  onerror="โค้ดของเขา">'], bad: [1] }, code: { at: [530, 180], bad: [0] }, tree: { at: [360, 440], root: { id: 'box', text: 'กล่องความเห็น', kids: [{ id: 'b', text: 'รูปที่โหลดไม่สำเร็จ', kids: [{ id: 't', text: 'โค้ดของเขาทำงาน' }] }] }, bad: ['b', 't'] } },
      wires: { use: { color: 'rose' }, build: { color: 'rose' } },
    },
    powers: {
      show: ['page', 'can', 'server'], focus: ['page', 'can', 'server'], set: { page: { at: [150, 200], lines: ['คุยส่วนตัว 3 ข้อความ', '[รูปเสีย] โค้ดทำงาน'], bad: [1], w: 230 }, can: { at: [510, 190] }, server: { at: [250, 450] } },
      wires: { a: { from: 'page', to: 'server', color: 'rose', label: 'เปลี่ยนชื่อ', straight: true }, b: { from: 'page', to: 'can', color: 'rose', flow: 'none' } },
    },
    'text-content': {
      show: ['raw', 'code', 'tree'], focus: ['raw', 'code', 'tree'],
      set: { raw: { lines: ['<img src="x"', '  onerror="โค้ดของเขา">'] }, code: { at: [530, 180], lines: ['box.textContent = comment'], hot: [0] }, tree: { at: [360, 420], root: { id: 'box', text: 'กล่องความเห็น', kids: [{ id: 'b', text: 'ข้อความ: <img src="x" onerror=…>' }] }, hot: ['b'] } },
      wires: { use: true, build: { color: 'teal' } },
    },
    sanitize: {
      show: ['raw', 'filter', 'clean', 'code'], focus: ['raw', 'filter', 'clean', 'code'],
      set: { raw: { at: [160, 170], lines: ['<b>รดน้ำน้อยลง</b>', '<img src="x"', '  onerror="โค้ดของเขา">'], bad: [2] }, filter: { at: [430, 170] }, clean: { at: [560, 370] }, code: { at: [290, 510], lines: ['const clean = DOMPurify.sanitize(comment)', 'box.innerHTML = clean'], hot: [0] } },
      wires: { a: { from: 'raw', to: 'filter', color: 'amber' }, b: { from: 'filter', to: 'clean', color: 'emerald' }, c: { from: 'clean', to: 'code', color: 'emerald' } },
    },
    cookie: {
      show: ['page', 'cookie', 'req', 'server'], focus: ['page', 'cookie', 'req', 'server'], set: { page: { at: [150, 170], lines: ['สวัสดี ฝ้าย', 'กระทู้ล่าสุด'], w: 220 } },
      wires: { send: true, attach: true, arrive: true },
    },
    csrf: {
      show: ['evil', 'cookie', 'req', 'server'], focus: ['evil', 'cookie', 'req', 'server'], set: { req: { color: 'rose', lines: ['POST /email', 'email=ของคนอื่น', 'Cookie: sid=f41c'], bad: [1] }, server: { badge: 'คิดว่าเป็นฝ้าย', badgeTone: 'rose' } },
      wires: { send: { from: 'evil', color: 'rose' }, attach: true, arrive: { color: 'rose' } },
    },
    samesite: {
      show: ['evil', 'cookie', 'req', 'server'], focus: ['cookie', 'req', 'server'],
      set: { cookie: { lines: ['sid=f41c', 'SameSite=Lax'], hot: [1], label: 'ไม่แนบให้เว็บอื่น' }, req: { color: 'slate', lines: ['POST /email', 'email=ของคนอื่น', 'Cookie: ไม่มี'], hot: [2] }, server: { badge: '401 ไม่รู้ว่าใคร', badgeTone: 'emerald' } },
      wires: { send: { from: 'evil', color: 'rose' }, arrive: { color: 'slate' } },
    },
    token: {
      show: ['page', 'evil', 'good', 'forged', 'server'], focus: ['page', 'evil', 'good', 'forged', 'server'],
      set: { page: { at: [130, 170], lines: ['ตั้งค่าอีเมล', 'รหัสในหน้า: 9b2e'], hot: [1], w: 210 }, evil: { at: [130, 440], w: 200 }, server: { at: [620, 300], sub: 'จำได้ว่าคือ 9b2e' } },
      wires: { a: { from: 'page', to: 'good', color: 'teal' }, b: { from: 'evil', to: 'forged', color: 'rose' }, c: { from: 'good', to: 'server', color: 'emerald', label: 'ผ่าน' }, d: { from: 'forged', to: 'server', color: 'rose', bad: true, flip: false } },
    },
    'xss-wins': {
      show: ['page', 'cookie', 'req', 'server'], focus: ['page', 'cookie', 'req', 'server'],
      set: { page: { at: [150, 180], lines: ['รหัสในหน้า: 9b2e', '[รูปเสีย] โค้ดทำงาน'], bad: [1], w: 230 }, cookie: { lines: ['sid=f41c', 'HttpOnly'], hot: [1], label: 'ยังแนบตามปกติ' }, req: { color: 'rose', lines: ['POST /email', 'csrf: 9b2e', 'Cookie: sid=f41c'], bad: [1, 2] }, server: { badge: 'ครบทุกอย่าง ให้ผ่าน', badgeTone: 'rose', at: [590, 190] } },
      wires: { send: { color: 'rose' }, attach: true, arrive: { color: 'rose' } },
    },
    recap: { show: ['page', 'server', 'sum'], focus: ['page', 'server', 'sum'], set: { page: { at: [170, 180], lines: ['ข้อความแสดงเป็นข้อความ', 'คำขอมี token'], hot: [0, 1] }, sum: { at: [360, 450], w: 600 } }, wires: { a: { from: 'page', to: 'server', color: 'emerald', label: 'ปลอดภัยขึ้น' } } },
  },
});
