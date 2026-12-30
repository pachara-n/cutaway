import { defineStory } from '@/stage/types';

const shops = ['ก๋วยเตี๋ยวเรือ', 'เย็นตาโฟ', 'บะหมี่เกี๊ยว'];

export default defineStory({
  cast: {
    jane: { kind: 'laptop', at: [160, 200], color: 'blue', label: 'โน้ตบุ๊กของเจน', what: 'เครื่องที่เจนใช้เขียนโค้ด และเป็นเครื่องเดียวที่เว็บกำลังรันอยู่ตอนนี้' },
    boss: { kind: 'laptop', at: [560, 200], color: 'amber', label: 'โน้ตบุ๊กของบอส', what: 'อีกเครื่องหนึ่ง ไม่มีโค้ดของเจนอยู่ข้างใน' },
    janeWeb: { kind: 'screen', at: [160, 440], color: 'teal', title: 'localhost:3000', lines: ['ร้านก๋วยเตี๋ยวในซอย', 'พบ 24 ร้าน'], w: 230, what: 'หน้าเว็บที่เจนเห็น ใช้งานได้ปกติ' },
    bossWeb: { kind: 'screen', at: [560, 440], color: 'rose', title: 'localhost:3000', lines: ['เข้าถึงเว็บนี้ไม่ได้', 'ปฏิเสธการเชื่อมต่อ'], bad: [1], w: 230, what: 'หน้าที่บอสเห็นจากลิงก์เดียวกัน' },
    files: { kind: 'card', at: [170, 440], color: 'slate', title: 'ไฟล์ในเครื่อง', lines: ['server.js', 'shops.js', 'style.css'], w: 200, what: 'โค้ดที่เขียนไว้ อยู่เฉยๆ จนกว่าจะมีคนสั่งรัน' },
    prog: { kind: 'gear', at: [480, 200], color: 'violet', label: 'โปรแกรมที่กำลังรัน', what: 'โค้ดที่ถูกอ่านขึ้นมาทำงานและรอรับคำขออยู่' },
    life: { kind: 'lanes', at: [490, 440], color: 'blue', span: 10, w: 380, lanes: [{ name: 'ไฟล์', items: [{ at: 0, len: 10, text: 'อยู่ตลอด', tone: 'slate' }] }, { name: 'เว็บ', items: [{ at: 1, len: 5, text: 'ตอบได้', tone: 'teal' }, { at: 6, len: 4, text: 'พับจอ', tone: 'rose' }] }], label: 'ตั้งแต่เปิดเครื่องจนพับจอ', what: 'ไฟล์ไม่หายไปไหน แต่เว็บตอบได้เฉพาะช่วงที่โปรแกรมรัน' },
    rooms: { kind: 'table', at: [500, 310], color: 'blue', title: 'ในเครื่องของเจน', cols: ['พอร์ต', 'ใครรออยู่'], rows: [['3000', 'เว็บร้านก๋วยเตี๋ยว'], ['5432', 'ฐานข้อมูล'], ['8080', 'ว่าง']], hot: [0], w: 330, what: 'แต่ละโปรแกรมจองเลขของตัวเองไว้ เลขที่ว่างแปลว่าไม่มีใครตอบ' },
    ask: { kind: 'card', at: [140, 310], color: 'amber', title: 'คำขอ', lines: ['localhost:3000'], hot: [0], w: 190, what: 'ชื่อบอกว่าเครื่องไหน ส่วนเลขบอกว่าโปรแกรมไหนในเครื่องนั้น' },
    server: { kind: 'server', at: [360, 270], color: 'blue', label: 'เซิร์ฟเวอร์ที่เช่าไว้', sub: 'เปิดตลอด', what: 'คอมพิวเตอร์อีกเครื่องที่ต่อเน็ตและเปิดทั้งวันทั้งคืน' },
    need: { kind: 'table', at: [360, 480], color: 'slate', title: 'เทียบสองเครื่อง', cols: ['ต้องการ', 'โน้ตบุ๊ก', 'เซิร์ฟเวอร์'], rows: [['เปิดตลอด', 'ไม่', 'ใช่'], ['คนนอกเข้าถึงได้', 'ปกติไม่ได้', 'ได้']], w: 430, what: 'สองข้อนี้คือเหตุผลที่ต้องย้ายเว็บออกจากโน้ตบุ๊ก' },
    phone: { kind: 'phone', at: [590, 230], color: 'amber', label: 'ผู้ใช้', what: 'ใครก็ได้ที่มีอินเทอร์เน็ต' },
    plan: { kind: 'table', at: [360, 460], color: 'violet', title: 'ดีพลอยหนึ่งครั้ง', cols: ['ทำอะไร', 'ถ้าพลาดจะเห็น'], rows: [['1 ส่งโค้ดไป', 'ยังเป็นของเก่า'], ['2 ติดตั้งสิ่งที่ต้องใช้', 'หาไลบรารีไม่เจอ'], ['3 เริ่มโปรแกรม', 'เข้าเว็บไม่ได้']], w: 460, what: 'สามเรื่องที่ต้องสำเร็จทั้งหมด เว็บจึงจะใช้ได้' },
    names: { kind: 'table', at: [360, 170], color: 'violet', title: 'ระบบชื่อของอินเทอร์เน็ต', cols: ['ชื่อ', 'เลขที่อยู่'], rows: [['noodle.example', '203.0.113.20']], hot: [0], w: 380, what: 'สมุดที่บอกว่าชื่อไหนอยู่ที่เครื่องไหน แก้ได้เมื่อย้ายเครื่อง' },
    dbJane: { kind: 'table', at: [170, 440], color: 'slate', title: 'ฐานข้อมูลในโน้ตบุ๊ก', cols: ['ร้าน'], rows: shops.map((s) => [s]), w: 240, label: 'รวม 24 ร้าน', what: 'ร้านที่เจนเพิ่มไว้ตอนลองในเครื่อง' },
    dbReal: { kind: 'table', at: [550, 440], color: 'rose', title: 'ฐานข้อมูลของเครื่องจริง', cols: ['ร้าน'], rows: [['ยังไม่มีข้อมูล']], bad: [0], w: 260, label: 'รวม 0 ร้าน', what: 'ฐานข้อมูลอีกตัวที่เพิ่งสร้าง ยังไม่เคยมีใครเพิ่มร้าน' },
    code: { kind: 'code', at: [360, 170], color: 'violet', title: 'โค้ดชุดเดียวกันทุกที่', lines: ['const url = process.env.DATABASE_URL', 'connect(url)'], hot: [0], what: 'โค้ดถามเครื่องที่ตัวเองอยู่ ว่าต้องใช้ฐานข้อมูลตัวไหน' },
    envJane: { kind: 'card', at: [180, 420], color: 'blue', title: 'ค่าในโน้ตบุ๊ก', lines: ['DATABASE_URL =', 'ฐานข้อมูลในเครื่อง'], w: 250, what: 'ค่าที่ใช้ตอนเขียนและลอง' },
    envReal: { kind: 'card', at: [540, 420], color: 'teal', title: 'ค่าในเครื่องจริง', lines: ['DATABASE_URL =', 'ฐานข้อมูลของผู้ใช้'], w: 250, what: 'ค่าที่เจ้าของระบบตั้งไว้บนเครื่องจริง ไม่ได้อยู่ในโค้ด' },
    sites: { kind: 'table', at: [360, 310], color: 'violet', title: 'เว็บเดียวกัน สามชุด', cols: ['ชุด', 'ใครใช้', 'ถ้าพัง'], rows: [['ในเครื่อง', 'คนเขียน', 'แก้แล้วลองใหม่'], ['ทดลอง', 'ทีม', 'ยังไม่ถึงผู้ใช้'], ['จริง', 'ผู้ใช้', 'กระทบทุกคน']], w: 500, what: 'โค้ดวิ่งจากบนลงล่าง ยิ่งลงไปยิ่งต้องระวัง' },
    versions: { kind: 'lanes', at: [360, 420], color: 'blue', span: 10, w: 600, lanes: [{ name: 'โน้ตบุ๊ก', items: [{ at: 0, len: 5, text: 'v1 ราคาผิด', tone: 'rose' }, { at: 5, len: 5, text: 'v2 แก้แล้ว', tone: 'teal' }] }, { name: 'เครื่องจริง', items: [{ at: 0, len: 8, text: 'v1 ราคาผิด', tone: 'rose' }, { at: 8, len: 2, text: 'v2', tone: 'teal' }] }], what: 'ช่วงกลางคือเวลาที่เจนคิดว่าแก้แล้ว แต่ผู้ใช้ยังเจอของเดิม' },
    diff: { kind: 'table', at: [360, 400], color: 'slate', title: 'เทียบสิ่งรอบๆ โค้ด', cols: ['เรื่อง', 'เครื่องเจน', 'เครื่องจริง'], rows: [['โค้ด', 'v2', 'v2'], ['Node.js', '22', '22'], ['ค่า MAP_KEY', 'มี', 'ไม่มี'], ['ข้อมูล', '24 ร้าน', '24 ร้าน']], bad: [2], w: 520, what: 'แถวที่ไม่ตรงกันคือที่ที่ควรดูก่อน' },
  },
  wires: {
    runJ: { from: 'jane', to: 'janeWeb', color: 'teal', flow: 'none' },
    runB: { from: 'boss', to: 'bossWeb', color: 'rose', flow: 'none' },
  },
  steps: {
    'sent-link': { show: ['jane', 'boss', 'janeWeb', 'bossWeb'], focus: ['jane', 'boss', 'janeWeb', 'bossWeb'], wires: { runJ: true, runB: true, chat: { from: 'jane', to: 'boss', color: 'amber', label: 'ส่งลิงก์ในแชต' } } },
    localhost: {
      show: ['jane', 'boss', 'janeWeb', 'bossWeb'], focus: ['boss', 'bossWeb'],
      set: { boss: { sub: 'ไม่มีเว็บรันอยู่' }, jane: { sub: 'มีเว็บรันอยู่' }, janeWeb: { at: [160, 460] }, bossWeb: { at: [560, 460] } },
      wires: { runJ: { flow: 'both' }, runB: { flow: 'both', label: 'หาในเครื่องตัวเอง' } },
    },
    running: {
      show: ['jane', 'files', 'prog', 'life'], focus: ['files', 'prog', 'life'], set: { jane: { at: [160, 180] } },
      wires: { start: { from: 'jane', to: 'prog', color: 'violet', label: 'สั่งรัน' }, has: { from: 'jane', to: 'files', color: 'slate', flow: 'none' } },
    },
    port: { show: ['jane', 'ask', 'rooms'], focus: ['jane', 'ask', 'rooms'], set: { jane: { at: [140, 190] }, ask: { at: [140, 440] } }, wires: { in: { from: 'ask', to: 'rooms.0', color: 'amber' }, own: { from: 'jane', to: 'rooms', color: 'blue', flow: 'none' } } },
    'always-on': {
      show: ['jane', 'server', 'phone', 'need'], focus: ['server', 'phone', 'need'], set: { jane: { at: [120, 230] }, server: { at: [360, 200] } },
      wires: { move: { from: 'jane', to: 'server', color: 'blue', label: 'ย้ายเว็บ' }, visit: { from: 'phone', to: 'server', color: 'amber' } },
    },
    deploy: {
      show: ['jane', 'server', 'phone', 'plan'], focus: ['jane', 'server', 'plan'], set: { jane: { at: [120, 200] }, server: { at: [360, 190], sub: '' }, phone: { at: [590, 200] } },
      wires: { move: { from: 'jane', to: 'server', color: 'teal', label: 'โค้ด' }, visit: { from: 'phone', to: 'server', color: 'amber' } },
    },
    domain: {
      show: ['phone', 'names', 'server'], focus: ['phone', 'names', 'server'], set: { names: { at: [360, 450] }, phone: { at: [590, 200], label: 'พิมพ์ noodle.example' }, server: { at: [150, 200], label: '203.0.113.20', sub: '' } },
      wires: { q: { from: 'phone', to: 'names', color: 'violet', label: '1 อยู่ที่ไหน', flow: 'both', flip: true }, go: { from: 'phone', to: 'server', color: 'amber', label: '2 ไปตามเลข' } },
    },
    'empty-data': {
      show: ['jane', 'server', 'dbJane', 'dbReal'], focus: ['server', 'dbJane', 'dbReal'], set: { jane: { at: [170, 190] }, server: { at: [550, 190], label: 'เครื่องจริง', sub: '' } },
      wires: { code: { from: 'jane', to: 'server', color: 'teal', label: 'ไปแค่โค้ด' }, l: { from: 'jane', to: 'dbJane', color: 'slate', flow: 'none' }, r: { from: 'server', to: 'dbReal', color: 'rose', flow: 'none' } },
      hud: [{ label: 'ในเครื่องเจน', value: '24 ร้าน' }, { label: 'เว็บจริง', value: '0 ร้าน', tone: 'bad' }],
    },
    config: { show: ['code', 'envJane', 'envReal'], focus: ['code', 'envJane', 'envReal'], wires: { a: { from: 'envJane', to: 'code', color: 'blue' }, b: { from: 'envReal', to: 'code', color: 'teal' } } },
    stages: { show: ['sites', 'phone'], focus: ['sites', 'phone'], set: { sites: { at: [280, 220], hot: [2] }, phone: { at: [590, 440] } }, wires: { use: { from: 'phone', to: 'sites.2', color: 'amber' } } },
    'old-version': {
      show: ['phone', 'versions', 'bossWeb'], focus: ['versions', 'bossWeb'],
      set: { phone: { at: [150, 190] }, bossWeb: { at: [480, 180], title: 'noodle.example', lines: ['เย็นตาโฟ', 'ราคา ฿500'], bad: [1], what: 'ผู้ใช้ยังเห็นราคาผิด เพราะเครื่องจริงรันโค้ดเก่า' } },
      wires: { see: { from: 'phone', to: 'bossWeb', color: 'amber', flow: 'none' } },
      hud: [{ label: 'แก้ในเครื่อง', value: '14:00' }, { label: 'ดีพลอย', value: '17:00', tone: 'warn' }],
    },
    'works-on-mine': {
      show: ['jane', 'server', 'diff'], focus: ['jane', 'server', 'diff'], set: { jane: { at: [220, 170], label: 'แผนที่ขึ้น' }, server: { at: [520, 170], label: 'แผนที่ไม่ขึ้น', sub: '', fault: true } },
    },
    recap: {
      like: 'deploy', show: ['jane', 'server', 'phone', 'dbReal'], focus: ['jane', 'server', 'phone', 'dbReal'],
      set: { phone: { label: 'ผู้ใช้' }, server: { label: 'เครื่องที่เปิดตลอด' }, dbReal: { at: [360, 460], color: 'teal', rows: shops.map((s) => [s]), bad: [], label: 'ข้อมูลของเครื่องจริง', what: 'ข้อมูลอยู่ที่นี่ต่อไป แม้โค้ดเปลี่ยนเวอร์ชัน' } },
      wires: { store: { from: 'server', to: 'dbReal', color: 'teal', flow: 'both' } },
    },
  },
});
