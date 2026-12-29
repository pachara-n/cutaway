import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    app: { kind: 'screen', at: [140, 200], color: 'amber', title: 'มือถือของปุ้ย', lines: ['กระบองเพชร 1 ต้น', 'รวม ฿350'], button: 'สั่งเลย', w: 200, what: 'หน้าจอที่ปุ้ยใช้สั่งของ แต่ละแตะส่งคำขอหนึ่งครั้ง' },
    server: { kind: 'server', at: [380, 300], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'คอมพิวเตอร์ของร้านที่รับคำขอและสร้างออเดอร์' },
    orders: { kind: 'table', at: [560, 480], color: 'teal', title: 'ตารางออเดอร์', cols: ['เลขที่', 'ลูกค้า', 'รวม'], rows: [['71', 'ปุ้ย', '350']], w: 250, what: 'ออเดอร์ที่ร้านจะส่งของตาม' },
    time: { kind: 'lanes', at: [360, 170], color: 'blue', w: 660, span: 12, lanes: [{ name: 'มือถือ', items: [{ at: 0, len: 2, text: 'ส่ง', tone: 'amber' }, { at: 2, len: 7, text: 'รอคำตอบ', tone: 'slate' }, { at: 9, len: 3, text: 'หมดเวลา', tone: 'rose' }] }, { name: 'เซิร์ฟเวอร์', items: [{ at: 2, len: 3, text: 'สร้าง #71', tone: 'teal' }, { at: 5, len: 4, text: 'คำตอบหาย', tone: 'rose' }] }], what: 'เวลาเดินจากซ้ายไปขวา แต่ละแถวคือสิ่งที่ฝั่งนั้นทำ' },
    client: { kind: 'code', at: [500, 180], color: 'amber', title: 'โค้ดในแอป', lines: ['button.disabled = true', 'await send(order)', '// เน็ตหลุด แอปลองใหม่เอง', 'await send(order)'], bad: [3], what: 'โค้ดฝั่งมือถือ ปุ่มถูกปิดแล้ว แต่คำขอยังถูกส่งสองครั้งได้' },
    lift: { kind: 'card', at: [190, 150], color: 'blue', title: 'ปุ่มลิฟต์ ชั้น 5', lines: ['กด 1 ครั้ง ไปชั้น 5', 'กด 10 ครั้ง ไปชั้น 5'], w: 290, what: 'กดซ้ำแล้วผลไม่เพิ่ม' },
    methods: { kind: 'table', at: [400, 400], color: 'violet', title: 'ถ้าส่งคำขอเดิมสองครั้ง', cols: ['คำขอ', 'ครั้งแรก', 'ครั้งที่สอง'], rows: [['GET /orders/71', 'เห็นออเดอร์', 'เห็นออเดอร์'], ['PUT /address', 'ที่อยู่ใหม่', 'เท่าเดิม'], ['DELETE /cart/3', 'ถูกลบ', 'ยังถูกลบ'], ['POST /orders', 'ได้ #71', 'ได้ #72 เพิ่ม']], bad: [3], w: 560, what: 'สามแถวบนส่งซ้ำแล้วข้อมูลไม่เปลี่ยน แถวล่างได้ของเพิ่ม' },
    req: { kind: 'card', at: [310, 460], color: 'amber', title: 'คำขอ', lines: ['POST /orders', 'Idempotency-Key: k-58', '{ "item": 12, "qty": 1 }'], hot: [1], w: 270, what: 'คำขอที่มีรหัสประจำตัวติดมาด้วย' },
    req2: { kind: 'card', at: [520, 480], color: 'amber', title: 'ส่งซ้ำ', lines: ['POST /orders', 'Idempotency-Key: k-58', '{ "item": 12, "qty": 1 }'], hot: [1], w: 270, what: 'คำขอรอบที่สอง ถือรหัสตัวเดิม' },
    make: { kind: 'code', at: [480, 180], color: 'amber', title: 'โค้ดในแอป', lines: ['const key = crypto.randomUUID()', 'await send(order, key)', '// ไม่ได้คำตอบ ลองใหม่', 'await send(order, key)'], hot: [0], what: 'สร้างรหัสครั้งเดียว แล้วใช้ซ้ำทุกครั้งที่ส่ง' },
    keys: { kind: 'table', at: [540, 200], color: 'violet', title: 'ตารางรหัสที่เคยเห็น', cols: ['รหัส', 'สถานะ', 'คำตอบ'], rows: [['k-58', 'เสร็จ', 'ออเดอร์ 71']], hot: [0], w: 300, what: 'สมุดจดของเซิร์ฟเวอร์ ว่ารหัสไหนทำไปแล้วและตอบอะไรไป' },
    both: { kind: 'lanes', at: [360, 170], color: 'rose', w: 660, span: 12, lanes: [{ name: 'คำขอ 1', items: [{ at: 0, len: 4, text: 'ดู: ยังไม่มี', tone: 'slate' }, { at: 5, len: 4, text: 'สร้าง #71', tone: 'teal' }] }, { name: 'คำขอ 2', items: [{ at: 1, len: 4, text: 'ดู: ยังไม่มี', tone: 'slate' }, { at: 6, len: 4, text: 'สร้าง #72', tone: 'rose' }] }], label: 'ดูก่อนแล้วค่อยสร้าง: ซ้ำ', what: 'ทั้งคู่ดูก่อนที่อีกฝ่ายจะจดรหัสลงตาราง' },
    unique: { kind: 'code', at: [360, 420], color: 'violet', title: 'ให้ฐานข้อมูลห้ามซ้ำ แล้วจองก่อนเริ่มงาน', lines: ['CREATE TABLE api_keys (key text UNIQUE)', "INSERT 'k-58'   -- คำขอ 1 จองได้", "INSERT 'k-58'   -- คำขอ 2 ถูกปฏิเสธ"], hot: [1], bad: [2], w: 470, what: 'ฐานข้อมูลยอมให้รหัสเดียวกันเข้าได้แถวเดียว' },
    wait: { kind: 'card', at: [540, 470], color: 'rose', title: 'ตอบคำขอที่สอง', lines: ['409 Conflict', 'คำขอเดิมยังทำอยู่ ลองใหม่ภายหลัง'], hot: [0], w: 300, what: 'บอกแอปว่ามีคำขอรหัสนี้กำลังทำอยู่' },
    pay: { kind: 'card', at: [530, 470], color: 'teal', title: 'ส่งต่อไปยังระบบตัดเงิน', lines: ['ตัดเงิน ฿350', 'Idempotency-Key: k-58', 'เคยตัดแล้ว ไม่ตัดซ้ำ'], hot: [1], w: 300, what: 'ระบบตัดเงินได้รหัสเดิม จึงรู้ว่าเป็นรายการเดิม' },
    stripe: { kind: 'table', at: [390, 420], color: 'violet', title: 'Stripe API v1 ทำอย่างไร', cols: ['สถานการณ์', 'ผลที่ได้'], rows: [['รหัสใหม่', 'ทำงาน แล้วจำคำตอบ'], ['รหัสเดิม ข้อมูลเดิม', 'ส่งคำตอบเดิมกลับ'], ['รหัสเดิม ข้อมูลต่าง', 'ตอบว่าผิดพลาด'], ['รหัสถูกลบหลังครบ 24 ชม.', 'นับเป็นคำขอใหม่']], hot: [1], bad: [2], w: 560, what: 'กติกาของ Stripe เมื่อได้รับรหัส' },
  },
  wires: {
    send: { from: 'app', to: 'server', color: 'amber' },
    save: { from: 'server', to: 'orders', color: 'teal' },
    look: { from: 'server', to: 'keys', color: 'violet', flow: 'both', straight: true },
    again: { from: 'req', to: 'server', color: 'amber' },
  },
  steps: {
    'double-tap': {
      show: ['app', 'server', 'orders'], focus: ['app', 'server', 'orders'], set: { app: { at: [140, 180], badge: 'แตะ 2 ครั้ง' }, server: { at: [370, 300] }, orders: { at: [570, 495], rows: [['71', 'ปุ้ย', '350'], ['72', 'ปุ้ย', '350']], bad: [1] } },
      wires: { send: { label: '2 คำขอ' }, save: true }, hud: [{ label: 'ตั้งใจซื้อ', value: '฿350' }, { label: 'ถูกคิดเงิน', value: '฿700', tone: 'bad' }],
    },
    'lost-reply': { show: ['time', 'app', 'orders'], focus: ['time', 'app', 'orders'], set: { app: { at: [160, 430], lines: ['ไม่ได้รับคำตอบ', 'ลองใหม่อีกครั้ง?'], button: 'ลองใหม่', bad: [0] }, orders: { at: [540, 430], hot: [0], label: 'แต่ออเดอร์มีอยู่แล้ว' } } },
    'disable-button': {
      show: ['app', 'client', 'orders'], focus: ['app', 'client', 'orders'], set: { app: { button: 'กำลังส่ง…', badge: 'ปุ่มปิดแล้ว' }, orders: { at: [500, 450], rows: [['71', 'ปุ้ย', '350'], ['72', 'ปุ้ย', '350']], bad: [1] } },
      wires: { retry: { from: 'client', to: 'orders', color: 'rose', label: 'ส่งไป 2 ครั้ง' } },
    },
    'same-result': { show: ['lift', 'methods'], focus: ['lift', 'methods'] },
    key: { show: ['app', 'req', 'server'], focus: ['app', 'req', 'server'], set: { server: { at: [560, 220] } }, wires: { a: { from: 'app', to: 'req', color: 'amber', flip: true }, again: true } },
    'same-key': {
      show: ['app', 'make', 'req', 'req2'], focus: ['make', 'req', 'req2'], set: { app: { at: [130, 180], button: 'ลองใหม่' }, req: { at: [170, 460], title: 'ส่งครั้งแรก' }, req2: { at: [530, 460] } },
      wires: { eq: { from: 'req.1', to: 'req2.1', color: 'teal', label: 'รหัสเดิม', flow: 'none', straight: true } }, hud: [],
    },
    remember: {
      show: ['req', 'server', 'keys', 'orders'], focus: ['req', 'server', 'keys', 'orders'], set: { req: { at: [170, 180], title: 'ส่งซ้ำ' }, server: { at: [230, 440] }, keys: { at: [540, 190] }, orders: { at: [540, 460], label: 'ยังมีแถวเดียว' } },
      wires: { again: true, look: { label: 'เคยเห็นแล้ว' } }, hud: [{ label: 'คำขอ', value: '2 ครั้ง' }, { label: 'ออเดอร์', value: '1', tone: 'good' }],
    },
    race: { show: ['both', 'orders', 'unique'], focus: ['both', 'orders', 'unique'], set: { both: { at: [360, 130] }, orders: { at: [540, 310], rows: [['71', 'ปุ้ย', '350'], ['72', 'ปุ้ย', '350']], bad: [1] }, unique: { at: [340, 490] } } },
    'in-progress': {
      show: ['req', 'server', 'keys', 'wait'], focus: ['req', 'keys', 'wait'], set: { req: { at: [170, 180], title: 'คำขอที่สอง' }, server: { at: [200, 440] }, keys: { at: [540, 190], rows: [['k-58', 'กำลังทำ', 'ยังไม่มี']] } },
      wires: { again: true, look: { label: 'กำลังทำ' }, no: { from: 'server', to: 'wait', color: 'rose' } },
    },
    crash: {
      show: ['server', 'keys', 'req', 'pay'], focus: ['server', 'keys', 'req', 'pay'], set: { server: { at: [170, 210], fault: true, badge: 'ดับตอน 10:02' }, keys: { at: [520, 180], cols: ['รหัส', 'สถานะ', 'เริ่มเมื่อ'], rows: [['k-58', 'กำลังทำ', '10:02']], bad: [0], hot: [], label: 'เกิน 5 นาที ให้รับช่วงต่อได้' }, req: { at: [170, 460], title: 'ลองใหม่ตอน 10:08' } },
      wires: { retry: { from: 'req', to: 'keys', color: 'amber', straight: true }, take: { from: 'keys', to: 'pay', color: 'teal', label: 'ทำต่อด้วยรหัสเดิม' } },
    },
    stripe: { show: ['req', 'stripe'], focus: ['req', 'stripe'], set: { req: { at: [200, 150], lines: ['POST /v1/customers', 'Idempotency-Key: k-58'] } }, wires: { a: { from: 'req', to: 'stripe', color: 'amber' } } },
    recap: { like: 'remember', hud: [{ label: 'ส่งกี่ครั้งก็', value: '1 ออเดอร์', tone: 'good' }] },
  },
});
