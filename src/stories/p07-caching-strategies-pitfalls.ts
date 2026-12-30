import { defineStory } from '@/stage/types';

const read = ['let t = await cache.get("ferry:today")', 'if (!t) {', '  t = await db.query(todayTrips)', '  await cache.set("ferry:today", t)', '}', 'return t'];
const q = 'ถามฐานข้อมูล';

export default defineStory({
  cast: {
    floors: { kind: 'table', at: [360, 440], color: 'violet', w: 620, title: 'สำเนามีได้หลายชั้น', cols: ['อยู่ที่ไหน', 'ใครใช้ร่วมกัน', 'สั่งลบได้ไหม'], rows: [['เบราว์เซอร์', 'คนเดียว', 'ไม่ได้ ต้องรอหมดอายุ'], ['CDN', 'คนในย่านนั้น', 'ได้ ถ้าบริการรองรับ'], ['Redis', 'ทุกเซิร์ฟเวอร์', 'ได้ทันที']], bad: [0], what: 'ยิ่งใกล้ผู้ใช้ยิ่งเร็ว แต่ยิ่งแก้ยากเมื่อข้อมูลผิด' },
    load: { kind: 'bars', at: [360, 440], color: 'rose', w: 620, title: 'คำถามที่ถึงฐานข้อมูลต่อนาที', max: 300, bars: [{ label: 'แคชทำงาน', value: 30, text: '30', tone: 'teal' }, { label: 'แคชล่ม', value: 300, text: '300', tone: 'rose' }], what: 'งานที่แคชเคยรับไว้ ตกไปที่ฐานข้อมูลทั้งหมดในทันที' },
    sort: { kind: 'table', at: [360, 420], color: 'violet', w: 640, title: 'ถามสองข้อก่อนใส่แคช', cols: ['ข้อมูล', 'ถามซ้ำบ่อยไหม', 'เก่าแล้วเสียหายไหม', 'แคช'], rows: [['ตารางเรือ', 'บ่อยมาก', 'นิดหน่อย', 'ควร'], ['ผลค้นหาแปลกๆ', 'แทบไม่ซ้ำ', 'ไม่', 'ไม่คุ้ม'], ['ที่นั่งว่างตอนจ่ายเงิน', 'บ่อย', 'ขายเกิน', 'ไม่ควร']], hot: [0], bad: [2], what: 'ความเร็วอย่างเดียวไม่ใช่เหตุผลพอที่จะเก็บสำเนา' },
    asks: { kind: 'table', at: [175, 200], color: 'amber', title: 'คำถามที่เข้ามา', cols: ['เวลา', 'ถามว่า'], rows: [['07:50:01', 'เรือวันนี้'], ['07:50:01', 'เรือวันนี้'], ['07:50:02', 'เรือวันนี้'], ['07:50:02', 'เรือวันนี้']], w: 270, hot: [0, 1, 2, 3], what: 'คำขอจากคนละคน แต่ถามเรื่องเดียวกัน' },
    server: { kind: 'server', at: [450, 230], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'เครื่องที่รับคำขอจากเว็บท่าเรือ' },
    db: { kind: 'database', at: [580, 440], color: 'slate', label: 'ฐานข้อมูล', sub: '120 ms ต่อครั้ง', what: 'ที่เก็บข้อมูลจริงของท่าเรือ' },
    crowd: { kind: 'person', at: [120, 300], color: 'amber', label: 'ผู้โดยสาร', what: 'คนที่อยากรู้ว่าเรือออกกี่โมง' },
    booth: { kind: 'card', at: [510, 460], color: 'slate', title: 'ช่องขายตั๋ว', lines: ['รู้ข้อมูลจริง', 'แต่ต้องต่อคิวถาม'], w: 240, what: 'เทียบได้กับฐานข้อมูล' },
    cache: { kind: 'table', at: [570, 150], color: 'teal', title: 'แคช', cols: ['คีย์', 'คำตอบ'], rows: [['ferry:today', '14:00 ออก']], w: 250, hot: [0], what: 'สำเนาคำตอบ หยิบได้เร็วเมื่อรู้ชื่อคีย์' },
    code: { kind: 'code', at: [212, 190], color: 'violet', title: 'โค้ดบนเซิร์ฟเวอร์', lines: read, what: 'ดูแคชก่อน ไม่เจอจึงถามฐานข้อมูล' },
    speed: { kind: 'bars', at: [222, 450], color: 'teal', title: 'เวลาที่ใช้ (ms)', w: 400, max: 123, bars: [{ label: 'คนแรก', value: 123, text: '123', tone: 'slate' }, { label: 'คนต่อมา', value: 3, text: '3', tone: 'teal' }], what: 'เวลาที่ต้องรอในตัวอย่างนี้' },
    good: { kind: 'cells', at: [360, 130], color: 'teal', cellW: 60, cells: ['3', '3', '3', '3', '3', '3', '3', '3', '3', '123'], bad: [9], label: 'เจอ 9 จาก 10 ครั้ง', what: 'ตัวเลขในช่องคือเวลา ms ของแต่ละคำขอ' },
    poor: { kind: 'cells', at: [360, 270], color: 'rose', cellW: 60, cells: ['3', '123', '3', '123', '123', '3', '123', '3', '123', '3'], bad: [1, 3, 4, 6, 8], label: 'เจอ 5 จาก 10 ครั้ง', what: 'ครึ่งหนึ่งต้องไปถามฐานข้อมูล' },
    phone: { kind: 'screen', at: [140, 190], color: 'amber', title: 'เว็บท่าเรือ', lines: ['เที่ยว 14:00', 'ออกตามเวลา'], w: 200, what: 'หน้าเว็บที่ผู้โดยสารเห็น' },
    trips: { kind: 'table', at: [550, 450], color: 'slate', title: 'ฐานข้อมูล', cols: ['เที่ยว', 'สถานะ'], rows: [['09:00', 'ออกแล้ว'], ['14:00', 'งด']], hot: [1], w: 250, what: 'ข้อมูลจริงที่เจ้าหน้าที่แก้แล้ว' },
    change: { kind: 'code', at: [210, 300], color: 'violet', title: 'ตอนเจ้าหน้าที่กดงดเรือ', lines: ['await db.cancel("14:00")', 'await cache.del("ferry:today")'], hot: [0, 1], what: 'แก้ฐานข้อมูลก่อน แล้วจึงลบคีย์' },
    redis: { kind: 'code', at: [200, 140], color: 'violet', title: 'Redis', lines: ['SET ferry:today "…" EX 60'], hot: [0], w: 330, what: 'EX 60 แปลว่าให้คีย์นี้หมดอายุใน 60 วินาที' },
    ages: { kind: 'table', at: [360, 430], color: 'violet', title: 'เก่าได้นานแค่ไหนถึงไม่เดือดร้อน', cols: ['ข้อมูล', 'อายุ', 'เพราะอะไร'], rows: [['ตารางเรือวันนี้', '1 นาที', 'เปลี่ยนไม่บ่อย'], ['รูปเกาะ', '1 วัน', 'แทบไม่เปลี่ยน'], ['ตัดที่นั่ง', 'ไม่ใช้แคช', 'ผิดแล้วขายเกิน']], bad: [2], w: 600, what: 'ข้อมูลแต่ละอย่างทนความเก่าได้ไม่เท่ากัน' },
    lanes: { kind: 'lanes', at: [360, 190], color: 'rose', w: 660, span: 12, lanes: [{ name: 'คำขอ 1', items: [{ at: 0, len: 2, text: 'ไม่เจอ', tone: 'slate' }, { at: 2, len: 7, text: q, tone: 'rose' }] }, { name: 'คำขอ 2', items: [{ at: 0, len: 2, text: 'ไม่เจอ', tone: 'slate' }, { at: 2, len: 7, text: q, tone: 'rose' }] }, { name: 'คำขอ 60', items: [{ at: 0, len: 2, text: 'ไม่เจอ', tone: 'slate' }, { at: 2, len: 7, text: q, tone: 'rose' }] }], what: 'คำขอที่มาในเวลาเดียวกัน เวลาเดินจากซ้ายไปขวา' },
    procs: { kind: 'cells', at: [220, 440], color: 'blue', cellW: 104, cells: ['โปรแกรม 1', 'โปรแกรม 2', 'โปรแกรม 3'], label: 'แต่ละโปรแกรมส่งตัวแทนของตัวเอง', what: 'ความจำเรื่องใครกำลังถามอยู่ แยกกันในแต่ละโปรแกรม' },
    fon: { kind: 'screen', at: [140, 430], color: 'amber', title: 'มือถือของฝน', lines: ['ตั๋วของฉัน', 'นัท ที่นั่ง B4'], bad: [1], w: 200, what: 'ฝนเห็นข้อมูลของคนอื่น' },
    fixed: { kind: 'table', at: [550, 440], color: 'teal', title: 'แยกคีย์ตามผู้ใช้', cols: ['คีย์', 'คำตอบ'], rows: [['my-trips:5', 'นัท B4'], ['my-trips:8', 'ฝน C1']], hot: [1], w: 260, what: 'เลขท้ายคีย์คือรหัสผู้ใช้ คำตอบจึงไม่ปนกัน' },
  },
  wires: {
    put: { from: 'code.3', to: 'cache.0', color: 'teal' },
    ask: { from: 'db', to: 'code', color: 'slate', label: 'คำตอบ' },
  },
  steps: {
    'same-question': { show: ['asks', 'server', 'db'], focus: ['asks', 'server', 'db'], set: { asks: { at: [175, 210] }, server: { at: [420, 380] }, db: { at: [600, 200], color: 'rose' } }, wires: { a: { from: 'asks', to: 'server', color: 'amber', flip: true }, b: { from: 'server', to: 'db', color: 'rose' } }, hud: [{ label: 'คำถามต่อนาที', value: '300' }, { label: 'ฐานข้อมูลทำงาน', value: '300 ครั้ง', tone: 'bad' }] },
    board: { show: ['crowd', 'cache', 'booth'], focus: ['crowd', 'cache', 'booth'], set: { cache: { at: [500, 180], title: 'กระดานหน้าท่า', cols: ['เที่ยว', 'สถานะ'], rows: [['09:00', 'ออกตามเวลา'], ['14:00', 'ออกตามเวลา']], hot: [0, 1], w: 280, label: 'แคช' } }, wires: { a: { from: 'crowd', to: 'cache', color: 'teal', label: 'อ่านเอง' }, b: { from: 'crowd', to: 'booth', color: 'slate', dashed: true } } },
    'first-ask': { show: ['code', 'cache', 'db'], focus: ['code', 'cache', 'db'], set: { code: { hot: [2, 3] }, cache: { badge: 'เพิ่งจดไว้', badgeTone: 'teal' } }, wires: { put: true, ask: true }, hud: [] },
    'next-ask': { show: ['code', 'cache', 'speed', 'db'], focus: ['code', 'cache', 'speed'], set: { code: { hot: [0, 5] }, cache: { badge: 'เจอแล้ว', badgeTone: 'emerald' } }, wires: { hit: { from: 'cache.0', to: 'code.0', color: 'teal' } } },
    'floors': {
      show: ['phone', 'cache', 'floors'], focus: ['phone', 'cache', 'floors'], set: { phone: { at: [140, 160], label: undefined }, cache: { title: 'แคชใน Redis' } }, hud: [],
    },
    'how-often': { show: ['good', 'poor', 'speed'], focus: ['good', 'poor', 'speed'], set: { good: { at: [360, 150] }, poor: { at: [360, 280] }, speed: { at: [360, 460], w: 620, max: 123, title: 'เวลาเฉลี่ยต่อคำขอ (ms)', bars: [{ label: 'เจอ 9 จาก 10', value: 15, text: '15', tone: 'teal' }, { label: 'เจอ 5 จาก 10', value: 63, text: '63', tone: 'rose' }] } } },
    'old-answer': { show: ['phone', 'cache', 'trips'], focus: ['phone', 'cache', 'trips'], set: { phone: { at: [140, 300], bad: [1] }, cache: { at: [550, 170], color: 'rose', hot: [], bad: [0], badge: 'ยังเป็นของเก่า', badgeTone: 'rose' }, trips: { badge: 'แก้แล้ว', badgeTone: 'emerald' } }, wires: { a: { from: 'cache', to: 'phone', color: 'rose' } } },
    'change-then-delete': { show: ['change', 'cache', 'trips'], focus: ['change', 'cache', 'trips'], set: { cache: { at: [560, 150], hot: [], bad: [0], rows: [['ferry:today', 'ลบแล้ว']], badge: '2 ลบทีหลัง', badgeTone: 'rose' }, trips: { at: [560, 460], badge: '1 แก้ก่อน', badgeTone: 'emerald' } }, wires: { a: { from: 'change.0', to: 'trips.1', color: 'teal' }, b: { from: 'change.1', to: 'cache.0', color: 'rose' } } },
    expire: { show: ['redis', 'cache', 'ages'], focus: ['redis', 'cache', 'ages'], set: { cache: { at: [560, 150], cols: ['คีย์', 'เหลือ'], rows: [['ferry:today', '42 วินาที']] } }, wires: { a: { from: 'redis', to: 'cache', color: 'teal' } } },
    rush: { show: ['lanes', 'cache', 'db'], focus: ['lanes', 'db'], set: { cache: { at: [190, 440], hot: [], bad: [0], rows: [['ferry:today', 'หมดอายุแล้ว']] }, db: { fault: true, sub: 'รับพร้อมกัน' } }, hud: [{ label: 'คำถามเดียวกัน', value: '60 ครั้ง', tone: 'bad' }], wires: { a: { from: 'lanes', to: 'db', color: 'rose', label: '60 คำถาม' } } },
    'one-goes': {
      show: ['lanes', 'procs', 'db'], focus: ['lanes', 'procs', 'db'], set: { lanes: { color: 'teal', lanes: [{ name: 'คำขอ 1', items: [{ at: 0, len: 2, text: 'ไม่เจอ', tone: 'slate' }, { at: 2, len: 7, text: q, tone: 'blue' }, { at: 9, len: 3, text: 'ได้คำตอบ', tone: 'teal' }] }, { name: 'คำขอ 2', items: [{ at: 0, len: 2, text: 'ไม่เจอ', tone: 'slate' }, { at: 2, len: 7, text: 'รอผลเดียวกัน', tone: 'slate' }, { at: 9, len: 3, text: 'ได้คำตอบ', tone: 'teal' }] }, { name: 'คำขอ 60', items: [{ at: 0, len: 2, text: 'ไม่เจอ', tone: 'slate' }, { at: 2, len: 7, text: 'รอผลเดียวกัน', tone: 'slate' }, { at: 9, len: 3, text: 'ได้คำตอบ', tone: 'teal' }] }] } },
      wires: { a: { from: 'procs', to: 'db', color: 'blue' } }, hud: [{ label: 'ถามฐานข้อมูล', value: 'ไม่เกิน 3 ครั้ง', tone: 'good' }],
    },
    'cache-down': {
      show: ['server', 'db', 'cache', 'load'], focus: ['db', 'cache', 'load'],
      set: { server: { at: [110, 180] }, cache: { at: [350, 170], hot: [], bad: [0], rows: [['ferry:today', 'ติดต่อไม่ได้']], color: 'rose' }, db: { at: [610, 180] } }, hud: [],
    },
    'wrong-person': { show: ['cache', 'fon', 'fixed'], focus: ['cache', 'fon', 'fixed'], set: { cache: { at: [360, 160], rows: [['my-trips', 'นัท B4']], hot: [], bad: [0], w: 280, label: 'นัทกับฝนใช้คีย์เดียวกัน' } }, wires: { a: { from: 'cache', to: 'fon', color: 'rose' } } },
    'should-we': {
      show: ['cache', 'sort'], focus: ['sort'], set: { cache: { at: [360, 150] } }, hud: [],
    },
    recap: { like: 'first-ask', set: { code: { lines: read.map((l) => l.replace('"ferry:today"', 'key').replace(', t)', ', t, { EX: 60 })')), hot: [0, 2, 3] }, cache: { label: 'มี TTL เสมอ' } } },
  },
});
