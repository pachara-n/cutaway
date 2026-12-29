import { defineStory } from '@/stage/types';

const all = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const free = ['รอ', 'รอ', 'ว่าง', 'ว่าง', 'ว่าง', 'ว่าง', 'ว่าง', 'ว่าง', 'ว่าง', 'ว่าง'];

export default defineStory({
  cast: {
    crew: { kind: 'cells', at: [360, 320], color: 'blue', cells: all.map(() => 'รอ'), cellW: 60, badge: 'คนทำงาน 100 คน (1 ช่อง = 10 คน)', badgeTone: 'blue', what: 'จำนวนงานที่แอปทำพร้อมกันได้ในตัวอย่างนี้' },
    map: { kind: 'server', at: [600, 145], color: 'violet', label: 'บริการแผนที่', what: 'บริการของคนอื่นที่เราเรียกใช้ เราเข้าไปซ่อมไม่ได้' },
    menu: { kind: 'screen', at: [170, 490], color: 'amber', title: 'หน้าเมนู', lines: ['กำลังโหลด…'], w: 210, what: 'หน้าที่ไม่ได้ใช้แผนที่เลย แต่ต้องมีคนทำงานมาเปิดให้' },
    math: { kind: 'card', at: [210, 170], color: 'violet', title: 'ใช้คนพร้อมกันกี่คน', lines: ['20 × 0.2 วินาที = 4 คน', '20 × 30 วินาที = 600 คน'], w: 310, bad: [1], what: 'คำขอต่อวินาที คูณ เวลาที่แต่ละคำขอใช้' },
    need: { kind: 'bars', at: [360, 490], w: 640, color: 'blue', max: 600, title: 'ต้องใช้คน เทียบกับที่มี', bars: [{ label: 'แผนที่ปกติ', value: 4, text: '4', tone: 'teal' }, { label: 'ที่มีอยู่', value: 100, text: '100', tone: 'blue' }, { label: 'แผนที่ช้า', value: 600, text: '600', tone: 'rose' }], what: 'พอแผนที่ช้า ความต้องการคนก็เกินที่มีไปมาก' },
    fetchCode: { kind: 'code', at: [470, 490], color: 'violet', title: 'เรียกแผนที่', lines: ['await fetch(mapUrl, {', '  signal: AbortSignal.timeout(1000)', '})'], hot: [1], w: 410, what: 'ครบ 1,000 ms แล้วเลิกรอ และได้ข้อผิดพลาดชื่อ TimeoutError' },
    usual: { kind: 'bars', at: [255, 200], w: 460, color: 'blue', max: 1, title: 'เวลาตอบที่วัดได้ (วินาที)', bars: [{ label: 'ส่วนใหญ่', value: 0.2, text: '0.2', tone: 'teal' }, { label: 'ตัวที่ช้าหน่อย', value: 0.6, text: '0.6', tone: 'teal' }, { label: 'เลิกรอที่', value: 1, text: '1.0', tone: 'amber' }], what: 'ตั้งเวลาให้เผื่อจากตัวที่ช้าตามปกติ' },
    choice: { kind: 'table', at: [360, 430], color: 'violet', w: 640, cols: ['ถ้าตั้งไว้', 'จะเกิดอะไร'], rows: [['0.3 วินาที', 'ตัดคำขอที่กำลังจะสำเร็จ'], ['1 วินาที', 'ตัดเฉพาะตัวที่ผิดปกติ'], ['30 วินาที', 'คนทำงานติดหมดเหมือนเดิม']], hot: [1], bad: [0, 2], what: 'สั้นไปก็เสียของดี ยาวไปก็ไม่ช่วย' },
    once: { kind: 'lanes', at: [360, 390], color: 'blue', w: 660, span: 10, lanes: [{ name: 'แอป', items: [{ at: 0, len: 3, text: 'เรียกครั้งที่ 1', tone: 'amber' }, { at: 5, len: 4, text: 'เรียกครั้งที่ 2', tone: 'amber' }] }, { name: 'แผนที่', items: [{ at: 1, len: 3, text: 'สะดุด', tone: 'rose' }, { at: 6, len: 3.5, text: 'ตอบ 25 นาที', tone: 'emerald' }] }], label: 'เวลาเดินจากซ้ายไปขวา', what: 'ครั้งแรกพลาด ครั้งที่สองได้คำตอบ' },
    app: { kind: 'server', at: [120, 170], color: 'blue', label: 'แอปสั่งอาหาร', what: 'แอปของเรา' },
    load: { kind: 'bars', at: [360, 450], w: 640, color: 'blue', max: 80, title: 'แผนที่โดนเรียกกี่ครั้งต่อวินาที', bars: [{ label: 'ปกติ', value: 20, text: '20', tone: 'teal' }, { label: 'แผนที่รับได้', value: 50, text: '50', tone: 'violet' }, { label: 'ลองใหม่ทันที', value: 80, text: '80', tone: 'rose' }], what: 'ลองใหม่ 3 ครั้งทำให้งานเพิ่มเป็น 4 เท่า' },
    waits: { kind: 'lanes', at: [360, 390], color: 'blue', w: 660, span: 12, lanes: [{ name: 'ไม่เว้น', items: [0, 1, 2, 3].map((n) => ({ at: n, len: 0.9, text: String(n + 1), tone: 'rose' as const })) }, { name: 'เว้นช่วง', items: [{ at: 0, len: 0.9, text: '1', tone: 'amber' }, { at: 2, len: 0.9, text: '2', tone: 'amber' }, { at: 5, len: 0.9, text: '3', tone: 'amber' }, { at: 10, len: 0.9, text: '4', tone: 'emerald' }] }], label: 'หนึ่งกล่องคือเรียกหนึ่งครั้ง ครั้งละ 1 วินาที', what: 'แถวล่างเว้น 1, 2 และ 4 วินาทีระหว่างแต่ละครั้ง' },
    gaps: { kind: 'cells', at: [360, 540], color: 'amber', cells: ['รอ 1 วินาที', 'รอ 2 วินาที', 'รอ 4 วินาที'], cellW: 150, hot: [2], what: 'ช่วงรอยาวขึ้นเท่าตัวทุกครั้ง' },
    same: { kind: 'lanes', at: [360, 170], color: 'rose', w: 660, span: 10, lanes: ['เครื่อง A', 'เครื่อง B', 'เครื่อง C'].map((name) => ({ name, items: [{ at: 0, len: 1.6, text: 'ล้ม', tone: 'slate' as const }, { at: 4, len: 1.8, text: 'ลองใหม่', tone: 'rose' as const }] })), label: 'รอเท่ากัน กลับมาพร้อมกัน', what: 'แผนที่โดนสามครั้งในจังหวะเดียว' },
    mixed: { kind: 'lanes', at: [360, 420], color: 'teal', w: 660, span: 10, lanes: [['เครื่อง A', 2.6], ['เครื่อง B', 7], ['เครื่อง C', 4.8]].map(([name, at]) => ({ name: String(name), items: [{ at: 0, len: 1.6, text: 'ล้ม', tone: 'slate' as const }, { at: Number(at), len: 1.8, text: 'ลองใหม่', tone: 'emerald' as const }] })), label: 'สุ่มเวลารอ งานกระจายออก', what: 'แต่ละเครื่องกลับมาคนละจังหวะ' },
    bank: { kind: 'server', at: [600, 160], color: 'violet', label: 'บริการจ่ายเงิน', badge: 'ตัดเงินไปแล้ว ฿180', badgeTone: 'amber', what: 'ทำงานสำเร็จแล้ว แต่คำตอบเดินทางกลับมาไม่ถึง' },
    safe: { kind: 'table', at: [360, 440], color: 'violet', w: 640, cols: ['เกิดอะไรขึ้น', 'ลองใหม่ได้ไหม'], rows: [['503 ระบบยังไม่พร้อม', 'ได้ เว้นช่วงก่อน'], ['อ่านข้อมูลแล้วหมดเวลารอ', 'ได้'], ['ตัดเงินแล้วหมดเวลารอ', 'ได้ ถ้ามีรหัสกันซ้ำ'], ['400 คำขอผิด', 'ไม่ได้ ต้องแก้คำขอ']], hot: [2], bad: [3], what: 'ดูก่อนว่าทำซ้ำแล้วเกิดผลซ้ำหรือไม่' },
    normal: { kind: 'card', at: [140, 190], color: 'emerald', title: 'ใช้งานปกติ', lines: ['เรียกแผนที่'], w: 170, what: 'นับว่าล้มติดกันกี่ครั้ง' },
    paused: { kind: 'card', at: [570, 190], color: 'rose', title: 'หยุดเรียก', lines: ['ตอบทันทีว่าใช้ไม่ได้'], w: 200, what: 'ไม่มีใครต้องรอ และแผนที่ได้พัก' },
    probe: { kind: 'card', at: [360, 460], color: 'amber', title: 'ลองดู', lines: ['ส่งไป 1 คำขอ'], w: 170, what: 'ส่งไปนิดเดียวเพื่อดูว่าฟื้นหรือยัง' },
    eta: { kind: 'screen', at: [180, 220], color: 'amber', title: 'ยืนยันออเดอร์', lines: ['ข้าวมันไก่ ฿60', 'ถึงใน 20-40 นาที', 'เป็นเวลาโดยประมาณ'], hot: [1, 2], button: 'สั่งอาหาร', w: 230, what: 'ลูกค้ายังสั่งได้ แม้เวลาจะไม่ละเอียด' },
    tools: { kind: 'table', at: [360, 440], color: 'violet', w: 640, cols: ['วิธี', 'ทำอะไร', 'ช่วยเรื่อง'], rows: [['timeout', 'เลิกรอเมื่อครบเวลา', 'คนทำงานไม่ติดหมด'], ['retry', 'เรียกใหม่ เว้นช่วง', 'สะดุดชั่วคราว'], ['circuit breaker', 'หยุดเรียกสักพัก', 'ล้มเป็นเวลานาน'], ['fallback', 'ใช้คำตอบสำรอง', 'ลูกค้าไปต่อได้']], what: 'สี่วิธีที่ใช้ร่วมกันได้' },
  },
  wires: {
    wait: { from: 'crew.9', to: 'map', color: 'rose', flow: 'none' },
    call: { from: 'app', to: 'map', color: 'amber' },
  },
  steps: {
    'all-waiting': {
      show: ['crew', 'map', 'menu'], focus: ['crew', 'map', 'menu'], set: { crew: { bad: all }, map: { badge: 'ตอบใน 30 วินาที', badgeTone: 'rose' } },
      wires: { wait: true, no: { from: 'menu', to: 'crew.1', bad: true, label: 'ไม่มีคนว่าง' } },
      hud: [{ label: 'กำลังรอ', value: '100 คน', tone: 'bad' }, { label: 'ว่าง', value: '0 คน', tone: 'bad' }],
    },
    'fill-up': {
      show: ['math', 'crew', 'map', 'need'], focus: ['math', 'crew', 'need'], set: { crew: { bad: all }, map: { badge: 'ตอบใน 30 วินาที', badgeTone: 'rose' } }, wires: { wait: true },
      hud: [{ label: 'เข้ามา', value: '20 ต่อวินาที' }, { label: 'เต็มใน', value: '5 วินาที', tone: 'bad' }],
    },
    timeout: {
      show: ['crew', 'map', 'menu', 'fetchCode'], focus: ['crew', 'map', 'menu', 'fetchCode'],
      set: { crew: { cells: free, hot: [0, 1], ok: [2, 3, 4, 5, 6, 7, 8, 9] }, map: { badge: 'ยังช้าอยู่', badgeTone: 'rose' }, menu: { at: [130, 490], w: 190, lines: ['ข้าวมันไก่ ฿60'] } },
      wires: { wait: { from: 'crew.1', color: 'amber', flow: 'forward', label: 'รอไม่เกิน 1 วินาที' } },
      hud: [{ label: 'กำลังรอ', value: '20 คน', tone: 'warn' }, { label: 'ว่าง', value: '80 คน', tone: 'good' }],
    },
    'how-long': { show: ['usual', 'map', 'choice'], focus: ['usual', 'map', 'choice'], hud: [{ label: 'ตั้งไว้ที่', value: '1 วินาที', tone: 'good' }] },
    'try-again': { show: ['app', 'map', 'once'], focus: ['app', 'map', 'once'], set: { app: { at: [130, 160] }, map: { at: [590, 160] } }, wires: { call: { flow: 'both', label: 'ลองครั้งที่ 2 แล้วได้คำตอบ', color: 'teal' } } },
    'pile-on': {
      show: ['app', 'map', 'load'], focus: ['app', 'map', 'load'], set: { app: { at: [130, 190] }, map: { at: [590, 190], fault: true } }, wires: { call: { bad: true, label: '1 ครั้งแรก + ลองใหม่ 3 ครั้ง' } },
      hud: [{ label: 'งานเพิ่มเป็น', value: '4 เท่า', tone: 'bad' }],
    },
    'growing-wait': {
      show: ['app', 'map', 'waits', 'gaps'], focus: ['waits', 'gaps'], set: { app: { at: [130, 160] }, map: { at: [590, 160] } }, wires: { call: { label: 'ครั้งที่ 4 สำเร็จ', color: 'teal' } },
    },
    spread: { show: ['same', 'mixed'], focus: ['same', 'mixed'] },
    'not-everything': {
      show: ['app', 'bank', 'safe'], focus: ['app', 'bank', 'safe'], set: { app: { at: [130, 160] } },
      wires: { lost: { from: 'bank', to: 'app', bad: true, label: 'คำตอบมาไม่ถึง' } },
    },
    'stop-calling': {
      show: ['normal', 'paused', 'probe'], focus: ['normal', 'paused', 'probe'],
      wires: {
        trip: { from: 'normal', to: 'paused', color: 'rose', label: 'ล้ม 5 ครั้งติด' }, rest: { from: 'paused', to: 'probe', color: 'amber', label: 'ครบ 30 วินาที', flip: true },
        ok: { from: 'probe', to: 'normal', color: 'emerald', label: 'สำเร็จ' }, no: { from: 'probe', to: 'paused', color: 'rose', label: 'ยังล้ม', straight: true, labelT: 0.4 },
      },
    },
    'plan-b': {
      show: ['eta', 'paused', 'map'], focus: ['eta', 'paused', 'map'], set: { map: { at: [570, 440], fault: true, sub: 'กำลังพัก' }, paused: { at: [570, 190] } },
      wires: { a: { from: 'paused', to: 'eta', color: 'teal', label: 'ใช้เวลาสำรอง' } },
      hud: [],
    },
    recap: { show: ['app', 'map', 'tools'], focus: ['app', 'map', 'tools'], set: { app: { at: [130, 160] }, map: { at: [590, 160] } }, wires: { call: { label: 'เตรียมไว้ก่อนเรียก' } } },
  },
});
