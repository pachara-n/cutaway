import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    chat: { kind: 'screen', at: [160, 200], color: 'amber', title: 'แชตร้านต้นไม้', w: 240, lines: ['มอนสเตอราชอบแดดไหม', 'มอนสเตอราชอบแดด…'], what: 'หน้าจอที่ลูกค้าพิมพ์คำถามและอ่านคำตอบ' },
    llm: { kind: 'cpu', at: [560, 200], color: 'blue', label: 'โมเดลภาษา', what: 'โปรแกรมที่อ่านข้อความ แล้วเลือกว่าชิ้นถัดไปควรเป็นอะไร' },
    said: { kind: 'cells', at: [360, 470], color: 'teal', cellW: 120, cells: ['มอนสเตอรา', 'ชอบ', 'แดด', '?'], label: 'คำตอบที่ต่อมาแล้ว', what: 'ข้อความที่สร้างเสร็จแล้ว ช่องสุดท้ายคือชิ้นที่กำลังจะเลือก' },
    guess: { kind: 'bars', at: [230, 210], w: 400, color: 'violet', title: 'คะแนนของชิ้นถัดไป (ตัวอย่าง)', max: 100, bars: [{ label: 'รำไร', value: 62, text: '62%', tone: 'teal' }, { label: 'อ่อน', value: 25, text: '25%' }, { label: 'จัด', value: 6, text: '6%' }], what: 'โมเดลให้คะแนนทุกชิ้นที่เป็นไปได้ ภาพนี้แสดงแค่ 3 ชิ้น' },
    ids: { kind: 'cells', at: [360, 470], color: 'violet', cellW: 100, cells: ['812', '4051', '77', '2290', '1034'], label: 'เลขประจำตัวที่โมเดลเห็น', what: 'เลขสมมติของแต่ละโทเคน โมเดลทำงานกับเลขเหล่านี้' },
    raw: { kind: 'card', at: [360, 110], color: 'amber', title: 'ข้อความที่คนอ่าน', w: 300, lines: ['มอนสเตอราชอบแดด'], what: 'ข้อความปกติก่อนถูกตัดเป็นชิ้น' },
    chat2: { kind: 'screen', at: [530, 460], color: 'amber', title: 'ถามครั้งที่สอง', w: 290, lines: ['มอนสเตอราชอบแดดไหม', 'ชอบแดดอ่อนช่วงเช้า'], hot: [1], what: 'คำถามเดิม แต่ครั้งนี้เลือกชิ้นที่คะแนนรองลงมา' },
    fact: { kind: 'table', at: [500, 450], color: 'teal', title: 'ข้อมูลจริงของร้าน', cols: ['สาขา', 'จังหวัด'], rows: [['1', 'นนทบุรี'], ['2', 'ระยอง']], w: 280, what: 'ข้อมูลนี้อยู่ในระบบของร้าน แต่ไม่ได้ถูกส่งไปให้โมเดล' },
    sent: { kind: 'table', at: [360, 450], color: 'amber', title: 'สิ่งที่แอปส่งไปจริง', cols: ['ข้อความ', 'โทเคน'], rows: [['วางต้นไม้ตรงไหนดี', '100']], hot: [0], w: 440, what: 'ข้อความทั้งหมดที่โมเดลได้รับในครั้งนี้' },
    rounds: {
      kind: 'lanes', at: [360, 340], w: 660, span: 1000, label: 'ความกว้างทั้งหมดคือหน้าต่างบริบท 1,000 โทเคน',
      lanes: [
        { name: 'รอบ 1', items: [{ at: 0, len: 200, text: 'คำสั่ง', tone: 'slate' }, { at: 200, len: 100, text: 'ถาม', tone: 'amber' }, { at: 300, len: 200, text: 'คำตอบ', tone: 'teal' }] },
        { name: 'รอบ 2', items: [{ at: 0, len: 500, text: 'ส่งเรื่องเก่าซ้ำ 500', tone: 'slate' }, { at: 500, len: 100, text: 'ถาม', tone: 'amber' }, { at: 600, len: 200, text: 'คำตอบ', tone: 'teal' }] },
        { name: 'รอบ 3', items: [{ at: 0, len: 800, text: 'ส่งเรื่องเก่าซ้ำ 800', tone: 'slate' }, { at: 800, len: 100, text: 'ถาม', tone: 'amber' }, { at: 900, len: 100, text: 'ตัด', tone: 'rose' }] },
      ],
      what: 'แต่ละแถวคือหนึ่งรอบถามตอบ เทาคือของที่ส่งซ้ำ เหลืองคือคำถามใหม่ เขียวคือคำตอบ',
    },
    limit: { kind: 'card', at: [530, 520], color: 'rose', w: 300, lines: ['ต้องการตอบ 200 เหลือที่ 100'], bad: [0], what: 'คำตอบใช้พื้นที่เดียวกับข้อความที่ส่งไป' },
    docs: { kind: 'table', at: [210, 430], color: 'slate', title: 'เอกสารของร้าน', cols: ['เรื่อง', 'ส่งไหม'], rows: [['แสงและตำแหน่งวาง', 'ส่ง'], ['ประวัติร้าน', 'ไม่ส่ง'], ['ราคากระถาง', 'ไม่ส่ง'], ['ตารางกะพนักงาน', 'ไม่ส่ง']], hot: [0], dim: [1, 2, 3], w: 350, what: 'เอกสารที่มีอยู่ เลือกเฉพาะหน้าที่เกี่ยวกับคำถาม' },
    price: { kind: 'table', at: [360, 460], color: 'violet', title: 'รอบ 2 คิดราคาอย่างไร', cols: ['ส่วน', 'โทเคน', 'ราคา'], rows: [['ส่วนต้นที่เหมือนเดิม', '300', 'ถูกลง'], ['ข้อความที่ต่อเพิ่ม', '300', 'ปกติ'], ['คำตอบที่สร้างใหม่', '200', 'ปกติ']], hot: [0], w: 560, what: 'ราคาถูกลงเฉพาะส่วนต้นที่อ่านจากแคช' },
  },
  wires: {
    ask: { from: 'chat', to: 'llm', color: 'amber', flow: 'both' },
    read: { from: 'said', to: 'llm', color: 'teal', label: 'อ่านทั้งหมด' },
    score: { from: 'llm', to: 'guess', color: 'violet' },
  },
  steps: {
    'slow-answer': {
      show: ['chat', 'llm', 'said'], focus: ['chat', 'llm', 'said'], set: { chat: { hot: [1] }, said: { hot: [2], dim: [3], cells: ['มอนสเตอรา', 'ชอบ', 'แดด', '…'] } },
      wires: { ask: { flow: 'forward', label: 'คำถาม' }, out: { from: 'llm', to: 'said.3', color: 'teal', label: 'ทีละชิ้น' } },
    },
    'next-piece': { show: ['guess', 'llm', 'said'], focus: ['guess', 'llm', 'said'], set: { said: { hot: [3] } }, wires: { read: true, score: true } },
    append: {
      show: ['guess', 'llm', 'said'], focus: ['guess', 'llm', 'said'],
      set: { said: { cells: ['มอนสเตอรา', 'ชอบ', 'แดด', 'รำไร', '?'], ok: [3], hot: [4] }, guess: { bars: [{ label: 'ครับ', value: 48, text: '48%', tone: 'teal' }, { label: 'และ', value: 31, text: '31%' }, { label: 'เช้า', value: 5, text: '5%' }] } },
      wires: { read: true, score: true }, hud: [{ label: 'ต่อไปแล้ว', value: '4 ชิ้น', tone: 'good' }],
    },
    token: {
      show: ['raw', 'said', 'ids'], focus: ['raw', 'said', 'ids'],
      set: { said: { at: [360, 280], cellW: 100, cells: ['มอน', 'สเตอ', 'รา', 'ชอบ', 'แดด'], label: undefined, hot: [0, 1, 2] } },
      wires: { cut: { from: 'raw', to: 'said', color: 'amber', label: 'ตัดเป็นชิ้น' }, a: { from: 'said.0', to: 'ids.0', color: 'violet' }, b: { from: 'said.1', to: 'ids.1', color: 'violet' }, c: { from: 'said.2', to: 'ids.2', color: 'violet' }, d: { from: 'said.3', to: 'ids.3', color: 'violet' }, e: { from: 'said.4', to: 'ids.4', color: 'violet' } },
      hud: [{ label: 'คำ', value: '3' }, { label: 'โทเคน', value: '5' }],
    },
    different: {
      show: ['guess', 'chat', 'chat2'], focus: ['guess', 'chat', 'chat2'],
      set: { guess: { at: [360, 160], w: 520 }, chat: { at: [180, 460], title: 'ถามครั้งแรก', w: 290, lines: ['มอนสเตอราชอบแดดไหม', 'ชอบแดดรำไรครับ'], hot: [1] } },
      wires: { a: { from: 'guess', to: 'chat', color: 'teal', label: 'เลือก "รำไร"' }, b: { from: 'guess', to: 'chat2', color: 'violet', label: 'เลือก "อ่อน"' } },
    },
    'sounds-right': {
      show: ['chat', 'llm', 'fact'], focus: ['chat', 'llm', 'fact'], set: { chat: { at: [170, 200], lines: ['ร้านมีกี่สาขา', 'มี 5 สาขาครับ'], bad: [1] }, fact: { hot: [0, 1] } },
      wires: { ask: true, missing: { from: 'fact', to: 'llm', color: 'rose', dashed: true, flow: 'none', label: 'ไม่ได้ส่งไป' } },
      hud: [{ label: 'คำตอบ', value: '5 สาขา', tone: 'bad' }, { label: 'ของจริง', value: '2 สาขา', tone: 'good' }],
    },
    forgot: {
      show: ['chat', 'sent', 'llm'], focus: ['chat', 'sent', 'llm'], set: { chat: { at: [170, 200], lines: ['ห้องฉันหันทิศเหนือ', 'วางต้นไม้ตรงไหนดี', 'ห้องหันทิศไหนครับ'], bad: [2] }, sent: { at: [360, 480] } },
      wires: { a: { from: 'chat', to: 'sent', color: 'amber' }, b: { from: 'sent', to: 'llm', color: 'amber' } },
      hud: [{ label: 'ข้อความที่ส่ง', value: '1 จาก 2', tone: 'bad' }],
    },
    history: {
      like: 'forgot',
      set: { chat: { lines: ['ห้องฉันหันทิศเหนือ', 'วางต้นไม้ตรงไหนดี', 'ชิดหน้าต่างได้เลย'], bad: [], hot: [2] }, sent: { rows: [['คำสั่งของร้าน', '200'], ['ห้องฉันหันทิศเหนือ', '100'], ['คำตอบครั้งก่อน', '200'], ['วางต้นไม้ตรงไหนดี', '100']], hot: [1, 3] } },
      hud: [{ label: 'ข้อความใหม่', value: '100' }, { label: 'ส่งจริง', value: '600', tone: 'warn' }],
    },
    window: { show: ['rounds', 'llm', 'limit'], focus: ['rounds', 'llm', 'limit'], set: { rounds: { at: [360, 200] }, llm: { at: [160, 440] }, limit: { at: [500, 450] } }, wires: { need: { from: 'llm', to: 'limit', color: 'rose', label: 'รอบ 3' } }, hud: [{ label: 'พื้นที่', value: '1,000' }, { label: 'รอบ 3 ส่งไป', value: '900', tone: 'warn' }, { label: 'เหลือให้ตอบ', value: '100', tone: 'bad' }] },
    crowded: {
      show: ['docs', 'llm', 'chat'], focus: ['docs', 'llm', 'chat'], set: { chat: { at: [180, 170], lines: ['วางต้นไม้ตรงไหนดี', 'ชิดหน้าต่างได้เลย'], hot: [1] }, llm: { at: [560, 270] } },
      wires: { pick: { from: 'docs.0', to: 'llm', color: 'teal', label: 'ส่งหน้าเดียว' }, ask: { straight: true } },
    },
    cache: {
      show: ['rounds', 'price'], focus: ['rounds', 'price'],
      set: { rounds: { at: [360, 190], label: undefined, lanes: [{ name: 'รอบ 1', items: [{ at: 0, len: 200, text: 'คำสั่ง', tone: 'emerald' }, { at: 200, len: 100, text: 'ถาม', tone: 'emerald' }, { at: 300, len: 200, text: 'คำตอบ', tone: 'teal' }] }, { name: 'รอบ 2', items: [{ at: 0, len: 300, text: 'ใช้ซ้ำ 300', tone: 'emerald' }, { at: 300, len: 300, text: 'ต่อเพิ่ม 300', tone: 'amber' }, { at: 600, len: 200, text: 'คำตอบ', tone: 'teal' }] }] } },
      hud: [{ label: 'ส่งรอบ 2', value: '600' }, { label: 'อ่านจากแคช', value: '300', tone: 'good' }],
    },
    recap: {
      show: ['sent', 'llm', 'chat'], focus: ['sent', 'llm', 'chat'],
      set: { sent: { at: [230, 180], w: 400, title: 'ทุกอย่างที่โมเดลเห็นในครั้งนี้', rows: [['คำสั่ง', '200'], ['เรื่องที่คุยไปแล้ว', '300'], ['คำถามใหม่', '100']], hot: [] }, llm: { at: [590, 190] }, chat: { at: [530, 470], w: 280, lines: ['วางต้นไม้ตรงไหนดี', 'ชิดหน้าต่าง…'], hot: [1] } },
      wires: { a: { from: 'sent', to: 'llm', color: 'amber' }, b: { from: 'llm', to: 'chat', color: 'teal', label: 'ทีละโทเคน' } },
    },
  },
});
