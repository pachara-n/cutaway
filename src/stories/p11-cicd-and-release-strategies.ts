import { defineStory } from '@/stage/types';

const v1 = { color: 'blue' as const, label: 'v1' };
const v2 = { color: 'teal' as const, label: 'v2' };

export default defineStory({
  cast: {
    site: { kind: 'screen', at: [160, 200], color: 'amber', title: 'เว็บสั่งข้าวกล่อง', lines: ['ข้าวกะเพรา ฿55', 'ปิดปรับปรุงอยู่'], bad: [1], w: 230, what: 'หน้าที่พนักงานในตึกใช้สั่งข้าว' },
    todo: { kind: 'code', at: [530, 200], color: 'slate', title: 'สิ่งที่พิมพ์ทำด้วยมือ', lines: ['ปิด v1', 'คัดลอกไฟล์', 'เปิด v2'], w: 260, what: 'ขั้นตอนที่ทำเองทุกครั้ง พลาดขั้นไหนก็ไม่มีใครตรวจ' },
    noon: { kind: 'lanes', at: [360, 440], color: 'blue', w: 650, span: 30, label: '12:00 ถึง 12:30 น.', lanes: [{ name: 'เว็บ', items: [{ at: 0, len: 9, text: 'v1', tone: 'blue' }, { at: 9, len: 4, text: 'ดับ', tone: 'rose' }, { at: 13, len: 17, text: 'v2', tone: 'teal' }] }, { name: 'ลูกค้า', items: [{ at: 0, len: 9, text: 'สั่งได้', tone: 'emerald' }, { at: 9, len: 4, text: 'เข้าไม่ได้', tone: 'rose' }, { at: 13, len: 17, text: 'จ่ายเงินไม่ได้', tone: 'rose' }] }], what: 'ช่วงเที่ยงของวันที่อัปเดตด้วยมือ' },
    dev: { kind: 'laptop', at: [110, 200], color: 'amber', label: 'พิมพ์ส่งโค้ด', what: 'เครื่องของคนเขียนโค้ด' },
    pipe: { kind: 'table', at: [470, 230], color: 'violet', title: 'เครื่องทำให้เอง', cols: ['ขั้น', 'ผล'], rows: [['1 ติดตั้งไลบรารี', 'ผ่าน'], ['2 ทดสอบ', 'ปุ่มจ่ายเงินไม่ผ่าน'], ['3 สร้างอิมเมจ', 'ยังไม่ทำ'], ['4 ส่งไปเครื่องทดลอง', 'ยังไม่ทำ']], w: 390, bad: [1], dim: [2, 3], what: 'รายการที่ทำเรียงกัน ขั้นไหนไม่ผ่านก็หยุดตรงนั้น' },
    img: { kind: 'box', at: [500, 480], color: 'teal', label: 'อิมเมจ lunch:42', what: 'แอปที่แพ็กเสร็จแล้ว พร้อมรัน' },
    stage: { kind: 'server', at: [350, 190], color: 'blue', label: 'เครื่องทดลอง', what: 'หน้าตาเหมือนเครื่องจริง แต่ไม่มีลูกค้า' },
    prod: { kind: 'server', at: [350, 450], color: 'blue', label: 'เครื่องจริง', what: 'เครื่องที่ลูกค้าใช้' },
    envA: { kind: 'card', at: [570, 190], color: 'slate', title: 'ค่าตั้ง', lines: ['DB = ข้อมูลทดลอง'], w: 210, what: 'ค่าที่ต่างกันในแต่ละที่ ไม่ได้ฝังไว้ในอิมเมจ' },
    envB: { kind: 'card', at: [570, 450], color: 'slate', title: 'ค่าตั้ง', lines: ['DB = ข้อมูลจริง'], w: 210, what: 'ค่าของเครื่องจริง' },
    lb: { kind: 'gear', at: [360, 150], color: 'amber', label: 'ตัวกระจายคำขอ', what: 'รับลูกค้าทุกคน แล้วเลือกว่าจะส่งไปเครื่องไหน' },
    s1: { kind: 'server', at: [105, 440], ...v1, what: 'เครื่องที่ 1' },
    s2: { kind: 'server', at: [275, 440], ...v1, what: 'เครื่องที่ 2' },
    s3: { kind: 'server', at: [445, 440], ...v1, what: 'เครื่องที่ 3' },
    s4: { kind: 'server', at: [615, 440], ...v1, what: 'เครื่องที่ 4' },
    check: { kind: 'card', at: [550, 290], color: 'violet', title: 'ระบบถามเครื่องที่ 2', lines: ['GET /ready', 'ตอบ 503 ยังไม่พร้อม', 'ถามซ้ำจนกว่าจะได้ 200'], bad: [1], w: 250, what: 'ระบบถามซ้ำเป็นระยะ จนกว่าจะได้คำตอบ 200' },
    old: { kind: 'code', at: [185, 170], color: 'blue', title: 'โค้ด v1', lines: ['SELECT name', 'FROM customers'], w: 270, what: 'เวอร์ชันเดิมที่ยังรับลูกค้าอยู่ รู้จักแค่ name' },
    next: { kind: 'code', at: [535, 170], color: 'teal', title: 'โค้ด v2', lines: ['SELECT full_name', 'FROM customers'], w: 270, what: 'เวอร์ชันใหม่ที่กำลังทยอยขึ้น' },
    table: { kind: 'table', at: [360, 440], color: 'violet', title: 'ตาราง customers', cols: ['id', 'full_name'], rows: [['1', 'อร ใจดี'], ['2', 'ต้น มีสุข'], ['3', 'แพร แสงทอง']], w: 460, what: 'ตารางเดียวที่ทุกเวอร์ชันใช้ร่วมกัน' },
    blue: { kind: 'cells', at: [185, 420], color: 'blue', cells: ['v1', 'v1', 'v1', 'v1'], cellW: 70, label: 'ชุดเดิม (blue)', what: 'ยังเปิดรอไว้ เผื่อต้องสลับกลับ' },
    green: { kind: 'cells', at: [535, 420], color: 'teal', cells: ['v2', 'v2', 'v2', 'v2'], cellW: 70, label: 'ชุดใหม่ (green)', what: 'ชุดที่เตรียมและลองไว้ก่อนย้ายลูกค้ามา' },
    errors: { kind: 'bars', at: [360, 520], color: 'rose', w: 600, max: 10, title: 'คำขอที่ผิดพลาด', bars: [{ label: 'v1', value: 0.2, text: '0.2%', tone: 'blue' }, { label: 'v2', value: 8, text: '8%', tone: 'rose' }], what: 'เทียบสองเวอร์ชันในช่วงเวลาเดียวกัน' },
    compare: { kind: 'table', at: [360, 440], color: 'violet', title: 'เทียบสามวิธี', cols: ['วิธี', 'เครื่องเพิ่ม', 'ถอยกลับ', 'ถ้ามีบั๊ก'], rows: [['Rolling', 'น้อย', 'ทีละเครื่อง', 'คนเจอเพิ่มเรื่อยๆ'], ['Blue-green', '2 เท่า', 'เร็ว', 'ทุกคนเจอ'], ['Canary', 'น้อย', 'เร็ว', 'ส่วนน้อยเจอ']], w: 660, what: 'ไม่มีวิธีที่ดีที่สุดเสมอ เลือกตามเครื่องที่มีและความเสี่ยงที่รับได้' },
  },
  wires: {
    w1: { from: 'lb', to: 's1', color: 'amber' },
    w2: { from: 'lb', to: 's2', color: 'amber' },
    w3: { from: 'lb', to: 's3', color: 'amber' },
    w4: { from: 'lb', to: 's4', color: 'amber' },
    q1: { from: 'old', to: 'table', color: 'blue' },
    q2: { from: 'next', to: 'table', color: 'teal' },
    toBlue: { from: 'lb', to: 'blue', color: 'blue' },
    toGreen: { from: 'lb', to: 'green', color: 'amber' },
  },
  steps: {
    'by-hand': { show: ['site', 'todo', 'noon'], focus: ['site', 'todo', 'noon'], hud: [{ label: 'เว็บดับ', value: '4 นาที', tone: 'bad' }] },
    pipeline: { show: ['dev', 'pipe', 'img'], focus: ['dev', 'pipe'], set: { img: { sub: 'ยังไม่ถูกสร้าง', color: 'slate' } }, wires: { push: { from: 'dev', to: 'pipe', color: 'amber' }, make: { from: 'pipe', to: 'img', color: 'slate', dashed: true, flow: 'none' } } },
    'build-once': {
      show: ['img', 'stage', 'prod', 'envA', 'envB'], focus: ['img', 'stage', 'prod', 'envA', 'envB'], set: { img: { at: [110, 320] } },
      wires: { a: { from: 'img', to: 'stage', color: 'teal', label: '1 ลองก่อน', straight: true }, b: { from: 'img', to: 'prod', color: 'teal', label: '2 ใช้จริง', straight: true }, c: { from: 'envA', to: 'stage', color: 'slate' }, d: { from: 'envB', to: 'prod', color: 'slate' } },
    },
    rolling: {
      show: ['lb', 's1', 's2', 's3', 's4'], focus: ['lb', 's1', 's2', 's3', 's4'], set: { s1: v2, s2: { color: 'slate', label: 'กำลังสลับ' } },
      wires: { w1: true, w3: true, w4: true }, hud: [{ label: 'รับลูกค้าอยู่', value: '3 จาก 4', tone: 'good' }],
    },
    ready: {
      show: ['lb', 's1', 's2', 'check'], focus: ['lb', 's1', 's2', 'check'], set: { lb: { at: [190, 150] }, s1: { ...v2, sub: 'พร้อมแล้ว' }, s2: { color: 'teal', label: 'v2', sub: 'เพิ่งเปิด' } },
      wires: { w1: true, probe: { from: 'check', to: 's2', color: 'violet', dashed: true } },
    },
    rename: {
      show: ['old', 'next', 'table'], focus: ['old', 'next', 'table'], set: { old: { fault: true, bad: [0], label: 'ไม่มีคอลัมน์ name' }, table: { hot: [] } }, wires: { q1: { bad: true, label: 'หาไม่เจอ' }, q2: { label: 'เจอ' } },
    },
    expand: { show: ['old', 'table'], focus: ['old', 'table'], set: { old: { hot: [0] }, table: { cols: ['id', 'name', 'full_name'], rows: [['1', 'อร ใจดี', '(ว่าง)'], ['2', 'ต้น มีสุข', '(ว่าง)'], ['3', 'แพร แสงทอง', '(ว่าง)']], w: 540 } }, wires: { q1: { label: 'ยังอ่านได้' } }, hud: [] },
    move: {
      show: ['old', 'next', 'table'], focus: ['next', 'table'],
      set: { next: { title: 'โค้ด v2', lines: ['เขียน name', 'เขียน full_name', 'อ่าน name'], hot: [0, 1] }, table: { cols: ['id', 'name', 'full_name'], rows: [['1', 'อร ใจดี', 'อร ใจดี'], ['2', 'ต้น มีสุข', 'ต้น มีสุข'], ['3', 'แพร แสงทอง', 'แพร แสงทอง'], ['4', 'บีม วงศ์ดี', 'บีม วงศ์ดี']], hot: [3], w: 540 }, old: { color: 'slate', label: 'ทยอยเลิกใช้' } },
      wires: { q2: { label: 'เขียนสองที่' } },
    },
    contract: {
      show: ['next', 'table'], focus: ['next', 'table'],
      set: { next: { title: 'โค้ด v3', lines: ['เขียน full_name', 'อ่าน full_name'], hot: [0, 1] }, table: { rows: [['1', 'อร ใจดี'], ['2', 'ต้น มีสุข'], ['3', 'แพร แสงทอง'], ['4', 'บีม วงศ์ดี']], label: 'ไม่มีคอลัมน์ name แล้ว' } }, wires: { q2: true },
    },
    'blue-green': {
      show: ['lb', 'blue', 'green'], focus: ['lb', 'blue', 'green'], set: { blue: { dim: [0, 1, 2, 3], sub: 'เปิดรอไว้' }, green: { sub: 'ลูกค้าอยู่ที่นี่' } },
      wires: { toGreen: { label: 'ลูกค้าทุกคน', labelT: 0.35 }, toBlue: { dashed: true, flow: 'none', label: 'สลับกลับได้', labelT: 0.75, color: 'slate' } }, hud: [{ label: 'เครื่องที่ใช้', value: '8 (2 เท่า)', tone: 'warn' }],
    },
    canary: {
      show: ['lb', 'blue', 'green', 'errors'], focus: ['lb', 'blue', 'green', 'errors'], set: { blue: { at: [185, 340], label: 'เวอร์ชันเดิม' }, green: { at: [560, 340], cells: ['v2'], label: 'เวอร์ชันใหม่' } },
      wires: { toBlue: { label: '95%' }, toGreen: { label: '5%' } }, hud: [{ label: 'v2 ผิดพลาด', value: '8%', tone: 'bad' }],
    },
    recap: { show: ['lb', 'compare'], focus: ['compare'], wires: { x: { from: 'lb', to: 'compare', color: 'amber', flow: 'none' } } },
  },
});
