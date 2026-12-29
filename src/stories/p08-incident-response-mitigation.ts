import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    graph: { kind: 'plot', at: [430, 200], color: 'rose', series: [{ name: 'พัง %', points: [1, 1, 1, 1, 14, 24, 24], tone: 'rose' }], xLabel: '18:50 ถึง 19:02', yLabel: '%', w: 460, what: 'สัดส่วนคำขอที่พัง วัดทุกสองนาที' },
    nun: { kind: 'person', at: [130, 450], color: 'amber', label: 'นุ่น', sub: 'เข้าทีม 3 เดือน', what: 'คนที่เห็นความผิดปกติก่อน' },
    doubt: { kind: 'card', at: [460, 470], color: 'slate', lines: ['เราอ่านกราฟผิดหรือเปล่า', 'ควรบอกใครไหม'], w: 330, what: 'ความลังเลที่ทำให้ทีมรู้ช้า' },
    msg: { kind: 'table', at: [430, 450], color: 'amber', title: 'ข้อความในห้องทีม 19:04', cols: ['ส่วน', 'ข้อความ'], rows: [['เห็นอะไร', 'คำขอพัง 24% ปกติ 1%'], ['เริ่มเมื่อไร', 'ราว 18:58'], ['กระทบใคร', 'คนที่กดเช่าจักรยาน'], ['ยังไม่รู้', 'สาเหตุ']], hot: [0, 1, 2], w: 460, what: 'ข้อความสั้นที่ทีมเอาไปทำต่อได้ทันที' },
    lead: { kind: 'person', at: [360, 170], color: 'violet', label: 'พี่กอล์ฟ', sub: 'คนนำ ตัดสินใจ', what: 'คนเดียวที่เห็นภาพรวมและแบ่งงาน' },
    hands: { kind: 'person', at: [590, 420], color: 'blue', label: 'พี่แป้ง', sub: 'ลงมือแก้ระบบ', what: 'คนเดียวที่เปลี่ยนระบบระหว่างเกิดเหตุ' },
    race: {
      kind: 'lanes', at: [360, 210], color: 'blue', w: 670, span: 50, label: 'เวลาตั้งแต่เริ่มลงมือ รวม 50 นาที',
      lanes: [
        { name: 'หาสาเหตุก่อน', items: [{ at: 0, len: 45, text: 'หา แก้ ทดสอบ 45 นาที ลูกค้ายังพังอยู่', tone: 'rose' }, { at: 45, len: 5, text: 'ดี', tone: 'emerald' }] },
        { name: 'ถอยก่อน', items: [{ at: 0, len: 5, text: '5', tone: 'rose' }, { at: 5, len: 45, text: 'ลูกค้าใช้ได้แล้ว ค่อยหาสาเหตุ', tone: 'emerald' }] },
      ],
      what: 'สีแดงคือช่วงที่ลูกค้าใช้ไม่ได้',
    },
    cost: { kind: 'bars', at: [360, 440], color: 'rose', title: 'คำขอที่พังระหว่างนั้น (นาทีละ 144)', w: 620, bars: [{ label: 'หาสาเหตุก่อน', value: 6480, text: '6,480', tone: 'rose' }, { label: 'ถอยก่อน', value: 720, text: '720', tone: 'emerald' }], what: 'นาทีที่เสียไปคูณกับคำขอที่พังต่อนาที' },
    proof: { kind: 'table', at: [410, 455], color: 'teal', title: 'เก็บใน 1 นาที', cols: ['เก็บอะไร', 'ตัวอย่าง'], rows: [['ภาพกราฟ', '18:50 ถึง 19:05'], ['ข้อความ error', 'route is not defined'], ['รุ่นที่ใช้อยู่', '42']], hot: [0, 1, 2], w: 460, what: 'สิ่งที่จะหาไม่ได้อีกหลังอาการหาย' },
    oldCode: { kind: 'code', at: [210, 190], color: 'blue', title: 'โค้ดรุ่นเก่า', lines: ['send(user.phone)', '// undefined'], bad: [0], w: 300, what: 'รุ่นเก่ายังมองหาชื่อคอลัมน์เดิม' },
    users: { kind: 'table', at: [500, 430], color: 'teal', title: 'ตารางลูกค้า หลังรุ่นใหม่', cols: ['id', 'mobile'], rows: [['52', '081-555-0101'], ['53', '081-555-0102']], w: 320, what: 'คอลัมน์ phone ถูกเปลี่ยนชื่อเป็น mobile แล้ว' },
    versions: { kind: 'cells', at: [360, 190], color: 'slate', cells: ['รุ่น 40', 'รุ่น 41', 'รุ่น 42'], cellW: 170, ok: [1], bad: [2], pointers: { 'ใช้อยู่': 2 }, label: 'รุ่นที่เคยขึ้นใช้งาน', what: 'ระบบเก็บรุ่นก่อนหน้าไว้ จึงกลับไปใช้ได้' },
    check: { kind: 'table', at: [360, 440], color: 'violet', title: 'ก่อนถอย', cols: ['ถาม', 'ตอบ'], rows: [['ขึ้นรุ่นใหม่เมื่อไร', '18:55 ก่อนกราฟพุ่ง 3 นาที'], ['แตะฐานข้อมูลไหม', 'ไม่'], ['รุ่นเดิมเคยดีไหม', 'ดี พังแค่ 1%']], hot: [1], w: 580, what: 'คำถามที่ช่วยให้คนนำตัดสินใจได้เร็ว' },
    flag: { kind: 'code', at: [360, 180], color: 'violet', title: 'โค้ดรุ่นใหม่', lines: ["if (flags.on('route-tips')) {", '  showRouteTips(ride)', '}'], hot: [0], w: 420, what: 'ส่วนใหม่ทำงานเฉพาะตอนที่สวิตช์เปิดอยู่' },
    parts: { kind: 'cells', at: [360, 450], color: 'teal', cells: ['ค้นหา', 'เช่า', 'จ่ายเงิน', 'แนะนำเส้นทาง'], cellW: 150, ok: [0, 1, 2], dim: [3], label: 'ปิดแค่ส่วนเดียว ที่เหลือใช้ได้', what: 'ส่วนต่างๆ ที่ลูกค้าใช้' },
    notes: { kind: 'table', at: [360, 420], color: 'teal', title: 'บันทึกของนุ่น', cols: ['เวลา', 'เหตุการณ์', 'ใคร'], rows: [['18:55', 'รุ่น 42 ขึ้นใช้งาน', 'ระบบ'], ['19:04', 'แจ้งทีม พัง 24%', 'นุ่น'], ['19:06', 'รีสตาร์ต ไม่ดีขึ้น', 'แป้ง'], ['19:08', 'ถอยกลับรุ่น 41', 'แป้ง'], ['19:13', 'พังเหลือ 1%', 'นุ่น']], w: 560, what: 'ลำดับเหตุการณ์ หนึ่งบรรทัดต่อหนึ่งเรื่อง' },
    todo: { kind: 'table', at: [360, 470], color: 'violet', title: 'งานที่ทำต่อ', cols: ['งาน', 'ใคร', 'เมื่อไร'], rows: [['เพิ่มเทสต์หน้าเส้นทาง', 'นุ่น', 'พุธ'], ['แจ้งเตือนเมื่อพังเกิน 5%', 'แป้ง', 'ศุกร์']], hot: [0, 1], w: 560, what: 'สิ่งที่ทำให้เรื่องเดิมเกิดยากขึ้น' },
  },
  steps: {
    notice: { show: ['graph', 'nun', 'doubt'], focus: ['graph', 'nun', 'doubt'], hud: [{ label: 'พัง', value: '24%', tone: 'bad' }] },
    say: { show: ['graph', 'nun', 'msg'], focus: ['nun', 'msg'], set: { graph: { at: [430, 175], w: 340 }, nun: { at: [90, 450] }, msg: { at: [455, 450] } }, wires: { send: { from: 'nun', to: 'msg', color: 'amber' } }, hud: [{ label: 'พัง', value: '24%', tone: 'bad' }] },
    roles: {
      show: ['lead', 'nun', 'hands'], focus: ['lead', 'nun', 'hands'], set: { nun: { at: [130, 420], sub: 'เฝ้ากราฟ จดเวลา' } },
      wires: { a: { from: 'nun', to: 'lead', color: 'amber', label: 'ให้ช่วยอะไรดี', flow: 'both' }, b: { from: 'lead', to: 'hands', color: 'violet', label: 'เตรียมถอยรุ่น', labelT: 0.72 } },
    },
    'stop-first': { show: ['race', 'cost'] },
    evidence: { show: ['graph', 'nun', 'proof'], focus: ['graph', 'nun', 'proof'], set: { graph: { at: [430, 175], w: 340 }, nun: { at: [100, 440], sub: undefined } }, wires: { keep: { from: 'graph', to: 'proof', color: 'teal' } }, hud: [{ label: 'พัง', value: '24%', tone: 'bad' }] },
    'can-go-back': { show: ['versions', 'oldCode', 'users'], focus: ['oldCode', 'users'], set: { versions: { at: [360, 95], label: undefined }, oldCode: { at: [190, 285], title: 'โค้ดรุ่น 41' }, users: { at: [500, 480] } }, wires: { miss: { from: 'oldCode', to: 'users', color: 'rose', label: 'หา phone ไม่เจอ', flip: true } } },
    rollback: { show: ['versions', 'check'], wires: {}, set: { versions: { pointers: { 'ถอยมาใช้': 1 } } } },
    flag: { show: ['flag', 'parts'], set: { flag: { badge: 'สวิตช์: ปิด', badgeTone: 'rose' } }, wires: { off: { from: 'flag', to: 'parts.3', color: 'rose', dashed: true, label: 'ไม่ทำงานแล้ว' } } },
    verify: {
      show: ['graph', 'nun', 'versions'], focus: ['graph', 'nun'], set: { graph: { at: [430, 210], series: [{ name: 'พัง %', points: [1, 1, 14, 24, 24, 24, 24, 24, 9, 3, 1], tone: 'emerald' }], xLabel: '18:54 ถึง 19:14', color: 'emerald' }, nun: { at: [100, 440], sub: 'เฝ้ากราฟ' }, versions: { at: [440, 470], cellW: 140, pointers: { 'ใช้อยู่': 1 }, label: undefined } },
      hud: [{ label: 'พัง', value: '1%', tone: 'good' }],
    },
    notes: { show: ['notes', 'nun'], set: { nun: { at: [360, 140], sub: undefined }, notes: { at: [360, 420] } }, wires: { w: { from: 'nun', to: 'notes', color: 'amber' } } },
    after: { show: ['notes', 'todo'], set: { notes: { at: [360, 160], label: undefined } }, wires: { so: { from: 'notes', to: 'todo', color: 'violet', label: 'เรียนรู้อะไร' } } },
    recap: {
      show: ['versions', 'todo'], set: { versions: { cells: ['บอกทีม', 'ถอยก่อน', 'ดูให้แน่ใจ', 'หาสาเหตุ'], cellW: 155, ok: [], bad: [], hot: [1], pointers: undefined, index: ['1', '2', '3', '4'], label: 'ลำดับที่ช่วยลูกค้าได้เร็ว', color: 'violet' }, todo: { at: [360, 430] } },
    },
  },
});
