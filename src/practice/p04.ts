import { definePractice } from './types';

const L1 = 'p04-request-lifecycle-e2e';
const L2 = 'p04-tcp-vs-udp';
const L3 = 'p04-tls-https-handshake';
const L4 = 'p04-http-evolution';
const L5 = 'p04-cors-cookies-sessions-tokens';

const waterfall = (conn: number, app: number, down: number) => [
  { name: 'ถามที่อยู่', items: [{ at: 0, len: 30, text: '', tone: 'violet' as const }] },
  { name: 'เชื่อมต่อ', items: [{ at: 30, len: conn, text: String(conn), tone: 'violet' as const }] },
  { name: 'รอแอปตอบ', items: [{ at: 30 + conn, len: app, text: `${app} ms`, tone: (app > 300 ? 'rose' : 'emerald') as 'rose' | 'emerald' }] },
  { name: 'รับเนื้อหา', items: [{ at: 30 + conn + app, len: down, text: String(down), tone: 'teal' as const }] },
  { name: 'วาดหน้าเว็บ', items: [{ at: 30 + conn + app + down, len: 100, text: '100', tone: 'teal' as const }] },
];

export default definePractice([
  {
    type: 'fix',
    id: 'p04-slow-library',
    titleTh: 'หน้าค้นหนังสือช้า เริ่มแก้ตรงไหน',
    hookTh: 'เวลา 1,000 ms หายไปกับขั้นไหน และแก้อะไรถึงเห็นผล',
    minutes: 3,
    takeawayTh: 'กางเวลาออกดูก่อน แล้วแก้ช่วงที่ยาวที่สุด การแก้ช่วงสั้นๆ ได้ผลจริงแต่คนใช้แทบไม่รู้สึก',
    promptTh: 'หน้าค้นหนังสือของห้องสมุดใช้เวลา 1,000 ms บันทึกของแอปบอกว่าหนึ่งหน้าแสดงหนังสือ 20 เล่ม และแอปถามฐานข้อมูลเล่มละหนึ่งรอบ จะเริ่มแก้อย่างไร',
    start: 'start',
    story: {
      cast: {
        page: { kind: 'screen', at: [122, 190], color: 'amber', w: 195, title: 'library.example', lines: ['ค้นหา: แมว', 'กำลังโหลด…'], what: 'หน้าผลการค้นหาหนังสือ' },
        app: { kind: 'gear', at: [380, 190], color: 'blue', label: 'แอป', what: 'โค้ดที่ประกอบหน้าผลการค้นหา' },
        db: { kind: 'database', at: [610, 190], color: 'blue', label: 'ฐานข้อมูล', what: 'ที่เก็บข้อมูลหนังสือ' },
        time: { kind: 'lanes', at: [360, 450], color: 'slate', w: 660, span: 1250, lanes: waterfall(100, 650, 120), what: 'เวลาแต่ละขั้นของหน้านี้ หน่วยเป็นมิลลิวินาที' },
      },
      wires: { r: { from: 'page', to: 'app', color: 'amber' }, q: { from: 'app', to: 'db', color: 'rose', label: '20 รอบ', flow: 'both' } },
      steps: {
        start: { focus: ['page', 'app', 'db', 'time'], wires: { r: true, q: true }, hud: [{ label: 'ทั้งหมด', value: '1,000 ms', tone: 'bad' }] },
        images: { like: 'start', set: { time: { lanes: waterfall(100, 650, 60) } }, hud: [{ label: 'ทั้งหมด', value: '940 ms', tone: 'warn' }] },
        retry: { like: 'start', set: { time: { lanes: waterfall(100, 900, 120) }, app: { fault: true, label: 'แอปงานล้น' } }, wires: { r: { label: 'ขอซ้ำ', color: 'rose' }, q: { label: '40 รอบ' } }, hud: [{ label: 'ทั้งหมด', value: '1,250 ms', tone: 'bad' }] },
        once: { like: 'start', set: { time: { lanes: waterfall(100, 130, 120) }, page: { lines: ['ค้นหา: แมว', 'พบ 20 เล่ม'] } }, wires: { q: { label: '1 รอบ', color: 'emerald' } }, hud: [{ label: 'ทั้งหมด', value: '480 ms', tone: 'good' }] },
        longer: { like: 'start', hud: [{ label: 'ทั้งหมด', value: '1,000 ms', tone: 'bad' }, { label: 'เวลารอสูงสุด', value: '30 วินาที' }] },
      },
    },
    options: [
      { textTh: 'ย่อรูปปกหนังสือให้ไฟล์เล็กลงครึ่งหนึ่ง', step: 'images', result: 'partial', titleTh: 'เร็วขึ้นจริง แต่ได้แค่ 60 ms', whyTh: 'ช่วงรับเนื้อหาลดจาก 120 เหลือ 60 ms หน้านี้จึงใช้ 940 ms ควรทำอยู่แล้ว แต่ช่วงที่ยาวที่สุดคือรอแอปตอบ 650 ms ซึ่งยังเท่าเดิม', link: { lesson: L1, step: 'where-time' } },
      { textTh: 'ถ้าเกิน 500 ms ให้หน้าเว็บส่งคำขอซ้ำเอง', step: 'retry', result: 'worse', titleTh: 'แอปต้องทำงานเพิ่มเป็นสองเท่า', whyTh: 'คำขอแรกยังทำอยู่ แล้วคำขอที่สองก็มาเพิ่มอีก 20 รอบ ในตัวอย่างนี้ฐานข้อมูลยิ่งช้า หน้าเว็บกลายเป็น 1,250 ms', link: { lesson: L1, step: 'app-db' } },
      { textTh: 'เพิ่มเวลารอของเครื่องด่านหน้าเป็น 30 วินาที', step: 'longer', result: 'worse', titleTh: 'เวลาไม่เปลี่ยนเลย', whyTh: 'ค่านี้บอกแค่ว่าด่านหน้าจะรอนานสุดเท่าไรก่อนตอบ 504 หน้านี้ตอบทันอยู่แล้ว การยอมรอนานขึ้นจึงไม่ทำให้แอปทำงานเร็วขึ้น', link: { lesson: L1, step: 'gateway' } },
      { textTh: 'ขอข้อมูลหนังสือทั้ง 20 เล่มจากฐานข้อมูลในรอบเดียว', step: 'once', result: 'solved', titleTh: 'แก้ตรงช่วงที่ยาวที่สุด', whyTh: 'ช่วงรอแอปตอบยาวเพราะแอปคุยกับฐานข้อมูล 20 รอบ เมื่อเหลือรอบเดียว ช่วงนี้ลดจาก 650 เหลือ 130 ms หน้าเว็บจึงใช้ 480 ms', link: { lesson: L1, step: 'where-time' } },
    ],
  },
  {
    type: 'spot',
    id: 'p04-score-page',
    titleTh: 'หน้าคะแนนอ่านคำตอบไม่ได้',
    hookTh: 'API ตอบ 200 แล้ว แต่เบราว์เซอร์ยังไม่ให้อ่าน หาบรรทัดที่ทำให้ติด',
    minutes: 2,
    takeawayTh: 'เมื่อคำขอข้าม origin แนบคุกกี้ API ต้องระบุ origin ที่อนุญาตตรงๆ ดอกจันใช้ไม่ได้',
    promptTh: 'หน้าเว็บ https://quiz.school.example ขอคะแนนจาก https://api.school.example โดยแนบคุกกี้ไปด้วย API ตอบ 200 แต่ขึ้น CORS error แตะบรรทัดที่ต้องแก้',
    hintTh: 'คำขอนี้ใช้ credentials: \'include\' ลองดูว่า API บอกว่าใครอ่านคำตอบได้',
    start: 'start',
    story: {
      cast: {
        page: { kind: 'screen', at: [160, 170], color: 'amber', w: 240, title: 'quiz.school.example', lines: ['คะแนนของคุณ: ?', 'CORS error'], bad: [1], what: 'หน้าเว็บที่ขอคะแนน' },
        call: { kind: 'code', at: [530, 170], color: 'amber', title: 'โค้ดในหน้าเว็บ', lines: ['fetch(scoreUrl, {', "  credentials: 'include'", '})'], what: 'ขอคะแนนโดยแนบคุกกี้ไปด้วย' },
        res: { kind: 'code', at: [360, 430], color: 'blue', title: 'คำตอบจาก api.school.example', lines: ['HTTP/1.1 200 OK', 'Access-Control-Allow-Origin: *', 'Access-Control-Allow-Credentials: true', 'Set-Cookie: sid=ab12; HttpOnly; Secure; SameSite=Lax', '', '{ "score": 42 }'], what: 'คำตอบที่มาถึงเบราว์เซอร์แล้ว' },
      },
      wires: { send: { from: 'call', to: 'page', color: 'amber', flow: 'none' }, back: { from: 'res', to: 'page', color: 'rose', bad: true } },
      steps: {
        start: { focus: ['page', 'call', 'res'], wires: { send: true, back: true } },
        fixed: { focus: ['page', 'res'], set: { page: { lines: ['คะแนนของคุณ: 42', ''], bad: [] }, res: { lines: ['HTTP/1.1 200 OK', 'Access-Control-Allow-Origin: https://quiz.school.example', 'Access-Control-Allow-Credentials: true', 'Set-Cookie: sid=ab12; HttpOnly; Secure; SameSite=Lax', '', '{ "score": 42 }'], hot: [1] } }, wires: { send: true, back: { bad: false, color: 'emerald' } } },
      },
    },
    targets: [
      { pick: 'res.1', titleTh: 'ดอกจันใช้กับคำขอที่แนบคุกกี้ไม่ได้', whyTh: 'ดอกจันแปลว่าใครอ่านก็ได้ เบราว์เซอร์จึงไม่ยอมให้ใช้กับคำตอบที่ผูกกับตัวผู้ใช้ เมื่อ API ระบุ https://quiz.school.example ตรงๆ หน้าเว็บก็อ่านคะแนนได้', step: 'fixed', link: { lesson: L5, step: 'with-cookie' } },
    ],
    misses: {
      'res.0': '200 แปลว่า API ทำงานสำเร็จแล้ว ปัญหาเกิดตอนเบราว์เซอร์ตัดสินใจว่าจะให้โค้ดอ่านไหม',
      'res.2': 'บรรทัดนี้ถูกแล้ว จำเป็นเมื่อคำขอแนบคุกกี้ แต่ต้องใช้คู่กับ origin ที่ระบุชัด',
      'res.3': 'สองเว็บนี้อยู่ใต้ school.example เหมือนกัน จึงเป็น site เดียวกัน คุกกี้แบบ Lax ไปกับคำขอนี้ได้',
      'call.1': 'หน้านี้ต้องแนบคุกกี้เพื่อให้ API รู้ว่าเป็นคะแนนของใคร ถ้าเอาออก API จะไม่รู้ว่าผู้ใช้คือใคร',
      page: 'หน้าเว็บแค่แสดงผลของปัญหา ลองดูคำตอบที่ API ส่งมา',
    },
  },
  {
    type: 'quiz',
    id: 'p04-quiz',
    titleTh: 'ห้าเหตุการณ์จากงานจริง',
    hookTh: 'ข้อมูลหาย เว็บปลอม ไฟล์ติดคิว และหลุดจากระบบ แต่ละเรื่องเกิดจากอะไร',
    minutes: 4,
    takeawayTh: 'แต่ละชั้นรับผิดชอบคนละเรื่อง รู้ว่าชั้นไหนสัญญาอะไรไว้ ก็รู้ว่าควรตรวจตรงไหน',
    questions: [
      { askTh: 'แอปส่งคำสั่งพิมพ์บิลผ่าน TCP และได้ ACK กลับมาแล้ว แต่เครื่องพิมพ์ไม่ทำงาน ข้อไหนอธิบายได้', choices: ['ACK มาถึงเร็วเกินไป จึงต้องรอ ACK ครั้งที่สองก่อน', 'ACK บอกว่าข้อมูลถึงเครื่องแล้ว แต่โปรแกรมอาจยังไม่ได้อ่าน', 'ACK แปลว่าพิมพ์แล้ว ปัญหาจึงต้องอยู่ที่กระดาษหมด'], answer: 1, whyTh: 'ACK มาจากระบบของเครื่องรับ ไม่ได้มาจากโปรแกรมพิมพ์ ถ้าอยากรู้ว่าพิมพ์สำเร็จ โปรแกรมปลายทางต้องส่งคำตอบกลับมาเอง', link: { lesson: L2, step: 'ack-limit' } },
      { askTh: 'เปิดเว็บทีมแล้วเจอ 502 ข้อสรุปแรกข้อไหนมีน้ำหนักที่สุด', choices: ['คำขอถึงเครื่องด่านหน้าแล้ว ให้ดูว่าแอปข้างหลังยังทำงานไหม', 'ระบบ DNS หาชื่อเว็บไม่เจอ ให้ตรวจการตั้งค่าชื่อเว็บ', 'เบราว์เซอร์ไม่เชื่อใบรับรอง ให้ออกใบรับรองใหม่ก่อน'], answer: 0, whyTh: '502 เป็นคำตอบจากเครื่องด่านหน้า แปลว่าหาชื่อเจอและเชื่อมต่อได้แล้ว ปัญหา DNS หรือใบรับรองจะหยุดก่อนได้รหัสนี้', link: { lesson: L1, step: 'gateway' } },
      { askTh: 'มีคนตั้งเครื่องปลอมเป็น bank.example และคัดลอกใบรับรองของจริงมาด้วย ทำไมเบราว์เซอร์ยังจับได้', choices: ['ใบรับรองเป็นความลับ คัดลอกมาแล้วเปิดอ่านไม่ออก', 'เบราว์เซอร์จำได้ว่าเครื่องจริงตั้งอยู่ที่ประเทศไหน', 'เครื่องปลอมไม่มีกุญแจส่วนตัว จึงลงลายเซ็นที่ถูกต้องไม่ได้'], answer: 2, whyTh: 'ใบรับรองเปิดให้ทุกคนดูได้ สิ่งที่คัดลอกไม่ได้คือกุญแจส่วนตัวซึ่งอยู่ที่เว็บจริง และต้องใช้ลงลายเซ็นทุกครั้งที่เริ่มคุยใหม่', link: { lesson: L3, step: 'fake-site' } },
      { askTh: 'หน้าแผนที่ใช้ HTTP/2 โหลดภาพ 12 ภาพ บนเน็ตที่ข้อมูลหายบ่อย ภาพทุกภาพหยุดพร้อมกันเป็นช่วงๆ เพราะอะไร', choices: ['HTTP/2 ส่งได้ทีละภาพ ภาพอื่นจึงยังไม่เริ่มส่ง', 'ทุกภาพอยู่บน TCP เดียวกัน ชิ้นหนึ่งหายจึงรอกันหมด', 'HTTP/2 ไม่ส่งชิ้นที่หายใหม่ ภาพจึงค้างทั้งหน้า'], answer: 1, whyTh: 'HTTP/2 สลับส่งหลายภาพได้ แต่ TCP ข้างใต้ต้องเรียงข้อมูลทั้งสายก่อนส่งให้เบราว์เซอร์ HTTP/3 แยกให้แต่ละภาพรอเฉพาะชิ้นของตัวเอง', link: { lesson: L4, step: 'lost-piece' } },
      { askTh: 'เว็บเก็บเซสชันไว้ใน Redis ผู้ดูแลลบเซสชันของผู้ใช้หนึ่งคน เพราะสงสัยว่ารหัสรั่ว จะเกิดอะไรขึ้น', choices: ['ผู้ใช้ทุกคนหลุด เพราะใช้ Redis ตัวเดียวกันทั้งเว็บ', 'ไม่มีใครหลุด เพราะคุกกี้ยังอยู่ในเบราว์เซอร์ของเขา', 'เซสชันนั้นใช้ไม่ได้ทันที ส่วนผู้ใช้คนอื่นใช้งานต่อได้'], answer: 2, whyTh: 'คุกกี้พกแค่รหัส เมื่อเซิร์ฟเวอร์หารหัสนั้นไม่เจอ ก็ถือว่ายังไม่ล็อกอิน แถวของผู้ใช้คนอื่นไม่ได้ถูกลบจึงไม่กระทบ', link: { lesson: L5, step: 'session' } },
    ],
  },
]);
