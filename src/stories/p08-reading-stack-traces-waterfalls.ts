import { defineStory } from '@/stage/types';

const js = [
  "TypeError: Cannot read properties of undefined (reading 'perHour')",
  '    at rentalFee (src/fee.js:2:22)',
  '    at showReceipt (src/receipt.js:4:15)',
  '    at Layer.handle (node_modules/express/…/layer.js:95:5)',
  '    at next (node_modules/express/…/route.js:149:13)',
  '    at Route.dispatch (node_modules/express/…/route.js:119:3)',
];

export default defineStory({
  cast: {
    page: { kind: 'screen', at: [170, 440], color: 'amber', title: 'เว็บเช่าจักรยาน', lines: ['ใบเสร็จ #88', 'เปิดไม่ได้ (500)'], bad: [1], w: 230, what: 'หน้าที่ลูกค้าเห็น' },
    server: { kind: 'server', at: [550, 440], color: 'blue', label: 'เซิร์ฟเวอร์ Node.js', what: 'โปรแกรมที่สร้างใบเสร็จ และเป็นที่ที่ error เกิดขึ้น' },
    trace: { kind: 'code', at: [360, 180], color: 'rose', title: 'เทอร์มินัล (Node.js)', lines: js, what: 'ข้อความที่ Node.js พิมพ์ออกมาตอนโปรแกรมหยุดกลางทาง' },
    calls: {
      kind: 'lanes', at: [360, 440], color: 'blue', w: 640, span: 10, cursor: 7, label: 'เวลาเดินไปทางขวา เส้นตั้งคือจุดที่พัง',
      lanes: [
        { name: 'Express', items: [{ at: 0, len: 7, text: 'เรียก showReceipt แล้วรอ', tone: 'slate' }] },
        { name: 'showReceipt', items: [{ at: 1.5, len: 5.5, text: 'เรียก rentalFee แล้วรอ', tone: 'blue' }] },
        { name: 'rentalFee', items: [{ at: 4.5, len: 2.5, text: 'พังตรงนี้', tone: 'rose' }] },
      ],
      what: 'ฟังก์ชันที่ซ้อนกันอยู่ ตอนพังยังไม่มีตัวไหนทำงานจบ',
    },
    parts: { kind: 'table', at: [360, 440], color: 'violet', title: 'แปลทีละส่วน', cols: ['ในข้อความ', 'แปลว่า'], rows: [['TypeError', 'ใช้ค่าผิดชนิด'], ['of undefined', 'ค่าที่หยิบมาว่างอยู่'], ["reading 'perHour'", 'กำลังจะอ่าน perHour']], w: 560, what: 'ความหมายของแต่ละส่วนในบรรทัดแรก' },
    fee: { kind: 'code', at: [370, 445], color: 'blue', title: 'src/fee.js', lines: ['function rentalFee(rental) {', '  return rental.bike.perHour * rental.hours', '}'], what: 'ฟังก์ชันคิดค่าเช่า จุดที่โปรแกรมหยุด' },
    who: { kind: 'table', at: [360, 445], color: 'slate', title: 'ดูจากที่อยู่ไฟล์', cols: ['ขึ้นต้นด้วย', 'โค้ดของใคร', 'ทำอะไรต่อ'], rows: [['src/', 'ของเรา', 'เปิดดูก่อน'], ['node_modules/', 'ไลบรารี', 'ข้ามไปก่อน'], ['node:', 'ตัว Node.js', 'ข้ามไปก่อน']], hot: [0], w: 580, what: 'วิธีแยกโค้ดของเราออกจากโค้ดที่คนอื่นเขียน' },
    receipt: { kind: 'code', at: [245, 170], color: 'blue', title: 'src/receipt.js', lines: ['function showReceipt(req, res) {', '  const rental = rentals.get(req.params.id)', '  rental.bike = bikes.get(rental.bikeId)', '  const fee = rentalFee(rental)', '  res.send(`${fee} บาท`)', '}'], bad: [2], what: 'ฟังก์ชันที่เรียก rentalFee' },
    bikes: { kind: 'table', at: [590, 300], color: 'teal', title: 'ตารางจักรยาน', cols: ['รหัส', 'ต่อชั่วโมง'], rows: [['30', '40'], ['31', 'ถูกลบแล้ว'], ['32', '55']], bad: [1], w: 200, what: 'ไม่มีจักรยานรหัส 31 แล้ว การค้นจึงได้ undefined' },
    py: {
      kind: 'code', at: [360, 430], color: 'violet', title: 'เทอร์มินัล (Python)', w: 640, hot: [5],
      lines: ['Traceback (most recent call last):', '  File "receipt.py", line 4, in show_receipt', '    fee = rental_fee(rental)', '  File "fee.py", line 2, in rental_fee', '    return rental.bike.per_hour * rental.hours', "AttributeError: 'NoneType' object has no attribute 'per_hour'"],
      what: 'เหตุการณ์เดียวกันใน Python ชนิดของ error อยู่บรรทัดสุดท้าย',
    },
    net: { kind: 'table', at: [500, 210], color: 'blue', title: 'F12 › Network', cols: ['Name', 'Status', 'Time'], rows: [['bikes', '200', '300 ms'], ['app.js', '200', '300 ms'], ['api/bikes', '200', '2,000 ms'], ['photo.jpg', '200', '600 ms']], hot: [2], w: 350, what: 'รายการคำขอของหน้าเว็บ หนึ่งแถวคือหนึ่งคำขอ' },
    fall: {
      kind: 'lanes', at: [360, 190], color: 'blue', w: 670, span: 32, label: 'Waterfall รวม 3.2 วินาที',
      lanes: [
        { name: 'bikes', items: [{ at: 0, len: 3, text: '0.3', tone: 'slate' }] },
        { name: 'app.js', items: [{ at: 3, len: 3, text: '0.3', tone: 'slate' }] },
        { name: 'api/bikes', items: [{ at: 6, len: 20, text: '2.0 วินาที', tone: 'rose' }] },
        { name: 'photo.jpg', items: [{ at: 26, len: 6, text: '0.6', tone: 'slate' }] },
      ],
      what: 'แต่ละแถบคือหนึ่งคำขอ ตำแหน่งซ้ายขวาคือเวลาที่เริ่มและจบ',
    },
    timing: {
      kind: 'lanes', at: [360, 440], color: 'violet', w: 670, span: 20, label: 'แท็บ Timing ของ api/bikes',
      lanes: [{ name: 'api/bikes', items: [{ at: 0, len: 3, text: 'รอคิว', tone: 'slate' }, { at: 3, len: 14, text: 'รอคำตอบ (TTFB) 1.4 วินาที', tone: 'rose' }, { at: 17, len: 3, text: 'รับข้อมูล', tone: 'teal' }] }],
      what: 'แถบเดียวกันที่แยกออกเป็นช่วง',
    },
    next: { kind: 'table', at: [360, 440], color: 'violet', cols: ['ช่วงที่ยาว', 'ไปดูที่ไหนต่อ'], rows: [['รอคำตอบ', 'โค้ดเซิร์ฟเวอร์ การค้นข้อมูล'], ['รับข้อมูล', 'ขนาดไฟล์ การบีบอัด'], ['รอคิว', 'จำนวนไฟล์ที่ขอพร้อมกัน']], w: 580, what: 'ช่วงที่ยาวที่สุดบอกว่าควรเริ่มดูที่ไหน' },
  },
  steps: {
    'red-wall': { show: ['trace', 'page', 'server'], focus: ['trace', 'page', 'server'], wires: { ask: { from: 'page', to: 'server', color: 'rose', flow: 'both', label: '500' } } },
    calls: { show: ['trace', 'calls'], set: { trace: { hot: [1, 2, 3] } } },
    message: { show: ['trace', 'parts'], set: { trace: { hot: [0] } } },
    address: { show: ['trace', 'fee'], set: { trace: { hot: [1] }, fee: { bad: [1] } }, wires: { open: { from: 'trace', to: 'fee', color: 'blue', label: 'บรรทัดที่ 2' } } },
    'our-line': { show: ['trace', 'who'], set: { trace: { hot: [1, 2] } } },
    cause: {
      show: ['receipt', 'bikes', 'fee'], focus: ['receipt', 'bikes', 'fee'], set: { fee: { at: [265, 455], bad: [1] } },
      wires: { miss: { from: 'bikes', to: 'receipt.2', color: 'rose', label: 'undefined', flip: true }, pass: { from: 'receipt', to: 'fee', color: 'rose', label: 'ส่ง rental ที่ไม่มี bike' } },
    },
    python: { show: ['trace', 'py'], set: { trace: { at: [360, 150], lines: js.slice(0, 3), hot: [0], w: 640 }, py: { at: [360, 420] } } },
    'slow-page': {
      show: ['page', 'net'], set: { page: { at: [160, 420], lines: ['รายการจักรยาน', 'กำลังโหลด…'], bad: [] }, net: { at: [500, 230] } },
      wires: { list: { from: 'page', to: 'net', color: 'blue', flow: 'none' } }, hud: [{ label: 'เปิดหน้า', value: '3.2 วินาที', tone: 'bad' }],
    },
    waterfall: { show: ['fall', 'net'], set: { net: { at: [360, 470] } }, hud: [{ label: 'ทั้งหน้า', value: '3.2 วินาที', tone: 'bad' }] },
    phases: { show: ['fall', 'timing'], wires: { zoom: { from: 'fall', to: 'timing', color: 'violet', flow: 'none' } }, hud: [{ label: 'api/bikes', value: '2.0 วินาที' }, { label: 'รอคำตอบ', value: '1.4 วินาที', tone: 'bad' }] },
    'which-part': {
      show: ['fall', 'next'],
      set: {
        fall: {
          span: 20, label: 'แต่ละแถวแยกช่วงแล้ว',
          lanes: [
            { name: 'api/bikes', items: [{ at: 0, len: 3, text: 'รอคิว', tone: 'slate' }, { at: 3, len: 14, text: 'รอคำตอบ', tone: 'rose' }, { at: 17, len: 3, text: 'รับข้อมูล', tone: 'teal' }] },
            { name: 'photo.jpg', items: [{ at: 0, len: 2, text: 'คิว', tone: 'slate' }, { at: 2, len: 3, text: 'รอคำตอบ', tone: 'rose' }, { at: 5, len: 13, text: 'รับข้อมูล', tone: 'teal' }] },
            { name: 'icon-40.png', items: [{ at: 0, len: 12, text: 'รอคิว', tone: 'slate' }, { at: 12, len: 3, text: 'รอคำตอบ', tone: 'rose' }, { at: 15, len: 2, text: 'รับ', tone: 'teal' }] },
          ],
        },
      },
    },
    recap: {
      show: ['trace', 'timing'], set: { trace: { lines: js.slice(0, 4), hot: [0, 1], title: 'พัง: หาชนิด error แล้วเปิดไฟล์ของเรา', at: [360, 170] }, timing: { label: 'ช้า: หาช่วงที่ยาวที่สุด', at: [360, 420] } },
    },
  },
});
