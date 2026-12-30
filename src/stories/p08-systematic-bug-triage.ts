import { defineStory } from '@/stage/types';

const four = ['screen', 'api', 'calc', 'pay'];

export default defineStory({
  cast: {
    chat: { kind: 'card', at: [220, 200], color: 'amber', title: 'ฝ่ายดูแลลูกค้า 14:20', lines: ['จ่ายเงินไม่ได้ค่ะ', 'ช่วยดูให้หน่อย'], w: 280, what: 'ข้อความแจ้งปัญหาที่ยังบอกอะไรไม่มาก' },
    dev: { kind: 'person', at: [560, 230], color: 'blue', label: 'ต้น', what: 'นักพัฒนาที่รับเรื่องนี้' },
    where: { kind: 'cells', at: [360, 460], color: 'slate', cells: ['หน้าจอ ?', 'API ?', 'คิดเงิน ?', 'รับชำระ ?'], cellW: 145, label: 'ผิดที่ส่วนไหนก็ได้', what: 'ส่วนต่างๆ ที่ยอดเงินต้องผ่าน' },
    report: { kind: 'table', at: [360, 420], color: 'violet', title: 'ใบแจ้งปัญหา', cols: ['คำถาม', 'คำตอบ'], rows: [['ทำอะไรอยู่', 'ใส่คูปอง RIDE15 แล้วกดจ่าย'], ['คาดว่าจะได้', 'หน้าจ่ายเงินสำเร็จ'], ['ได้จริง', 'ขึ้นว่า จ่ายไม่สำเร็จ']], hot: [0, 1, 2], w: 600, what: 'สามข้อที่ทำให้คนอื่นทำซ้ำได้' },
    scope: { kind: 'table', at: [400, 200], color: 'violet', title: 'ลองแล้วจดไว้', cols: ['เครื่อง', 'คูปอง', 'ผล'], rows: [['มือถือ', 'ไม่ใช้', 'ผ่าน'], ['คอมพิวเตอร์', 'ไม่ใช้', 'ผ่าน'], ['มือถือ', 'ลด 15%', 'ไม่ผ่าน'], ['คอมพิวเตอร์', 'ลด 15%', 'ไม่ผ่าน']], bad: [2, 3], w: 520, what: 'ผลการลองแต่ละแบบ เทียบกันแล้วเห็นว่าอะไรต่าง' },
    clue: { kind: 'card', at: [360, 470], color: 'teal', title: 'สิ่งที่กลุ่มไม่ผ่านมีเหมือนกัน', lines: ['ใช้คูปองลด 15%'], hot: [0], w: 360, what: 'เบาะแสจากการเทียบสองกลุ่ม' },
    time: {
      kind: 'lanes', at: [360, 440], color: 'blue', w: 660, span: 30, cursor: 7, label: '14:00 ถึง 14:30 เส้นตั้งคือครั้งแรกที่พัง 14:07',
      lanes: [
        { name: 'โค้ดที่ใช้', items: [{ at: 0, len: 5, text: 'เดิม', tone: 'slate' }, { at: 5, len: 25, text: 'โค้ดส่วนลดใหม่ ตั้งแต่ 14:05', tone: 'amber' }] },
        { name: 'จ่ายด้วยคูปอง 15%', items: [{ at: 0, len: 7, text: 'ผ่าน', tone: 'emerald' }, { at: 7, len: 23, text: 'ไม่ผ่าน', tone: 'rose' }] },
      ],
      what: 'เส้นเวลาที่วางสิ่งที่เปลี่ยนไว้คู่กับอาการ',
    },
    screen: { kind: 'phone', at: [95, 200], color: 'amber', label: 'หน้าจอ', what: 'ส่งรายการและคูปองที่ลูกค้าเลือก' },
    api: { kind: 'server', at: [270, 200], color: 'blue', label: 'API', what: 'รับคำขอ แล้วหาราคากับส่วนลด' },
    calc: { kind: 'gear', at: [450, 200], color: 'violet', label: 'คิดเงิน', what: 'คำนวณยอดหลังหักส่วนลด' },
    pay: { kind: 'cloud', at: [625, 200], color: 'slate', label: 'รับชำระ', what: 'ระบบของอีกบริษัทที่ตัดเงินจริง' },
    probe: { kind: 'card', at: [360, 440], color: 'teal', title: 'ค่าที่ API ส่งให้ส่วนคิดเงิน', lines: ['ราคา 4,550 สตางค์ ถูก', 'ส่วนลด 15% ถูก'], hot: [0, 1], w: 330, what: 'ค่าที่อยู่ตรงกลางเส้นทาง' },
    guess: { kind: 'table', at: [360, 470], color: 'violet', title: 'คำเดา: พังเมื่อยอดมีเศษ', cols: ['คูปอง', 'ยอด (สตางค์)', 'คาดว่า', 'ผลจริง'], rows: [['ลด 10%', '4,095', 'ผ่าน', 'ผ่าน'], ['ลด 15%', '3,867.5', 'ไม่ผ่าน', 'ไม่ผ่าน']], hot: [0], bad: [1], w: 600, what: 'ทดสอบคำเดาด้วยกรณีที่ควรผ่านและกรณีที่ควรไม่ผ่าน' },
    code: { kind: 'code', at: [360, 180], color: 'blue', title: 'ส่วนคิดเงิน', lines: ['function amount(price, percent) {', '  return price * (100 - percent) / 100', '}'], what: 'โค้ดที่คำนวณยอดหลังลด' },
    test: { kind: 'code', at: [360, 440], color: 'emerald', title: 'เทสต์จากกรณีที่เคยพัง', lines: ["test('คูปอง 15% ได้จำนวนเต็ม', () => {", '  expect(amount(4550, 15)).toBe(3868)', '})'], hot: [1], what: 'เทสต์นี้จะไม่ผ่านถ้ามีคนเอาการปัดเศษออก' },
    commits: { kind: 'cells', at: [360, 180], color: 'slate', cells: Array.from({ length: 16 }, () => ''), index: Array.from({ length: 16 }, (_, i) => String(i + 1)), cellW: 41, bad: [10], dim: [0, 1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15], pointers: { 'ตัวแรกที่พัง': 10 }, label: '16 commit ที่น่าสงสัย', what: 'commit เรียงตามเวลา ซ้ายเก่ากว่า' },
    rounds: { kind: 'table', at: [360, 440], color: 'violet', title: 'git bisect', cols: ['ครั้งที่', 'ลอง commit', 'ตอบ', 'เหลือ'], rows: [['1', '8', 'good', '9 ถึง 16'], ['2', '12', 'bad', '9 ถึง 12'], ['3', '10', 'good', '11 ถึง 12'], ['4', '11', 'bad', '11']], hot: [3], w: 600, what: 'แต่ละคำตอบตัดตัวเลือกออกครึ่งหนึ่ง' },
    memory: { kind: 'card', at: [540, 190], color: 'rose', title: 'หลังรีสตาร์ต', lines: ['หน่วยความจำว่าง', 'อาการหาย', 'สาเหตุ ยังไม่รู้'], bad: [0, 2], w: 260, what: 'สิ่งที่อยู่ในหน่วยความจำหายไปเมื่อโปรแกรมเริ่มใหม่' },
    save: { kind: 'table', at: [360, 450], color: 'teal', title: 'เก็บก่อนรีสตาร์ต', cols: ['เก็บอะไร', 'ตัวอย่าง'], rows: [['ข้อความ error', 'amount must be an integer'], ['เวลาที่เกิด', '14:07'], ['ข้อมูลที่ใช้ทำซ้ำ', 'ราคา 4,550 คูปอง RIDE15']], w: 600, what: 'หลักฐานสั้นๆ ที่ช่วยหาสาเหตุภายหลัง' },
  },
  wires: {
    w1: { from: 'screen', to: 'api', color: 'amber' },
    w2: { from: 'api', to: 'calc', color: 'amber' },
    w3: { from: 'calc', to: 'pay', color: 'amber' },
  },
  steps: {
    chat: { show: ['chat', 'dev', 'where'], focus: ['chat', 'dev', 'where'], wires: { tell: { from: 'chat', to: 'dev', color: 'amber' } } },
    report: { show: ['chat', 'dev', 'report'], focus: ['report', 'dev'], wires: { tell: { from: 'dev', to: 'chat', color: 'blue', label: 'ถามกลับ', flow: 'both' } }, set: { chat: { at: [200, 190] }, dev: { at: [570, 200] } } },
    scope: { show: ['scope', 'clue'], set: { scope: { at: [360, 200] } }, wires: { so: { from: 'scope', to: 'clue', color: 'teal' } } },
    changed: { show: ['clue', 'time'], set: { clue: { at: [360, 180], title: 'สิ่งที่เปลี่ยนก่อนพัง 2 นาที', lines: ['14:05 โค้ดคิดส่วนลดชุดใหม่'], w: 400 } } },
    path: { show: [...four, 'where'], focus: [...four, 'where'], wires: { w1: true, w2: true, w3: true }, set: { where: { label: 'ยังน่าสงสัยทั้ง 4 ส่วน' } }, hud: [] },
    half: {
      show: [...four, 'probe'], focus: ['calc', 'pay', 'probe'], wires: { w1: true, w2: true, w3: true, look: { from: 'probe', to: 'api', color: 'teal', flow: 'none' } },
      set: { screen: { at: [95, 230], badge: 'ปกติ', badgeTone: 'emerald' }, api: { at: [270, 230], badge: 'ปกติ', badgeTone: 'emerald' }, calc: { at: [450, 230], badge: '?', badgeTone: 'amber' }, pay: { at: [625, 230], badge: '?', badgeTone: 'amber' }, probe: { at: [270, 480] } },
      hud: [{ label: 'ตรวจไปแล้ว', value: '1 ครั้ง' }, { label: 'ยังน่าสงสัย', value: '2 ส่วน', tone: 'warn' }],
    },
    'half-again': {
      like: 'half', focus: ['calc', 'probe'], wires: { look: { from: 'probe', to: 'calc' } },
      set: { calc: { badge: 'ผิดที่นี่', badgeTone: 'rose', fault: true }, pay: { badge: 'ปกติ', badgeTone: 'emerald' }, probe: { at: [450, 480], color: 'rose', title: 'ค่าที่ส่งให้ระบบรับชำระ', lines: ['4,550 ลด 15% = 3,867.5', 'ต้องเป็นจำนวนเต็ม'], hot: [], bad: [0] } },
      hud: [{ label: 'ตรวจไปแล้ว', value: '2 ครั้ง' }, { label: 'ยังน่าสงสัย', value: '1 ส่วน', tone: 'good' }],
    },
    guess: { show: ['calc', 'code', 'guess'], focus: ['code', 'guess'], set: { calc: { at: [110, 220] }, code: { at: [455, 220], bad: [1] } }, wires: { inside: { from: 'calc', to: 'code', color: 'violet', flow: 'none' } } },
    fix: { show: ['code', 'test'], set: { code: { at: [360, 190], lines: ['function amount(price, percent) {', '  return Math.round(price * (100 - percent) / 100)', '}'], hot: [1] } }, wires: { guard: { from: 'test', to: 'code', color: 'emerald', label: 'ตรวจทุกครั้งที่แก้โค้ด' } }, },
    bisect: { show: ['commits', 'rounds'], hud: [{ label: 'น่าสงสัย', value: '16 commit' }, { label: 'ลอง', value: '4 ครั้ง', tone: 'good' }] },
    restart: { show: ['api', 'memory', 'save'], focus: ['api', 'memory', 'save'], set: { api: { at: [170, 190], label: 'เซิร์ฟเวอร์', badge: 'เพิ่งเริ่มใหม่', badgeTone: 'rose' } }, wires: { gone: { from: 'api', to: 'memory', color: 'rose', flow: 'none' } } },
    recap: {
      show: [...four, 'where'], focus: [...four, 'where'], wires: { w1: true, w2: true, w3: true },
      set: { screen: { badge: 'ปกติ', badgeTone: 'emerald' }, api: { badge: 'ปกติ', badgeTone: 'emerald' }, calc: { badge: 'แก้ที่นี่', badgeTone: 'rose' }, pay: { badge: 'ปกติ', badgeTone: 'emerald' }, where: { cells: ['ถามให้ชัด', 'เทียบกลุ่ม', 'ตัดครึ่ง', 'พิสูจน์คำเดา'], label: 'ลำดับการหา', index: ['1', '2', '3', '4'], color: 'violet' } },
    },
  },
});
