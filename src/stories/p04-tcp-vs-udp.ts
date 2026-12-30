import { defineStory } from '@/stage/types';

const five = ['1', '2', '3', '4', '5'];
const pics = ['ภาพ 1', 'ภาพ 2', 'ภาพ 3', 'ภาพ 4', 'ภาพ 5'];

export default defineStory({
  cast: {
    duty: { kind: 'table', at: [360, 430], color: 'violet', w: 560, title: 'ใครรับผิดชอบเรื่องอะไร', cols: ['ชั้น', 'ดูแลเรื่อง', 'ไม่รู้เรื่อง'], rows: [['แอป', 'ความหมายของข้อมูล', 'เส้นทาง'], ['TCP / UDP', 'ส่งถึงโปรแกรมไหน ครบไหม', 'ข้างในคืออะไร'], ['IP', 'พาไปถึงเครื่องไหน', 'หายหรือเปล่า']], hot: [1], what: 'แต่ละชั้นทำเรื่องเดียว และเชื่อว่าชั้นอื่นทำส่วนของตัวเอง' },
    ramp: { kind: 'bars', at: [360, 430], color: 'teal', w: 520, title: 'ส่งได้กี่ชิ้นก่อนต้องรอคำตอบรับ', bars: [{ label: 'รอบ 1', value: 10, text: '10', tone: 'teal' }, { label: 'รอบ 2', value: 20, text: '20', tone: 'teal' }, { label: 'รอบ 3', value: 40, text: '40', tone: 'teal' }, { label: 'รอบ 4', value: 80, text: '80', tone: 'teal' }], max: 80, what: 'จำนวนที่กล้าส่งเพิ่มขึ้นทุกรอบที่ปลายทางตอบรับครบ' },
    quiet: { kind: 'lanes', at: [360, 430], color: 'rose', w: 660, span: 12, lanes: [{ name: 'ไม่ตั้งเวลา', items: [{ at: 0, len: 2, text: 'ส่ง', tone: 'teal' }, { at: 2, len: 10, text: 'รอไปเรื่อยๆ', tone: 'rose' }] }, { name: 'ตั้งเวลา', items: [{ at: 0, len: 2, text: 'ส่ง', tone: 'teal' }, { at: 2, len: 3, text: 'รอ 5 วินาที', tone: 'amber' }, { at: 5, len: 3, text: 'บอกผู้ใช้', tone: 'teal' }] }], what: 'เวลาเดินจากซ้ายไปขวา ความเงียบอย่างเดียวบอกไม่ได้ว่าอีกฝั่งช้าหรือหายไป' },
    phone: { kind: 'phone', at: [88, 180], color: 'amber', label: 'เครื่องเมย์', what: 'เครื่องที่ส่งข้อมูลออกไป' },
    server: { kind: 'server', at: [630, 440], color: 'blue', label: 'เครื่องปลายทาง', what: 'เครื่องที่รับข้อมูล' },
    src: { kind: 'cells', at: [420, 180], color: 'amber', cells: five, cellW: 90, badge: 'ชิ้นที่ส่งออกไป', what: 'ข้อมูลก้อนเดียวที่ถูกแบ่งเป็น 5 ชิ้น' },
    dst: { kind: 'cells', at: [300, 440], color: 'teal', cells: five, cellW: 90, label: 'ชิ้นที่ได้รับ', what: 'ที่พักข้อมูลในเครื่องรับ' },
    arrive: { kind: 'cells', at: [420, 300], color: 'slate', cells: ['1', '3', '2', '5', '4'], hot: [1, 2, 3, 4], cellW: 90, badge: 'ลำดับที่มาถึงจริง', what: 'ชิ้นที่ออกก่อนไม่จำเป็นต้องถึงก่อน' },
    tcp: { kind: 'card', at: [185, 430], color: 'teal', title: 'TCP', lines: ['หาย: ส่งให้ใหม่', 'สลับ: เรียงให้', 'ยอมรอให้ครบ'], w: 260, what: 'กติกาที่เน้นให้ข้อมูลครบและเรียงกัน' },
    udp: { kind: 'card', at: [535, 430], color: 'violet', title: 'UDP', lines: ['หาย: ปล่อยผ่าน', 'สลับ: ไม่เรียงให้', 'ไม่รอ ไปต่อเลย'], w: 260, what: 'กติกาที่เน้นส่งออกไปทันที' },
    left: { kind: 'cells', dir: 'col', at: [140, 440], color: 'amber', cells: ['ขอเริ่มนะ', '', 'รับทราบ'], cellW: 170, what: 'ข้อความจากฝั่งเมย์' },
    right: { kind: 'cells', dir: 'col', at: [580, 440], color: 'blue', cells: ['', 'พร้อมแล้ว', ''], cellW: 170, what: 'ข้อความจากเครื่องปลายทาง' },
    app: { kind: 'screen', at: [330, 190], color: 'blue', title: 'แอปที่รอรูป', w: 300, lines: ['อ่านได้แล้ว: 1, 2', 'ยังไม่ให้อ่าน: 4, 5', 'กำลังรอ: 3'], bad: [2], what: 'โปรแกรมที่อ่านข้อมูลหลังจาก TCP เรียงให้แล้ว' },
    buf: { kind: 'card', at: [380, 190], color: 'teal', title: 'ระบบของเครื่องรับ', lines: ['ได้ข้อมูลออเดอร์ 81 แล้ว'], what: 'ส่วนของระบบปฏิบัติการที่รับข้อมูลและส่ง ACK แทนแอป' },
    reply: { kind: 'card', at: [220, 450], color: 'emerald', title: 'คำตอบที่ควรรอ', lines: ['"บันทึกออเดอร์ 81 แล้ว"'], what: 'คำตอบจากแอปเอง ยืนยันว่างานเสร็จจริง' },
    granny: { kind: 'person', at: [600, 190], color: 'teal', label: 'ยาย', what: 'คนที่กำลังฟังเสียงสด' },
    play: {
      kind: 'lanes', at: [360, 440], color: 'slate', w: 660, span: 9, what: 'เวลาที่เสียงแต่ละช่วงถูกเล่น',
      lanes: [
        { name: 'รอช่วงที่หาย', items: [{ at: 0, len: 1, text: '1', tone: 'teal' }, { at: 1, len: 1, text: '2', tone: 'teal' }, { at: 2, len: 3, text: 'เงียบ รอ 3', tone: 'rose' }, { at: 5, len: 1, text: '3', tone: 'amber' }, { at: 6, len: 1, text: '4', tone: 'amber' }, { at: 7, len: 1, text: '5', tone: 'amber' }] },
        { name: 'ข้ามไปเลย', items: [{ at: 0, len: 1, text: '1', tone: 'teal' }, { at: 1, len: 1, text: '2', tone: 'teal' }, { at: 2, len: 1, text: 'หาย', tone: 'rose' }, { at: 3, len: 1, text: '4', tone: 'teal' }, { at: 4, len: 1, text: '5', tone: 'teal' }] },
      ],
    },
    jobs: { kind: 'table', at: [360, 320], color: 'slate', w: 620, cols: ['งาน', 'ขาดหนึ่งชิ้นยังใช้ได้ไหม', 'เหมาะกับ'], rows: [['ดาวน์โหลดไฟล์', 'ไม่ได้ เปิดไม่ขึ้น', 'TCP'], ['ส่งออเดอร์', 'ไม่ได้ ข้อมูลขาด', 'TCP'], ['ต่อฐานข้อมูล', 'ไม่ได้ อ่านไม่รู้เรื่อง', 'TCP'], ['วิดีโอคอล', 'ได้ สะดุดแวบเดียว', 'UDP'], ['ตำแหน่งในเกม', 'ได้ ตำแหน่งใหม่มาแทน', 'UDP']], hot: [3, 4], what: 'คำถามเดียวที่ช่วยแยกสองแบบ' },
  },
  wires: {
    s1: { from: 'src.0', to: 'dst.0', color: 'teal', straight: true },
    s2: { from: 'src.1', to: 'dst.1', color: 'teal', straight: true },
    s3: { from: 'src.2', to: 'dst.2', color: 'teal', straight: true },
    s4: { from: 'src.3', to: 'dst.3', color: 'teal', straight: true },
    s5: { from: 'src.4', to: 'dst.4', color: 'teal', straight: true },
    ack: { from: 'server', to: 'src.4', color: 'emerald', label: 'ACK: ได้ถึง 2', labelT: 0.35 },
    syn: { from: 'left.0', to: 'right.0', color: 'amber', label: 'SYN' },
    synack: { from: 'right.1', to: 'left.1', color: 'blue', label: 'SYN-ACK' },
    ackh: { from: 'left.2', to: 'right.2', color: 'amber', label: 'ACK' },
  },
  steps: {
    pieces: {
      show: ['phone', 'src', 'dst', 'server'], focus: ['src', 'dst'], set: { src: { bad: [3] }, dst: { cells: ['1', '3', '2', '5', ''] } },
      wires: { s1: true, a: { from: 'src.2', to: 'dst.1', color: 'amber', straight: true }, b: { from: 'src.1', to: 'dst.2', color: 'amber', straight: true }, c: { from: 'src.4', to: 'dst.3', color: 'teal', straight: true } },
      hud: [{ label: 'ส่งไป', value: '5 ชิ้น' }, { label: 'ถึง', value: '4 ชิ้น', tone: 'bad' }],
    },
    'two-ways': { show: ['src', 'tcp', 'udp'], focus: ['tcp', 'udp'], set: { src: { at: [360, 180], bad: [3] } }, wires: { t: { from: 'src.3', to: 'tcp', color: 'teal', straight: true }, u: { from: 'src.3', to: 'udp', color: 'violet', straight: true } } },
    'layers': {
      show: ['phone', 'src', 'duty'], focus: ['src', 'duty'], set: { src: { at: [420, 180] } },
    },
    hello: { show: ['phone', 'server', 'left', 'right'], focus: ['phone', 'server', 'left', 'right'], set: { phone: { at: [140, 210] }, server: { at: [580, 210] } }, wires: { syn: true, synack: true, ackh: true }, hud: [{ label: 'ข้อความ', value: '3' }, { label: 'ข้อมูลรูปที่ส่ง', value: '0 ชิ้น', tone: 'warn' }] },
    numbers: {
      show: ['src', 'arrive', 'dst', 'server'], focus: ['arrive', 'dst'], set: { src: { at: [420, 130] }, dst: { at: [300, 470], ok: [0, 1, 2, 3, 4], label: 'เรียงตามเลขแล้ว' }, server: { at: [630, 470] } },
      wires: { n1: { from: 'arrive.0', to: 'dst.0', color: 'teal', straight: true }, n2: { from: 'arrive.1', to: 'dst.2', color: 'amber', straight: true }, n3: { from: 'arrive.2', to: 'dst.1', color: 'amber', straight: true }, n4: { from: 'arrive.3', to: 'dst.4', color: 'amber', straight: true }, n5: { from: 'arrive.4', to: 'dst.3', color: 'amber', straight: true } },
    },
    ack: { show: ['phone', 'src', 'dst', 'server'], focus: ['src', 'dst', 'server'], set: { src: { ok: [0, 1], hot: [2] }, dst: { cells: ['1', '2', '', '', ''], ok: [0, 1] } }, wires: { s1: true, s2: true, ack: true }, hud: [{ label: 'ยืนยันแล้ว', value: '2 จาก 5' }] },
    resend: { show: ['phone', 'src', 'dst', 'server'], focus: ['src', 'dst', 'server'], set: { src: { ok: [0, 1], bad: [2] }, dst: { cells: ['1', '2', '', '4', '5'], ok: [0, 1], bad: [2] } }, wires: { s3: { color: 'amber', label: 'ส่ง 3 ซ้ำ' }, ack: { label: 'ยังได้แค่ถึง 2' } }, hud: [{ label: 'ชิ้นที่หาย', value: '3', tone: 'bad' }] },
    'slow-start': {
      show: ['phone', 'server', 'ramp'], focus: ['ramp'], set: { phone: { at: [140, 180] }, server: { at: [580, 180] } },
      wires: { go: { from: 'phone', to: 'server', color: 'teal', label: 'เพิ่มขึ้นทุกรอบ' } },
    },
    waiting: { show: ['app', 'dst', 'server'], focus: ['app', 'dst'], set: { dst: { cells: ['1', '2', '', '4', '5'], ok: [0, 1], bad: [2], hot: [3, 4] } }, wires: { give: { from: 'dst.1', to: 'app', color: 'teal', label: 'ให้อ่านแค่นี้' } }, hud: [{ label: 'มาถึงแล้ว', value: '4 ชิ้น' }, { label: 'แอปอ่านได้', value: '2 ชิ้น', tone: 'warn' }] },
    'ack-limit': { show: ['phone', 'buf', 'server', 'reply'], focus: ['phone', 'buf', 'server', 'reply'], set: { phone: { at: [100, 190] }, server: { at: [600, 430], fault: true, label: 'แอปปิดตัวไปก่อน' } }, wires: { d: { from: 'buf', to: 'phone', color: 'emerald', label: 'ACK' }, r: { from: 'buf', to: 'server', bad: true, label: 'ไม่มีคนอ่าน' }, w: { from: 'server', to: 'reply', color: 'slate', dashed: true, flow: 'none', label: 'ยังไม่มา' } } },
    'silence': {
      show: ['phone', 'server', 'quiet'], focus: ['phone', 'server', 'quiet'], set: { phone: { at: [140, 180] }, server: { at: [580, 180], fault: true, label: 'ไฟดับ' } },
      wires: { x: { from: 'phone', to: 'server', bad: true, label: 'ไม่มีคำตอบ' } },
    },
    udp: { show: ['phone', 'src', 'dst', 'server'], focus: ['src', 'dst'], set: { src: { cells: pics, bad: [2] }, dst: { cells: ['ภาพ 1', 'ภาพ 2', '', 'ภาพ 4', 'ภาพ 5'] }, server: { label: 'เครื่องของยาย' } }, wires: { s1: { color: 'violet' }, s2: { color: 'violet' }, s4: { color: 'violet' }, s5: { color: 'violet' } }, hud: [{ label: 'จับมือก่อน', value: '0 รอบ' }, { label: 'ส่งซ้ำ', value: '0 ครั้ง' }] },
    live: { show: ['phone', 'granny', 'play'], focus: ['play'], set: { phone: { at: [120, 190] } }, wires: { voice: { from: 'phone', to: 'granny', color: 'violet', label: 'เสียงสด' } } },
    choose: { show: ['jobs', 'tcp', 'udp'], focus: ['jobs'], set: { jobs: { at: [360, 170] }, tcp: { at: [185, 450] }, udp: { at: [535, 450] } } },
    recap: { like: 'two-ways', focus: ['src', 'tcp', 'udp'] },
  },
});
