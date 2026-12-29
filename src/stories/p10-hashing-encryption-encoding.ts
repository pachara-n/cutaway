import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    users: { kind: 'table', at: [510, 200], color: 'teal', title: 'ตารางสมาชิก', cols: ['ผู้ใช้', 'สิ่งที่เก็บไว้'], rows: [['มะลิ', '8f398886…'], ['ต้น', '8f398886…'], ['บีม', '92ce80d0…']], w: 300, what: 'ตารางในฐานข้อมูลของเว็บเช่าจักรยาน' },
    disk: { kind: 'disk', at: [140, 180], color: 'slate', label: 'ไฟล์สำรอง', what: 'สำเนาฐานข้อมูลที่หลุดออกไป' },
    thief: { kind: 'person', at: [280, 440], color: 'rose', label: 'คนที่ได้ไฟล์ไป', what: 'คนนอกที่ได้สำเนาฐานข้อมูล' },
    plain: { kind: 'card', at: [120, 170], color: 'amber', lines: ['"sunflower"'], w: 150, label: 'รหัสของมะลิ', what: 'ข้อความจริงที่มะลิพิมพ์' },
    gear: { kind: 'gear', at: [350, 170], color: 'violet', label: 'แปลงรูปแบบ', what: 'ขั้นตอนที่เปลี่ยนข้อความให้หน้าตาต่างจากเดิม' },
    out: { kind: 'card', at: [580, 170], color: 'teal', lines: ['8f398886…'], w: 170, label: 'ค่าแฮช', what: 'ผลลัพธ์ที่ได้หลังแปลง' },
    b64: { kind: 'code', at: [360, 440], color: 'blue', title: 'ใช้ได้ในทุกเบราว์เซอร์', w: 470, lines: ['btoa("sunflower")     // c3VuZmxvd2Vy', 'atob("c3VuZmxvd2Vy")  // sunflower'], hot: [1], what: 'btoa แปลงเป็น Base64 ส่วน atob แปลงกลับ ไม่ต้องใช้กุญแจ' },
    key: { kind: 'key', at: [150, 310], color: 'amber', label: 'กุญแจ', what: 'ความลับที่ใช้ทั้งล็อกและเปิด' },
    enc: { kind: 'card', at: [120, 450], color: 'teal', lines: ['hQ7x…9Zw'], w: 150, label: 'ตอนจะใช้', what: 'ข้อความที่ล็อกไว้ หยิบออกมาจากฐานข้อมูล' },
    unlock: { kind: 'gear', at: [350, 440], color: 'violet', label: 'เปิดอ่าน', what: 'ใช้กุญแจดอกเดิมเปลี่ยนกลับเป็นข้อความจริง' },
    opened: { kind: 'card', at: [580, 440], color: 'amber', lines: ['"sunflower"'], w: 170, label: 'ได้ข้อความเดิม', what: 'ข้อความจริงที่เปิดกลับออกมาได้' },
    noBack: { kind: 'card', at: [350, 440], color: 'rose', title: 'มีแค่ค่าแฮช จะย้อนกลับ', lines: ['8f398886…  →  ?', 'ไม่มีกุญแจให้ใช้'], w: 290, what: 'ค่าแฮชไม่มีคำสั่งหรือกุญแจสำหรับแปลงกลับ' },
    login: { kind: 'screen', at: [130, 180], color: 'amber', title: 'ล็อกอิน', lines: ['ชื่อ: มะลิ', 'รหัส: sunflower'], button: 'เข้าสู่ระบบ', w: 190, what: 'หน้าที่มะลิพิมพ์รหัสผ่าน' },
    ready: { kind: 'table', at: [230, 440], color: 'rose', title: 'ตารางที่คนร้ายแฮชไว้ก่อน', cols: ['รหัสยอดนิยม', 'ค่าแฮช'], rows: [['123456', '8d969eef…'], ['qwerty', '65e84be3…'], ['sunflower', '8f398886…']], w: 320, what: 'รหัสที่คนใช้บ่อย พร้อมค่าแฮชที่คำนวณรอไว้' },
    mix: { kind: 'card', at: [340, 450], color: 'violet', title: 'รวม salt กับรหัส แล้วแฮช', lines: ['มะลิ: แฮช("a1f3" + "sunflower") = b443852e…', 'ต้น:  แฮช("77c0" + "sunflower") = b2a46ff5…'], w: 480, what: 'รหัสเดียวกัน แต่ค่าสุ่มต่างกัน ผลจึงต่างกัน' },
    guess: { kind: 'card', at: [115, 200], color: 'rose', title: 'รายการเดา', lines: ['123456', 'qwerty', 'sunflower', '… 10 ล้านคำ'], w: 180, what: 'รหัสที่คนใช้บ่อย ลองแฮชพร้อม salt ของแต่ละคนได้' },
    time: { kind: 'bars', at: [360, 460], color: 'blue', title: 'เวลาลองครบ 10 ล้านคำ ต่อสมาชิกหนึ่งคน', w: 560, max: 100, bars: [{ label: 'SHA-256', value: 1, text: '0.01 วินาที', tone: 'rose' }, { label: 'แฮชแบบช้า', value: 75, text: 'ราว 12 วัน', tone: 'emerald' }], what: 'ตัวเลขตัวอย่าง แฮชเร็วลองได้พันล้านครั้งต่อวินาที แฮชช้าใช้ 0.1 วินาทีต่อครั้ง' },
    code: { kind: 'code', at: [300, 180], color: 'blue', title: 'Node.js กับไลบรารี argon2', lines: ['// ตอนสมัคร', 'const stored = await argon2.hash(password)', '// ตอนล็อกอิน', 'const ok = await argon2.verify(stored, input)'], hot: [1, 3], what: 'สองคำสั่งนี้ครอบคลุมทั้งการเก็บและการตรวจ' },
    stored: { kind: 'table', at: [420, 450], color: 'teal', title: 'ข้อความ stored มีอะไรอยู่บ้าง', cols: ['ส่วน', 'ความหมาย'], rows: [['$argon2id$v=19', 'ชื่อวิธีและรุ่น'], ['$m=65536,t=3,p=4', 'หน่วยความจำ รอบ เธรด'], ['$c2Fs…', 'salt ของคนนี้'], ['$Xk9d…', 'ค่าแฮช']], w: 440, what: 'เก็บข้อความเดียวนี้ลงฐานข้อมูลได้เลย ตอนตรวจไลบรารีอ่านค่าทั้งหมดจากในนี้' },
    pick: { kind: 'table', at: [360, 210], color: 'violet', title: 'เลือกจากคำถามนี้', cols: ['อยากทำอะไร', 'ใช้', 'กลับเป็นข้อความเดิม'], rows: [['ส่งรูปเป็นตัวอักษร', 'แปลงรูปแบบ', 'ใครก็ทำได้'], ['เก็บเลขบัญชีไว้โอนเงิน', 'เข้ารหัสลับ', 'ต้องมีกุญแจ'], ['ตรวจรหัสผ่าน', 'แฮชแบบช้า + salt', 'ไม่ได้']], w: 620, what: 'สามวิธีมีหน้าที่ต่างกัน ใช้แทนกันไม่ได้' },
  },
  wires: {
    in: { from: 'plain', to: 'gear', color: 'amber' },
    go: { from: 'gear', to: 'out', color: 'teal' },
  },
  steps: {
    leaked: {
      show: ['disk', 'users', 'thief'], focus: ['disk', 'users', 'thief'],
      set: { users: { color: 'rose', rows: [['มะลิ', 'sunflower'], ['ต้น', 'sunflower'], ['บีม', 'kiwi-mango-7']], bad: [0, 1, 2] }, disk: { fault: true } },
      wires: { has: { from: 'disk', to: 'users', color: 'slate', flow: 'none' }, read: { from: 'users', to: 'thief', color: 'rose', label: 'อ่านได้ทันที' } },
    },
    encode: {
      show: ['plain', 'gear', 'out', 'b64'], focus: ['plain', 'gear', 'out', 'b64'],
      set: { out: { lines: ['c3VuZmxvd2Vy'], label: 'Base64', color: 'rose' } },
      wires: { in: true, go: { color: 'violet' }, back: { from: 'out', to: 'b64.1', color: 'rose', label: 'แปลงกลับได้เลย', labelT: 0.35 } },
    },
    encrypt: {
      show: ['plain', 'gear', 'out', 'key', 'enc', 'unlock', 'opened'], focus: ['plain', 'gear', 'out', 'key', 'enc', 'unlock', 'opened'],
      set: { plain: { at: [120, 150], label: 'เลขบัญชี', lines: ['"042-7-311"'] }, gear: { at: [350, 150], label: undefined, badge: 'ล็อก' }, out: { at: [580, 150], lines: ['hQ7x…9Zw'], label: 'อ่านไม่ออก' }, key: { at: [120, 295] }, unlock: { at: [350, 450] }, opened: { at: [580, 450], lines: ['"042-7-311"'] } },
      wires: { in: true, go: true, down: { from: 'enc', to: 'unlock', color: 'teal' }, k1: { from: 'key', to: 'gear', color: 'amber', dashed: true }, k2: { from: 'key', to: 'unlock', color: 'amber', dashed: true }, res: { from: 'unlock', to: 'opened', color: 'amber' } },
    },
    'key-leak': {
      show: ['key', 'users', 'unlock', 'opened'], focus: ['key', 'users', 'unlock', 'opened'],
      set: { key: { at: [150, 190], fault: true, label: 'กุญแจที่หลุดไปด้วย' }, users: { rows: [['มะลิ', 'hQ7x…9Zw'], ['ต้น', 'mP2c…4Ka'], ['บีม', 'Lr8v…1Tq']], title: 'ตารางที่เข้ารหัสลับ' }, unlock: { at: [310, 450], color: 'rose' }, opened: { at: [560, 450], color: 'rose', title: 'เปิดได้ทุกคน', lines: ['มะลิ: sunflower', 'ต้น: sunflower', 'บีม: kiwi-mango-7'], bad: [0, 1, 2], label: undefined, w: 220 } },
      wires: { a: { from: 'key', to: 'unlock', color: 'rose', dashed: true, flip: true }, b: { from: 'users', to: 'unlock', color: 'teal' }, res: { from: 'unlock', to: 'opened', color: 'rose' } },
    },
    hash: {
      show: ['plain', 'gear', 'out', 'noBack'], focus: ['plain', 'gear', 'out', 'noBack'], set: { gear: { label: 'ฟังก์ชันแฮช' }, noBack: { bad: [0] } },
      wires: { in: true, go: true, back: { from: 'out', to: 'noBack', color: 'rose', dashed: true, bad: true, flip: true } },
    },
    compare: {
      show: ['login', 'gear', 'out', 'users'], focus: ['login', 'gear', 'out', 'users'],
      set: { login: { at: [120, 190] }, gear: { at: [345, 190], label: undefined, badge: 'ฟังก์ชันแฮช' }, out: { at: [345, 430], label: 'แฮชจากที่พิมพ์มา' }, users: { at: [580, 200], w: 230, hot: [0] } },
      wires: { a: { from: 'login', to: 'gear', color: 'amber' }, go: true, same: { from: 'out', to: 'users', color: 'emerald', label: 'ตรงกัน ให้เข้าได้', flow: 'both' } },
    },
    same: {
      show: ['users', 'ready', 'thief'], focus: ['users', 'ready', 'thief'], set: { users: { bad: [0, 1] }, ready: { hot: [2] }, thief: { at: [130, 170], label: undefined } },
      wires: { find: { from: 'ready.2', to: 'users', color: 'rose', label: 'ค่าตรงกัน' }, made: { from: 'thief', to: 'ready', color: 'rose', flow: 'none' } },
      hud: [],
    },
    salt: {
      show: ['plain', 'users', 'mix'], focus: ['plain', 'users', 'mix'],
      set: { plain: { label: 'รหัสของมะลิและต้น' }, users: { at: [490, 190], w: 360, cols: ['ผู้ใช้', 'salt', 'ค่าแฮช'], rows: [['มะลิ', 'a1f3', 'b443852e…'], ['ต้น', '77c0', 'b2a46ff5…']], hot: [0, 1] } },
      wires: { a: { from: 'plain', to: 'mix', color: 'amber' }, b: { from: 'mix', to: 'users', color: 'teal', label: 'ค่าไม่เหมือนกันแล้ว' } },
    },
    slow: {
      show: ['guess', 'users', 'time'], focus: ['guess', 'time'],
      set: { users: { at: [535, 200], w: 310, cols: ['ผู้ใช้', 'salt', 'ค่าแฮช'], rows: [['มะลิ', 'a1f3', 'b443852e…'], ['ต้น', '77c0', 'b2a46ff5…']], hot: [0] } },
      wires: { a: { from: 'guess', to: 'users.0', color: 'rose', label: 'ลองทีละคำ' } },
    },
    library: {
      show: ['code', 'stored'], focus: ['code', 'stored'], wires: { a: { from: 'code', to: 'stored', color: 'teal' } },
    },
    choose: {
      show: ['pick', 'stored'], focus: ['pick', 'stored'], set: { pick: { hot: [2] }, stored: { at: [360, 460] } },
      wires: { a: { from: 'pick', to: 'stored', color: 'teal', label: 'รหัสผ่านเก็บแบบนี้' } },
    },
    recap: { like: 'compare', set: { gear: { badge: 'แฮชแบบช้า + salt' }, out: { lines: ['b443852e…'] }, users: { cols: ['ผู้ใช้', 'salt', 'ค่าแฮช'], rows: [['มะลิ', 'a1f3', 'b443852e…'], ['ต้น', '77c0', 'b2a46ff5…']] } }, wires: { same: { label: 'ตรงกัน' } } },
  },
});
