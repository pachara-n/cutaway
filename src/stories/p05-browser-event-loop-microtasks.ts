import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    clash: { kind: 'table', at: [360, 440], color: 'violet', w: 560, title: 'ถ้ามีคนงานสองคนแก้หน้าเดียวกัน', cols: ['จังหวะ', 'คนที่ 1', 'คนที่ 2'], rows: [['1', 'กำลังลบกล่องราคา', 'กำลังใส่สีกล่องราคา'], ['2', 'ลบเสร็จ', 'กล่องหายไปไหนแล้ว']], bad: [1], what: 'เหตุการณ์ที่ต้องคอยกัน ถ้าให้หลายคนแก้ DOM พร้อมกัน' },
    helper: { kind: 'gear', at: [580, 180], color: 'teal', label: 'ส่วนอื่นของเบราว์เซอร์', what: 'ส่วนที่รอเน็ตและนับเวลา ไม่ได้ใช้เธรดหลัก' },
    waitLane: { kind: 'lanes', at: [360, 430], color: 'blue', w: 660, span: 12, lanes: [{ name: 'เธรดหลัก', items: [{ at: 0, len: 2, text: 'สั่ง fetch', tone: 'amber' }, { at: 3, len: 2, text: 'ตอบคลิก', tone: 'blue' }, { at: 10, len: 2, text: 'ใช้ข้อมูล', tone: 'amber' }] }, { name: 'เบราว์เซอร์', items: [{ at: 2, len: 8, text: 'รอเน็ตอยู่ข้างหลัง', tone: 'teal' }] }], what: 'ช่วงรอไม่กินเธรดหลัก หน้าเว็บจึงยังตอบสนอง' },
    race: { kind: 'lanes', at: [360, 180], color: 'rose', w: 660, span: 12, lanes: [{ name: 'ค้น "ชา"', items: [{ at: 0, len: 10, text: 'เซิร์ฟเวอร์ตอบช้า', tone: 'rose' }] }, { name: 'ค้น "ชานม"', items: [{ at: 3, len: 4, text: 'ตอบก่อน', tone: 'teal' }] }], what: 'คำขอที่ส่งก่อน ไม่จำเป็นต้องได้คำตอบก่อน' },
    wrong: { kind: 'screen', at: [190, 440], color: 'rose', w: 240, title: 'ช่องค้นหา', lines: ['ค้นหา: ชานม', 'ผลลัพธ์ของ: ชา'], bad: [1], what: 'คำตอบเก่ามาถึงทีหลัง แล้วทับผลที่ถูกต้อง' },
    guard: { kind: 'card', at: [530, 440], color: 'teal', title: 'ก่อนนำคำตอบไปใช้', lines: ['คำตอบนี้ของคำค้นไหน', 'ยังเป็นคำล่าสุดไหม', 'ถ้าไม่ใช่ ทิ้งไป'], hot: [1], w: 270, what: 'ตรวจว่าคำตอบยังเกี่ยวกับสิ่งที่ผู้ใช้ดูอยู่' },
    code: { kind: 'code', at: [195, 180], color: 'slate', title: 'สคริปต์', w: 330, lines: ['print("A")', 'setTimeout(printB, 0)', 'Promise.resolve().then(printC)', 'print("D")'], what: 'โค้ดที่กำลังรัน บรรทัดที่สว่างคือบรรทัดที่ทำอยู่' },
    out: { kind: 'card', at: [580, 180], color: 'teal', title: 'คอนโซล', lines: ['A', '', '', ''], w: 170, what: 'สิ่งที่ถูกพิมพ์ออกมาแล้ว เรียงจากบนลงล่าง' },
    tasks: { kind: 'cells', at: [190, 420], color: 'amber', cellW: 92, cells: ['', '', ''], label: 'คิวงาน', sub: 'task queue', what: 'งานที่รอให้เธรดหลักหยิบไปทำทีละชิ้น เช่น คลิก และ setTimeout' },
    micro: { kind: 'cells', at: [530, 420], color: 'violet', cellW: 92, cells: ['', '', ''], label: 'คิวด่วน', sub: 'microtask queue', what: 'งานสั้นที่ต้องทำให้หมดก่อนเริ่มงานชิ้นถัดไป เช่น ฟังก์ชันใน .then' },
    main: {
      kind: 'lanes', at: [360, 410], color: 'blue', w: 660, span: 12, label: 'เธรดหลักทำทีละอย่าง',
      lanes: [{ name: 'เธรดหลัก', items: [{ at: 0, len: 5, text: 'รันสคริปต์', tone: 'slate' }, { at: 5, len: 3, text: 'ตอบคลิก', tone: 'amber' }, { at: 8, len: 3, text: 'วาดจอ', tone: 'teal' }] }, { name: 'ผู้ใช้', items: [{ at: 2, len: 3, text: 'คลิกแล้วรอ', tone: 'rose' }] }],
      what: 'เส้นเวลาของคนงานคนเดียวที่ดูแลหน้าเว็บ',
    },
    ring: { kind: 'cells', at: [360, 210], color: 'blue', cellW: 200, cells: ['ทำงาน 1 ชิ้น', 'ทำคิวด่วนจนหมด', 'วาดจอ ถ้าถึงรอบ'], index: ['1', '2', '3'], badge: 'ครบ 3 ข้อแล้ววนกลับไปข้อ 1', badgeTone: 'blue', what: 'วงรอบที่เบราว์เซอร์ทำซ้ำไปเรื่อยๆ ตลอดที่เปิดหน้าเว็บ (Event Loop)' },
    screen: { kind: 'screen', at: [560, 420], color: 'teal', w: 180, title: 'หน้าเว็บ', lines: ['ภาพล่าสุด'], what: 'ภาพที่ผู้ใช้เห็น เปลี่ยนเฉพาะตอนที่เบราว์เซอร์ได้วาด' },
    frame: {
      kind: 'lanes', at: [360, 400], color: 'blue', w: 670, span: 30, cursor: 16.7,
      lanes: [
        { name: 'งาน', items: [{ at: 0, len: 4, text: 'คลิก', tone: 'amber' }, { at: 6.5, len: 5, text: 'setTimeout', tone: 'amber' }, { at: 24, len: 5, text: 'setTimeout', tone: 'amber' }] },
        { name: 'คิวด่วน', items: [{ at: 4, len: 2.5, text: '.then', tone: 'violet' }, { at: 11.5, len: 2.5, text: '.then', tone: 'violet' }] },
        { name: 'จอ', items: [{ at: 16.7, len: 2.8, text: 'rAF', tone: 'blue' }, { at: 19.5, len: 4, text: 'วาดจอ', tone: 'teal' }] },
      ],
      label: 'เส้นตั้งคือรอบของจอที่ 16.7 ms', what: 'เส้นเวลาหนึ่งช่วง มีงานจบไปสองชิ้นก่อนถึงรอบของจอ',
    },
    rafCode: { kind: 'code', at: [250, 180], color: 'slate', title: 'ตอนคลิก', lines: ['requestAnimationFrame(moveBox)', 'setTimeout(save, 0)'], what: 'ฝากงานสองแบบ แบบแรกผูกกับการวาดจอ แบบที่สองเข้าคิวงาน' },
    again: { kind: 'code', at: [165, 390], color: 'rose', title: 'ฝากตัวเองซ้ำ', lines: ['function again() {', '  queueMicrotask(again)', '}', 'again()'], bad: [1], what: 'ทุกครั้งที่รัน ฟังก์ชันนี้เพิ่มตัวเองเข้าคิวด่วนอีกหนึ่งรายการ' },
    report: { kind: 'code', at: [200, 190], color: 'slate', title: 'ตอนกดปุ่มสร้างรายงาน', w: 320, lines: ['showSpinner()', 'await Promise.resolve()', 'buildReport() // 200 ms'], what: 'โค้ดที่อยากให้ตัวหมุนขึ้นก่อนเริ่มงานหนัก' },
    time: {
      kind: 'lanes', at: [360, 420], color: 'blue', w: 670, span: 260,
      lanes: [{ name: 'เธรดหลัก', items: [{ at: 0, len: 200, text: 'สร้างรายงาน 200 ms', tone: 'rose' }] }, { name: 'วาดจอ', items: [{ at: 203, len: 40, text: 'วาด', tone: 'teal' }] }],
      what: 'เส้นเวลาหลังผู้ใช้กดปุ่ม',
    },
  },
  steps: {
    guess: {
      show: ['code', 'out'], focus: ['code', 'out'], set: { out: { lines: ['A', 'D', 'C', 'B'], hot: [1, 2, 3], at: [580, 380] } },
      wires: { run: { from: 'code', to: 'out', color: 'teal', label: 'รันแล้วได้' } },
    },
    'one-worker': { show: ['code', 'out', 'main'], focus: ['main'], set: { code: { hot: [0] } } },
    'why-one': {
      show: ['main', 'clash'], focus: ['main', 'clash'], set: { main: { at: [360, 180] } },
    },
    'task-queue': {
      show: ['code', 'out', 'tasks', 'micro'], focus: ['code', 'tasks'], set: { code: { hot: [1] }, tasks: { cells: ['printB', '', ''], hot: [0] } },
      wires: { put: { from: 'code', to: 'tasks.0', color: 'amber', label: 'ฝากไว้' } }, hud: [{ label: 'คิวงาน', value: '1' }, { label: 'คิวด่วน', value: '0' }],
    },
    'micro-queue': {
      show: ['code', 'out', 'tasks', 'micro'], focus: ['code', 'micro'], set: { code: { hot: [2] }, tasks: { cells: ['printB', '', ''] }, micro: { cells: ['printC', '', ''], hot: [0] } },
      wires: { put: { from: 'code.2', to: 'micro.0', color: 'violet', label: 'ฝากไว้' } }, hud: [{ label: 'คิวงาน', value: '1' }, { label: 'คิวด่วน', value: '1' }],
    },
    drain: {
      show: ['code', 'out', 'tasks', 'micro'], focus: ['micro', 'out'], set: { code: { hot: [3] }, tasks: { cells: ['printB', '', ''] }, micro: { cells: ['printC', '', ''], ok: [0] }, out: { lines: ['A', 'D', 'C', ''], hot: [2] } },
      wires: { run: { from: 'micro.0', to: 'out', color: 'teal', label: 'รันก่อน' } }, hud: [{ label: 'คิวงาน', value: '1' }, { label: 'คิวด่วน', value: 'กำลังทำ', tone: 'warn' }],
    },
    'next-task': {
      show: ['code', 'out', 'tasks', 'micro'], focus: ['tasks', 'out'], set: { code: { title: 'สคริปต์ (จบแล้ว)' }, tasks: { cells: ['printB', '', ''], ok: [0] }, out: { lines: ['A', 'D', 'C', 'B'], hot: [3] } },
      wires: { run: { from: 'tasks.2', to: 'out', straight: true, color: 'teal', label: 'ถึงตา B' } }, hud: [{ label: 'คิวงาน', value: 'กำลังทำ', tone: 'warn' }, { label: 'คิวด่วน', value: '0', tone: 'good' }],
    },
    loop: {
      show: ['ring', 'tasks', 'micro', 'screen'], focus: ['ring', 'tasks', 'micro', 'screen'],
      set: { tasks: { at: [150, 420], cellW: 84, cells: ['คลิก', 'timer'] }, micro: { at: [355, 420], cellW: 84, cells: ['.then', '.then'] }, ring: { hot: [0, 1] } },
      wires: {
        a: { from: 'tasks', to: 'ring.0', color: 'amber', label: 'หยิบ 1' }, b: { from: 'micro', to: 'ring.1', color: 'violet', label: 'หยิบหมด' }, c: { from: 'ring.2', to: 'screen', color: 'teal', label: 'บางรอบ', dashed: true },
      },
    },
    'who-waits': {
      show: ['code', 'helper', 'waitLane'], focus: ['code', 'helper', 'waitLane'],
      set: { code: { title: 'ขอเมนูชา', lines: ['const r = await fetch("/menu")', 'show(r)'], hot: [0] }, helper: { at: [590, 180] } },
      wires: { put: { from: 'code', to: 'helper', color: 'teal', label: 'ฝากรอ' } }, hud: [],
    },
    raf: { show: ['rafCode', 'frame', 'screen'], focus: ['rafCode', 'frame', 'screen'], set: { rafCode: { hot: [0] }, screen: { at: [580, 180] } }, hud: [] },
    starve: {
      show: ['ring', 'again', 'micro', 'tasks'], focus: ['ring', 'again', 'micro', 'tasks'],
      set: { ring: { at: [360, 170], bad: [1], dim: [0, 2], badge: 'ติดอยู่ที่ข้อ 2', badgeTone: 'rose' }, micro: { at: [530, 389], cells: ['again', 'again', 'again'], bad: [0, 1, 2], label: 'คิวด่วนไม่เคยว่าง', sub: '' }, tasks: { at: [530, 510], cells: ['คลิก', 'คลิก', ''], label: 'คิวงานได้แต่รอ', sub: '' } },
      wires: { add: { from: 'again.1', to: 'micro', color: 'rose', label: 'เติม' } }, hud: [{ label: 'จอได้วาด', value: '0 ครั้ง', tone: 'bad' }],
    },
    'long-task': {
      show: ['report', 'screen', 'time'], focus: ['report', 'screen', 'time'], set: { report: { bad: [2] }, screen: { at: [570, 190], color: 'rose', lines: ['รายงาน', '(จอนิ่ง)'], button: 'สร้างรายงาน' } },
      hud: [{ label: 'จอค้าง', value: '200 ms', tone: 'bad' }],
    },
    split: {
      show: ['report', 'screen', 'time'], focus: ['report', 'screen', 'time'],
      set: {
        report: { hot: [2], lines: ['showSpinner()', 'for (const part of parts) {', '  await nextTask()', '  build(part) // 25 ms', '}'] },
        screen: { at: [570, 190], lines: ['รายงาน', 'กำลังสร้าง…'], button: 'ยกเลิก' },
        time: { lanes: [{ name: 'เธรดหลัก', items: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ at: 6 + i * 31, len: 25, text: String(i + 1), tone: 'blue' })) }, { name: 'วาดจอ', items: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ at: i * 31, len: 6, text: '', tone: 'teal' })) }] },
      },
      hud: [{ label: 'ค้างนานสุด', value: '25 ms', tone: 'good' }],
    },
    'stale': {
      show: ['race', 'wrong', 'guard'], focus: ['race', 'wrong', 'guard'], hud: [],
    },
    recap: { like: 'loop' },
  },
});
