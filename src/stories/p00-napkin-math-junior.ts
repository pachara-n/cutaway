import { defineStory } from '@/stage/types';

/** Requests per second, hour by hour. Adds up to 24 x 12, with the top at 18:00 */
const day = [3, 1, 1, 1, 1, 2, 5, 7, 8, 7, 7, 8, 9, 8, 7, 8, 11, 22, 120, 24, 12, 8, 5, 3];
const months = Array.from({ length: 13 }, (_, i) => Math.round((1460 * i) / 12));

export default defineStory({
  cast: {
    nida: { kind: 'person', at: [130, 200], color: 'blue', label: 'นิดา', what: 'นักพัฒนาที่ดูแลแอปจองสนามแบด' },
    ask: { kind: 'card', at: [440, 170], color: 'amber', title: 'หัวหน้าถาม', lines: ['คนใช้ 100,000 คนต่อวัน', 'ต้องมีเซิร์ฟเวอร์กี่เครื่อง'], hot: [0], what: 'คำถามที่ตอบได้ด้วยการกะคร่าวๆ' },
    s1: { kind: 'server', at: [360, 430], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'เครื่องที่รับคำขอจากผู้ใช้' },
    s2: { kind: 'server', at: [590, 430], color: 'blue', label: 'เครื่องที่สอง', what: 'รับงานแทนได้เมื่อเครื่องแรกดับ' },
    scale: { kind: 'cells', at: [360, 420], color: 'violet', cells: ['2', '20', '200', '2,000', '20,000'], cellW: 122, index: ['หลักหน่วย', 'หลักสิบ', 'หลักร้อย', 'หลักพัน', 'หลักหมื่น'], what: 'แต่ละช่องใหญ่กว่าช่องก่อนหน้า 10 เท่า' },
    napkin: { kind: 'card', at: [200, 190], color: 'violet', title: 'กระดาษของนิดา', lines: ['100,000 คน', '× 10 ครั้งต่อคน', '= 1,000,000 ต่อวัน'], hot: [2], w: 290, what: 'ที่ทดเลขทีละบรรทัด' },
    visit: { kind: 'table', at: [510, 420], color: 'amber', title: 'หนึ่งคนส่งกี่คำขอ', cols: ['ตอนไหน', 'คำขอ'], rows: [['เปิดแอป', '3'], ['เลือกวันและสนาม', '4'], ['กดจอง', '2'], ['ดูผลการจอง', '1']], w: 290, what: 'นับจากการลองใช้แอปหนึ่งรอบ รวมแล้วได้ 10' },
    daySec: { kind: 'card', at: [510, 330], color: 'slate', title: 'หนึ่งวันมีกี่วินาที', lines: ['24 × 60 × 60 = 86,400'], what: '24 ชั่วโมง ชั่วโมงละ 60 นาที นาทีละ 60 วินาที' },
    quick: { kind: 'card', at: [270, 480], color: 'teal', title: 'แบบคิดในใจ', lines: ['1,000,000 ÷ 100,000 = 10', 'ตัดศูนย์ออก 5 ตัว'], hot: [0], what: 'ปัดจำนวนวินาทีให้หารง่าย คำตอบเพี้ยนไปเล็กน้อยแต่หลักเดิม' },
    traffic: { kind: 'plot', at: [440, 405], color: 'amber', w: 480, yLabel: 'คำขอต่อวินาที', xLabel: 'เที่ยงคืนถึงเที่ยงคืน', series: [{ name: 'จริง', points: day, tone: 'amber' }, { name: 'เฉลี่ย 12', points: day.map(() => 12), tone: 'violet' }], what: 'จำนวนคำขอในแต่ละชั่วโมงของวัน ยอดแหลมคือหกโมงเย็น' },
    load: { kind: 'bars', at: [360, 185], color: 'amber', title: 'คำขอต่อวินาที (ตัวอย่าง)', w: 600, bars: [{ label: 'ช่วงคนแน่น', value: 120, text: '120', tone: 'amber' }, { label: 'หนึ่งเครื่องรับได้', value: 500, text: '500', tone: 'teal' }], what: 'เทียบสิ่งที่ต้องรับกับสิ่งที่รับไหว' },
    redis: { kind: 'box', at: [330, 110], color: 'teal', label: 'Redis', sub: 'เครือข่ายเดียวกัน', what: 'ที่พักข้อมูลในหน่วยความจำของอีกเครื่อง อยู่ในเครือข่ายเดียวกัน' },
    db: { kind: 'database', at: [480, 260], color: 'blue', label: 'ฐานข้อมูล', sub: 'มี index', what: 'หาแถวที่ต้องการผ่านสารบัญ แล้วส่งกลับมา' },
    abroad: { kind: 'cloud', at: [620, 490], color: 'rose', label: 'อีกทวีป', what: 'เซิร์ฟเวอร์ที่อยู่ไกลมาก สัญญาณต้องเดินทางไปและกลับ' },
    waits: { kind: 'bars', at: [360, 165], color: 'blue', title: 'เวลาจริงแบบคร่าวๆ', w: 640, bars: [{ label: 'หน่วยความจำ', value: 0.0001, text: '0.0001 ms', tone: 'emerald' }, { label: 'Redis', value: 1, text: '1 ms', tone: 'teal' }, { label: 'ฐานข้อมูล', value: 5, text: '5 ms', tone: 'blue' }, { label: 'ข้ามทวีป', value: 150, text: '150 ms', tone: 'rose' }], what: 'สามแท่งแรกสั้นจนแทบมองไม่เห็น เมื่อเทียบกับการข้ามทวีป' },
    human: { kind: 'table', at: [360, 430], color: 'violet', title: 'ถ้าหน่วยความจำใช้ 1 วินาที', cols: ['หยิบจากไหน', 'จะรอนานราว'], rows: [['หน่วยความจำ', '1 วินาที'], ['Redis', '3 ชั่วโมง'], ['ฐานข้อมูล', '14 ชั่วโมง'], ['ข้ามทวีป', '17 วัน']], hot: [0], bad: [3], w: 460, what: 'ขยายเวลาทุกแถวขึ้นด้วยจำนวนเท่าที่เท่ากัน' },
    code: { kind: 'code', at: [230, 150], color: 'blue', title: 'หน้ารายการสนาม', lines: ['for (const id of courtIds) {', '  await db.findCourt(id)', '}'], bad: [1], what: 'โค้ดที่ถามฐานข้อมูลใหม่ทุกรอบของลูป' },
    line: { kind: 'lanes', at: [360, 325], color: 'blue', w: 640, span: 100, lanes: [{ name: 'ถามทีละสนาม', items: [{ at: 0, len: 15, text: '5 ms', tone: 'rose' }, { at: 15, len: 15, text: '5 ms', tone: 'rose' }, { at: 30, len: 15, text: '5 ms', tone: 'rose' }, { at: 45, len: 15, text: '5 ms', tone: 'rose' }, { at: 60, len: 40, text: 'อีก 96 ครั้ง', tone: 'slate' }] }, { name: 'ถามรวมกัน', items: [{ at: 0, len: 30, text: '10 ms', tone: 'teal' }] }], what: 'ลำดับการรอ ครั้งถัดไปเริ่มได้เมื่อครั้งก่อนตอบแล้ว' },
    total: { kind: 'bars', at: [360, 480], color: 'rose', title: 'เวลารวมที่ผู้ใช้ต้องรอ', w: 640, bars: [{ label: 'ถามทีละสนาม', value: 500, text: '500 ms', tone: 'rose' }, { label: 'ถามรวมกัน', value: 10, text: '10 ms', tone: 'teal' }], what: 'ผลรวมของการรอทุกครั้ง' },
    growth: { kind: 'plot', at: [440, 405], color: 'teal', w: 480, yLabel: 'พื้นที่สะสม', xLabel: 'ครบ 12 เดือน', series: [{ name: '1.5 TB', points: months, tone: 'teal' }], what: 'พื้นที่ที่รูปใช้เพิ่มขึ้นทุกเดือนถ้าไม่ลบ' },
  },
  steps: {
    question: {
      show: ['nida', 'ask', 's1', 's2'], focus: ['nida', 'ask'], set: { s1: { color: 'slate', label: 'เครื่องเดียวพอไหม' }, s2: { color: 'slate', label: 'หรือต้องมีอีก' } },
      wires: { q: { from: 'ask', to: 'nida', color: 'amber' } },
    },
    rough: {
      show: ['nida', 'napkin', 'scale'], focus: ['napkin', 'scale'], set: { napkin: { at: [440, 180], lines: ['คำขอต่อวินาที', 'อยู่หลักไหน'], hot: [1] }, scale: { hot: [1], pointers: { 'กะได้ 20': 1, 'ถ้าเป็นช่องนี้ แผนเปลี่ยน': 3 } } },
      wires: { q: { from: 'nida', to: 'napkin', color: 'violet' } },
    },
    'per-day': {
      show: ['napkin', 'visit'], focus: ['napkin', 'visit'],
      wires: { ten: { from: 'visit', to: 'napkin.1', color: 'amber', label: 'รวม 10 ครั้ง' } },
      hud: [{ label: 'คำขอต่อวัน', value: '1,000,000' }],
    },
    'per-second': {
      show: ['napkin', 'daySec', 'quick'], focus: ['napkin', 'daySec', 'quick'], set: { napkin: { lines: ['1,000,000 ต่อวัน', '÷ 86,400 วินาที', '≈ 12 ต่อวินาที'] } },
      wires: { sec: { from: 'daySec', to: 'napkin.1', color: 'slate' } },
      hud: [{ label: 'คำขอต่อวัน', value: '1,000,000' }, { label: 'ต่อวินาที', value: 'ราว 12', tone: 'good' }],
    },
    peak: {
      show: ['napkin', 'traffic'], focus: ['napkin', 'traffic'], set: { napkin: { at: [175, 135], w: 280, lines: ['12 × 10 = 120 ต่อวินาที'], hot: [0] } },
      hud: [{ label: 'เฉลี่ย', value: '12' }, { label: 'ช่วงคนแน่น', value: '120', tone: 'warn' }],
    },
    machines: {
      show: ['load', 's1', 's2'], focus: ['load', 's1', 's2'], set: { s1: { at: [230, 430], label: 'เครื่องที่หนึ่ง' }, s2: { at: [490, 430] } },
      wires: { pair: { from: 's1', to: 's2', color: 'teal', dashed: true, flow: 'none', label: 'รับงานแทนกัน' } },
      hud: [{ label: 'พอรับงาน', value: '1 เครื่อง' }, { label: 'เผื่อดับ', value: '2 เครื่อง', tone: 'good' }],
    },
    latency: {
      show: ['s1', 'redis', 'db', 'abroad'], focus: ['s1', 'redis', 'db', 'abroad'], set: { s1: { at: [125, 290], label: 'เซิร์ฟเวอร์ของเรา', sub: 'หน่วยความจำ 0.0001 ms' } },
      wires: { r: { from: 's1', to: 'redis', color: 'teal', flow: 'both', label: '~1 ms', straight: true }, d: { from: 's1', to: 'db', color: 'blue', flow: 'both', label: '~5 ms', straight: true }, a: { from: 's1', to: 'abroad', color: 'rose', flow: 'both', label: '~150 ms', straight: true } },
    },
    'human-time': { show: ['waits', 'human'], focus: ['waits', 'human'] },
    loop: {
      show: ['code', 'line', 'total'], focus: ['code', 'line', 'total'],
    },
    storage: {
      show: ['napkin', 'growth'], focus: ['napkin', 'growth'], set: { napkin: { at: [185, 145], w: 300, lines: ['2,000 รูป × 2 MB = 4 GB', '4 GB × 365 ≈ 1.5 TB'], hot: [1] } },
      hud: [{ label: 'ต่อวัน', value: '4 GB' }, { label: 'ต่อปี', value: '1.5 TB', tone: 'warn' }],
    },
    'small-shop': {
      show: ['napkin', 's1', 'load'], focus: ['napkin', 's1', 'load'],
      set: { napkin: { at: [185, 150], w: 310, title: 'แอปสะสมแต้มร้านกาแฟ', lines: ['5,000 × 6 = 30,000 ต่อวัน', '÷ 86,400 ≈ 0.35 ต่อวินาที', '× 10 ≈ 3.5 ต่อวินาที'] }, s1: { at: [570, 170], label: 'เครื่องเดียวรับไหว' }, load: { at: [360, 430], bars: [{ label: 'ช่วงคนแน่น', value: 3.5, text: '3.5', tone: 'amber' }, { label: 'หนึ่งเครื่องรับได้', value: 500, text: '500', tone: 'teal' }] } },
    },
    recap: {
      show: ['nida', 'napkin', 's1', 's2'], focus: ['napkin', 's1', 's2'],
      set: { nida: { at: [120, 190] }, napkin: { at: [440, 190], w: 380, title: 'คำตอบของนิดา', lines: ['100,000 คน × 10 = 1,000,000 ต่อวัน', '÷ 86,400 ≈ 12 ต่อวินาที', '× 10 ช่วงคนแน่น = 120', 'ใช้ 2 เครื่อง'], hot: [3] }, s1: { at: [330, 450], label: 'รับงาน' }, s2: { at: [560, 450], label: 'เผื่อเครื่องดับ' } },
    },
  },
});
