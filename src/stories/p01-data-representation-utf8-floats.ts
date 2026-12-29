import { defineStory } from '@/stage/types';

const weights = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64', '1/128', '1/256'];

export default defineStory({
  cast: {
    code: { kind: 'code', at: [190, 190], color: 'blue', title: 'JavaScript', w: 260, lines: ['const a = 0.1', 'const b = 0.2', 'a + b === 0.3'], what: 'โค้ดสั้นๆ ที่ลองรันใน Console ของเบราว์เซอร์ได้' },
    result: { kind: 'card', at: [520, 430], color: 'rose', title: 'ผลที่ได้', w: 230, lines: ['0.30000000000000004', 'false'], what: 'ค่าที่โปรแกรมได้จริง' },
    num: { kind: 'card', at: [170, 110], color: 'amber', title: 'เลขที่อยากเก็บ', w: 150, lines: ['0.75'], what: 'เลขที่คนเขียน ก่อนถูกแปลงเป็น 0 กับ 1' },
    bits: { kind: 'cells', at: [360, 260], color: 'violet', cellW: 80, index: weights, label: 'แต่ละช่องมีค่าครึ่งหนึ่งของช่องก่อนหน้า', cells: ['1', '1', '0', '0', '0', '0', '0', '0'], what: 'บิต ช่องที่เป็น 1 คือชิ้นส่วนที่หยิบมารวมกัน' },
    typed: { kind: 'card', at: [140, 300], color: 'amber', title: 'ข้อความ', w: 110, lines: ['A', 'ก'], what: 'ข้อความอย่างที่ตาเราเห็น' },
    chars: { kind: 'table', at: [490, 300], color: 'violet', title: 'ตาราง Unicode (บางส่วน)', w: 300, cols: ['อักษร', 'เลขประจำตัว'], rows: [['A', '65'], ['B', '66'], ['…', '…'], ['ก', '3585'], ['ข', '3586']], hot: [0, 3], what: 'ตารางกลางที่ให้เลขกับตัวอักษรทุกภาษา' },
    byteA: { kind: 'cells', at: [400, 180], color: 'teal', cellW: 78, cells: ['41'], label: 'A ใช้ 1 ไบต์', what: 'ไบต์ของตัว A เขียนแบบเลขฐานสิบหก' },
    byteK: { kind: 'cells', at: [500, 420], color: 'teal', cellW: 78, cells: ['E0', 'B8', '81'], label: 'ก ใช้ 3 ไบต์', what: 'ไบต์ของตัว ก เขียนแบบเลขฐานสิบหก' },
    units: { kind: 'cells', at: [460, 380], color: 'violet', cellW: 100, index: true, label: 'ข้างในเก็บแยกกัน', cells: ['ก', '◌้', '◌ำ'], hot: [0, 1, 2], what: 'โค้ดพอยต์แต่ละตัวในข้อความ วงประคือที่ว่างให้พยัญชนะ' },
    phone: { kind: 'screen', at: [540, 460], color: 'slate', title: 'การ์ดสมาชิก', w: 230, lines: ['ชื่อเล่น', 'น้'], what: 'สิ่งที่ผู้ใช้เห็นบนหน้าจอ' },
    json: { kind: 'code', at: [210, 180], color: 'blue', title: 'เซิร์ฟเวอร์ส่ง JSON', w: 320, lines: ['{', '  "id": 9007199254740993', '}'], hot: [1], what: 'ข้อมูลที่เซิร์ฟเวอร์ส่งมาให้หน้าเว็บ' },
    money: { kind: 'card', at: [170, 150], color: 'emerald', title: 'เงิน', w: 250, lines: ['0.1 + 0.2 มีเศษ', '10 + 20 = 30 สตางค์'], bad: [0], hot: [1], what: 'เก็บเงินเป็นจำนวนเต็ม' },
    text: { kind: 'card', at: [370, 310], color: 'emerald', title: 'ข้อความไทย', w: 250, lines: ['slice ได้ "น้"', 'Segmenter ได้ "น้ำฝ"'], bad: [0], hot: [1], what: 'ตัดข้อความตามหน่วยที่ตาเห็น' },
    ids: { kind: 'card', at: [560, 470], color: 'emerald', title: 'รหัสยาว', w: 250, lines: ['9007199254740992', '"9007199254740993"'], bad: [0], hot: [1], what: 'ส่งรหัสเป็นข้อความ' },
  },
  wires: {
    run: { from: 'code.2', to: 'result', color: 'rose', label: 'รัน' },
    split: { from: 'num', to: 'bits', color: 'amber' },
    sum: { from: 'bits', to: 'result', color: 'teal', label: 'รวมช่องที่เป็น 1' },
    toA: { from: 'typed.0', to: 'byteA', color: 'teal' },
    toK: { from: 'typed.1', to: 'byteK', color: 'teal' },
    open: { from: 'typed', to: 'units', color: 'amber', label: 'แกะดูข้างใน', flip: true },
    cutTo: { from: 'units', to: 'phone', color: 'teal' },
    send: { from: 'json', to: 'phone', color: 'blue', label: 'ส่งมาหน้าเว็บ' },
  },
  steps: {
    'wrong-sum': { show: ['code', 'result'], set: { code: { hot: [2] }, result: { bad: [0, 1] } }, wires: { run: true } },
    bits: {
      show: ['num', 'bits', 'result'], focus: ['num', 'bits', 'result'],
      set: { bits: { hot: [0, 1] }, result: { at: [520, 480], color: 'emerald', title: 'รวมกันได้', lines: ['0.5 + 0.25', '= 0.75 พอดี'], hot: [1] } },
      wires: { split: true, sum: true },
    },
    repeat: {
      like: 'bits',
      set: { num: { lines: ['0.1'] }, bits: { cells: ['0', '0', '0', '1', '1', '0', '0', '1'], hot: [3, 4, 7] }, result: { color: 'rose', lines: ['0.09765625', 'ยังไม่ถึง 0.1'], hot: [], bad: [1] } },
    },
    satang: {
      show: ['code', 'result'], set: { code: { lines: ['const a = 10', 'const b = 20', 'a + b === 30'], title: 'เก็บเป็นสตางค์', hot: [2] }, result: { color: 'emerald', lines: ['30 สตางค์', 'true'], hot: [0, 1] } },
      wires: { run: { color: 'emerald' } },
    },
    'text-number': {
      show: ['typed', 'chars'], wires: {
        a: { from: 'typed.0', to: 'chars.0', color: 'amber' }, k: { from: 'typed.1', to: 'chars.3', color: 'amber' },
      },
    },
    utf8: {
      show: ['typed', 'byteA', 'byteK'], focus: ['typed', 'byteA', 'byteK'], wires: { toA: true, toK: true },
      hud: [{ label: 'A', value: '1 ไบต์' }, { label: 'ก', value: '3 ไบต์', tone: 'warn' }],
    },
    'thai-length': {
      show: ['typed', 'units'], set: { typed: { at: [160, 200], lines: ['ก้ำ'] } }, wires: { open: true },
      hud: [{ label: 'ตาเห็น', value: '1 ตัว' }, { label: 'length', value: '3', tone: 'warn' }],
    },
    cut: {
      show: ['code', 'units', 'phone'], focus: ['code', 'units', 'phone'],
      set: {
        code: { at: [180, 120], title: 'ตัดให้เหลือ 2', lines: ['name.slice(0, 2)'], hot: [0] },
        units: { at: [330, 280], cells: ['น', '◌้', '◌ำ', 'ฝ', 'น'], hot: [0, 1], bad: [2], dim: [3, 4], label: 'ตัดหลังช่อง 1' },
        phone: { bad: [1] },
      },
      wires: { cutTo: { color: 'rose' } },
    },
    segmenter: {
      like: 'cut',
      set: {
        code: { at: [190, 135], title: 'จับกลุ่มตามที่ตาเห็น', lines: ['new Intl.Segmenter("th")', '  .segment(name)'], hot: [0] },
        units: { cells: ['น้ำ', 'ฝ', 'น'], hot: [0, 1], bad: [], dim: [2], label: 'หยิบ 2 หน่วยแรก' },
        phone: { lines: ['ชื่อเล่น', 'น้ำฝ…'], bad: [], hot: [1] },
      },
      wires: { cutTo: { color: 'teal' } },
    },
    'big-id': {
      show: ['json', 'phone'], set: { phone: { title: 'หน้าเว็บ', lines: ['รหัสออเดอร์', '9007199254740992'], bad: [1] } }, wires: { send: { bad: true } },
      hud: [{ label: 'เลขท้ายที่ส่ง', value: '3' }, { label: 'เลขท้ายที่ได้', value: '2', tone: 'bad' }],
    },
    'id-string': {
      like: 'big-id', set: { json: { lines: ['{', '  "id": "9007199254740993"', '}'] }, phone: { lines: ['รหัสออเดอร์', '9007199254740993'], bad: [], hot: [1] } }, wires: { send: { bad: false, color: 'emerald' } },
      hud: [{ label: 'เลขท้ายที่ส่ง', value: '3' }, { label: 'เลขท้ายที่ได้', value: '3', tone: 'good' }],
    },
    recap: { show: ['money', 'text', 'ids'], focus: ['money', 'text', 'ids'] },
  },
});
