import { definePractice } from './types';

const pw = 'p10-hashing-encryption-encoding';
const inj = 'p10-injection-sql-nosql-command';
const web = 'p10-xss-and-csrf';
const acc = 'p10-broken-access-control-idor';

export default definePractice([
  {
    type: 'spot',
    id: 'p10-cafe-review',
    titleTh: 'รีวิวร้านกาแฟที่เด้งไปเว็บอื่น',
    hookTh: 'เปิดหน้ารีวิวแล้วถูกพาไปเว็บอื่นเอง บรรทัดไหนเปิดทางให้',
    minutes: 3,
    takeawayTh: 'ดูทุกจุดที่ใส่ข้อมูลลงหน้าเว็บ แล้วถามว่าค่านี้ใครพิมพ์มา ถ้าเป็นข้อความจากผู้ใช้ ให้ใส่ด้วย textContent',
    promptTh: 'ลูกค้าเปิดหน้ารีวิวร้านกาแฟแล้วถูกพาไปเว็บอื่น ในหน้ามีรีวิวใหม่หนึ่งอันจากคนชื่อ k77 แตะบรรทัดที่ทำให้โค้ดของเขาทำงาน',
    hintTh: 'หาบรรทัดที่เบราว์เซอร์อ่านค่าเป็น HTML แล้วดูว่าค่านั้นเป็นอะไรได้บ้าง',
    start: 'broken',
    targets: [
      {
        pick: 'code.2',
        titleTh: 'ใช่ บรรทัดนี้อ่านข้อความรีวิวเป็น HTML',
        whyTh: 'review.text เป็นสิ่งที่ผู้ใช้พิมพ์มาเอง พอใส่ด้วย innerHTML แท็กรูปก็ถูกสร้างจริง และ onerror ก็ทำงาน เปลี่ยนเป็น textContent แล้วลูกค้าจะเห็นเป็นตัวอักษรธรรมดา',
        step: 'fixed',
        link: { lesson: web, step: 'text-content' },
      },
    ],
    misses: {
      'code.0': 'ชื่อก็มาจากผู้ใช้ แต่บรรทัดนี้ใช้ textContent แล้ว จึงแสดงเป็นข้อความเท่านั้น',
      'code.1': 'บรรทัดนี้ใช้ innerHTML ก็จริง แต่ Number() ทำให้ค่าที่ใส่เป็นได้แค่ตัวเลข จึงไม่มีแท็กหลุดเข้ามา',
      'code.3': 'จำนวนถูกใจใส่ด้วย textContent จึงไม่ถูกอ่านเป็น HTML',
      review: 'ข้อความนี้ตั้งใจแทรกโค้ดจริง แต่เราห้ามคนพิมพ์ไม่ได้ ลองหาว่าบรรทัดไหนทำให้มันทำงาน',
      page: 'หน้าจอแสดงผลของปัญหา ต้นเหตุอยู่ในโค้ดที่นำรีวิวมาใส่หน้าเว็บ',
    },
    story: {
      cast: {
        review: { kind: 'table', at: [205, 140], color: 'amber', title: 'รีวิวที่ส่งมา', cols: ['ช่อง', 'ค่า'], rows: [['name', 'k77'], ['stars', '5'], ['text', '<img src=x onerror=…>']], w: 330, what: 'ข้อมูลที่ k77 ส่งเข้ามา' },
        page: { kind: 'screen', at: [555, 140], color: 'rose', title: 'หน้ารีวิว', lines: ['k77  ★ 5', '[รูปเสีย]', 'กำลังไปเว็บอื่น…'], bad: [1, 2], w: 230, what: 'หน้าที่ลูกค้าเห็น' },
        code: { kind: 'code', at: [360, 430], color: 'blue', title: 'โค้ดแสดงรีวิว', w: 600, lines: ['nameEl.textContent = review.name', 'starsEl.innerHTML = "<b>" + Number(review.stars) + "</b>"', 'textEl.innerHTML = review.text', 'likesEl.textContent = review.likes'], what: 'โค้ดในเบราว์เซอร์ที่นำรีวิวไปแสดง' },
      },
      steps: {
        broken: { show: ['review', 'page', 'code'], focus: ['review', 'page', 'code'] },
        fixed: {
          show: ['review', 'page', 'code'], focus: ['review', 'page', 'code'],
          set: { code: { lines: ['nameEl.textContent = review.name', 'starsEl.innerHTML = "<b>" + Number(review.stars) + "</b>"', 'textEl.textContent = review.text', 'likesEl.textContent = review.likes'], hot: [2] }, page: { color: 'teal', lines: ['k77  ★ 5', '<img src=x onerror=…>', 'อยู่หน้าเดิม'], bad: [], hot: [1] } },
          wires: { a: { from: 'code', to: 'page', color: 'teal', label: 'แสดงเป็นตัวอักษร' } },
        },
      },
    },
  },
  {
    type: 'fix',
    id: 'p10-dress-rental-passwords',
    titleTh: 'รหัสผ่านของร้านเช่าชุด',
    hookTh: 'ร้านเก็บรหัสผ่านด้วย SHA-256 เลือกวิธีแก้ แล้วดูว่าคนที่ได้ไฟล์ต้องใช้เวลานานแค่ไหน',
    minutes: 4,
    takeawayTh: 'salt บังคับให้เดาทีละคน ส่วนแฮชแบบช้าทำให้การเดาแต่ละครั้งแพงขึ้น รหัสผ่านต้องได้ทั้งสองอย่าง และไลบรารีสำเร็จรูปทำให้ครบ',
    promptTh: 'ร้านมีสมาชิก 5,000 คน เก็บรหัสผ่านด้วย SHA-256 ครั้งเดียว ไม่มี salt สมมติว่าไฟล์หลุดไป และคนร้ายลอง SHA-256 ได้พันล้านครั้งต่อวินาที ควรเปลี่ยนไปเก็บแบบไหน',
    start: 'now',
    options: [
      {
        textTh: 'แฮช SHA-256 ซ้ำสองรอบ', step: 'twice', result: 'worse',
        titleTh: 'เวลาเพิ่มจาก 0.01 เป็น 0.02 วินาที',
        whyTh: 'คนร้ายก็แค่แฮชสองรอบตาม และตารางเดียวยังใช้เทียบได้ทั้ง 5,000 คน การคิดสูตรเองแทบไม่เพิ่มงานให้เขาเลย',
        link: { lesson: pw, step: 'slow' },
      },
      {
        textTh: 'เข้ารหัสลับ แล้วเก็บกุญแจไว้ในโฟลเดอร์เว็บ', step: 'aes', result: 'worse',
        titleTh: 'ได้กุญแจไปด้วย ก็เปิดได้ทันที',
        whyTh: 'ในตัวอย่างนี้ไฟล์สำรองมีโฟลเดอร์เว็บอยู่ด้วย กุญแจจึงหลุดไปพร้อมกัน คนร้ายเปิดอ่านรหัสจริงได้ครบโดยไม่ต้องเดา และร้านก็ไม่จำเป็นต้องอ่านรหัสกลับมาอยู่แล้ว',
        link: { lesson: pw, step: 'key-leak' },
      },
      {
        textTh: 'ใช้ไลบรารี Argon2id ที่ใส่ salt ให้เอง', step: 'argon', result: 'solved',
        titleTh: 'ราว 12 วันต่อสมาชิกหนึ่งคน',
        whyTh: 'ถ้าแต่ละครั้งใช้ 0.1 วินาที 10 ล้านคำก็ใช้ 1 ล้านวินาที และต้องเริ่มใหม่ทุกคนเพราะ salt ต่างกัน ส่วนสมาชิกเดิมให้แฮชใหม่ตอนล็อกอินสำเร็จครั้งถัดไป',
        link: { lesson: pw, step: 'library' },
      },
      {
        textTh: 'ใช้ SHA-256 เหมือนเดิม แต่เพิ่ม salt ต่อคน', step: 'salted', result: 'partial',
        titleTh: 'ดีขึ้น แต่ 50 วินาทีก็ลองครบทุกคน',
        whyTh: 'salt ทำให้ต้องเดาทีละคน งานจึงเพิ่มเป็น 5,000 เท่า แต่การเดาแต่ละครั้งยังเร็วมาก 0.01 วินาทีคูณ 5,000 คน ได้แค่ 50 วินาที',
        link: { lesson: pw, step: 'salt' },
      },
    ],
    story: {
      cast: {
        users: { kind: 'table', at: [225, 200], color: 'teal', title: 'สมาชิก 5,000 คน', cols: ['ผู้ใช้', 'สิ่งที่เก็บไว้'], rows: [['ออม', '65e84be3…'], ['เจ', '65e84be3…'], ['นุ่น', '92ce80d0…']], w: 370, what: 'ตารางที่หลุดออกไป' },
        thief: { kind: 'person', at: [590, 200], color: 'rose', label: 'ลอง 10 ล้านคำ', what: 'คนที่ได้ไฟล์และมีรายการรหัสยอดนิยม' },
        time: { kind: 'bars', at: [360, 450], color: 'blue', title: 'เวลาที่ใช้ลองครบทั้งรายการ', w: 600, max: 100, bars: [{ label: 'หนึ่งคน', value: 1, text: '0.01 วินาที', tone: 'rose' }, { label: '5,000 คน', value: 1, text: '0.01 วินาที', tone: 'rose' }], what: 'ยิ่งแท่งยาว คนร้ายยิ่งต้องใช้เวลามาก ความยาวเป็นภาพประกอบ ไม่ได้เทียบตามสัดส่วนจริง' },
      },
      wires: { a: { from: 'users', to: 'thief', color: 'rose' } },
      steps: {
        now: { show: ['users', 'thief', 'time'], focus: ['users', 'thief', 'time'], set: { users: { bad: [0, 1] } }, wires: { a: true } },
        twice: { like: 'now', set: { users: { rows: [['ออม', 'ค่า A…'], ['เจ', 'ค่า A…'], ['นุ่น', 'ค่า B…']], title: 'แฮชสองรอบ' }, time: { bars: [{ label: 'หนึ่งคน', value: 2, text: '0.02 วินาที', tone: 'rose' }, { label: '5,000 คน', value: 2, text: '0.02 วินาที', tone: 'rose' }] } } },
        aes: { like: 'now', set: { users: { title: 'เปิดด้วยกุญแจที่หลุด', rows: [['ออม', 'qwerty'], ['เจ', 'qwerty'], ['นุ่น', 'kiwi-mango-7']], bad: [0, 1, 2], color: 'rose' }, thief: { badge: 'มีกุญแจ', badgeTone: 'rose', label: 'ไม่ต้องเดา' }, time: { title: 'เวลาที่ใช้เปิดอ่าน', bars: [{ label: 'หนึ่งคน', value: 1, text: 'ทันที', tone: 'rose' }, { label: '5,000 คน', value: 1, text: 'ทันที', tone: 'rose' }] } } },
        salted: { like: 'now', set: { users: { title: 'SHA-256 + salt', cols: ['ผู้ใช้', 'salt', 'ค่าแฮช'], rows: [['ออม', '5d1a', 'ค่า A…'], ['เจ', 'e07b', 'ค่า B…'], ['นุ่น', '93cc', 'ค่า C…']], bad: [], hot: [0, 1] }, time: { bars: [{ label: 'หนึ่งคน', value: 1, text: '0.01 วินาที', tone: 'rose' }, { label: '5,000 คน', value: 12, text: '50 วินาที', tone: 'amber' }] } } },
        argon: { like: 'now', set: { users: { title: 'Argon2id', rows: [['ออม', '$argon2id$…k3Q'], ['เจ', '$argon2id$…p8W'], ['นุ่น', '$argon2id$…zN1']], bad: [], hot: [0, 1, 2] }, time: { bars: [{ label: 'หนึ่งคน', value: 45, text: 'ราว 12 วัน', tone: 'emerald' }, { label: '5,000 คน', value: 72, text: 'ราว 158 ปี', tone: 'emerald' }] } } },
      },
    },
  },
  {
    type: 'quiz',
    id: 'p10-review-the-code',
    titleTh: 'ตรวจโค้ดก่อนขึ้นจริง',
    hookTh: 'ห้าสถานการณ์จากแอปต่างๆ เลือกว่าอะไรคือปัญหาหรือทางแก้ที่ตรงจุด',
    minutes: 4,
    takeawayTh: 'ถามสามข้อกับทุกคำขอ ค่านี้ถูกอ่านเป็นคำสั่งได้ไหม คนนี้มีสิทธิ์กับของชิ้นนี้ไหม และคำขอมาจากหน้าของเราหรือเปล่า',
    questions: [
      {
        askTh: 'แอปร้านซักผ้าให้ยกเลิกคิวด้วย DELETE /queues/:id โค้ดตรวจล็อกอินแล้วลบตามเลขทันที ควรเพิ่มอะไร',
        choices: ['เปลี่ยนเลขคิวเป็นรหัสสุ่มที่เดายาก', 'ซ่อนปุ่มยกเลิกในคิวของคนอื่น', 'ใส่เงื่อนไขว่าคิวต้องเป็นของผู้ใช้ในเซสชัน'],
        answer: 2,
        whyTh: 'ล็อกอินบอกแค่ว่าเป็นใคร ต้องตรวจด้วยว่าคิวเป็นของคนนั้น รหัสสุ่มยังหลุดได้ และการซ่อนปุ่มไม่ได้หยุดคำขอที่ส่งเอง',
        link: { lesson: acc, step: 'scoped' },
      },
      {
        askTh: 'หน้าค้นหาสูตรอาหารต่อคำค้นเข้ากับ SQL ผู้ใช้ค้นคำว่า "chef\'s soup" แล้วเจอ error ควรแก้อย่างไร',
        choices: ['ส่งคำค้นผ่าน $1 แยกจากคำสั่ง', 'ลบเครื่องหมาย \' ออกจากคำค้น', 'แสดงข้อความขอโทษแทน error'],
        answer: 0,
        whyTh: 'ส่งแยกแล้วเครื่องหมาย \' เป็นแค่ตัวอักษรในคำค้น ทั้งค้นเจอและแทรกคำสั่งไม่ได้ ถ้าลบทิ้งก็ค้นไม่ตรง ส่วนการซ่อน error ไม่ได้แก้ช่องโหว่',
        link: { lesson: inj, step: 'params' },
      },
      {
        askTh: 'หน้าแก้โปรไฟล์ของแอปออกกำลังกายบันทึก req.body ทั้งก้อน เสี่ยงเรื่องอะไรมากที่สุด',
        choices: ['บันทึกช้าลงเพราะข้อมูลมีหลายช่อง', 'ผู้ใช้แถมช่องที่ไม่ควรแก้ได้ เช่น role', 'รหัสผ่านถูกแปลงเป็น Base64 เอง'],
        answer: 1,
        whyTh: 'คำขอมีช่องอะไรมาก็ถูกบันทึกหมด ให้หยิบเฉพาะช่องที่อนุญาต เช่น ชื่อกับส่วนสูง แล้วทิ้งช่องอื่น',
        link: { lesson: acc, step: 'extra-field' },
      },
      {
        askTh: 'เพื่อนเสนอว่า เก็บรหัสผ่านเป็น Base64 ก็พอ เพราะเปิดดูแล้วอ่านไม่ออก คำตอบไหนถูก',
        choices: ['พอ ถ้ารหัสผ่านยาวเกิน 12 ตัว', 'พอ ถ้าเก็บในฐานข้อมูลที่มีรหัสผ่าน', 'ไม่พอ ใครก็แปลงกลับได้โดยไม่ต้องมีกุญแจ', 'ไม่พอ ต้องแปลง Base64 ซ้ำอีกหนึ่งรอบ'],
        answer: 2,
        whyTh: 'Base64 เป็นแค่การแปลงรูปแบบ แปลงกี่รอบก็แปลงกลับได้ รหัสผ่านควรใช้แฮชแบบช้าที่มี salt',
        link: { lesson: pw, step: 'encode' },
      },
      {
        askTh: 'เว็บโอนแต้มสะสมล็อกอินด้วยคุกกี้ และโอนได้ด้วยลิงก์ GET /transfer?to=5 ควรเริ่มแก้ตรงไหน',
        choices: ['เปลี่ยนเป็น POST แล้วตรวจ CSRF token', 'ตั้ง SameSite=Lax แล้วใช้ GET ต่อไป', 'ตั้งคุกกี้เป็น HttpOnly แล้วใช้ GET ต่อไป'],
        answer: 0,
        whyTh: 'Lax ยังแนบคุกกี้เมื่อกดลิงก์แบบ GET ส่วน HttpOnly แค่กันโค้ดอ่านคุกกี้ การแก้ข้อมูลจึงควรใช้ POST และตรวจว่าคำขอมาจากหน้าของเรา',
        link: { lesson: web, step: 'samesite' },
      },
    ],
  },
]);
