import { defineStory } from '@/stage/types';

const fan = { toA: true, toB: true, toC: true } as const;

export default defineStory({
  cast: {
    web: { kind: 'screen', at: [130, 170], color: 'amber', title: 'สมัครงานวิ่ง', lines: ['ระยะ 10 กม.', 'กำลังโหลด…'], w: 190, what: 'หน้าเว็บที่คนกำลังรอสมัคร' },
    a: { kind: 'server', at: [590, 100], color: 'blue', label: 'เครื่อง A', what: 'เซิร์ฟเวอร์ที่รันโค้ดชุดเดียวกับเครื่องอื่น' },
    b: { kind: 'server', at: [590, 290], color: 'blue', label: 'เครื่อง B', what: 'เซิร์ฟเวอร์ที่รันโค้ดชุดเดียวกับเครื่องอื่น' },
    c: { kind: 'server', at: [590, 480], color: 'blue', label: 'เครื่อง C', what: 'เซิร์ฟเวอร์ที่รันโค้ดชุดเดียวกับเครื่องอื่น' },
    lb: { kind: 'gear', at: [340, 290], color: 'violet', label: 'ตัวกระจายงาน', sub: 'load balancer', what: 'รับทุกคำขอ แล้วเลือกว่าจะส่งให้เครื่องไหน' },
    load: { kind: 'bars', at: [360, 470], color: 'rose', title: 'คำขอต่อวินาที', w: 620, max: 300, bars: [{ label: 'เข้ามาจริง', value: 240, text: '240', tone: 'amber' }, { label: 'รับได้', value: 100, text: '100', tone: 'blue' }], what: 'เทียบคำขอที่เข้ามากับที่เครื่องรับไหว' },
    conf: { kind: 'code', at: [180, 180], color: 'violet', title: 'nginx.conf', lines: ['upstream app {', '  server a.local;', '  server b.local;', '  server c.local;', '}'], hot: [1, 2, 3], w: 270, what: 'รายชื่อเครื่องที่ให้ Nginx แจกงานไป' },
    turns: { kind: 'table', at: [190, 440], color: 'amber', title: 'คำขอไหนไปเครื่องไหน', cols: ['คำขอ', 'เครื่อง'], rows: [['1', 'A'], ['2', 'B'], ['3', 'C'], ['4', 'A อีกครั้ง']], hot: [3], w: 260, what: 'แจกเรียงกันไป ครบแล้ววนกลับมาเครื่องแรก' },
    memA: { kind: 'card', at: [570, 150], color: 'blue', title: 'ตัวแปรในเครื่อง A', lines: ['ฝน: ล็อกอินแล้ว'], w: 220, what: 'ข้อมูลที่อยู่ในหน่วยความจำของเครื่อง A เท่านั้น' },
    memB: { kind: 'card', at: [570, 460], color: 'rose', title: 'ตัวแปรในเครื่อง B', lines: ['ไม่มีชื่อฝน'], bad: [0], w: 220, what: 'เครื่อง B มองไม่เห็นตัวแปรของเครื่อง A' },
    redis: { kind: 'database', at: [610, 290], color: 'teal', label: 'Redis', sub: 'ฝน: ล็อกอินแล้ว', what: 'ที่เก็บเซสชันซึ่งทุกเครื่องอ่านได้' },
    move: { kind: 'table', at: [360, 440], color: 'teal', title: 'ย้ายของออกจากตัวเครื่อง', cols: ['ของ', 'เดิมอยู่ที่', 'ย้ายไป'], rows: [['เซสชัน', 'ตัวแปร', 'Redis'], ['รูปที่อัปโหลด', 'ดิสก์เครื่อง A', 'ที่เก็บไฟล์กลาง'], ['งานตั้งเวลา', 'ทุกเครื่อง', 'รันที่เดียว']], hot: [1, 2], w: 600, what: 'สามอย่างที่มักลืมเมื่อเพิ่มจำนวนเครื่อง' },
    disk: { kind: 'card', at: [180, 180], color: 'blue', title: 'เปิดรูปของฝน', lines: ['เครื่อง A  เจอ', 'เครื่อง B  ไม่เจอ', 'เครื่อง C  ไม่เจอ'], hot: [0], bad: [1, 2], w: 230, what: 'รูปอยู่ในดิสก์ของเครื่องเดียว' },
    mails: { kind: 'card', at: [530, 180], color: 'rose', title: 'อีเมลตอน 08:00', lines: ['จากเครื่อง A', 'จากเครื่อง B', 'จากเครื่อง C'], bad: [1, 2], w: 230, what: 'งานเดียวกันถูกทำสามรอบ' },
    db: { kind: 'database', at: [610, 290], color: 'slate', label: 'ฐานข้อมูล', what: 'ฐานข้อมูลที่ทุกเครื่องใช้ร่วมกัน' },
    time: { kind: 'lanes', at: [360, 180], color: 'blue', w: 660, span: 12, lanes: [{ name: 'กระจายงาน', items: [{ at: 0, len: 4, text: 'ส่งให้ A B C', tone: 'violet' }, { at: 4, len: 8, text: 'ส่งให้แค่ A กับ C', tone: 'violet' }] }, { name: 'เครื่อง B', items: [{ at: 0, len: 3, text: 'รับงาน', tone: 'blue' }, { at: 3, len: 5, text: 'ไม่พร้อม แต่ทำงานค้างต่อ', tone: 'amber' }, { at: 8, len: 4, text: 'ปิด แล้วอัปเดต', tone: 'slate' }] }], what: 'เวลาเดินจากซ้ายไปขวา ไม่มีคำขอไหนถูกตัดกลางทาง' },
    stop: { kind: 'code', at: [250, 430], color: 'violet', title: 'เมื่อระบบสั่งให้ปิด (SIGTERM)', lines: ['ready = false        // /ready ตอบ 503', 'await sleep(10_000)  // รอตัวกระจายงานรู้', 'server.close(exit)   // ทำงานค้างให้จบ'], hot: [0], what: 'สามขั้นก่อนปิดโปรแกรม เวลาที่รอขึ้นกับว่าตัวกระจายงานถามบ่อยแค่ไหน' },
    conns: { kind: 'bars', at: [360, 470], color: 'rose', title: 'สายที่เปิดค้างกับฐานข้อมูล', w: 640, max: 120, bars: [{ label: '3 เครื่อง', value: 60, text: '60', tone: 'teal' }, { label: '6 เครื่อง', value: 120, text: '120', tone: 'rose' }, { label: 'รับได้', value: 100, text: '100', tone: 'slate' }], what: 'เครื่องละ 20 สาย คูณด้วยจำนวนเครื่อง' },
  },
  wires: {
    in: { from: 'web', to: 'lb', color: 'amber' },
    toA: { from: 'lb', to: 'a', color: 'blue', flip: true },
    toB: { from: 'lb', to: 'b', color: 'blue' },
    toC: { from: 'lb', to: 'c', color: 'blue', flip: true },
  },
  steps: {
    'too-many': { show: ['web', 'a', 'load'], focus: ['web', 'a', 'load'], set: { web: { at: [150, 220], bad: [1] }, a: { at: [540, 210], fault: true, label: 'เซิร์ฟเวอร์' } }, wires: { x: { from: 'web', to: 'a', color: 'rose', label: '240 ต่อวินาที' } }, hud: [{ label: 'รอคิวเพิ่ม', value: '140 ต่อวินาที', tone: 'bad' }] },
    bigger: { show: ['web', 'a', 'load'], focus: ['a', 'load'], set: { web: { at: [150, 220], lines: ['ระยะ 10 กม.', 'สมัครได้แล้ว'] }, a: { at: [540, 200], scale: 1.5, label: 'เครื่องใหญ่ขึ้น', badge: 'ยังมีเครื่องเดียว', badgeTone: 'rose' }, load: { color: 'blue', bars: [{ label: 'เข้ามาจริง', value: 240, text: '240', tone: 'amber' }, { label: 'รับได้', value: 260, text: '260', tone: 'blue' }] } }, wires: { x: { from: 'web', to: 'a', color: 'amber' } }, hud: [] },
    'more-machines': { show: ['web', 'lb', 'a', 'b', 'c'], focus: ['lb', 'a', 'b', 'c'], set: { web: { lines: ['ระยะ 10 กม.', 'สมัครได้แล้ว'] } }, wires: { in: { flip: true }, ...fan }, hud: [{ label: 'รับได้รวม', value: '300', tone: 'good' }] },
    'take-turns': { show: ['conf', 'turns', 'a', 'b', 'c'], focus: ['conf', 'turns', 'a', 'b', 'c'], wires: { t1: { from: 'turns.0', to: 'a', color: 'blue', straight: true }, t2: { from: 'turns.1', to: 'b', color: 'blue', straight: true }, t3: { from: 'turns.2', to: 'c', color: 'blue', straight: true } }, hud: [] },
    'lost-login': { show: ['web', 'lb', 'memA', 'memB'], focus: ['web', 'memA', 'memB'], set: { web: { at: [125, 300], title: 'มือถือของฝน', lines: ['กรุณาล็อกอิน', 'อีกครั้ง'], bad: [0, 1] }, lb: { at: [340, 300] } }, wires: { in: true, a1: { from: 'lb', to: 'memA', color: 'slate', dashed: true, label: 'ครั้งแรก', flip: true, labelT: 0.66 }, b1: { from: 'lb', to: 'memB', color: 'rose', label: 'ครั้งนี้', flip: true, labelT: 0.66 } } },
    'shared-memory': { show: ['lb', 'a', 'b', 'redis'], focus: ['a', 'b', 'redis'], set: { lb: { at: [110, 290] }, a: { at: [360, 150] }, b: { at: [360, 440] } }, wires: { toA: true, toB: { flip: true }, ra: { from: 'a', to: 'redis', color: 'teal', flow: 'both' }, rb: { from: 'b', to: 'redis', color: 'teal', flow: 'both' } } },
    'files-and-timers': { show: ['disk', 'mails', 'move'], focus: ['disk', 'mails', 'move'] },
    ready: { show: ['lb', 'a', 'b', 'c'], focus: ['lb', 'a', 'b', 'c'], set: { lb: { at: [150, 290], sub: 'ถาม /ready ทุก 5 วินาที' }, a: { label: 'เครื่อง A' }, b: { fault: true, label: 'เครื่อง B ไม่ตอบ' }, c: { label: 'เครื่อง C' } }, wires: { toA: { label: '200' }, toB: { bad: true, dashed: true }, toC: { label: '200' } } },
    'all-removed': { show: ['lb', 'a', 'b', 'c', 'db'], focus: ['a', 'b', 'c', 'db'], set: { lb: { at: [105, 290] }, a: { at: [350, 100], fault: true, label: 'A ไม่พร้อม' }, b: { at: [350, 290], fault: true, label: 'B ไม่พร้อม' }, c: { at: [350, 480], fault: true, label: 'C ไม่พร้อม' }, db: { sub: 'ช้าชั่วคราว', color: 'amber' } }, wires: { toA: { bad: true, dashed: true }, toB: { bad: true, dashed: true }, toC: { bad: true, dashed: true }, da: { from: 'a', to: 'db', color: 'amber' }, dbb: { from: 'b', to: 'db', color: 'amber' }, dc: { from: 'c', to: 'db', color: 'amber' } } },
    deploy: { show: ['time', 'stop', 'b'], focus: ['time', 'stop', 'b'], set: { b: { at: [610, 430], sub: 'กำลังจะปิด' } } },
    'next-limit': { show: ['b', 'db', 'conns'], focus: ['b', 'db', 'conns'], set: { b: { at: [160, 200], label: '6 เครื่อง', sub: 'เครื่องละ 20 สาย' }, db: { at: [560, 200], fault: true, sub: 'รับได้ 100 สาย' } }, wires: { x: { from: 'b', to: 'db', color: 'rose', label: '120 สาย' } } },
    recap: { like: 'shared-memory', set: { a: { sub: 'ไม่เก็บของ' }, b: { sub: 'ไม่เก็บของ' }, redis: { sub: 'จำไว้ที่กลาง' } } },
  },
});
