import { defineStory } from '@/stage/types';

export default defineStory({
  cast: {
    block: { kind: 'lanes', at: [360, 200], color: 'rose', w: 660, span: 12, lanes: [{ name: 'อ่าน HTML', items: [{ at: 0, len: 2, text: 'อ่าน', tone: 'teal' }, { at: 8, len: 2, text: 'อ่านต่อ', tone: 'teal' }] }, { name: 'สคริปต์', items: [{ at: 2, len: 6, text: 'โหลดและรัน', tone: 'rose' }] }, { name: 'บนจอ', items: [{ at: 0, len: 10, text: 'จอขาว', tone: 'slate' }, { at: 10, len: 2, text: 'เห็น', tone: 'teal' }] }], label: 'สคริปต์อยู่ข้างบน', what: 'เบราว์เซอร์หยุดอ่านหน้า จนกว่าสคริปต์จะรันเสร็จ' },
    defer: { kind: 'lanes', at: [360, 450], color: 'teal', w: 660, span: 12, lanes: [{ name: 'อ่าน HTML', items: [{ at: 0, len: 4, text: 'อ่านจนจบ', tone: 'teal' }] }, { name: 'สคริปต์', items: [{ at: 1, len: 3, text: 'โหลดไปพร้อมกัน', tone: 'slate' }, { at: 4, len: 3, text: 'ค่อยรัน', tone: 'amber' }] }, { name: 'บนจอ', items: [{ at: 0, len: 4, text: 'จอขาว', tone: 'slate' }, { at: 4, len: 8, text: 'เห็นเนื้อหา', tone: 'teal' }] }], label: 'บอกว่ารอได้ (defer)', what: 'หน้าถูกอ่านจนจบก่อน แล้วสคริปต์จึงเริ่มทำงาน' },
    before: { kind: 'screen', at: [180, 220], color: 'amber', w: 230, title: 'ก่อนรูปมา', lines: ['ชาน้ำฝน', 'แก้วละ 45 บาท'], button: 'สั่งเลย', what: 'รูปยังไม่มา และไม่มีใครบอกว่ารูปจะสูงเท่าไร' },
    after: { kind: 'screen', at: [540, 260], color: 'rose', w: 230, title: 'หลังรูปมา', lines: ['ชาน้ำฝน', '[ รูปแก้วชา ]', '[ รูปแก้วชา ]', 'แก้วละ 45 บาท'], bad: [1, 2], button: 'สั่งเลย', what: 'รูปดันทุกอย่างลงไป ปุ่มจึงย้ายที่ใต้นิ้ว' },
    state: { kind: 'card', at: [150, 200], color: 'violet', title: 'ข้อมูลตอนนี้ (state)', lines: ['ตะกร้า: 3 ชิ้น'], hot: [0], w: 230, what: 'ค่าที่บอกว่าตอนนี้แอปอยู่ในสภาพไหน' },
    spots: { kind: 'table', at: [500, 200], color: 'teal', title: 'จุดที่ต้องเปลี่ยนตาม', cols: ['บนหน้าจอ', 'ควรเป็น'], rows: [['เลขบนไอคอน', '3'], ['ยอดรวม', '฿135'], ['ปุ่มจ่ายเงิน', 'กดได้']], w: 300, what: 'ทุกจุดคำนวณมาจากข้อมูลก้อนเดียวกัน' },
    want: { kind: 'table', at: [540, 200], color: 'violet', title: 'หน้าตาใหม่ที่ต้องการ', cols: ['ส่วน', 'ค่า'], rows: [['หัวข้อ', 'ชาน้ำฝน'], ['ราคา', '45 บาท'], ['ตะกร้า', '3 ชิ้น']], hot: [2], w: 270, what: 'ผลจากการคิดหน้าตาใหม่ทั้งหน้าในหน่วยความจำ' },
    had: { kind: 'table', at: [180, 200], color: 'slate', title: 'หน้าตาเดิม', cols: ['ส่วน', 'ค่า'], rows: [['หัวข้อ', 'ชาน้ำฝน'], ['ราคา', '45 บาท'], ['ตะกร้า', '2 ชิ้น']], bad: [2], w: 270, what: 'หน้าตาที่คิดไว้รอบก่อน' },
    patch: { kind: 'card', at: [360, 450], color: 'teal', title: 'แก้ DOM จริงแค่จุดเดียว', lines: ['ตะกร้า: 2 ชิ้น เป็น 3 ชิ้น'], hot: [0], w: 300, what: 'ส่วนที่เหมือนเดิมไม่ถูกแตะ เบราว์เซอร์จึงมีงานน้อย' },
    pipe: {
      kind: 'cells', at: [360, 494], color: 'blue', cellW: 128, cells: ['อ่าน HTML', 'จับคู่สไตล์', 'จัดตำแหน่ง', 'ลงสี', 'ซ้อนชั้น'],
      index: ['Parse', 'Style', 'Layout', 'Paint', 'Composite'], what: 'ขั้นตอนที่เบราว์เซอร์ทำเรียงกัน จากข้อความจนถึงภาพ',
    },
    html: {
      kind: 'code', at: [180, 180], color: 'amber', title: 'HTML ที่ได้รับ', lines: ['<h1>ชาน้ำฝน</h1>', '<p>แก้วละ 45 บาท</p>', '<button>สั่งเลย</button>', '<p class="sold">หมด</p>'],
      what: 'ข้อความธรรมดาที่เซิร์ฟเวอร์ส่งมา ยังไม่มีภาพใดๆ',
    },
    screen: { kind: 'screen', at: [540, 340], color: 'teal', w: 250, title: 'ร้านชา', lines: ['ชาน้ำฝน', 'แก้วละ 45 บาท'], button: 'สั่งเลย', what: 'ภาพที่ผู้ใช้เห็นในเบราว์เซอร์' },
    dom: {
      kind: 'tree', at: [500, 330], color: 'slate', w: 350, label: 'DOM', what: 'โครงสร้างของหน้าเว็บในหน่วยความจำ บอกว่าอะไรอยู่ในอะไร',
      root: { id: 'body', text: 'body', kids: [{ id: 'h1', text: 'h1' }, { id: 'p', text: 'p' }, { id: 'btn', text: 'button' }, { id: 'sold', text: '.sold' }] },
    },
    css: { kind: 'code', at: [165, 340], color: 'violet', title: 'CSS', lines: ['h1 { color: teal }', 'button { width: 120px }', '.sold { display: none }'], what: 'กฎที่บอกว่ากล่องแบบไหนควรหน้าตาอย่างไร' },
    draw: {
      kind: 'tree', at: [520, 350], color: 'teal', w: 290, label: 'กล่องที่ต้องวาด', what: 'เหลือเฉพาะกล่องที่ต้องแสดง พร้อมสไตล์ของแต่ละกล่อง (render tree)',
      root: { id: 'body', text: 'body', kids: [{ id: 'h1', text: 'h1' }, { id: 'p', text: 'p' }, { id: 'btn', text: 'button' }] },
    },
    geo: {
      kind: 'table', at: [180, 200], color: 'violet', title: 'ขนาดและตำแหน่ง (px)', cols: ['กล่อง', 'บน', 'กว้าง', 'สูง'], w: 300,
      rows: [['h1', '0', '360', '40'], ['p', '40', '360', '24'], ['button', '64', '120', '36']], what: 'ผลของขั้นจัดตำแหน่ง ในตัวอย่างนี้ถือว่าไม่มีระยะขอบ',
    },
    page: { kind: 'card', at: [140, 175], color: 'slate', title: 'แผ่นที่ 1', lines: ['หน้าร้านชา'], w: 160, what: 'หน้าเว็บส่วนที่อยู่นิ่ง วาดเก็บไว้หนึ่งแผ่น' },
    menu: { kind: 'card', at: [140, 325], color: 'amber', title: 'แผ่นที่ 2', lines: ['เมนูเลื่อน'], w: 160, what: 'เมนูที่ขยับได้ วาดเก็บไว้คนละแผ่น' },
    stack: { kind: 'gear', at: [340, 250], color: 'blue', label: 'ซ้อนแผ่น', what: 'ส่วนที่นำแผ่นซึ่งวาดเสร็จแล้วมาวางทับกันตามลำดับ (compositor)' },
    cost: {
      kind: 'table', at: [360, 260], color: 'violet', title: 'แก้แล้วต้องทำอะไรใหม่', w: 600, cols: ['แก้อะไร', 'จัดตำแหน่ง', 'ลงสี', 'ซ้อนชั้น'],
      rows: [['left, width, height', 'ทำใหม่', 'ทำใหม่', 'ทำใหม่'], ['color, box-shadow', 'ข้าม', 'ทำใหม่', 'ทำใหม่'], ['transform, opacity', 'ข้าม', 'ข้าม', 'ทำใหม่']], what: 'ยิ่งอยู่แถวล่าง งานที่ต้องทำใหม่ยิ่งน้อย',
    },
    anim: { kind: 'code', at: [180, 200], color: 'violet', title: 'แอนิเมชันของเมนู', w: 300, lines: ['@keyframes slide {', '  from { left: -240px }', '  to { left: 0 }', '}'], what: 'คำสั่งให้เมนูเลื่อนจากนอกจอเข้ามา' },
    frames: {
      kind: 'lanes', at: [360, 440], color: 'blue', w: 660, span: 67,
      lanes: [
        { name: 'รอบของจอ', items: [{ at: 0, len: 16.7, text: 'เฟรม 1' }, { at: 16.7, len: 16.7, text: 'เฟรม 2' }, { at: 33.4, len: 16.7, text: 'เฟรม 3' }, { at: 50.1, len: 16.7, text: 'เฟรม 4' }] },
        { name: 'งานวาด', items: [{ at: 0, len: 22, text: '22 ms เกินรอบ', tone: 'rose' }, { at: 33.4, len: 22, text: '22 ms เกินรอบ', tone: 'rose' }] },
      ],
      what: 'เส้นเวลา แถวบนคือรอบที่จอขอภาพใหม่ แถวล่างคือเวลาที่เบราว์เซอร์ใช้เตรียมภาพ',
    },
    loop: {
      kind: 'code', at: [360, 200], color: 'amber', title: 'ปรับความสูงการ์ด 30 ใบ', lines: ['for (const card of cards) {', '  const h = box.offsetHeight', '  card.style.height = h + "px"', '}'],
      what: 'offsetHeight คือการถามความสูงของกล่อง ณ ตอนนั้น',
    },
    order: { kind: 'cells', at: [360, 410], color: 'blue', cellW: 72, label: 'สิ่งที่เกิดขึ้นกับการ์ด 3 ใบแรก', cells: ['อ่าน', 'เขียน', 'จัดใหม่', 'อ่าน', 'เขียน', 'จัดใหม่', 'อ่าน', 'เขียน', 'จัดใหม่'], bad: [2, 5, 8], what: 'ลำดับงานจริงจากซ้ายไปขวา' },
  },
  wires: {
    run: { from: 'anim', to: 'menu', color: 'rose' },
  },
  steps: {
    'text-to-page': {
      show: ['html', 'screen'], focus: ['html', 'screen'], set: { screen: { at: [540, 400] } },
      wires: { q: { from: 'html', to: 'screen', color: 'teal', label: 'ตรงนี้เกิดอะไรขึ้น', labelT: 0.4 } },
    },
    dom: {
      show: ['html', 'dom', 'pipe'], focus: ['html', 'dom', 'pipe'], set: { pipe: { hot: [0] }, dom: { hot: ['body', 'h1', 'p', 'btn', 'sold'] } },
      wires: { parse: { from: 'html', to: 'dom.body', color: 'teal' } }, hud: [],
    },
    'blocking': {
      show: ['block', 'defer'], focus: ['block', 'defer'],
    },
    style: {
      show: ['dom', 'css', 'draw', 'pipe'], focus: ['css', 'dom', 'draw', 'pipe'],
      set: { pipe: { hot: [1] }, dom: { at: [500, 140], w: 330, bad: ['sold'] }, css: { bad: [2] } },
      wires: { match: { from: 'css', to: 'draw', color: 'violet' }, cut: { from: 'dom', to: 'draw', color: 'slate' } },
      hud: [{ label: 'ใน DOM', value: '5 กล่อง' }, { label: 'ต้องวาด', value: '4 กล่อง', tone: 'good' }],
    },
    layout: {
      show: ['draw', 'geo', 'pipe'], focus: ['draw', 'geo', 'pipe'], set: { pipe: { hot: [2] }, geo: { hot: [0, 1, 2] } },
      wires: { size: { from: 'draw.body', to: 'geo', color: 'violet', label: 'คำนวณ' } },
    },
    'shift': {
      show: ['before', 'after', 'pipe'], focus: ['before', 'after'], set: { pipe: { hot: [2] } },
      wires: { push: { from: 'before', to: 'after', color: 'rose', straight: true } },
    },
    paint: {
      show: ['geo', 'screen', 'pipe'], focus: ['geo', 'screen', 'pipe'], set: { pipe: { hot: [3] }, screen: { hot: [0, 1] } },
      wires: { ink: { from: 'geo', to: 'screen', color: 'teal' } },
    },
    composite: {
      show: ['page', 'menu', 'stack', 'screen', 'pipe'], focus: ['page', 'menu', 'stack', 'screen', 'pipe'],
      set: { pipe: { hot: [4] }, screen: { at: [580, 250], w: 220, lines: ['เมนู | ชาน้ำฝน', 'ชาเย็น | 45 บาท'] } },
      wires: { a: { from: 'page', to: 'stack', color: 'slate' }, b: { from: 'menu', to: 'stack', color: 'amber' }, c: { from: 'stack', to: 'screen', color: 'teal' } },
    },
    cost: { show: ['cost', 'pipe'], focus: ['cost', 'pipe'], set: { cost: { hot: [2], bad: [0] }, pipe: { pointers: { left: 2, color: 3, transform: 4 } } } },
    'slide-left': {
      show: ['anim', 'menu', 'frames'], focus: ['anim', 'menu', 'frames'], set: { anim: { bad: [1, 2] }, menu: { at: [560, 200], w: 200, title: 'เมนูเลื่อน', lines: ['ขยับ แล้วค้าง', 'ขยับ แล้วค้าง'], color: 'rose' } },
      wires: { run: true },
      hud: [{ label: 'มีเวลา', value: '16.7 ms' }, { label: 'ใช้จริง', value: '22 ms', tone: 'bad' }],
    },
    'slide-transform': {
      like: 'slide-left',
      set: {
        anim: { bad: [], hot: [1, 2], lines: ['@keyframes slide {', '  from { transform: translateX(-240px) }', '  to { transform: none }', '}'], at: [220, 200] },
        menu: { at: [590, 200], w: 160, lines: ['เลื่อนต่อเนื่อง', 'ทุกเฟรม'], color: 'emerald' },
        frames: {
          lanes: [
            { name: 'รอบของจอ', items: [{ at: 0, len: 16.7, text: 'เฟรม 1' }, { at: 16.7, len: 16.7, text: 'เฟรม 2' }, { at: 33.4, len: 16.7, text: 'เฟรม 3' }, { at: 50.1, len: 16.7, text: 'เฟรม 4' }] },
            { name: 'งานวาด', items: [0, 16.7, 33.4, 50.1].map((at) => ({ at, len: 3, text: '3', tone: 'emerald' })) },
          ],
        },
      },
      wires: { run: { color: 'emerald' } }, hud: [{ label: 'มีเวลา', value: '16.7 ms' }, { label: 'ใช้จริง', value: '3 ms', tone: 'good' }],
    },
    'read-write': { show: ['loop', 'order'], focus: ['loop', 'order'], set: { loop: { bad: [1, 2] } }, hud: [{ label: 'การ์ด', value: '30 ใบ' }, { label: 'จัดตำแหน่ง', value: '30 รอบ', tone: 'bad' }] },
    batch: {
      show: ['loop', 'order'], focus: ['loop', 'order'],
      set: {
        loop: { color: 'teal', hot: [0], lines: ['const h = box.offsetHeight', 'for (const card of cards) {', '  card.style.height = h + "px"', '}'] },
        order: { cells: ['อ่าน', 'เขียน', 'เขียน', 'เขียน', '…', 'จัดใหม่'], cellW: 104, bad: [], ok: [5], label: 'อ่านครั้งเดียว เขียนครบ แล้วจัดทีเดียว' },
      },
      hud: [{ label: 'การ์ด', value: '30 ใบ' }, { label: 'จัดตำแหน่ง', value: '1 รอบ', tone: 'good' }],
    },
    'from-state': {
      show: ['state', 'spots'], focus: ['state', 'spots'], wires: { f: { from: 'state', to: 'spots', color: 'violet', label: 'คำนวณ' } },
    },
    'diff': {
      show: ['state', 'had', 'want', 'patch'], focus: ['had', 'want', 'patch'], set: { state: { at: [540, 80] }, had: { at: [180, 270] }, want: { at: [540, 270] }, patch: { at: [360, 500] } },
      wires: { s: { from: 'state', to: 'want', color: 'violet' }, a: { from: 'had', to: 'patch', color: 'slate' }, b: { from: 'want', to: 'patch', color: 'violet' } },
    },
    recap: { like: 'cost', show: ['cost', 'pipe', 'order'], focus: ['cost', 'pipe', 'order'], set: { cost: { at: [360, 170] }, order: { at: [360, 330], cells: ['อ่าน', 'เขียน', 'เขียน', 'เขียน', 'จัดใหม่'], cellW: 104, bad: [], ok: [4], label: 'อ่านก่อน แล้วค่อยเขียน' } } },
  },
});
