import { defineStory } from '@/stage/types';

const slow = ['FROM node:26-slim', 'WORKDIR /app', 'COPY . .', 'RUN npm ci', 'CMD ["node", "server.js"]'];
const fast = ['FROM node:26-slim', 'WORKDIR /app', 'COPY package*.json ./', 'RUN npm ci', 'COPY . .', 'CMD ["node", "server.js"]'];
const vm = (app: string) => [app, 'ไลบรารี', 'ระบบปฏิบัติการ'];
const box = (app: string) => [app, 'ไลบรารี'];

export default defineStory({
  cast: {
    a: { kind: 'cells', dir: 'col', at: [130, 220], color: 'teal', cellW: 170, cells: vm('จองคิว'), dim: [2], label: 'VM 1', sub: '2 GB', what: 'แอปจองคิวของคลินิก พร้อมทุกอย่างที่มันต้องใช้' },
    b: { kind: 'cells', dir: 'col', at: [360, 220], color: 'teal', cellW: 170, cells: vm('เตือนวัคซีน'), dim: [2], label: 'VM 2', sub: '2 GB', what: 'แอปส่งข้อความเตือนวัคซีน' },
    c: { kind: 'cells', dir: 'col', at: [590, 220], color: 'teal', cellW: 170, cells: vm('ใบเสร็จ'), dim: [2], label: 'VM 3', sub: '2 GB', what: 'แอปออกใบเสร็จ' },
    twin: { kind: 'cells', dir: 'col', at: [610, 460], color: 'teal', cellW: 170, cells: box('จองคิว'), label: 'คอนเทนเนอร์ 2', what: 'เปิดจากอิมเมจเดียวกัน ข้างในจึงเหมือนกัน' },
    host: { kind: 'cells', dir: 'col', at: [360, 470], color: 'blue', cellW: 630, cells: ['โปรแกรมแบ่งเครื่อง (hypervisor)', 'เครื่องจริง หน่วยความจำ 8 GB'], label: 'เครื่องของคลินิก', what: 'เครื่องจริงหนึ่งเครื่องที่รองรับทุกอย่างข้างบน' },
    weight: { kind: 'bars', at: [440, 400], color: 'slate', w: 500, title: 'ข้างใน VM 1 ขนาด 2 GB', max: 1900, bars: [{ label: 'แอป', value: 100, text: '100 MB', tone: 'teal' }, { label: 'ระบบและที่กันไว้', value: 1900, text: '1,900 MB', tone: 'slate' }], what: 'หน่วยความจำของ VM หนึ่งตัวในตัวอย่างนี้' },
    outside: { kind: 'table', at: [180, 440], color: 'blue', title: 'มองจากเครื่องจริง', cols: ['PID', 'โปรเซส'], rows: [['4101', 'จองคิว'], ['4102', 'เตือนวัคซีน'], ['4103', 'ใบเสร็จ']], hot: [0], w: 270, what: 'เครื่องจริงเห็นทุกโปรเซส รวมถึงตัวที่อยู่ในคอนเทนเนอร์' },
    inside: { kind: 'table', at: [570, 330], color: 'teal', title: 'มองจากในคอนเทนเนอร์ 1', cols: ['PID', 'โปรเซส'], rows: [['1', 'จองคิว']], hot: [0], w: 250, what: 'แอปข้างในเห็นแค่ตัวเอง' },
    limit: { kind: 'bars', at: [360, 440], color: 'blue', w: 620, title: 'หน่วยความจำที่ใช้ เพดาน 256 MB', max: 256, bars: [{ label: 'จองคิว', value: 120, text: '120', tone: 'teal' }, { label: 'เตือนวัคซีน', value: 256, text: '256 เต็ม', tone: 'rose' }, { label: 'ใบเสร็จ', value: 120, text: '120', tone: 'teal' }], what: 'แต่ละคอนเทนเนอร์ใช้ได้ไม่เกินเพดานที่ตั้งไว้' },
    file: { kind: 'code', at: [190, 300], color: 'violet', title: 'Dockerfile', lines: slow, what: 'สูตรทีละขั้นสำหรับสร้างอิมเมจ' },
    img: { kind: 'box', at: [420, 200], color: 'teal', label: 'อิมเมจ', sub: 'clinic-queue:1', what: 'ชุดไฟล์พร้อมรัน สร้างจาก Dockerfile' },
    layers: { kind: 'table', at: [530, 300], color: 'teal', title: 'ชั้นที่เก็บไว้', cols: ['ชั้น', 'รอบแรก', 'รอบสอง'], rows: [['FROM', '10 วิ', 'ใช้ของเดิม'], ['WORKDIR', '0 วิ', 'ใช้ของเดิม'], ['COPY . .', '1 วิ', 'ใช้ของเดิม'], ['npm ci', '80 วิ', 'ใช้ของเดิม']], w: 330, what: 'ผลของแต่ละขั้น เก็บไว้ใช้ซ้ำได้ถ้าไม่มีอะไรเปลี่ยน' },
    edit: { kind: 'card', at: [190, 490], color: 'amber', title: 'สิ่งที่นุ่นแก้', lines: ['server.js หนึ่งคำ'], w: 220, what: 'โค้ดเปลี่ยน แต่รายการไลบรารีเหมือนเดิม' },
    build: { kind: 'code', at: [215, 190], color: 'violet', title: 'ขั้นที่ 1: แปลงโค้ด', lines: ['FROM node:26-slim AS build', 'WORKDIR /app', 'COPY package*.json ./', 'RUN npm ci', 'COPY . .', 'RUN npm run build'], what: 'ขั้นนี้มีเครื่องมือครบ แต่ไม่ถูกส่งขึ้นเครื่องจริง' },
    run: { kind: 'code', at: [465, 460], color: 'teal', title: 'ขั้นที่ 2: ตัวที่ใช้จริง', lines: ['FROM node:26-slim', 'WORKDIR /app', 'COPY --from=build /app/dist ./dist', 'CMD ["node", "dist/server.js"]'], what: 'อิมเมจสุดท้ายมีเฉพาะสิ่งที่ขั้นนี้ใส่เข้ามา' },
    size: { kind: 'bars', at: [560, 190], color: 'teal', w: 270, title: 'ขนาด (ตัวอย่าง)', max: 900, bars: [{ label: 'ขั้น 1', value: 900, text: '900 MB', tone: 'slate' }, { label: 'ขั้น 2', value: 250, text: '250 MB', tone: 'teal' }], what: 'ขนาดอิมเมจสมมติ เทียบก่อนและหลังแบ่งขั้น' },
    error: { kind: 'code', at: [200, 170], color: 'rose', title: 'ถ้าหยิบมาแค่ dist', lines: ['$ docker run receipt', 'Error: Cannot find', "module 'express'"], bad: [1, 2], w: 280, what: 'แอปเริ่มไม่ได้ เพราะไม่มีไลบรารีในอิมเมจ' },
  },
  wires: {
    make: { from: 'file', to: 'img', color: 'violet', label: 'สร้าง' },
    take: { from: 'build', to: 'run', color: 'teal', label: 'หยิบ dist' },
  },
  steps: {
    'three-vms': { show: ['a', 'b', 'c', 'host'], focus: ['a', 'b', 'c', 'host'], hud: [{ label: 'หน่วยความจำ', value: '6 GB', tone: 'bad' }] },
    overhead: { show: ['a', 'weight'], focus: ['a', 'weight'], set: { a: { at: [130, 200], bad: [2], dim: [] } }, wires: { open: { from: 'a.2', to: 'weight', color: 'slate', flow: 'none' } }, hud: [{ label: 'แอปใช้จริง', value: '100 MB' }, { label: 'VM จองไว้', value: '2 GB', tone: 'bad' }] },
    container: {
      show: ['a', 'b', 'c', 'host'], focus: ['a', 'b', 'c', 'host'],
      set: {
        a: { cells: box('จองคิว'), dim: [], label: 'คอนเทนเนอร์ 1', sub: '120 MB' }, b: { cells: box('เตือนวัคซีน'), dim: [], label: 'คอนเทนเนอร์ 2', sub: '120 MB' }, c: { cells: box('ใบเสร็จ'), dim: [], label: 'คอนเทนเนอร์ 3', sub: '120 MB' },
        host: { cells: ['เคอร์เนล Linux ตัวเดียว ใช้ร่วมกัน', 'เครื่องจริง หน่วยความจำ 8 GB'], hot: [0] },
      },
      hud: [{ label: 'หน่วยความจำ', value: '0.36 GB', tone: 'good' }, { label: 'เดิม', value: '6 GB' }],
    },
    view: {
      show: ['a', 'outside', 'inside'], focus: ['a', 'outside', 'inside'], set: { a: { at: [360, 130], cells: box('จองคิว'), dim: [], hot: [0], label: 'คอนเทนเนอร์ 1', sub: undefined } },
      wires: { same: { from: 'outside.0', to: 'inside.0', color: 'teal', flow: 'none', label: 'ตัวเดียวกัน' } },
    },
    quota: {
      like: 'container', show: ['a', 'b', 'c', 'limit'], focus: ['b', 'limit'], set: { a: { sub: 'ทำงานปกติ' }, b: { sub: 'ถูกปิด', fault: true }, c: { sub: 'ทำงานปกติ' } },
      hud: [{ label: 'แอปที่ยังอยู่', value: '2 จาก 3', tone: 'good' }],
    },
    image: {
      show: ['file', 'img', 'a', 'twin'], focus: ['file', 'img', 'a', 'twin'],
      set: { file: { at: [170, 200] }, img: { at: [530, 190] }, a: { at: [400, 460], cells: box('จองคิว'), dim: [], label: 'คอนเทนเนอร์ 1', sub: undefined } },
      wires: { make: true, r1: { from: 'img', to: 'a', color: 'teal', label: 'รัน' }, r2: { from: 'img', to: 'twin', color: 'teal' } },
    },
    layers: { show: ['file', 'layers'], focus: ['file', 'layers'], set: { file: { at: [170, 300] } }, hud: [{ label: 'รอบแรก', value: '91 วินาที', tone: 'warn' }, { label: 'รอบสอง', value: 'ราว 0', tone: 'good' }] },
    'cache-miss': {
      show: ['file', 'layers', 'edit'], focus: ['file', 'layers', 'edit'],
      set: { file: { at: [170, 230], bad: [2, 3] }, layers: { at: [530, 230], color: 'rose', cols: ['ชั้น', 'หลังแก้โค้ด'], rows: [['FROM', 'ใช้ของเดิม'], ['WORKDIR', 'ใช้ของเดิม'], ['COPY . .', 'ทำใหม่ 1 วิ'], ['npm ci', 'ทำใหม่ 80 วิ']], bad: [2, 3] }, edit: { at: [330, 480] } },
      wires: { hit: { from: 'edit', to: 'layers', color: 'amber', label: 'ทำให้ชั้นนี้เปลี่ยน' } }, hud: [{ label: 'รอสร้างใหม่', value: '81 วินาที', tone: 'bad' }],
    },
    'cache-order': {
      like: 'cache-miss', set: { file: { at: [170, 240], lines: fast, bad: [], hot: [2, 3] }, layers: { at: [530, 240], color: 'teal', rows: [['FROM', 'ใช้ของเดิม'], ['WORKDIR', 'ใช้ของเดิม'], ['COPY package', 'ใช้ของเดิม'], ['npm ci', 'ใช้ของเดิม'], ['COPY . .', 'ทำใหม่ 1 วิ']], bad: [], hot: [4] } },
      hud: [{ label: 'รอสร้างใหม่', value: 'ราว 1 วินาที', tone: 'good' }],
    },
    'two-stage': { show: ['build', 'run', 'size'], focus: ['build', 'run', 'size'], set: { build: { hot: [5] }, run: { hot: [2] } }, wires: { take: true } },
    'missing-deps': {
      show: ['error', 'run', 'size'], focus: ['error', 'run'],
      set: { run: { at: [420, 430], title: 'ขั้นที่ 2 หลังแก้', hot: [2, 3], lines: ['FROM node:26-slim', 'WORKDIR /app', 'COPY package*.json ./', 'RUN npm ci --omit=dev', 'COPY --from=build /app/dist ./dist', 'USER node', 'CMD ["node", "dist/server.js"]'] }, size: { at: [550, 180] } },
      wires: { fix: { from: 'error', to: 'run.3', color: 'rose', flip: true } },
    },
    recap: { like: 'container', hud: [{ label: 'เห็นอะไร', value: 'namespaces' }, { label: 'ใช้ได้เท่าไร', value: 'cgroups' }] },
  },
});
