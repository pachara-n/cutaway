import { defineStory } from '@/stage/types';

const day = (n: number) => Array.from({ length: n }, (_, i) => `วัน ${i + 1}`);

export default defineStory({
  cast: {
    days: { kind: 'cells', at: [360, 140], color: 'teal', cells: ['4', '7', '2', '9', '5', '8', '3', '6'], index: day(8), cellW: 78, label: 'แก้วที่ขายได้ในแต่ละวัน', what: 'ยอดขาย 8 วัน ช่องที่สว่างคือวันที่อยู่ในช่วง' },
    owner: { kind: 'person', at: [170, 410], color: 'blue', label: 'น้ำหวาน', what: 'เจ้าของร้านชาเย็นที่จดยอดขายทุกวัน' },
    ask: { kind: 'card', at: [480, 410], color: 'amber', title: 'อยากรู้', lines: ['3 วันติดกัน', 'ช่วงไหนรวมมากที่สุด'], w: 270, what: 'คำถามที่ต้องตอบจากยอดขาย' },
    sums: {
      kind: 'table', at: [360, 430], color: 'slate', title: 'บวกใหม่ทุกช่วง', cols: ['ช่วง', 'คิดอย่างไร', 'รวม'], w: 460,
      rows: [['วัน 1-3', '4 + 7 + 2', '13'], ['วัน 2-4', '7 + 2 + 9', '18'], ['วัน 3-5', '2 + 9 + 5', '16'], ['…', 'อีก 3 ช่วง', '…']], what: 'ผลรวมของแต่ละช่วง',
    },
    math: { kind: 'card', at: [600, 420], color: 'violet', title: 'แก้ผลรวม', lines: ['เดิม   13', 'ออก  - 4', 'เข้า   + 9', 'ใหม่   18'], hot: [3], w: 150, what: 'ใช้ผลรวมเดิมต่อ แก้แค่สองตัว' },
    fixed: {
      kind: 'code', at: [255, 420], color: 'blue', title: 'JavaScript',
      lines: ['let sum = days[0] + days[1] + days[2]', 'let best = sum', 'for (let i = 3; i < days.length; i++) {', '  sum = sum - days[i - 3] + days[i]', '  best = Math.max(best, sum)', '}'], hot: [3], what: 'บรรทัดที่สว่างลบวันที่ออกและบวกวันที่เข้า',
    },
    milk: { kind: 'bars', at: [250, 410], color: 'blue', title: 'นม (แก้ว)', max: 30, w: 420, bars: [{ label: 'มีอยู่', value: 22, text: '22', tone: 'blue' }, { label: 'ช่วงนี้ใช้', value: 22, text: '22', tone: 'emerald' }], what: 'เทียบนมที่มีกับนมที่ช่วงนี้ต้องใช้' },
    state: { kind: 'card', at: [590, 410], color: 'violet', title: 'ช่วงนี้', lines: ['วัน 1-4', 'รวม 22', 'ยังพอ'], w: 170, what: 'สถานะของช่วงที่กำลังดู' },
    cut: { kind: 'table', at: [545, 415], color: 'slate', title: 'หดจากซ้าย', cols: ['เอาออก', 'เหลือ', 'พอไหม'], rows: [['-', '27', 'เกิน'], ['วัน 1', '23', 'เกิน'], ['วัน 2', '16', 'พอ']], hot: [2], w: 270, what: 'เอาวันทางซ้ายออกทีละวันจนกว่าจะไม่เกิน' },
    flex: {
      kind: 'code', at: [255, 425], color: 'blue', title: 'JavaScript',
      lines: ['let start = 0, sum = 0, best = 0', 'for (let end = 0; end < days.length; end++) {', '  sum += days[end]', '  while (sum > 22) {', '    sum -= days[start]', '    start++', '  }', '  best = Math.max(best, end - start + 1)', '}'], hot: [3, 4, 5], what: 'ลูปนอกยืดปลายขวา ลูปในหดปลายซ้าย',
    },
    minus: { kind: 'table', at: [360, 420], color: 'violet', title: 'ลองหดจากซ้าย', cols: ['ทำอะไร', 'รวม', 'ผล'], w: 480, rows: [['เริ่มด้วยทั้ง 4 วัน', '8', 'มากกว่า 6'], ['เอา 5 ออก', '3', 'ลดลง'], ['เอา -3 ออก', '6', 'กลับเพิ่มขึ้น']], bad: [2], what: 'ลบเลขติดลบออก เท่ากับบวกเพิ่ม' },
    prefix: { kind: 'cells', at: [360, 330], color: 'violet', cells: ['0', '5', '2', '6', '8'], index: ['ก่อนเริ่ม', 'จบวัน 1', 'จบวัน 2', 'จบวัน 3', 'จบวัน 4'], cellW: 110, hot: [2, 4], label: 'ผลรวมสะสม', what: 'ยอดรวมตั้งแต่วันแรกจนจบวันนั้น' },
    diff: { kind: 'card', at: [360, 500], color: 'emerald', title: 'ยอดของวัน 3 ถึง 4', lines: ['จบวัน 4 - จบวัน 2', '8 - 2 = 6'], hot: [1], w: 300, what: 'ลบยอดก่อนเริ่มช่วง ก็เหลือเฉพาะยอดของช่วงนั้น' },
    chart: { kind: 'plot', at: [360, 425], color: 'blue', w: 440, xLabel: 'วัน 3 ถึง วัน 7', yLabel: 'แก้ว', series: [{ name: 'รายวัน', points: [2, 9, 5, 8, 3], tone: 'slate' }, { name: 'เฉลี่ย', points: [4.33, 6, 5.33, 7.33, 5.33], tone: 'teal' }], what: 'เส้นเฉลี่ยขึ้นลงน้อยกว่าเส้นรายวัน จึงดูแนวโน้มง่ายกว่า' },
  },
  steps: {
    'best-days': { show: ['days', 'owner', 'ask'], focus: ['days', 'owner', 'ask'] },
    recount: {
      show: ['days', 'sums'], set: { days: { hot: [1, 2, 3], pointers: { 'เริ่ม': 1, 'จบ': 3 } }, sums: { hot: [1] } },
      hud: [{ label: 'อ่านเลข', value: '18 ตัว', tone: 'warn' }, { label: '365 วัน ช่วงละ 30', value: '10,080 ตัว', tone: 'bad' }],
    },
    slide: {
      show: ['days', 'fixed', 'math'], focus: ['days', 'math'],
      set: { days: { hot: [1, 2, 3], bad: [0], pointers: { 'ออก': 0, 'เข้า': 3 } } },
      hud: [{ label: 'ผลรวม', value: '13 → 18', tone: 'good' }, { label: 'แก้เลข', value: '2 ตัว', tone: 'good' }],
    },
    'all-windows': {
      show: ['days', 'sums'],
      set: {
        days: { ok: [3, 4, 5], pointers: { 'เริ่ม': 3, 'จบ': 5 } },
        sums: { title: 'ใช้ผลรวมเดิมต่อ', rows: [['วัน 1-3', '4 + 7 + 2', '13'], ['วัน 2-4', '13 - 4 + 9', '18'], ['วัน 3-5', '18 - 7 + 5', '16'], ['วัน 4-6', '16 - 2 + 8', '22'], ['วัน 5-7', '22 - 9 + 3', '16'], ['วัน 6-8', '16 - 5 + 6', '17']], hot: [3] },
      },
      hud: [{ label: 'มากที่สุด', value: '22 แก้ว', tone: 'good' }, { label: '365 วัน ช่วงละ 30', value: '700 ตัว', tone: 'good' }],
    },
    grow: {
      show: ['days', 'milk', 'state'], focus: ['days', 'milk', 'state'],
      set: { days: { hot: [0, 1, 2, 3], pointers: { 'ซ้าย': 0, 'ขวา': 3 } } },
      hud: [{ label: 'นานสุดตอนนี้', value: '4 วัน', tone: 'good' }],
    },
    over: {
      like: 'grow',
      set: { days: { bad: [4], pointers: { 'ซ้าย': 0, 'ขวา': 4 } }, milk: { bars: [{ label: 'มีอยู่', value: 22, text: '22', tone: 'blue' }, { label: 'ช่วงนี้ใช้', value: 27, text: '27', tone: 'rose' }] }, state: { color: 'rose', lines: ['วัน 1-5', 'รวม 27', 'เกิน 5'], bad: [2] } },
      hud: [{ label: 'นานสุดตอนนี้', value: '4 วัน' }, { label: 'เกินมา', value: '5 แก้ว', tone: 'bad' }],
    },
    shrink: {
      show: ['days', 'milk', 'cut'], focus: ['days', 'cut'],
      set: { days: { dim: [0, 1], hot: [2, 3, 4], pointers: { 'ซ้าย': 2, 'ขวา': 4 } }, milk: { at: [205, 415], w: 340, bars: [{ label: 'มีอยู่', value: 22, text: '22', tone: 'blue' }, { label: 'ช่วงนี้ใช้', value: 16, text: '16', tone: 'emerald' }] } },
      hud: [{ label: 'นานสุดตอนนี้', value: '4 วัน' }, { label: 'ช่วงนี้', value: '3 วัน' }],
    },
    'code-flex': {
      show: ['days', 'flex', 'state'], focus: ['days', 'flex'],
      set: { days: { at: [360, 125], label: '', dim: [0, 1, 2, 3], ok: [4, 5, 6, 7], pointers: { start: 4, end: 7 } }, state: { at: [606, 425], w: 0, lines: ['วัน 5-8', 'รวม 22', 'ยาว 4 วัน'] } },
      hud: [{ label: 'นานสุด', value: '4 วัน', tone: 'good' }],
    },
    negative: {
      show: ['days', 'minus'],
      set: { days: { cells: ['5', '-3', '4', '2'], index: day(4), cellW: 110, label: 'สต็อกที่เพิ่มหรือลดในแต่ละวัน', dim: [0], bad: [1], hot: [2, 3] } },
      hud: [{ label: 'อยากได้ผลรวม', value: '6 พอดี' }],
    },
    prefix: {
      show: ['days', 'prefix', 'diff'], focus: ['days', 'prefix', 'diff'],
      set: { days: { at: [360, 140], cells: ['5', '-3', '4', '2'], index: day(4), cellW: 110, label: 'สต็อกที่เพิ่มหรือลดในแต่ละวัน', ok: [2, 3] } },
      hud: [{ label: 'อยากได้ผลรวม', value: '6 พอดี', tone: 'good' }],
    },
    'moving-average': {
      show: ['days', 'chart'], set: { days: { hot: [4, 5, 6] } },
      hud: [{ label: 'เฉลี่ยวัน 5-7', value: '16 ÷ 3 = 5.3', tone: 'good' }],
    },
    recap: {
      like: 'slide', focus: ['days', 'fixed', 'math'],
      hud: [{ label: 'ช่วงคงที่', value: 'ลบออก บวกเข้า' }, { label: 'ช่วงยืดหด', value: 'เกินแล้วหด' }],
    },
  },
});
