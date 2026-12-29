import { defineStory } from '@/stage/types';

const no = 'ไม่';
const yes = 'ใช่';

export default defineStory({
  cast: {
    book: { kind: 'cells', at: [360, 140], color: 'teal', cells: ['ก', 'ค', 'ต', 'น', 'ป', 'ม', 'ร', 'ส'], cellW: 80, label: 'หมวดอักษรในพจนานุกรม', what: 'ตัวอย่าง 8 หมวด เรียงตามตัวอักษรจากหน้าไปหลัง' },
    word: { kind: 'card', at: [170, 400], color: 'amber', title: 'คำที่หา', lines: ['"ร่ม"'], w: 170, what: 'คำที่ต้องหาในพจนานุกรม' },
    opened: { kind: 'table', at: [470, 400], color: 'slate', title: 'เปิดไปแล้ว', cols: ['ครั้งที่', 'เจอ', 'รู้อะไร'], rows: [['1', 'น', 'ร อยู่หลัง น']], hot: [0], w: 360, what: 'ผลของการเปิดแต่ละครั้ง' },
    pages: {
      kind: 'bars', at: [360, 410], color: 'blue', title: 'หน้าที่ยังต้องสนใจ', w: 560, max: 800,
      bars: [{ label: 'เริ่มต้น', value: 800, text: '800' }, { label: 'เปิด 1 ครั้ง', value: 400, text: '400' }, { label: 'เปิด 2 ครั้ง', value: 200, text: '200' }, { label: 'เปิด 3 ครั้ง', value: 100, text: '100' }, { label: 'เปิด 4 ครั้ง', value: 50, text: '50' }, { label: 'เปิด 9 ครั้ง', value: 1, text: '1', tone: 'emerald' }],
      what: 'จำนวนหน้าสูงสุดที่เหลือ หลังเปิดแต่ละครั้ง',
    },
    items: { kind: 'cells', at: [360, 120], color: 'teal', cells: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'], cellW: 80, what: 'ตัวเลือกทั้งหมด เรียงจากน้อยไปมาก' },
    ans: { kind: 'cells', at: [360, 235], color: 'blue', cells: ['?', '?', '?', '?', '?', '?', '?', yes], cellW: 80, label: 'พังไหม', what: 'คำตอบของแต่ละช่อง เครื่องหมาย ? คือยังไม่ได้ลอง' },
    question: { kind: 'card', at: [360, 440], color: 'amber', title: 'คำถามเดิมทุกครั้ง', lines: ['เวอร์ชันนี้พังไหม', 'ตอบได้แค่ ใช่ หรือ ไม่'], w: 330, what: 'คำถามที่มีคำตอบแค่สองแบบ' },
    code: {
      kind: 'code', at: [245, 440], color: 'blue', title: 'JavaScript',
      lines: ['let lo = 0, hi = versions.length - 1', 'while (lo < hi) {', '  const mid = Math.floor((lo + hi) / 2)', '  if (isBroken(versions[mid])) hi = mid', '  else lo = mid + 1', '}', 'return lo'], what: 'ลูปที่ทำให้ช่วงแคบลงทุกครั้งจนเหลือช่องเดียว',
    },
    result: { kind: 'card', at: [585, 440], color: 'violet', title: 'ลอง v4', lines: ['ไม่พัง', 'lo = v5'], w: 170, what: 'ผลของการลองครั้งนี้' },
    term: { kind: 'screen', at: [200, 410], color: 'blue', title: 'Terminal', lines: ['git bisect start', 'git bisect bad', 'git bisect good v1'], w: 280, what: 'บอก Git ว่าตอนนี้พัง และ v1 ยังดี' },
    left: { kind: 'table', at: [535, 410], color: 'slate', title: 'ตัวอย่างจากคู่มือ Git', cols: ['เหลือตรวจ', 'อีกประมาณ'], rows: [['675', '10 ขั้น'], ['337', '9 ขั้น']], hot: [0], w: 270, what: 'ลองหนึ่งครั้ง จำนวนที่เหลือลดลงราวครึ่ง' },
    loop: { kind: 'table', at: [585, 440], color: 'rose', title: 'ค่าไม่เปลี่ยน', cols: ['lo', 'mid', 'hi'], rows: [['v5', 'v5', 'v6'], ['v5', 'v5', 'v6'], ['v5', 'v5', 'v6']], bad: [0, 1, 2], w: 180, what: 'ทุกรอบได้ค่าเดิม ลูปจึงไม่จบ' },
    orders: { kind: 'table', at: [265, 260], color: 'slate', title: 'ลองถาด 6 ช่อง', cols: ['ขนม', 'จำนวน', 'ใช้กี่รอบ'], rows: [['คุกกี้', '12', '2'], ['บราวนี่', '7', '2'], ['มาการอง', '20', '4'], ['ทาร์ต', '9', '2'], ['รวม', '48', '10']], bad: [4], w: 420, what: 'จำนวนหารด้วยขนาดถาด แล้วปัดเศษขึ้นเป็นรอบเต็ม' },
    rule: { kind: 'card', at: [505, 480], color: 'amber', title: 'เงื่อนไข', lines: ['รอบละหนึ่งชนิด', 'ไม่เกิน 8 รอบ', 'ถาดเล็กที่สุดที่ทัน'], w: 260, what: 'สิ่งที่ร้านต้องการ' },
    trials: { kind: 'table', at: [240, 445], color: 'slate', title: 'ลองขนาดถาด', cols: ['ถาด', 'รวมรอบ', 'ทันไหม'], rows: [['6 ช่อง', '10', 'ไม่ทัน'], ['8 ช่อง', '8', 'ทัน'], ['7 ช่อง', '8', 'ทัน']], hot: [2], w: 320, what: 'ลองแค่ 3 ขนาด จาก 8 ขนาดที่เป็นไปได้' },
  },
  steps: {
    dictionary: { show: ['book', 'word', 'opened'], focus: ['book', 'word', 'opened'], set: { book: { dim: [0, 1, 2], hot: [3], pointers: { 'เปิดตรงนี้': 3 } } }, hud: [{ label: 'เปิดไป', value: '1 ครั้ง' }] },
    'half-again': {
      like: 'dictionary', set: { book: { dim: [0, 1, 2, 3, 4, 5], hot: [], ok: [6], pointers: { 'เจอแล้ว': 6 } }, opened: { rows: [['1', 'น', 'ร อยู่หลัง น'], ['2', 'ม', 'ร อยู่หลัง ม'], ['3', 'ร', 'เจอแล้ว']], hot: [2] } },
      hud: [{ label: 'เปิดไป', value: '3 ครั้ง', tone: 'good' }],
    },
    'why-fast': { show: ['book', 'pages'], set: { book: { at: [360, 130], ok: [6] } }, hud: [{ label: '800 หน้า', value: 'ไม่เกิน 10 ครั้ง', tone: 'good' }, { label: '1,600 หน้า', value: 'ไม่เกิน 11 ครั้ง', tone: 'good' }] },
    'yes-no': { show: ['items', 'ans', 'question'], focus: ['items', 'ans', 'question'], set: { ans: { cells: [no, no, no, no, no, yes, yes, yes], ok: [5], hot: [6, 7] } }, hud: [{ label: 'กำลังหา', value: '"ใช่" ตัวแรก' }] },
    'ask-middle': {
      show: ['items', 'ans', 'code', 'result'], focus: ['items', 'ans', 'code'],
      set: { items: { hot: [3], pointers: { lo: 0, mid: 3, hi: 7 } }, ans: { cells: [no, no, no, no, '?', '?', '?', yes], dim: [0, 1, 2], hot: [3] }, code: { hot: [4] } },
      hud: [{ label: 'ลองไป', value: '1 ครั้ง' }, { label: 'ยังสงสัย', value: '4 เวอร์ชัน' }],
    },
    'keep-yes': {
      like: 'ask-middle',
      set: { items: { dim: [0, 1, 2, 3], hot: [5], pointers: { lo: 4, mid: 5, hi: 7 } }, ans: { cells: [no, no, no, no, '?', yes, yes, yes], dim: [0, 1, 2, 3, 6, 7], hot: [5] }, code: { hot: [3] }, result: { title: 'ลอง v6', lines: ['พัง', 'hi = v6'] } },
      hud: [{ label: 'ลองไป', value: '2 ครั้ง' }, { label: 'ยังสงสัย', value: '2 เวอร์ชัน' }],
    },
    'first-yes': {
      like: 'ask-middle', focus: ['items', 'ans', 'result'],
      set: { items: { dim: [0, 1, 2, 3, 4, 6, 7], hot: [], ok: [5], pointers: { lo: 5, hi: 5 } }, ans: { cells: [no, no, no, no, no, yes, yes, yes], dim: [0, 1, 2, 3, 4, 6, 7], hot: [], ok: [5] }, code: { hot: [6] }, result: { color: 'emerald', title: 'คำตอบ', lines: ['v6 คือตัวแรก', 'ที่พัง'] } },
      hud: [{ label: 'ลองไป', value: '3 ครั้ง', tone: 'good' }, { label: 'เหลือ', value: '1 เวอร์ชัน', tone: 'good' }],
    },
    git: { show: ['items', 'ans', 'term', 'left'], focus: ['term', 'left'], set: { items: { hot: [3], pointers: { 'ลองตัวนี้': 3 } }, ans: { cells: [no, '?', '?', '?', '?', '?', '?', yes] } }, hud: [{ label: '675 รายการ', value: 'ราว 10 ขั้น', tone: 'good' }] },
    'off-by-one': {
      show: ['items', 'ans', 'code', 'loop'], focus: ['items', 'code', 'loop'],
      set: { items: { dim: [0, 1, 2, 3, 6, 7], bad: [4], pointers: { lo: 4, mid: 4, hi: 5 } }, ans: { cells: [no, no, no, no, no, yes, yes, yes], dim: [0, 1, 2, 3, 6, 7] }, code: { lines: ['let lo = 0, hi = versions.length - 1', 'while (lo < hi) {', '  const mid = Math.floor((lo + hi) / 2)', '  if (isBroken(versions[mid])) hi = mid', '  else lo = mid', '}', 'return lo'], bad: [4] } },
      hud: [{ label: 'จำนวนรอบ', value: 'ไม่จบ', tone: 'bad' }],
    },
    tray: { show: ['orders', 'rule'], focus: ['orders', 'rule'], hud: [{ label: 'ใช้', value: '10 รอบ', tone: 'bad' }, { label: 'มีเวลา', value: '8 รอบ' }] },
    'tray-search': {
      show: ['items', 'ans', 'trials', 'rule'], focus: ['items', 'ans', 'trials'],
      set: { items: { cells: ['3', '4', '5', '6', '7', '8', '9', '10'], ok: [4], pointers: { 'เล็กสุดที่ทัน': 4 } }, ans: { cells: [no, no, no, no, 'ทัน', 'ทัน', 'ทัน', 'ทัน'], label: 'ถาดกี่ช่อง และอบทันไหม', ok: [4], hot: [5, 6, 7] }, rule: { at: [565, 445], w: 0 } },
      hud: [{ label: 'ลองไป', value: '3 ขนาด', tone: 'good' }, { label: 'คำตอบ', value: '7 ช่อง', tone: 'good' }],
    },
    recap: { like: 'first-yes', focus: ['items', 'ans', 'code'], hud: [{ label: 'ตอบ ไม่', value: 'lo = mid + 1' }, { label: 'ตอบ ใช่', value: 'hi = mid' }] },
  },
});
