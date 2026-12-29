import { defineStory } from '@/stage/types';

const handler = ["process.on('SIGTERM', () => {", '  server.close(() => process.exit(0))', '})'];

export default defineStory({
  cast: {
    term: { kind: 'code', at: [230, 180], color: 'amber', title: 'Terminal ของปอ', w: 380, lines: ['$ npm start', 'Error: listen EADDRINUSE', 'address already in use :::3000'], what: 'หน้าต่างที่ปอพิมพ์คำสั่งและอ่านผล' },
    fresh: { kind: 'card', at: [180, 420], color: 'amber', title: 'แอปที่เพิ่งสั่งรัน', lines: ['node server.js', 'อยากใช้พอร์ต 3000'], what: 'แอปตัวใหม่ที่ปอพยายามเปิด' },
    file: { kind: 'card', at: [150, 300], color: 'slate', title: 'ไฟล์ในดิสก์', lines: ['server.js'], w: 160, what: 'โค้ดที่ยังไม่ได้ทำงาน เป็นแค่ข้อความในไฟล์' },
    procs: { kind: 'table', at: [200, 300], color: 'blue', title: 'โปรเซสในเครื่อง', cols: ['PID', 'โปรแกรม'], rows: [['812', 'sshd'], ['4182', 'node server.js'], ['5307', 'postgres']], w: 280, what: 'รายการโปรแกรมที่กำลังทำงานอยู่ แต่ละตัวมีหมายเลขไม่ซ้ำกัน' },
    ports: { kind: 'cells', dir: 'col', at: [580, 330], color: 'teal', cellW: 170, cells: ['22  sshd', '3000  node', '5432  postgres', '8080  ว่าง'], dim: [3], label: 'พอร์ตของเครื่อง', what: 'เลขประตูที่บอกว่าข้อความที่เข้ามาเป็นของโปรแกรมไหน' },
    kernel: { kind: 'cpu', at: [360, 350], color: 'blue', label: 'ระบบ Linux', what: 'ส่วนกลางที่ดูแลทุกโปรเซสในเครื่อง และเป็นคนส่งสัญญาณให้' },
    app: { kind: 'card', at: [560, 470], color: 'teal', title: 'โปรเซส 4182', w: 250, lines: ['ได้ยินแล้ว', 'เก็บงานก่อน แล้วค่อยปิด'], what: 'แอปตัวเดิมที่ปอลืมปิดไว้' },
    phone: { kind: 'screen', at: [150, 200], color: 'amber', title: 'มือถือลูกค้า #2', lines: ['จองคอร์ต 3', '502 เกิดข้อผิดพลาด'], bad: [1], w: 210, what: 'ลูกค้าที่กดจองพอดีกับตอนที่แอปถูกปิด' },
    code: { kind: 'code', at: [490, 190], color: 'violet', title: 'server.js', lines: handler, what: 'โค้ดที่บอกว่าได้ SIGTERM แล้วให้ทำอะไร' },
    time: {
      kind: 'lanes', at: [360, 440], color: 'blue', w: 650, span: 1000, cursor: 400, label: 'เวลา 0 ถึง 1,000 มิลลิวินาที',
      lanes: [
        { name: 'จอง #1', items: [{ at: 0, len: 350, text: 'เสร็จ', tone: 'emerald' }] },
        { name: 'จอง #2', items: [{ at: 200, len: 200, text: 'ขาด', tone: 'rose' }] },
        { name: 'แอป', items: [{ at: 0, len: 400, text: 'ทำงาน', tone: 'blue' }] },
      ], what: 'เส้นตั้งคือตอนที่มีคำสั่งให้ปิดแอป',
    },
    wait: {
      kind: 'lanes', at: [360, 410], color: 'blue', w: 660, span: 36, label: 'วินาทีหลังส่ง SIGTERM',
      lanes: [
        { name: 'แอปของปอ', items: [{ at: 0, len: 8, text: 'เก็บงาน 8', tone: 'emerald' }] },
        { name: 'Docker', items: [{ at: 0, len: 10, text: 'รอ 10 วินาที', tone: 'amber' }, { at: 10, len: 5, text: 'บังคับปิด', tone: 'rose' }] },
        { name: 'Kubernetes', items: [{ at: 0, len: 30, text: 'รอ 30 วินาที', tone: 'amber' }, { at: 30, len: 5, text: 'บังคับปิด', tone: 'rose' }] },
      ], what: 'เวลาที่ระบบให้แอปเก็บงาน ก่อนจะบังคับปิด',
    },
    math: { kind: 'card', at: [180, 430], color: 'violet', title: 'แกะเลข', lines: ['137 − 128 = 9', '9 คือ SIGKILL'], hot: [1], w: 220, what: 'เลขที่เกิน 128 มักบอกเลขสัญญาณที่ปิดโปรเซส' },
    codes: { kind: 'table', at: [535, 400], color: 'violet', title: 'เลขที่เจอบ่อย', cols: ['เลข', 'แปลว่า'], rows: [['0', 'จบปกติ'], ['1', 'โค้ดผิดพลาด'], ['137', 'โดน SIGKILL (9)'], ['143', 'โดน SIGTERM (15)']], hot: [2], w: 300, what: 'รหัสจบการทำงานที่พบบ่อยเมื่อแอปหยุด' },
    laptop: { kind: 'laptop', at: [110, 190], color: 'amber', label: 'เบราว์เซอร์ของปอ', what: 'อยู่นอกคอนเทนเนอร์ ต้องเข้าผ่านทางเครือข่าย' },
    doors: { kind: 'cells', dir: 'col', at: [360, 190], color: 'blue', cellW: 190, cells: ['ทางจากข้างนอก', 'ทางภายใน 127.0.0.1'], bad: [0], label: 'ทางเข้าคอนเทนเนอร์', what: 'คอนเทนเนอร์มีทางเข้าของตัวเอง แยกจากเครื่องของปอ' },
  },
  wires: {
    clash: { from: 'fresh', to: 'ports.1', color: 'rose', bad: true, label: 'ซ้ำ' },
    p0: { from: 'procs.0', to: 'ports.0', color: 'slate', flow: 'none', straight: true },
    p1: { from: 'procs.1', to: 'ports.1', color: 'teal', straight: true },
    p2: { from: 'procs.2', to: 'ports.2', color: 'slate', flow: 'none', straight: true },
    ask: { from: 'term', to: 'kernel', color: 'amber', flip: true },
    send: { from: 'kernel', to: 'app', color: 'amber', label: 'SIGTERM (15)' },
  },
  steps: {
    'port-busy': { show: ['term', 'fresh', 'ports'], focus: ['term', 'fresh', 'ports'], set: { term: { bad: [1, 2] }, ports: { cells: ['22  sshd', '3000  ใครอยู่?', '5432  postgres', '8080  ว่าง'], bad: [1] } }, wires: { clash: true } },
    process: { show: ['file', 'procs'], focus: ['file', 'procs'], set: { file: { at: [130, 200] }, procs: { at: [500, 350], hot: [1], w: 340 } }, wires: { run: { from: 'file', to: 'procs.1', color: 'amber', label: 'สั่งรัน', flip: true } } },
    port: { show: ['procs', 'ports'], focus: ['procs', 'ports'], set: { procs: { hot: [1] }, ports: { hot: [1] } }, wires: { p0: true, p1: true, p2: true } },
    'find-owner': {
      show: ['term', 'procs', 'ports'], focus: ['term', 'procs', 'ports'],
      set: { term: { at: [240, 170], w: 420, lines: ['$ ss -ltnp', 'LISTEN  0.0.0.0:3000', 'users:(("node",pid=4182))'], hot: [2] }, procs: { at: [200, 440], hot: [1] }, ports: { at: [590, 420], hot: [1] } },
      wires: { p1: true }, hud: [],
    },
    sigterm: {
      show: ['term', 'kernel', 'app'], focus: ['term', 'kernel', 'app'], set: { term: { at: [200, 140], lines: ['$ kill 4182'], w: 260 } }, wires: { ask: true, send: true },
    },
    sigkill: {
      like: 'sigterm', set: { term: { lines: ['$ kill -9 4182'] }, app: { fault: true, lines: ['หยุดทันที', 'โค้ดของเราไม่ได้ทำต่อ'], bad: [0, 1] } }, wires: { send: { label: 'SIGKILL (9)', color: 'rose' } },
    },
    'cut-off': { show: ['phone', 'time'], focus: ['phone', 'time'], set: { phone: { at: [360, 190], w: 260 } }, wires: { hurt: { from: 'time', to: 'phone', color: 'rose', flow: 'none' } }, hud: [{ label: 'งานที่ขาด', value: '1', tone: 'bad' }] },
    graceful: {
      show: ['code', 'time'], focus: ['code', 'time'],
      set: {
        code: { at: [360, 180], hot: [1] },
        time: { lanes: [
          { name: 'จอง #1', items: [{ at: 0, len: 350, text: 'เสร็จ', tone: 'emerald' }] },
          { name: 'จอง #2', items: [{ at: 200, len: 500, text: 'ทำต่อจนเสร็จ', tone: 'emerald' }] },
          { name: 'แอป', items: [{ at: 0, len: 400, text: 'ทำงาน', tone: 'blue' }, { at: 400, len: 300, text: 'ไม่รับใหม่', tone: 'amber' }, { at: 700, len: 160, text: 'ปิด 0', tone: 'slate' }] },
        ] },
      },
      hud: [{ label: 'งานที่ขาด', value: '0', tone: 'good' }],
    },
    grace: { show: ['code', 'wait'], focus: ['wait'], set: { code: { at: [360, 170] } }, hud: [{ label: 'แอปใช้เวลา', value: '8 วินาที', tone: 'good' }] },
    'exit-code': { show: ['term', 'math', 'codes'], focus: ['term', 'math', 'codes'], set: { term: { at: [250, 150], w: 420, lines: ['$ docker ps -a', 'court-app   Exited (137)'], bad: [1] } }, wires: { a: { from: 'term', to: 'math', color: 'violet' }, b: { from: 'math', to: 'codes', color: 'violet' } } },
    localhost: {
      show: ['laptop', 'doors', 'app', 'code'], focus: ['laptop', 'doors', 'app', 'code'],
      set: { laptop: { at: [95, 190] }, doors: { at: [400, 210] }, app: { at: [620, 210], w: 150, title: 'แอปของปอ', lines: ['ฟังพอร์ต 3000'] }, code: { at: [360, 460], w: 520, title: 'แก้ที่บรรทัดนี้', lines: ["server.listen(3000, '127.0.0.1')  // เดิม", "server.listen(3000, '0.0.0.0')    // ใหม่"], bad: [0], hot: [1] } },
      wires: { blocked: { from: 'laptop', to: 'doors.0', color: 'rose', bad: true, label: 'เข้าไม่ได้' }, inside: { from: 'app', to: 'doors.1', color: 'teal', flow: 'none' } },
    },
    recap: { like: 'sigterm', set: { app: { title: 'โปรเซส 4182 ที่พอร์ต 3000', lines: ['หยุดรับงานใหม่', 'ทำงานเดิมให้เสร็จ', 'จบด้วยเลข 0'], w: 270 } } },
  },
});
