import { defineStory } from '@/stage/types';

const names = ['นที', 'ฝน', 'ก้อง', 'ดาว', 'โอม', 'พลอย', 'มะลิ', 'บอส'];

export default defineStory({
  cast: {
    key: { kind: 'card', at: [96, 160], color: 'amber', lines: ['"มะลิ"'], w: 100, label: 'คีย์', what: 'ชื่อหรือรหัสที่เราใช้ค้นข้อมูล' },
    hash: { kind: 'gear', at: [288, 220], color: 'blue', label: 'ฟังก์ชันแฮช', what: 'ตัวแปลงข้อความเป็นตัวเลข ใส่ข้อความเดิมได้เลขเดิมเสมอ' },
    list: { kind: 'cells', at: [360, 190], color: 'slate', cells: names, index: true, cellW: 78, label: 'รายชื่อเรียงกันธรรมดา', what: 'รายชื่อที่วางต่อกัน ไม่มีอะไรบอกว่าใครอยู่ช่องไหน' },
    compare: { kind: 'bars', at: [360, 440], w: 620, color: 'rose', title: 'ต้องดูอย่างมากกี่ช่อง', max: 10000, bars: [{ label: '8 คน', value: 8, text: '8' }, { label: 'หมื่นคน', value: 10000, text: '10,000' }], what: 'ยิ่งสมาชิกมาก ยิ่งต้องไล่ดูหลายช่อง' },
    rule: { kind: 'card', at: [170, 470], w: 200, color: 'violet', title: 'กติกาของล็อกเกอร์', lines: ['ก้อง ใช้ตู้ 2', 'มะลิ ใช้ตู้ 5', 'ฝน ใช้ตู้ 7'], hot: [1], what: 'รู้ชื่อก็รู้เลขตู้ทันที' },
    py: { kind: 'code', at: [200, 450], w: 290, color: 'blue', title: 'Python', lines: ['phone = {}', 'phone["มะลิ"] = "081…"', 'phone["มะลิ"]'], hot: [2], what: 'dict คือ Hash Table ที่ Python เตรียมไว้ให้' },
    table: {
      kind: 'cells', dir: 'col', at: [580, 330], color: 'teal', cellW: 170, index: true, label: 'ตาราง 8 ช่อง',
      cells: ['', '', 'ก้อง', '', '', 'มะลิ', '', 'ฝน'], what: 'ช่องเก็บของที่มีเลขกำกับ เปิดช่องไหนก็ได้ทันทีถ้ารู้เลข',
    },
    math: { kind: 'card', at: [190, 456], color: 'violet', title: 'หาเลขช่อง', lines: ['แฮช("มะลิ") = 29', '29 ÷ 8 เหลือเศษ 5'], what: 'หารแล้วเอาเศษ เลขที่ได้จะอยู่ในช่วง 0 ถึง 7 พอดีกับจำนวนช่อง' },
    code: { kind: 'code', at: [200, 210], color: 'blue', title: 'JavaScript', lines: ['const phone = new Map()', 'phone.set("มะลิ", "081…")', 'phone.get("มะลิ")'], what: 'Map คือ Hash Table ที่ JavaScript เตรียมไว้ให้' },
    second: { kind: 'card', at: [648, 408], color: 'amber', lines: ['ต้นกล้า'], w: 92, what: 'รายการที่สองที่อยู่ช่องเดียวกัน' },
    pile: { kind: 'table', w: 330, at: [200, 330], color: 'rose', title: 'ทุกคนอยู่ช่อง 5', cols: ['ลำดับ', 'คีย์', 'ใช่มะลิไหม'], rows: [['1', 'นที', 'ไม่ใช่'], ['2', 'ดาว', 'ไม่ใช่'], ['3', 'โอม', 'ไม่ใช่'], ['4', 'บอส', 'ไม่ใช่'], ['5', 'มะลิ', 'ใช่']], hot: [4], what: 'แถวที่ยาวขึ้นเพราะหลายคีย์ได้ช่องเดียวกัน' },
    big: { kind: 'cells', at: [360, 440], color: 'teal', cellW: 42, index: true, label: 'ตารางใหม่ 16 ช่อง', cells: ['', '', '•', '', '', 'ต้น', '', '', '', '', '', '', '', 'มะลิ', '', '•'], hot: [5, 13], what: 'พื้นที่ใหม่ที่มีช่องมากขึ้น ของจึงกระจายตัวได้มากขึ้น' },
    old: { kind: 'cells', at: [360, 200], color: 'slate', cellW: 78, index: true, label: 'ตารางเดิม 8 ช่อง', cells: ['', '', 'ก้อง', '', '', 'มะลิ +1', '', 'ฝน'], hot: [5], what: 'ตารางเดิมที่เริ่มแน่น' },
    ask: { kind: 'card', at: [180, 300], color: 'amber', title: 'คำถาม', lines: ['ราคา 100–200 บาท', 'มีอะไรบ้าง'], what: 'การหาเป็นช่วง ไม่ได้ถามถึงคีย์ใดคีย์หนึ่ง' },
  },
  wires: {
    in: { from: 'key', to: 'hash', color: 'amber' },
    out: { from: 'hash', to: 'table.5', label: 'ช่อง 5', color: 'teal', labelT: 0.42 },
    direct: { from: 'code.2', to: 'table.5', label: 'ช่อง 5', color: 'teal', flow: 'both' },
    chain: { from: 'table.5', to: 'second', color: 'amber' },
    pileUp: { from: 'table.5', to: 'pile', color: 'rose', flow: 'none' },
    moveA: { from: 'old.5', to: 'big.5', color: 'amber', label: 'ต้นกล้า: 5', labelT: 0.72 },
    moveB: { from: 'old.5', to: 'big.13', color: 'teal', label: 'มะลิ: 13', labelT: 0.62 },
    scanAll: { from: 'ask', to: 'table', color: 'rose', label: 'ต้องดูทุกช่อง' },
  },
  steps: {
    'slow-scan': {
      show: ['list', 'compare'], set: { list: { hot: [6], dim: [0, 1, 2, 3, 4, 5], pointers: { 'เจอแล้ว': 6 } } },
      hud: [{ label: 'ดูไปแล้ว', value: '7 ช่อง', tone: 'bad' }, { label: 'ถ้ามีหมื่นคน', value: 'สูงสุด 10,000', tone: 'bad' }],
    },
    locker: {
      show: ['key', 'rule', 'table'], focus: ['key', 'rule', 'table'], set: { key: { at: [150, 200] }, table: { hot: [5] } },
      wires: { go: { from: 'key', to: 'table.5', label: 'ไปช่องนี้เลย', color: 'amber' } },
      hud: [{ label: 'ดูไปแล้ว', value: '1 ช่อง', tone: 'good' }],
    },
    compute: {
      show: ['key', 'hash', 'math', 'table'], focus: ['key', 'hash', 'math', 'table'], set: { table: { hot: [5] } },
      wires: { in: true, out: true }, hud: [{ label: 'เลขแฮช', value: '29' }, { label: 'เลขช่อง', value: '5', tone: 'good' }],
    },
    lookup: {
      like: 'compute', set: { table: { cells: ['', '', 'ก้อง', '', '', '081-555', '', 'ฝน'] } }, wires: { out: { flow: 'both' } },
      hud: [{ label: 'สมาชิก 8 คน', value: 'ราว 1 ช่อง', tone: 'good' }, { label: 'สมาชิกหมื่นคน', value: 'ราว 1 ช่อง', tone: 'good' }],
    },
    everyday: { show: ['code', 'py', 'table'], focus: ['code', 'py', 'table'], set: { code: { hot: [2] }, table: { hot: [5] } }, wires: { direct: true, alsoPy: { from: 'py.2', to: 'table.5', color: 'teal', flow: 'both' } } },
    collision: {
      show: ['key', 'hash', 'math', 'table'], focus: ['key', 'hash', 'math', 'table'],
      set: { key: { lines: ['"ต้นกล้า"'] }, math: { color: 'rose', lines: ['แฮช("ต้นกล้า") = 21', '21 ÷ 8 เหลือเศษ 5'] }, table: { bad: [5] } },
      wires: { in: true, out: { bad: true, label: 'ซ้ำ!' } }, hud: [{ label: 'เลขช่อง', value: '5 ซ้ำ', tone: 'warn' }],
    },
    chain: {
      like: 'collision', show: ['key', 'hash', 'math', 'table', 'second'], focus: ['table', 'second'],
      set: { math: { color: 'violet' }, table: { at: [470, 330], cellW: 150, bad: [], hot: [5] } },
      wires: { out: { bad: false, label: '' }, chain: true }, hud: [{ label: 'ในช่อง 5', value: '2 รายการ', tone: 'good' }],
    },
    'long-chain': {
      show: ['pile', 'table'], focus: ['pile', 'table'], set: { table: { cells: ['', '', '', '', '', '5 คน', '', ''], bad: [5] } },
      wires: { pileUp: true }, hud: [{ label: 'ต้องเทียบ', value: '5 ครั้ง', tone: 'bad' }, { label: 'ช่องว่าง', value: '7 จาก 8', tone: 'warn' }],
    },
    resize: { show: ['old', 'big'], focus: ['old', 'big'], wires: { moveA: true, moveB: true }, hud: [{ label: 'จำนวนช่อง', value: '16', tone: 'good' }] },
    'no-order': {
      show: ['ask', 'table'], focus: ['ask', 'table'], set: { table: { cells: ['฿450', '', '฿120', '', '฿90', '฿199', '', '฿300'], ok: [2, 5], bad: [0, 1, 3, 4, 6, 7], label: 'ราคาไม่ได้เรียงกัน' } },
      wires: { scanAll: true }, hud: [{ label: 'ต้องดู', value: 'ทั้ง 8 ช่อง', tone: 'bad' }],
    },
    recap: { like: 'compute', hud: [{ label: 'หาด้วยคีย์', value: 'เร็ว', tone: 'good' }, { label: 'หาเป็นช่วง', value: 'ไม่ถนัด', tone: 'warn' }] },
  },
});
