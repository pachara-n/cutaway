import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    app: { kind: 'screen', at: [140, 200], color: 'amber', title: 'มือถือของบี', lines: ['ทำอัลบั้มทะเล', 'กำลังโหลด…'], w: 200, what: 'หน้าจอที่บีใช้สั่งทำอัลบั้ม' },
    server: { kind: 'server', at: [400, 210], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'รับคำขอจากผู้ใช้และตอบกลับ' },
    cost: { kind: 'bars', at: [360, 470], color: 'rose', title: 'เวลาที่บีต้องรอ (วินาที)', w: 640, max: 40, bars: [{ label: 'บันทึกคำสั่ง', value: 0.03, text: '0.03', tone: 'teal' }, { label: 'สร้าง PDF', value: 40, text: '40', tone: 'rose' }, { label: 'ส่งอีเมล', value: 2, text: '2', tone: 'amber' }], what: 'เวลาของแต่ละขั้นในตัวอย่างนี้' },
    waiter: { kind: 'person', at: [130, 190], color: 'amber', label: 'พนักงานรับออเดอร์', what: 'รับแล้วไปโต๊ะถัดไปได้เลย เหมือนเซิร์ฟเวอร์' },
    cook: { kind: 'person', at: [580, 440], color: 'blue', label: 'พ่อครัว', what: 'ทำทีละใบ เหมือนเวิร์กเกอร์' },
    queue: { kind: 'cells', at: [360, 320], color: 'violet', cellW: 90, cells: ['งาน 9', 'งาน 10', 'งาน 11'], hot: [0], label: 'คิว', what: 'ที่พักงาน งานอยู่ตรงนี้จนกว่าจะมีคนทำเสร็จ' },
    worker: { kind: 'gear', at: [590, 450], color: 'blue', label: 'เวิร์กเกอร์', sub: 'worker', what: 'โปรแกรมที่หยิบงานจากคิวมาทำทีละงาน' },
    res: { kind: 'card', at: [200, 460], color: 'teal', title: 'คำตอบที่บีได้', lines: ['202 Accepted', '{ "job": 9,', '  "status": "/jobs/9" }'], hot: [0], w: 260, what: 'รับงานแล้ว แต่ยังไม่เสร็จ ดูความคืบหน้าได้ที่ลิงก์' },
    time: { kind: 'lanes', at: [360, 170], color: 'rose', w: 660, span: 40, lanes: [{ name: 'คิว', items: [{ at: 0, len: 8, text: 'ส่งแล้วลบ', tone: 'violet' }, { at: 8, len: 32, text: 'ไม่มีงาน 9 แล้ว', tone: 'slate' }] }, { name: 'เวิร์กเกอร์', items: [{ at: 0, len: 15, text: 'สร้าง PDF', tone: 'blue' }, { at: 15, len: 25, text: 'ดับที่วินาที 15', tone: 'rose' }] }], what: 'เวลาเดินจากซ้ายไปขวา' },
    rule: { kind: 'table', at: [360, 440], color: 'violet', title: 'งานถูกลบเมื่อไร', cols: ['แบบ', 'ลบตอน', 'ถ้าดับกลางทาง'], rows: [['autoAck', 'ส่งออกจากคิว', 'งานหาย'], ['ACK เอง', 'ทำเสร็จแล้ว', 'งานกลับเข้าคิว']], bad: [0], hot: [1], w: 600, what: 'เทียบสองแบบของการยืนยันใน RabbitMQ' },
    done: { kind: 'table', at: [190, 480], color: 'teal', title: 'งานที่ทำเสร็จแล้ว', cols: ['เลขงาน', 'ไฟล์'], rows: [['8', 'album-8.pdf'], ['9', 'album-9.pdf']], hot: [1], w: 280, what: 'ตารางที่เวิร์กเกอร์ดูก่อนเริ่มทำทุกครั้ง' },
    dead: { kind: 'cells', at: [180, 500], color: 'rose', cellW: 120, cells: ['งาน 12'], bad: [0], label: 'คิวงานเสีย', what: 'ที่แยกงานซึ่งลองหลายครั้งแล้วไม่สำเร็จ รอคนมาตรวจ' },
    save: { kind: 'code', at: [200, 160], color: 'violet', title: 'โค้ดเดิม', lines: ['await db.orders.add(order)', '// ดับตรงนี้', 'await queue.send(job)'], bad: [1], w: 320, what: 'บันทึกสองที่ จึงมีช่องว่างตรงกลาง' },
    outbox: { kind: 'table', at: [200, 440], color: 'teal', title: 'บันทึกพร้อมกันในฐานข้อมูล', cols: ['ตาราง', 'แถวใหม่'], rows: [['orders', 'อัลบั้มของบี'], ['outbox', 'งาน 9 รอส่ง']], hot: [0, 1], w: 320, what: 'สองแถวนี้ได้ครบทั้งคู่ หรือไม่ได้เลย' },
    plot: { kind: 'plot', at: [250, 340], color: 'violet', w: 440, xLabel: 'นาที 0 ถึง 20', yLabel: 'งานที่ค้าง', series: [{ name: '4 ตัว', points: [0, 15, 30, 45, 60], tone: 'rose' }, { name: '8 ตัว', points: [0, 15, 30, 15, 0], tone: 'teal' }], what: 'จำนวนงานที่รออยู่ในคิวเมื่อเวลาผ่านไป' },
  },
  wires: {
    put: { from: 'server', to: 'queue.2', color: 'amber', label: 'ใส่งาน' },
    take: { from: 'queue.0', to: 'worker', color: 'blue' },
  },
  steps: {
    spinner: { show: ['app', 'server', 'cost'], focus: ['app', 'server', 'cost'], set: { app: { bad: [1] }, server: { at: [540, 210] } }, wires: { a: { from: 'app', to: 'server', color: 'amber' } }, hud: [{ label: 'รอรวม', value: 'ราว 42 วินาที', tone: 'bad' }] },
    slips: { show: ['waiter', 'queue', 'cook'], focus: ['waiter', 'queue', 'cook'], set: { queue: { cells: ['โต๊ะ 4', 'โต๊ะ 1', 'โต๊ะ 7'], label: 'ราวใบสั่ง' } }, wires: { a: { from: 'waiter', to: 'queue.2', color: 'amber' }, b: { from: 'queue.0', to: 'cook', color: 'blue' } }, hud: [] },
    worker: { show: ['server', 'queue', 'worker'], focus: ['server', 'queue', 'worker'], set: { server: { at: [130, 170] }, queue: { at: [360, 330] } }, wires: { put: true, take: true } },
    accepted: { show: ['app', 'server', 'res', 'queue'], focus: ['app', 'server', 'res'], set: { app: { at: [140, 180], lines: ['ทำอัลบั้มทะเล', 'กำลังทำ…'] }, server: { at: [410, 170] }, queue: { at: [580, 340], cells: ['งาน 9', 'งาน 10'], cellW: 100 } }, wires: { a: { from: 'app', to: 'server', color: 'amber' }, r: { from: 'server', to: 'res', color: 'teal', flip: true }, r2: { from: 'res', to: 'app', color: 'teal' }, put: { from: 'server', to: 'queue', label: '' } } },
    'done-delete': { show: ['queue', 'worker'], focus: ['queue', 'worker'], set: { queue: { at: [250, 200], badge: 'งาน 9 ถูกจองไว้ ยังไม่ลบ', badgeTone: 'violet', label: 'คิว' }, worker: { at: [560, 420], sub: 'กำลังทำงาน 9' } }, wires: { t: { from: 'queue', to: 'worker', color: 'blue', label: '1 หยิบ' }, k: { from: 'worker', to: 'queue', color: 'teal', label: '2 ACK ลบได้', labelT: 0.35 } } },
    'too-early': { show: ['time', 'rule'], focus: ['time', 'rule'] },
    hidden: {
      show: ['time', 'rule'], focus: ['time', 'rule'],
      set: { time: { span: 70, lanes: [{ name: 'คิว SQS', items: [{ at: 0, len: 30, text: 'ซ่อนงาน 9 ไว้', tone: 'violet' }, { at: 30, len: 9, text: 'โผล่', tone: 'rose' }] }, { name: 'เวิร์กเกอร์ 1', items: [{ at: 0, len: 40, text: 'สร้าง PDF 40 วินาที', tone: 'blue' }] }, { name: 'เวิร์กเกอร์ 2', items: [{ at: 30, len: 40, text: 'สร้าง PDF ซ้ำ', tone: 'rose' }] }] }, rule: { title: 'งานกลับมาให้หยิบเมื่อไร', cols: ['ระบบ', 'ถ้ายังไม่ยืนยันว่าเสร็จ'], rows: [['Amazon SQS', 'หมดเวลาซ่อน เริ่มต้น 30 วินาที'], ['RabbitMQ', 'การเชื่อมต่อของเวิร์กเกอร์ปิด']], bad: [], hot: [0] } },
    },
    twice: { show: ['queue', 'worker', 'done'], focus: ['queue', 'worker', 'done'], set: { queue: { at: [250, 180], badge: 'งาน 9 มาอีกรอบ', badgeTone: 'rose' }, worker: { at: [560, 390] } }, wires: { t: { from: 'queue', to: 'worker', color: 'blue' }, d: { from: 'worker', to: 'done', color: 'teal', flow: 'both', label: 'เคยทำแล้ว ข้าม' } } },
    'broken-job': { show: ['queue', 'worker', 'dead'], focus: ['queue', 'worker', 'dead'], set: { queue: { at: [250, 190], cells: ['งาน 12', 'งาน 13', 'งาน 14'], hot: [], bad: [0] }, worker: { at: [560, 390], sub: 'ลองงาน 12 แล้ว' } }, wires: { t: { from: 'queue', to: 'worker', color: 'rose', flow: 'both' }, x: { from: 'worker', to: 'dead', color: 'rose', label: 'ครบ 5 ครั้ง ย้ายออก' } }, hud: [{ label: 'ลองแล้ว', value: '5 ครั้ง', tone: 'bad' }] },
    gap: { show: ['save', 'queue', 'outbox'], focus: ['save', 'queue', 'outbox'], set: { queue: { at: [560, 160], cells: ['ว่าง'], hot: [], dim: [0], cellW: 150 }, save: { at: [195, 160] }, outbox: { at: [195, 440] }, worker: { at: [560, 440], label: 'ตัวส่งต่อ', sub: 'อ่าน outbox' } }, wires: { x: { from: 'save', to: 'queue', color: 'rose', bad: true, dashed: true }, y: { from: 'outbox', to: 'queue', color: 'teal', label: 'มีตัวส่งต่อให้', labelT: 0.28 } } },
    backlog: { show: ['plot', 'queue', 'worker'], focus: ['plot', 'worker'], set: { queue: { at: [595, 180], cells: ['ค้าง 30'], hot: [], bad: [0], cellW: 130 }, worker: { at: [595, 420], label: 'เวิร์กเกอร์ 4 ตัว', sub: 'รวม 6 งานต่อนาที' } }, wires: { t: { from: 'queue', to: 'worker', color: 'blue' } }, hud: [{ label: 'เข้า', value: '9 ต่อนาที' }, { label: 'ทำได้', value: '6 ต่อนาที', tone: 'bad' }] },
    recap: { like: 'worker', hud: [], set: { queue: { badge: 'ลบเมื่อได้ ACK', badgeTone: 'teal' } } },
  },
});
