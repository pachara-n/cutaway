import { defineStory } from '@/stage/types';

const OLD = [['1', 'นัท', '081-111'], ['2', 'มุก', '089-222'], ['3', 'ต้อม', '086-333']];
const BROKEN = [['1', 'นัท', '095-777'], ['2', 'มุก', '095-777'], ['3', 'ต้อม', '095-777']];

const FIXED = [BROKEN[0], OLD[1], OLD[2]];

export default defineStory({
  cast: {
    members: { kind: 'table', at: [360, 400], color: 'blue', title: 'สมาชิก (ของจริง)', cols: ['รหัส', 'ชื่อ', 'เบอร์'], rows: BROKEN, bad: [1, 2], w: 300, what: 'ตารางที่ระบบใช้อยู่จริง' },
    bow: { kind: 'person', at: [150, 170], color: 'amber', label: 'โบว์', what: 'คนดูแลระบบสมาชิก' },
    sql: { kind: 'code', at: [450, 170], color: 'amber', title: 'คำสั่งของโบว์', lines: ['UPDATE members', "SET phone = '095-777'"], bad: [1], w: 320, what: 'คำสั่งที่แก้เบอร์โทร แต่ไม่ได้บอกว่าของใคร' },
    replica: { kind: 'table', at: [540, 390], color: 'slate', title: 'เครื่องที่ตามสด', cols: ['รหัส', 'ชื่อ', 'เบอร์'], rows: BROKEN, bad: [1, 2], w: 290, what: 'ฐานข้อมูลอีกเครื่องที่ทำตามเครื่องหลักทุกอย่าง' },
    backup: { kind: 'table', at: [540, 390], color: 'teal', title: 'ไฟล์สำรอง ตี 2', cols: ['รหัส', 'ชื่อ', 'เบอร์'], rows: OLD, w: 290, what: 'สำเนาที่เก็บไว้ตอนตี 2 และไม่เปลี่ยนตามใคร' },
    night: { kind: 'clock', at: [540, 140], color: 'teal', label: 'ทุกตี 2', what: 'เวลาที่ระบบเก็บสำเนาทั้งฐานข้อมูล' },
    day: { kind: 'lanes', at: [360, 170], color: 'blue', w: 620, span: 16, lanes: [{ name: 'วันนี้', items: [{ at: 0, len: 2, text: 'ตี 2', tone: 'teal' }, { at: 2, len: 12, text: 'สมาชิกใหม่ 18 คน', tone: 'rose' }, { at: 14, len: 2, text: '14:05', tone: 'rose' }] }], what: 'สิ่งที่เกิดขึ้นตั้งแต่สำรองจนถึงตอนพลาด' },
    log: { kind: 'table', at: [360, 420], color: 'violet', title: 'บันทึกการเปลี่ยนแปลง', cols: ['เวลา', 'เกิดอะไร', 'ทำซ้ำไหม'], rows: [['09:10', 'เพิ่มสมาชิกใหม่', 'ทำ'], ['11:32', 'ยืมรถไฟไม้', 'ทำ'], ['13:58', 'คืนตัวต่อ', 'ทำ'], ['14:05', 'แก้เบอร์ทุกแถว', 'หยุดก่อนถึง']], bad: [3], w: 480, what: 'ทุกการเปลี่ยนแปลงที่ฐานข้อมูลจดไว้ตามลำดับ' },
    restored: { kind: 'table', at: [190, 390], color: 'teal', title: 'ตัวที่กู้มา 14:04', cols: ['รหัส', 'ชื่อ', 'เบอร์'], rows: OLD, w: 290, what: 'ฐานข้อมูลอีกตัวที่กู้ไว้ข้างๆ ใช้เป็นที่หยิบเบอร์เดิม' },
    main: { kind: 'database', at: [190, 230], color: 'blue', label: 'ข้อมูลจริง', what: 'ฐานข้อมูลที่ระบบใช้อยู่' },
    near: { kind: 'disk', at: [190, 440], color: 'rose', label: 'สำรองในเครื่องเดียวกัน', what: 'ถ้าเครื่องนี้เสีย ไฟล์นี้หายไปด้วย' },
    far: { kind: 'cloud', at: [550, 230], color: 'teal', label: 'สำรองที่อื่น', sub: 'ใช้สิทธิ์คนละชุด', what: 'ไฟล์สำรองที่อยู่คนละที่และใช้สิทธิ์คนละชุด' },
    proof: { kind: 'table', at: [360, 440], color: 'teal', title: 'ผลลองกู้เดือนนี้', cols: ['ตาราง', 'ของจริง', 'กู้ได้'], rows: [['สมาชิก', '3,200', '3,200'], ['การยืม', '41,000', '0'], ['ของเล่น', '860', '860']], bad: [1], w: 440, what: 'จำนวนแถวที่ได้จากการลองกู้ เทียบกับของจริง' },
    lab: { kind: 'server', at: [550, 190], color: 'violet', label: 'เครื่องทดลอง', sub: 'ใช้เวลา 25 นาที', what: 'เครื่องที่ใช้ลองกู้ โดยไม่แตะของจริง' },
    safe: { kind: 'code', at: [360, 200], color: 'amber', title: 'แก้ด้วยมืออย่างระวัง', lines: ['BEGIN', "UPDATE members SET phone = '095-777'", '-- แก้ไป 3,200 แถว', 'ROLLBACK'], bad: [2], hot: [3], w: 480, what: 'ดูจำนวนแถวก่อน แล้วค่อยเลือกว่าจะบันทึกหรือยกเลิก' },
    oldApp: { kind: 'laptop', at: [150, 170], color: 'slate', label: 'โค้ดรุ่นเก่า', what: 'รุ่นที่ยังไม่รู้เรื่องการแก้ตาราง' },
    newApp: { kind: 'laptop', at: [570, 170], color: 'blue', label: 'โค้ดรุ่นใหม่', what: 'รุ่นที่ใช้ตารางแบบใหม่' },
    queue: { kind: 'lanes', at: [360, 230], color: 'rose', w: 640, span: 10, lanes: [{ name: 'แก้ตาราง', items: [{ at: 1, len: 7, text: 'เขียนตารางใหม่ทั้งก้อน', tone: 'amber' }] }, { name: 'เปิดดู', items: [{ at: 2, len: 6, text: 'รอ', tone: 'rose' }, { at: 8, len: 2, text: 'ได้ดู', tone: 'teal' }] }, { name: 'ยืมของ', items: [{ at: 4, len: 4, text: 'รอ', tone: 'rose' }, { at: 8, len: 2, text: 'ยืมได้', tone: 'teal' }] }], what: 'ใครต้องรอบ้างระหว่างที่ตารางถูกแก้' },
    size: { kind: 'bars', at: [360, 470], color: 'amber', title: 'เวลาที่คนอื่นต้องรอ (ตัวอย่าง)', bars: [{ label: '100 แถว', value: 1, text: 'แทบไม่รู้สึก', tone: 'teal' }, { label: '5 ล้านแถว', value: 60, text: '1 นาที', tone: 'rose' }], w: 520, what: 'คำสั่งเดียวกัน แต่ขนาดตารางต่างกัน' },
  },
  steps: {
    'same-number': { show: ['bow', 'members'], focus: ['members', 'bow'], set: { bow: { at: [150, 300] }, members: { at: [470, 300], w: 380 } }, hud: [{ label: 'เบอร์ผิด', value: '3,199 คน', tone: 'bad' }] },
    'no-where': { show: ['bow', 'sql', 'members'], focus: ['sql', 'members'], set: { members: { at: [450, 420], w: 340 } }, wires: { w: { from: 'sql', to: 'members', color: 'rose', label: 'ทุกแถว' } } },
    replica: { show: ['sql', 'members', 'replica'], focus: ['members', 'replica'], set: { members: { at: [165, 400], w: 270 }, replica: { at: [555, 400], w: 270 } }, wires: { w: { from: 'members', to: 'replica', color: 'rose', label: 'ทำตาม' } } },
    snapshot: { show: ['members', 'night', 'backup'], focus: ['night', 'backup', 'members'], set: { members: { at: [190, 400], w: 290 }, backup: { at: [540, 400] } }, wires: { n: { from: 'night', to: 'backup', color: 'teal', label: 'เก็บไว้' } } },
    gap: { show: ['day', 'backup', 'members'], focus: ['day', 'backup'], set: { backup: { at: [540, 400] }, members: { at: [190, 400], w: 290 } }, hud: [{ label: 'ห่างกัน', value: '12 ชม. 5 นาที', tone: 'bad' }] },
    rewind: { show: ['day', 'log'], focus: ['day', 'log'], set: { day: { lanes: [{ name: 'กู้กลับ', items: [{ at: 0, len: 2, text: 'ตี 2', tone: 'teal' }, { at: 2, len: 12, text: 'ทำซ้ำตามบันทึก', tone: 'violet' }, { at: 14, len: 2, text: '14:05', tone: 'slate' }] }] } }, hud: [{ label: 'หยุดที่', value: '14:04', tone: 'good' }] },
    'side-by-side': { show: ['restored', 'members', 'bow'], focus: ['restored', 'members'], set: { bow: { at: [360, 150] }, members: { at: [555, 390], w: 270, rows: FIXED, bad: [], hot: [1, 2] }, restored: { at: [165, 390], w: 270 } }, wires: { c: { from: 'restored', to: 'members', color: 'teal', label: 'เบอร์' } } },
    elsewhere: { show: ['main', 'near', 'far'], focus: ['main', 'near', 'far'], set: { near: { fault: true } }, wires: { a: { from: 'main', to: 'near', color: 'rose' }, b: { from: 'main', to: 'far', color: 'teal', label: 'ส่งออกไปเก็บ' } } },
    rehearse: { show: ['far', 'lab', 'proof'], focus: ['far', 'lab', 'proof'], set: { far: { at: [170, 190], label: 'ไฟล์สำรอง', sub: 'ขึ้นว่าสำเร็จ' } }, wires: { r: { from: 'far', to: 'lab', color: 'violet', label: 'ลองกู้' } } },
    'check-count': { show: ['safe', 'members'], focus: ['safe', 'members'], set: { members: { at: [360, 450], w: 400, rows: OLD, bad: [], title: 'หลังยกเลิก' } }, wires: { r: { from: 'safe', to: 'members', color: 'teal', label: 'เหมือนก่อนเริ่ม' } }, hud: [{ label: 'คาดไว้', value: '1 แถว' }, { label: 'แก้ไป', value: '3,200', tone: 'bad' }] },
    'add-column': { show: ['oldApp', 'newApp', 'members'], focus: ['oldApp', 'newApp', 'members'], set: { members: { at: [360, 430], w: 520, title: 'สมาชิก', cols: ['รหัส', 'ชื่อ', 'เบอร์', 'อีเมล (ใหม่)'], rows: [['1', 'นัท', '095-777', 'nat@...'], ['2', 'มุก', '089-222', 'ว่าง'], ['3', 'ต้อม', '086-333', 'ว่าง']], bad: [], hot: [0] } }, wires: { a: { from: 'oldApp', to: 'members', color: 'slate', label: 'ใช้ช่องเดิม' }, b: { from: 'newApp', to: 'members', color: 'blue', label: 'ใช้ช่องใหม่' } } },
    'drop-column': { show: ['oldApp', 'newApp', 'members'], focus: ['oldApp', 'members'], set: { oldApp: { fault: true, label: 'ถอยกลับมารุ่นเก่า' }, members: { at: [360, 430], w: 460, title: 'สมาชิก (ช่องที่อยู่ถูกลบแล้ว)', rows: [['1', 'นัท', '095-777'], ['2', 'มุก', '089-222'], ['3', 'ต้อม', '086-333']], bad: [] } }, wires: { a: { from: 'oldApp', to: 'members', color: 'rose', label: 'หาที่อยู่ไม่เจอ', bad: true } } },
    'waiting-line': { show: ['queue', 'size'], focus: ['queue', 'size'] },
    recap: { like: 'side-by-side', show: ['restored', 'members', 'far'], focus: ['restored', 'members', 'far'], set: { far: { at: [165, 150] } }, wires: { g: { from: 'far', to: 'restored', color: 'teal', label: 'กู้ไว้ข้างๆ' } } },
  },
});
