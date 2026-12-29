import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    photo: { kind: 'table', at: [510, 180], color: 'blue', title: 'โปรเซส: แต่งรูป', w: 290, cols: ['หน่วยความจำ', 'ค่า'], rows: [['รูปที่เปิดอยู่', '100 ใบ'], ['ความสว่าง', '60']], what: 'โปรแกรมแต่งรูปที่กำลังรัน พร้อมหน่วยความจำของมัน' },
    music: { kind: 'table', at: [510, 440], color: 'teal', title: 'โปรเซส: เล่นเพลง', w: 290, cols: ['หน่วยความจำ', 'ค่า'], rows: [['เพลงที่เล่น', 'เพลงที่ 7'], ['ระดับเสียง', '45']], what: 'เครื่องเล่นเพลง มีหน่วยความจำแยกจากโปรแกรมแต่งรูป' },
    pc: { kind: 'laptop', at: [130, 310], color: 'slate', label: 'เครื่องเดียวกัน', what: 'คอมพิวเตอร์เครื่องเดียวที่รันสองโปรแกรม' },
    t1: { kind: 'card', at: [150, 200], color: 'amber', title: 'เธรด 1 · สแตก', w: 190, lines: ['ดูแลหน้าจอ'], what: 'เธรดแรก ทำงานตามคำสั่งทีละบรรทัด และมีสแตกของตัวเอง' },
    t2: { kind: 'card', at: [150, 440], color: 'violet', title: 'เธรด 2 · สแตก', w: 190, lines: ['ย่อรูปใบที่ 12'], what: 'เธรดที่สองในโปรเซสเดียวกัน มีสแตกแยกจากเธรดแรก' },
    time: { kind: 'lanes', at: [360, 400], color: 'blue', w: 660, span: 12, lanes: [{ name: 'เธรด 1', items: [{ at: 0, len: 9, text: 'ย่อรูป 100 ใบ', tone: 'violet' }, { at: 9, len: 2, text: 'รับปุ่ม', tone: 'amber' }] }], label: 'เวลาเดินจากซ้ายไปขวา', what: 'เส้นเวลา แต่ละแถวทำได้ทีละอย่าง' },
    app: { kind: 'screen', at: [200, 180], color: 'slate', title: 'แต่งรูป', w: 230, lines: ['กำลังย่อรูป 12/100', 'ปุ่มกดไม่ติด'], button: 'ยกเลิก', bad: [1], what: 'หน้าจอที่ผู้ใช้เห็น' },
    queue: { kind: 'cells', at: [420, 130], color: 'slate', cellW: 100, cells: ['เธรด 5', 'เธรด 6', 'เธรด 7', 'เธรด 8'], label: 'รอแกนว่าง', what: 'เธรดที่พร้อมทำงาน แต่ยังไม่มีแกนให้ใช้' },
    speed: { kind: 'bars', at: [360, 330], color: 'teal', w: 620, title: 'เวลาย่อรูปทั้งชุดบนเครื่อง 4 แกน (ตัวอย่าง)', max: 44, bars: [{ label: '1 เธรด', value: 40, text: '40 วิ', tone: 'slate' }, { label: '2 เธรด', value: 20, text: '20 วิ', tone: 'slate' }, { label: '4 เธรด', value: 10, text: '10 วิ', tone: 'emerald' }, { label: '8 เธรด', value: 10.4, text: 'ราว 10 วิ', tone: 'amber' }, { label: '200 เธรด', value: 11, text: '10 วิขึ้นไป', tone: 'rose' }], what: 'เวลาในกรณีที่แบ่งงานได้เท่ากันทุกเธรด ตัวเลขเป็นตัวอย่าง' },
    tabA: { kind: 'screen', at: [170, 180], color: 'rose', title: 'แท็บ 1', w: 220, lines: ['หน้าเว็บไม่ตอบสนอง'], bad: [0], what: 'แท็บที่ค้าง' },
    tabB: { kind: 'screen', at: [170, 420], color: 'teal', title: 'แท็บ 2', w: 220, lines: ['ยังเลื่อนอ่านได้'], hot: [0], what: 'แท็บของอีกเว็บ อยู่คนละโปรเซส' },
  },
  wires: {
    runA: { from: 'pc', to: 'photo', color: 'blue' },
    runB: { from: 'pc', to: 'music', color: 'teal' },
    use1: { from: 't1', to: 'photo.0', color: 'amber' },
    use2: { from: 't2', to: 'photo.1', color: 'violet' },
  },
  steps: {
    'one-dies': { show: ['pc', 'photo', 'music'], focus: ['photo', 'music'], set: { photo: { fault: true, badge: 'ปิดไปแล้ว', badgeTone: 'rose' }, music: { badge: 'ยังเล่นอยู่', badgeTone: 'emerald' } }, wires: { runA: { bad: true }, runB: true } },
    walls: {
      show: ['photo', 'music'], set: { photo: { at: [200, 180], bad: [1], rows: [['รูปที่เปิดอยู่', '100 ใบ'], ['ความสว่าง', '???']], label: 'พื้นที่ของแต่งรูป' }, music: { at: [510, 420], hot: [0, 1], label: 'พื้นที่ของเครื่องเล่นเพลง' } },
      wires: { block: { from: 'photo', to: 'music', color: 'rose', bad: true, label: 'เข้าไปแก้ไม่ได้' } },
    },
    'one-worker': { show: ['app', 'time'], set: { time: { cursor: 3 } }, hud: [] },
    'two-workers': {
      show: ['app', 't2', 'time'], focus: ['app', 't2', 'time'],
      set: {
        t2: { at: [540, 190], badge: 'เพิ่มเข้ามา', badgeTone: 'violet' },
        app: { lines: ['กำลังย่อรูป 12/100', 'ปุ่มกดได้'], bad: [], hot: [1] },
        time: { cursor: 3, lanes: [{ name: 'เธรด 1', items: [{ at: 1, len: 2, text: 'รับปุ่ม', tone: 'amber' }, { at: 5, len: 2, text: 'รับปุ่ม', tone: 'amber' }, { at: 9, len: 2, text: 'รับปุ่ม', tone: 'amber' }] }, { name: 'เธรด 2', items: [{ at: 0, len: 9, text: 'ย่อรูป 100 ใบ', tone: 'violet' }] }] },
      },
    },
    share: { show: ['t1', 't2', 'photo'], focus: ['t1', 't2', 'photo'], set: { photo: { at: [530, 320], title: 'ฮีปที่ใช้ร่วมกัน', hot: [0, 1] } }, wires: { use1: true, use2: true } },
    risk: {
      show: ['t1', 't2', 'photo'], focus: ['t1', 't2', 'photo'],
      set: { photo: { at: [530, 320], title: 'ฮีปที่ใช้ร่วมกัน', bad: [1], badge: 'ปิดทั้งโปรเซส', badgeTone: 'rose', rows: [['รูปที่เปิดอยู่', '100 ใบ'], ['ความสว่าง', '???']] }, t2: { fault: true, lines: ['เขียนผิดที่'] }, t1: { fault: true, lines: ['หายไปด้วย'] } },
      wires: { use1: { bad: true }, use2: { color: 'rose' } },
    },
    cores: {
      show: ['queue', 'time'],
      set: { time: { at: [360, 380], lanes: [1, 2, 3, 4].map((n) => ({ name: `แกน ${n}`, items: [{ at: 0, len: 12, text: `เธรด ${n}`, tone: 'teal' as const }] })) } },
      hud: [],
    },
    switching: {
      show: ['queue', 'time'],
      set: { queue: { label: 'รอรอบถัดไป' }, time: { at: [360, 380], lanes: [1, 2, 3, 4].map((n) => ({ name: `แกน ${n}`, items: [0, 3, 6, 9].map((at, i) => ({ at, len: 2.8, text: `เธรด ${i % 2 ? n + 4 : n}`, tone: (i % 2 ? 'amber' : 'teal') as 'amber' | 'teal' })) })), cursor: 2.9 } },
      hud: [{ label: 'เธรด', value: '8' }, { label: 'แกน', value: '4' }],
    },
    'too-many': { show: ['queue', 'speed'], set: { queue: { at: [360, 130], cells: ['5', '6', '7', '…', '200'], label: 'เธรดที่เกินมายังต้องรอแกนอยู่ดี' }, speed: { at: [360, 380] } } },
    waiting: {
      show: ['time'],
      set: { time: { at: [360, 310], label: 'สีเทาคือช่วงรอ ไม่ได้ใช้แกน', lanes: [
        { name: 'แกน 1', items: [{ at: 0, len: 1.5, text: '1', tone: 'teal' }, { at: 1.5, len: 1.5, text: '2', tone: 'amber' }, { at: 3, len: 1.5, text: '3', tone: 'violet' }, { at: 7.5, len: 1.5, text: '1', tone: 'teal' }, { at: 9, len: 1.5, text: '2', tone: 'amber' }, { at: 10.5, len: 1.5, text: '3', tone: 'violet' }] },
        { name: 'เธรด 1', items: [{ at: 0, len: 1.5, text: 'คิด', tone: 'teal' }, { at: 1.5, len: 6, text: 'รอฐานข้อมูล', tone: 'slate' }, { at: 7.5, len: 1.5, text: 'คิด', tone: 'teal' }] },
        { name: 'เธรด 2', items: [{ at: 1.5, len: 1.5, text: 'คิด', tone: 'amber' }, { at: 3, len: 6, text: 'รอฐานข้อมูล', tone: 'slate' }, { at: 9, len: 1.5, text: 'คิด', tone: 'amber' }] },
        { name: 'เธรด 3', items: [{ at: 3, len: 1.5, text: 'คิด', tone: 'violet' }, { at: 4.5, len: 6, text: 'รอฐานข้อมูล', tone: 'slate' }, { at: 10.5, len: 1.5, text: 'คิด', tone: 'violet' }] },
      ] } },
    },
    browser: {
      show: ['tabA', 'tabB', 'photo', 'music'], focus: ['tabA', 'tabB', 'photo', 'music'],
      set: { photo: { title: 'โปรเซส A', rows: [['หน้าเว็บ 1', 'ค้างอยู่']], bad: [0], fault: true }, music: { at: [510, 420], title: 'โปรเซส B', rows: [['หน้าเว็บ 2', 'ปกติ']], hot: [0] } },
      wires: { a: { from: 'tabA', to: 'photo', color: 'rose' }, b: { from: 'tabB', to: 'music', color: 'teal' } },
    },
    recap: {
      show: ['photo', 'music', 't1', 't2'], focus: ['photo', 'music', 't1', 't2'],
      set: { t1: { at: [150, 110] }, t2: { at: [150, 260], lines: ['ย่อรูป'] }, photo: { at: [510, 185] }, music: { at: [510, 460], label: 'แยกพื้นที่จากโปรเซสบน' } },
      wires: { use1: true, use2: true },
    },
  },
});
