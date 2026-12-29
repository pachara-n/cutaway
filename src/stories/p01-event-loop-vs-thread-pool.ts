import { defineStory, type LaneItem, type Tone } from '@/stage/types';

/** One item on the timeline, in milliseconds */
const it = (at: number, len: number, text: string, tone: Tone): LaneItem => ({ at, len, text, tone });
const wait = (at: number, len = 80) => it(at, len, 'รอฐานข้อมูล', 'slate');

export default defineStory({
  cast: {
    time: { kind: 'lanes', at: [360, 390], color: 'blue', w: 670, span: 120, lanes: [], label: 'เวลาเดินจากซ้ายไปขวา สีเทาคือช่วงรอ', what: 'เส้นเวลาเป็นมิลลิวินาที กล่องสีคือช่วงที่ใช้เธรด' },
    reqs: { kind: 'cells', at: [180, 180], color: 'amber', cellW: 64, cells: ['A', 'B', 'C'], label: 'คำขอที่เข้ามา', what: 'คำขอสามรายการที่มาถึงเวลาเดียวกัน' },
    done: { kind: 'bars', at: [500, 170], color: 'emerald', w: 340, title: 'เสร็จเมื่อไร', max: 300, bars: [{ label: 'A', value: 100, text: '100 ms', tone: 'emerald' }, { label: 'B', value: 200, text: '200 ms', tone: 'amber' }, { label: 'C', value: 300, text: '300 ms', tone: 'rose' }], what: 'เวลาที่แต่ละคำขอได้คำตอบ นับจากตอนที่มาถึง' },
    main: { kind: 'gear', at: [360, 170], color: 'blue', label: 'เธรดหลัก', what: 'เธรดที่รันโค้ด JavaScript ของเรา ทำได้ทีละชิ้น' },
    db: { kind: 'database', at: [590, 170], color: 'slate', label: 'ฐานข้อมูล', what: 'ทำงานตามคำสั่งแล้วส่งคำตอบกลับมา' },
    ready: { kind: 'cells', at: [420, 450], color: 'teal', cellW: 110, cells: ['A ได้ผล', 'B ได้ผล', 'C ได้ผล'], label: 'คิวงานที่พร้อมทำต่อ', what: 'งานที่คำตอบกลับมาแล้ว รอเธรดหลักมาหยิบ' },
    code: { kind: 'code', at: [220, 170], color: 'blue', title: 'Node.js', w: 390, lines: ['async function listItems(res) {', '  const rows = await db.query(…)', '  res.send(rows)', '}'], what: 'โค้ดของเรา ทำงานบนเธรดหลัก' },
    helpers: { kind: 'cells', at: [430, 440], color: 'violet', cellW: 100, cells: ['ผู้ช่วย 1', 'ผู้ช่วย 2', 'ผู้ช่วย 3', 'ผู้ช่วย 4'], label: 'กลุ่มเธรดผู้ช่วย', what: 'เธรดที่ Node.js เตรียมไว้สำหรับงานไฟล์และงานเบื้องหลังบางอย่าง' },
    disk: { kind: 'disk', at: [590, 190], color: 'slate', label: 'ไฟล์ในเครื่อง', what: 'ไฟล์ที่โค้ดขออ่าน' },
    table: { kind: 'table', at: [360, 300], color: 'violet', title: 'เทียบสองแบบ', w: 660, cols: ['สถานการณ์', 'เธรดพูล', 'อีเวนต์ลูป'], rows: [['คนรอเยอะพร้อมกัน', 'จำกัดด้วยขนาดพูล', 'รอซ้อนกันได้มาก'], ['งานคำนวณยาว', 'กินไปหนึ่งเธรด', 'กั้นทุกคำขอ'], ['ลักษณะโค้ด', 'เรียงลงมาตรงๆ', 'มี await'], ['สิ่งที่ต้องดูแล', 'ขนาดพูล', 'อย่ากั้นเธรดหลัก']], what: 'ข้อดีและข้อจำกัดของแต่ละแบบ' },
  },
  steps: {
    'mostly-waiting': {
      show: ['db', 'main', 'time'], focus: ['time'],
      set: { main: { at: [150, 190], label: 'เธรด' }, db: { at: [560, 190] }, time: { at: [360, 430], span: 100, lanes: [{ name: 'คำขอ A', items: [it(0, 10, '10', 'amber'), wait(10), it(90, 10, '10', 'amber')] }] } },
      wires: { ask: { from: 'main', to: 'db', color: 'slate', label: 'รอ 80 ms', flow: 'both' } }, hud: [],
    },
    'in-line': {
      show: ['reqs', 'done', 'time'], focus: ['reqs', 'done', 'time'],
      set: { time: { at: [360, 420], span: 300, lanes: [{ name: 'เธรดเดียว', items: [it(0, 10, '', 'amber'), it(10, 80, 'A รอ', 'slate'), it(90, 10, '', 'amber'), it(100, 10, '', 'violet'), it(110, 80, 'B รอ', 'slate'), it(190, 10, '', 'violet'), it(200, 10, '', 'teal'), it(210, 80, 'C รอ', 'slate'), it(290, 10, '', 'teal')] }] } },
    },
    pool: {
      show: ['reqs', 'done', 'time'], focus: ['reqs', 'done', 'time'],
      set: {
        done: { bars: [{ label: 'A', value: 100, text: '100 ms', tone: 'emerald' }, { label: 'B', value: 100, text: '100 ms', tone: 'emerald' }, { label: 'C', value: 200, text: '200 ms', tone: 'amber' }] },
        time: { at: [360, 420], span: 200, lanes: [
          { name: 'เธรด 1', items: [it(0, 10, '', 'amber'), it(10, 80, 'A รอ', 'slate'), it(90, 10, '', 'amber'), it(100, 10, '', 'teal'), it(110, 80, 'C รอ', 'slate'), it(190, 10, '', 'teal')] },
          { name: 'เธรด 2', items: [it(0, 10, '', 'violet'), it(10, 80, 'B รอ', 'slate'), it(90, 10, '', 'violet')] },
        ] },
      },
    },
    'no-waiting': {
      show: ['reqs', 'done', 'time'], focus: ['reqs', 'done', 'time'],
      set: {
        done: { bars: [{ label: 'A', value: 100, text: '100 ms', tone: 'emerald' }, { label: 'B', value: 110, text: '110 ms', tone: 'emerald' }, { label: 'C', value: 120, text: '120 ms', tone: 'emerald' }] },
        time: { at: [360, 425], lanes: [
          { name: 'เธรดหลัก', items: [it(0, 10, 'A', 'amber'), it(10, 10, 'B', 'violet'), it(20, 10, 'C', 'teal'), it(90, 10, 'A', 'amber'), it(100, 10, 'B', 'violet'), it(110, 10, 'C', 'teal')] },
          { name: 'A รอ', items: [wait(10)] }, { name: 'B รอ', items: [wait(20)] }, { name: 'C รอ', items: [wait(30)] },
        ] },
      },
    },
    loop: {
      show: ['reqs', 'main', 'db', 'ready'], focus: ['main', 'db', 'ready'],
      set: { reqs: { at: [120, 175], cellW: 50 }, main: { at: [345, 170] }, ready: { hot: [0] } },
      wires: {
        come: { from: 'reqs', to: 'main', color: 'amber' }, send: { from: 'main', to: 'db', color: 'blue', label: 'ส่งคำสั่ง' },
        back: { from: 'db', to: 'ready.2', color: 'teal', label: 'คำตอบมาถึง' }, pick: { from: 'ready.0', to: 'main', color: 'amber', label: 'หยิบทีละชิ้น' },
      },
    },
    'await-line': {
      show: ['code', 'time'], set: {
        code: { hot: [1] },
        time: { at: [360, 420], lanes: [
          { name: 'เธรดหลัก', items: [it(0, 10, 'A', 'amber'), it(10, 10, 'B', 'violet'), it(20, 10, 'C', 'teal'), it(90, 10, 'A', 'amber')] },
          { name: 'ฟังก์ชัน A', items: [it(0, 10, 'เริ่ม', 'amber'), it(10, 80, 'พักที่ await', 'slate'), it(90, 10, 'ต่อ', 'amber')] },
        ], cursor: 15 },
      },
    },
    helpers: {
      show: ['code', 'helpers', 'disk'], focus: ['code', 'helpers', 'disk'],
      set: { code: { at: [190, 160], w: 300, title: 'เธรดหลัก', lines: ['await readFile("a.csv")', '// ระหว่างรอ', '// ไปทำคำขออื่น'], hot: [0] }, helpers: { hot: [3] } },
      wires: { give: { from: 'code', to: 'helpers', color: 'violet', label: 'ฝากอ่าน' }, read: { from: 'helpers.3', to: 'disk', color: 'slate', flow: 'both' } },
    },
    blocked: {
      show: ['done', 'time'],
      set: {
        done: { at: [360, 170], w: 560, title: 'คำตอบถึงผู้ใช้เมื่อไร', max: 600, bars: [{ label: 'A', value: 520, text: '520 ms', tone: 'rose' }, { label: 'R', value: 510, text: '510 ms', tone: 'slate' }] },
        time: { at: [360, 400], span: 520, label: 'A ส่งคำสั่งแล้ว R เข้ามาแทรก', lanes: [
          { name: 'เธรดหลัก', items: [it(0, 10, '', 'amber'), it(10, 500, 'R คำนวณรายงาน 500 ms', 'rose'), it(510, 10, '', 'amber')] },
          { name: 'คำขอ A', items: [it(10, 80, 'รอ DB', 'slate'), it(90, 420, 'ผลมาแล้ว แต่ไม่มีใครหยิบ', 'rose')] },
        ] },
      },
    },
    'async-myth': {
      show: ['code', 'time'],
      set: {
        code: { lines: ['async function report(rows) {', '  for (const r of rows) add(r)', '  return total', '}'], bad: [1], hot: [0], title: 'ใส่ async แล้ว' },
        time: { at: [360, 410], span: 520, label: 'เหมือนเดิมทุกอย่าง', lanes: [
          { name: 'เธรดหลัก', items: [it(0, 10, '', 'amber'), it(10, 500, 'R คำนวณรายงาน 500 ms', 'rose'), it(510, 10, '', 'amber')] },
          { name: 'คำขอ A', items: [it(10, 80, 'รอ DB', 'slate'), it(90, 420, 'ผลมาแล้ว แต่ไม่มีใครหยิบ', 'rose')] },
        ] },
      },
    },
    worker: {
      like: 'blocked',
      set: {
        done: { bars: [{ label: 'A', value: 100, text: '100 ms', tone: 'emerald' }, { label: 'R', value: 540, text: 'ราว 540 ms', tone: 'slate' }] },
        time: { span: 560, label: 'เธรดหลักว่างรับคนอื่นได้', lanes: [
          { name: 'เธรดหลัก', items: [it(0, 10, '', 'amber'), it(10, 10, '', 'violet'), it(90, 10, '', 'amber'), it(530, 10, '', 'violet')] },
          { name: 'Worker', items: [it(25, 500, 'R คำนวณรายงาน 500 ms', 'violet')] },
          { name: 'คำขอ A', items: [it(10, 80, 'รอ DB', 'slate')] },
        ] },
      },
    },
    compare: {
      show: ['table', 'time'], set: {
        table: { at: [360, 170] },
        time: { at: [360, 440], span: 520, label: 'ในเธรดพูล งานหนัก R กินไปแค่เธรดเดียว', lanes: [
          { name: 'เธรด 1', items: [it(0, 500, 'R คำนวณรายงาน 500 ms', 'violet')] },
          { name: 'เธรด 2', items: [it(0, 10, '', 'amber'), it(10, 80, 'A รอ', 'slate'), it(90, 10, '', 'amber')] },
        ] },
      },
    },
    recap: {
      show: ['table', 'time'],
      set: {
        table: { at: [360, 150], title: 'จำสองเรื่องนี้', cols: ['บรรทัดนี้กำลัง', 'เธรดหลัก', 'ทำอย่างไร'], rows: [['รอ', 'ว่างไปทำงานอื่น', 'ใช้ await'], ['คำนวณนาน', 'ติดอยู่กับงานนี้', 'ย้ายไป Worker']], hot: [0], bad: [1] },
        time: { at: [360, 420], label: 'ช่วงรอซ้อนกันได้ ช่วงคำนวณซ้อนไม่ได้', lanes: [
          { name: 'เธรดหลัก', items: [it(0, 10, 'A', 'amber'), it(10, 10, 'B', 'violet'), it(20, 10, 'C', 'teal'), it(90, 10, 'A', 'amber'), it(100, 10, 'B', 'violet'), it(110, 10, 'C', 'teal')] },
          { name: 'A รอ', items: [wait(10)] }, { name: 'B รอ', items: [wait(20)] }, { name: 'C รอ', items: [wait(30)] },
        ] },
      },
    },
  },
});
