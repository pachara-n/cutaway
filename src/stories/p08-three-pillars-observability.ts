import { defineStory } from '@/stage/types';

const ms = ['80', '90', '90', '100', '100', '110', '110', '120', '900', '2300'];

export default defineStory({
  cast: {
    review: { kind: 'card', at: [180, 190], color: 'amber', title: 'รีวิวจากลูกค้า', lines: ['ค้นหาจักรยาน', 'ช้ามาก'], w: 250, what: 'สิ่งที่ลูกค้าเจอบนระบบจริง' },
    mine: { kind: 'screen', at: [540, 190], color: 'slate', title: 'เครื่องของเมย์', lines: ['ค้นหาจักรยาน', 'เจอ 20 คัน'], w: 240, what: 'ลองบนเครื่องของคนทำแล้วเร็ว จึงมองไม่เห็นปัญหา' },
    server: { kind: 'server', at: [360, 440], color: 'blue', label: 'ระบบจริง', what: 'โปรแกรมที่ให้บริการลูกค้าอยู่' },
    three: { kind: 'table', at: [360, 190], color: 'violet', title: 'ร่องรอยสามแบบ', cols: ['ร่องรอย', 'ตอบคำถาม'], rows: [['ตัวเลข', 'ผิดปกติไหม เริ่มเมื่อไร'], ['เส้นทาง', 'ช้าหรือพังที่ส่วนไหน'], ['บันทึก', 'เกิดอะไรขึ้นตรงนั้น']], hot: [0, 1, 2], w: 540, what: 'สามอย่างที่ระบบเก็บไว้ให้เราย้อนดู' },
    log: { kind: 'code', at: [360, 210], color: 'teal', title: 'ล็อกแบบประโยค', lines: ['14:10:02 เริ่มค้นหา', '14:10:02 เริ่มค้นหา', '14:10:04 ค้นหาช้า', '14:10:04 ค้นหาเสร็จ'], bad: [2], w: 460, what: 'บันทึกที่โปรแกรมเขียนไว้ หนึ่งบรรทัดต่อหนึ่งเหตุการณ์' },
    ask: { kind: 'card', at: [360, 470], color: 'amber', title: 'คำถามของเมย์', lines: ['บรรทัดไหนเป็นของลูกค้าที่บ่น', 'ช้าไปเท่าไร'], bad: [0, 1], w: 380, what: 'สิ่งที่อยากรู้จากบันทึก' },
    raw: { kind: 'code', at: [360, 170], color: 'rose', title: 'จดคำขอทั้งก้อน', lines: ['log(req.body)', '{ "phone": "081-555-0101", "password": "sakura99" }'], bad: [1], w: 560, what: 'การจดทั้งก้อนทำให้ข้อมูลลับติดไปด้วย' },
    sum: { kind: 'card', at: [190, 190], color: 'violet', title: 'นาทีที่ 14:10', lines: ['คำขอทั้งหมด 400', 'พัง 12', '12 ÷ 400 = 3%'], hot: [2], w: 270, what: 'วิธีคิดอัตราผิดพลาด' },
    graph: { kind: 'plot', at: [420, 420], color: 'rose', series: [{ name: 'พัง %', points: [1, 1, 1, 1, 1, 3, 3], tone: 'rose' }], xLabel: 'เวลา', yLabel: '%', w: 460, what: 'อัตราผิดพลาดที่วัดทุกนาที แล้วต่อกันเป็นเส้น' },
    times: { kind: 'cells', at: [360, 210], color: 'teal', cells: ms, index: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], cellW: 66, label: 'เวลาของ 10 คำขอ (ms) เรียงจากเร็วไปช้า', what: 'เวลาที่ลูกค้าแต่ละคนรอ' },
    mean: { kind: 'bars', at: [360, 440], color: 'violet', title: 'ค่าเดียวแทนทุกคนได้ไหม', bars: [{ label: 'คนส่วนใหญ่', value: 100, text: 'ราว 100 ms', tone: 'teal' }, { label: 'ค่าเฉลี่ย', value: 400, text: '400 ms', tone: 'violet' }, { label: 'คนที่ช้าสุด', value: 2300, text: '2,300 ms', tone: 'rose' }], w: 620, what: 'ค่าเฉลี่ยอยู่ตรงกลางที่ไม่มีใครเจอจริง' },
    trace: {
      kind: 'lanes', at: [360, 200], color: 'blue', w: 670, span: 23, label: 'เทรซของคำขอเดียว รวม 2,300 ms',
      lanes: [
        { name: 'หน้าค้นหา', items: [{ at: 0, len: 23, text: 'ทั้งคำขอ 2,300 ms', tone: 'slate' }] },
        { name: 'คิดราคา', items: [{ at: 1, len: 3, text: '300', tone: 'blue' }] },
        { name: 'ฐานข้อมูล', items: [{ at: 4, len: 18, text: 'ค้นจักรยาน 1,800 ms', tone: 'rose' }] },
      ],
      what: 'หนึ่งแถบคือหนึ่งส่วนของงาน ความยาวคือเวลาที่ใช้',
    },
    web: { kind: 'server', at: [120, 190], color: 'blue', label: 'หน้าค้นหา', badge: '7f3a', badgeTone: 'amber', what: 'บริการแรกที่รับคำขอ และเป็นคนสร้างรหัส' },
    price: { kind: 'gear', at: [360, 190], color: 'blue', label: 'คิดราคา', badge: '7f3a', badgeTone: 'amber', what: 'บริการที่สอง ได้รหัสมากับคำขอ' },
    stock: { kind: 'database', at: [600, 190], color: 'blue', label: 'รายการจักรยาน', sub: 'คุยกับฐานข้อมูล', badge: '7f3a', badgeTone: 'amber', what: 'บริการที่สาม ใช้รหัสเดียวกัน' },
    found: { kind: 'table', at: [360, 460], color: 'teal', title: 'ค้นล็อกด้วย 7f3a', cols: ['trace_id', 'บริการ', 'เหตุการณ์', 'ms'], rows: [['7f3a', 'หน้าค้นหา', 'เริ่มค้นหา', '0'], ['7f3a', 'คิดราคา', 'คิดราคาเสร็จ', '300'], ['7f3a', 'รายการจักรยาน', 'อ่าน 200,000 แถว', '1,800']], w: 620, what: 'บรรทัดจากหลายบริการ รวมกันได้เพราะมีรหัสเดียวกัน' },
  },
  steps: {
    blind: { show: ['review', 'mine', 'server'], focus: ['review', 'mine', 'server'], set: { server: { badge: 'ไม่มีข้อมูลเก็บไว้', badgeTone: 'rose' } } },
    'three-questions': { show: ['three', 'server'], wires: { tell: { from: 'server', to: 'three', color: 'blue' } }, set: { server: { at: [360, 460] } } },
    log: { show: ['log', 'ask'] },
    fields: {
      show: ['log', 'ask'],
      set: { log: { title: 'ล็อกแบบแยกช่อง', w: 660, bad: [], hot: [1], lines: ['{ "event": "search", "ms": 95,   "trace_id": "2b81" }', '{ "event": "search", "ms": 2300, "trace_id": "7f3a" }', '{ "event": "search", "ms": 110,  "trace_id": "c904" }'] }, ask: { title: 'ค้น: ms มากกว่า 1000', lines: ['เจอ 1 บรรทัด', 'คำขอ 7f3a ใช้ 2,300 ms'], bad: [], hot: [1], color: 'teal' } },
      wires: { hit: { from: 'log', to: 'ask', color: 'teal' } },
    },
    secrets: {
      show: ['raw', 'log'], set: { log: { at: [360, 430], title: 'เลือกจดทีละช่อง', w: 560, bad: [], hot: [0], color: 'teal', lines: ['log({ event: "login", userId: 52, ok: true })'] } },
      wires: { better: { from: 'raw', to: 'log', color: 'teal', label: 'เปลี่ยนเป็น' } },
    },
    metric: { show: ['sum', 'graph'], set: { sum: { at: [165, 140] }, graph: { at: [480, 430], w: 400 } }, wires: { dot: { from: 'sum', to: 'graph', color: 'violet', label: 'หนึ่งจุดในกราฟ' } } },
    average: { show: ['times', 'mean'], set: { times: { bad: [8, 9] } }, hud: [{ label: 'ค่าเฉลี่ย', value: '400 ms', tone: 'warn' }] },
    percentile: { show: ['times', 'mean'], set: { times: { hot: [4], bad: [8], pointers: { p50: 4, p90: 8 } }, mean: { title: 'แต่ละค่าบอกอะไร', bars: [{ label: 'p50 ครึ่งหนึ่งไม่เกิน', value: 100, text: '100 ms', tone: 'teal' }, { label: 'p90 เก้าในสิบไม่เกิน', value: 900, text: '900 ms', tone: 'rose' }], max: 900 } }, hud: [{ label: 'p50', value: '100 ms', tone: 'good' }, { label: 'p90', value: '900 ms', tone: 'bad' }] },
    trace: { show: ['times', 'trace'], set: { times: { at: [360, 470], bad: [9], label: 'ตัวที่ช้าที่สุดจาก 10 คำขอ' }, trace: { at: [360, 200] } }, wires: { open: { from: 'times.9', to: 'trace', color: 'rose', flow: 'none' } }, hud: [{ label: 'ฐานข้อมูล', value: '1,800 ms', tone: 'bad' }] },
    'same-id': { show: ['web', 'price', 'stock', 'found'], focus: ['web', 'price', 'stock', 'found'], wires: { a: { from: 'web', to: 'price', color: 'amber', label: '7f3a' }, b: { from: 'price', to: 'stock', color: 'amber', label: '7f3a' } } },
    together: {
      show: ['graph', 'trace', 'found'], focus: ['graph', 'trace', 'found'],
      set: { graph: { at: [360, 100], w: 240, series: [{ name: 'p90', points: [120, 120, 130, 120, 600, 900], tone: 'rose' }], yLabel: 'ms' }, trace: { at: [360, 320], label: undefined }, found: { at: [360, 515], title: undefined, rows: [['7f3a', 'รายการจักรยาน', 'อ่าน 200,000 แถว', '1,800']], hot: [0] } },
      wires: { a: { from: 'graph', to: 'trace', color: 'blue' }, b: { from: 'trace', to: 'found', color: 'blue' } },
    },
    recap: {
      show: ['three', 'trace'], set: { three: { rows: [['เมตริก', 'ผิดปกติไหม เริ่มเมื่อไร'], ['เทรซ', 'ช้าหรือพังที่ส่วนไหน'], ['ล็อก', 'เกิดอะไรขึ้นตรงนั้น']] }, trace: { at: [360, 440] } },
    },
  },
});
