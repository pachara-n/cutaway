import { defineStory } from '@/stage/types';

const prices = ['15', '25', '40', '50', '65', '70', '85', '95'];
const log = [
  ['1', '15 + 95', '110', 'ทิ้ง 15'],
  ['2', '25 + 95', '120', 'ทิ้ง 95'],
  ['3', '25 + 85', '110', 'ทิ้ง 25'],
  ['4', '40 + 85', '125', 'ทิ้ง 85'],
  ['5', '40 + 70', '110', 'ทิ้ง 40'],
  ['6', '50 + 70', '120', 'ทิ้ง 70'],
];

export default defineStory({
  cast: {
    shelf: { kind: 'cells', at: [360, 150], color: 'teal', cells: prices, cellW: 78, label: 'ราคาขนม เรียงจากถูกไปแพง', what: 'ขนมบนชั้น 8 ชิ้น ตัวเลขคือราคาเป็นบาท' },
    fai: { kind: 'person', at: [170, 410], color: 'blue', label: 'ฝ้าย', what: 'คนที่ต้องเลือกขนมสองชิ้นให้พอดีคูปอง' },
    coupon: { kind: 'card', at: [490, 410], color: 'amber', title: 'คูปอง', lines: ['ขนม 2 ชิ้น', 'รวม 115 บาทพอดี'], w: 230, what: 'เป้าหมายคือผลรวม 115 บาท' },
    sum: { kind: 'card', at: [180, 420], color: 'violet', title: 'บวกดู', lines: ['15 + 95 = 110', 'ขาดอีก 5 บาท'], w: 200, what: 'ผลรวมของขนมสองชิ้นที่นิ้วชี้อยู่' },
    tries: {
      kind: 'table', at: [500, 420], color: 'slate', title: 'ลองทีละคู่', cols: ['คู่', 'รวม', 'ผล'], w: 320,
      rows: [['15 + 25', '40', 'ไม่ใช่'], ['15 + 40', '55', 'ไม่ใช่'], ['15 + 50', '65', 'ไม่ใช่'], ['15 + 65', '80', 'ไม่ใช่'], ['…', '…', 'อีก 24 คู่']],
      what: 'รายการคู่ที่ลองไปแล้ว',
    },
    why: {
      kind: 'table', at: [510, 420], color: 'slate', title: 'คู่ทั้งหมดของ 15 บาท', cols: ['คู่', 'รวม', 'เทียบกับ 115'], w: 330,
      rows: [['15 + 95', '110', 'ไม่ถึง'], ['15 + 85', '100', 'ไม่ถึง'], ['15 + 70', '85', 'ไม่ถึง'], ['15 + 65', '80', 'ไม่ถึง'], ['15 + 50', '65', 'ไม่ถึง'], ['15 + 40', '55', 'ไม่ถึง'], ['15 + 25', '40', 'ไม่ถึง']],
      hot: [0], what: 'คู่ที่ดีที่สุดของ 15 บาทคือแถวบนสุด คู่อื่นได้น้อยกว่านั้นทั้งหมด',
    },
    log: { kind: 'table', at: [470, 425], color: 'slate', title: 'แต่ละรอบ', cols: ['รอบ', 'บวก', 'รวม', 'ทำอะไร'], rows: log, w: 400, what: 'สิ่งที่เกิดขึ้นในแต่ละรอบ ทุกแถวทิ้งขนมหนึ่งชิ้น' },
    code: {
      kind: 'code', at: [245, 425], color: 'blue', title: 'JavaScript',
      lines: ['let left = 0, right = prices.length - 1', 'while (left < right) {', '  const sum = prices[left] + prices[right]', '  if (sum === 115) return [left, right]', '  if (sum < 115) left++', '  else right--', '}', 'return null'],
      what: 'ลูปเดียวที่เลื่อนตัวชี้หนึ่งตัวในแต่ละรอบ',
    },
    answer: { kind: 'card', at: [150, 420], color: 'emerald', title: 'คำตอบที่พลาดไป', lines: ['65 + 50 = 115'], w: 200, what: 'คู่นี้มีอยู่จริง แต่โค้ดทิ้ง 65 ไปตั้งแต่รอบแรก' },
    wrong: { kind: 'cells', at: [430, 300], color: 'rose', cells: ['100', '15', '25', '95'], cellW: 90, bad: [0], label: 'prices.sort()', what: 'เรียงแบบข้อความ เทียบตัวอักษรแรกก่อน เลข 1 ของ 100 จึงมาก่อน' },
    right: { kind: 'cells', at: [430, 460], color: 'teal', cells: ['15', '25', '95', '100'], cellW: 90, ok: [0, 1, 2, 3], label: 'prices.toSorted((a, b) => a - b)', what: 'เรียงแบบตัวเลข และได้อาร์เรย์ชุดใหม่' },
    bank: { kind: 'cells', at: [190, 150], color: 'blue', cells: ['09:00', '11:30', '15:00'], cellW: 88, badge: 'ธนาคาร', badgeTone: 'blue', what: 'รายการเงินของธนาคาร เรียงตามเวลาแล้ว' },
    wallet: { kind: 'cells', at: [530, 210], color: 'violet', cells: ['10:15', '12:00', '18:40'], cellW: 88, badge: 'วอลเล็ต', badgeTone: 'violet', what: 'รายการเงินของวอลเล็ต เรียงตามเวลาแล้ว' },
    out: { kind: 'cells', at: [360, 460], color: 'teal', cells: ['09:00', '10:15', '11:30', '', '', ''], cellW: 100, label: 'รายการรวม เรียงตามเวลา', what: 'ผลลัพธ์ที่ต่อท้ายไปทีละรายการ' },
  },
  wires: {
    take: { from: 'bank.1', to: 'out.2', color: 'teal', label: 'หยิบ 11:30', labelT: 0.6 },
  },
  steps: {
    coupon: { show: ['shelf', 'fai', 'coupon'], focus: ['shelf', 'fai', 'coupon'] },
    'try-all': {
      show: ['shelf', 'coupon', 'tries'], focus: ['shelf', 'tries'],
      set: { coupon: { at: [160, 420], w: 0 }, shelf: { hot: [0, 4], pointers: { 'ชิ้นแรก': 0, 'ชิ้นที่สอง': 4 } }, tries: { hot: [3] } },
      hud: [{ label: 'ขนม 8 ชิ้น', value: '28 คู่', tone: 'warn' }, { label: '1,000 ชิ้น', value: '499,500 คู่', tone: 'bad' }],
    },
    'two-ends': {
      show: ['shelf', 'coupon', 'sum'], focus: ['shelf', 'sum'],
      set: { shelf: { hot: [0, 7], pointers: { 'ซ้าย': 0, 'ขวา': 7 } }, coupon: { at: [530, 420] } },
      hud: [{ label: 'ผลรวม', value: '110', tone: 'warn' }, { label: 'เป้าหมาย', value: '115' }],
    },
    'drop-left': {
      show: ['shelf', 'sum', 'why'], focus: ['shelf', 'why'],
      set: { shelf: { bad: [0], hot: [7], pointers: { 'ซ้าย': 0, 'ขวา': 7 } }, sum: { at: [160, 420] } },
      hud: [{ label: 'บวกไป', value: '1 ครั้ง' }, { label: 'ตัดทิ้ง', value: '7 คู่', tone: 'good' }],
    },
    'drop-right': {
      like: 'drop-left', focus: ['shelf', 'why'],
      set: {
        shelf: { dim: [0], hot: [1], bad: [7], pointers: { 'ซ้าย': 1, 'ขวา': 7 } },
        sum: { lines: ['25 + 95 = 120', 'เกินมา 5 บาท'] },
        why: {
          title: 'คู่ที่เหลือของ 95 บาท',
          rows: [['25 + 95', '120', 'เกิน'], ['40 + 95', '135', 'เกิน'], ['50 + 95', '145', 'เกิน'], ['65 + 95', '160', 'เกิน'], ['70 + 95', '165', 'เกิน'], ['85 + 95', '180', 'เกิน']],
          what: 'คู่ที่ถูกที่สุดของ 95 บาทคือแถวบนสุด คู่อื่นแพงกว่านั้นทั้งหมด',
        },
      },
      hud: [{ label: 'บวกไป', value: '2 ครั้ง' }, { label: 'ตัดทิ้งรวม', value: '13 คู่', tone: 'good' }],
    },
    repeat: {
      show: ['shelf', 'sum', 'log'], focus: ['shelf', 'log'],
      set: { shelf: { dim: [0, 1, 2, 6, 7], hot: [3], bad: [5], pointers: { 'ซ้าย': 3, 'ขวา': 5 } }, sum: { at: [140, 420], lines: ['50 + 70 = 120', 'เกินมา 5 บาท'] }, log: { hot: [5] } },
      hud: [{ label: 'บวกไป', value: '6 ครั้ง' }, { label: 'เหลือให้คิด', value: '3 ชิ้น', tone: 'good' }],
    },
    found: {
      like: 'repeat', focus: ['shelf', 'sum'],
      set: { shelf: { dim: [0, 1, 2, 5, 6, 7], hot: [], bad: [], ok: [3, 4], pointers: { 'ซ้าย': 3, 'ขวา': 4 } }, sum: { color: 'emerald', lines: ['50 + 65 = 115', 'พอดีคูปอง'] }, log: { rows: [...log, ['7', '50 + 65', '115', 'เจอแล้ว']], hot: [6] } },
      hud: [{ label: 'บวกไป', value: '7 ครั้ง', tone: 'good' }, { label: 'ลองทุกคู่', value: '28 คู่', tone: 'bad' }],
    },
    code: {
      show: ['shelf', 'code', 'sum'], focus: ['shelf', 'code'],
      set: { shelf: { bad: [0], hot: [7], pointers: { left: 0, right: 7 } }, code: { hot: [4] }, sum: { at: [592, 420], w: 0, lines: ['15 + 95 = 110', '110 < 115', 'left++'] } },
      hud: [{ label: 'left', value: '0 → 1' }, { label: 'right', value: '7' }],
    },
    unsorted: {
      show: ['shelf', 'answer', 'log'], focus: ['shelf', 'log', 'answer'],
      set: {
        shelf: { cells: ['65', '25', '95', '50', '15'], cellW: 110, label: 'ราคาไม่ได้เรียง', bad: [0], ok: [3], pointers: { 'ซ้าย': 0, 'ขวา': 4 } },
        log: { at: [480, 420], rows: [['1', '65 + 15', '80', 'ทิ้ง 65'], ['2', '25 + 15', '40', 'ทิ้ง 25'], ['3', '95 + 15', '110', 'ทิ้ง 95'], ['4', '50 + 15', '65', 'ทิ้ง 50']], bad: [0] },
      },
      hud: [{ label: 'โค้ดตอบว่า', value: 'ไม่เจอ', tone: 'bad' }],
    },
    'sort-first': {
      show: ['shelf', 'wrong', 'right'], focus: ['shelf', 'wrong', 'right'],
      set: { shelf: { at: [250, 130], cells: ['95', '15', '100', '25'], cellW: 90, label: 'ราคาเดิม', color: 'slate' } },
    },
    merge: {
      show: ['bank', 'wallet', 'out'], focus: ['bank', 'wallet', 'out'],
      set: { bank: { dim: [0], hot: [1], pointers: { 'นิ้วแรก': 1 } }, wallet: { dim: [0], pointers: { 'นิ้วที่สอง': 1 } }, out: { ok: [2] } },
      wires: { take: true }, hud: [{ label: 'รวมแล้ว', value: '3 จาก 6' }],
    },
    recap: {
      like: 'found', focus: ['shelf', 'sum', 'log'],
      hud: [{ label: 'น้อยไป', value: 'ทิ้งซ้าย' }, { label: 'มากไป', value: 'ทิ้งขวา' }],
    },
  },
});
