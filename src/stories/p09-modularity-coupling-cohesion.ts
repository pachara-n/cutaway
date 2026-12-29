import { defineStory } from '@/stage/types';

const inject = ['function placeOrder(order, sms) {', '  sms.send(order.phone)', '}'];

export default defineStory({
  cast: {
    files: { kind: 'table', at: [210, 230], color: 'blue', title: 'ไฟล์ที่ใช้ค่าส่ง', cols: ['ไฟล์', 'ค่าส่ง'], rows: [['cart.ts', '50'], ['order.ts', '50'], ['receipt.ts', '50'], ['email.ts', '40']], w: 330, what: 'สี่ไฟล์ของร้านที่ต้องรู้ว่าค่าส่งเท่าไร' },
    page: { kind: 'screen', at: [570, 170], color: 'amber', title: 'หน้าตะกร้า', lines: ['ดอกไม้ ฿300', 'ค่าส่ง ฿50'], hot: [1], w: 200, what: 'หน้าที่ลูกค้าเห็นก่อนจ่ายเงิน' },
    mail: { kind: 'screen', at: [570, 450], color: 'amber', title: 'อีเมลถึงลูกค้า', lines: ['ดอกไม้ ฿300', 'ค่าส่ง ฿40'], bad: [1], w: 200, what: 'อีเมลที่ยังใช้ตัวเลขเก่า เพราะไฟล์นี้ถูกลืม' },
    delivery: { kind: 'code', at: [500, 460], color: 'teal', title: 'delivery.ts', lines: ['const fee = 50', 'export function feeFor() { … }'], hot: [0], w: 300, what: 'ไฟล์เดียวที่ดูแลเรื่องค่าส่ง' },
    utils: { kind: 'code', at: [160, 300], color: 'slate', title: 'utils.ts', lines: ['feeFor()', 'zoneOf()', 'addPoints()', 'sendSms()'], w: 210, what: 'ไฟล์รวมของจิปาถะที่ไม่เกี่ยวกัน' },
    points: { kind: 'code', at: [550, 310], color: 'violet', title: 'points.ts', lines: ['addPoints()'], w: 220, what: 'เรื่องแต้มสะสม เปลี่ยนเมื่อโปรโมชันเปลี่ยน' },
    smsFile: { kind: 'code', at: [550, 470], color: 'blue', title: 'sms.ts', lines: ['sendSms()'], w: 220, what: 'เรื่องการส่งข้อความ เปลี่ยนเมื่อเปลี่ยนผู้ให้บริการ' },
    order: { kind: 'code', at: [230, 400], color: 'violet', title: 'order.ts', lines: ['function placeOrder(order) {', '  const sms = new RealSms()', '  sms.send(order.phone)', '}'], w: 360, what: 'ฟังก์ชันที่ทำงานเมื่อมีคนสั่งซื้อ' },
    test: { kind: 'code', at: [230, 150], color: 'amber', title: 'ไฟล์ทดสอบ', lines: ['placeOrder(sample)'], w: 330, what: 'โค้ดที่เรียก placeOrder เพื่อดูว่าทำงานถูกไหม' },
    shop: { kind: 'code', at: [230, 150], color: 'amber', title: 'โค้ดของร้านจริง', lines: ['placeOrder(order, realSms)'], w: 330, hot: [0], what: 'คนเรียกเป็นผู้เลือกว่าจะส่งตัวไหนเข้าไป' },
    phone: { kind: 'phone', at: [590, 400], color: 'teal', label: 'มือถือลูกค้า', what: 'ปลายทางของข้อความจริง' },
    fakeSms: { kind: 'card', at: [605, 400], color: 'teal', title: 'ตัวปลอมจดไว้ว่า', lines: ['send 1 ครั้ง', 'ถึง 081…'], hot: [0, 1], w: 160, what: 'มีคำสั่ง send เหมือนตัวจริง แต่ไม่ส่งอะไรออกไป' },
    merged: { kind: 'code', at: [360, 440], color: 'rose', title: 'price.ts', lines: ['function price(n, isVase,', '  isRaining, firstDayFree) {', '  if (isVase && firstDayFree) …', '  if (!isVase && isRaining) …'], bad: [0, 1, 2, 3], w: 380, what: 'ฟังก์ชันกลางที่ต้องรู้เรื่องของทุกฝ่าย' },
    fee: { kind: 'code', at: [190, 170], color: 'teal', title: 'ค่าส่ง', lines: ['50 + km * 10'], w: 270, what: 'คิดตามระยะทาง เปลี่ยนเมื่อค่าขนส่งเปลี่ยน' },
    vase: { kind: 'code', at: [530, 170], color: 'violet', title: 'ค่าเช่าแจกัน', lines: ['50 + days * 10'], w: 270, what: 'คิดตามจำนวนวัน เปลี่ยนเมื่อโปรโมชันเปลี่ยน' },
    call: { kind: 'code', at: [230, 150], color: 'amber', title: 'โค้ดของเรา', lines: ['const prices = [300, 90, 450]', 'prices.sort((a, b) => a - b)'], hot: [1], w: 350, what: 'เราบอกแค่วิธีเทียบสองตัว' },
    engine: { kind: 'gear', at: [580, 270], color: 'blue', label: 'sort', sub: 'ข้างในเปลี่ยนได้', what: 'วิธีเรียงข้างในเป็นเรื่องของตัวรัน JavaScript' },
    sorted: { kind: 'cells', at: [230, 450], color: 'teal', cells: ['90', '300', '450'], cellW: 90, ok: [0, 1, 2], label: 'ผลที่ได้', what: 'ผลลัพธ์ตามที่ตกลงกันไว้' },
  },
  steps: {
    'four-files': {
      show: ['files', 'page', 'mail'], focus: ['files', 'page', 'mail'], set: { files: { bad: [3] } },
      wires: { a: { from: 'files.0', to: 'page', color: 'amber' }, b: { from: 'files.3', to: 'mail', color: 'rose' } },
      hud: [{ label: 'แก้แล้ว', value: '3 จาก 4 ไฟล์', tone: 'bad' }],
    },
    'one-place': {
      show: ['files', 'delivery'], focus: ['files', 'delivery'],
      set: { files: { rows: [['cart.ts', 'feeFor()'], ['order.ts', 'feeFor()'], ['receipt.ts', 'feeFor()'], ['email.ts', 'feeFor()']] } },
      wires: { ask: { from: 'files', to: 'delivery', color: 'teal', label: 'ถามที่นี่' } },
      hud: [{ label: 'ครั้งหน้าแก้', value: '1 ไฟล์', tone: 'good' }],
    },
    'same-reason': {
      show: ['utils', 'delivery', 'points', 'smsFile'], focus: ['utils', 'delivery', 'points', 'smsFile'],
      set: { delivery: { at: [550, 140], lines: ['feeFor()', 'zoneOf()'], hot: [0, 1], w: 220 } },
      wires: { a: { from: 'utils.0', to: 'delivery.0', color: 'teal' }, c: { from: 'utils.2', to: 'points.0', color: 'violet' }, d: { from: 'utils.3', to: 'smsFile.0', color: 'blue' } },
    },
    'reach-inside': {
      show: ['files', 'delivery'], focus: ['files', 'delivery'],
      set: {
        files: { at: [250, 190], cols: ['ไฟล์', 'โค้ดที่เขียนไว้'], rows: [['cart.ts', 'delivery.zones[0].fee'], ['order.ts', 'delivery.zones[0].fee'], ['receipt.ts', 'delivery.zones[0].fee'], ['email.ts', 'delivery.zones[0].fee']], bad: [0, 1, 2, 3], w: 390 },
        delivery: { lines: ['// เดิม zones = [ … ]', 'export const zones = new Map()'], hot: [1] },
      },
      wires: { ask: { from: 'files', to: 'delivery', bad: true, label: 'หา [0] ไม่เจอ' } },
      hud: [{ label: 'ต้องแก้ตาม', value: '4 ไฟล์', tone: 'bad' }],
    },
    'small-door': {
      like: 'reach-inside',
      set: {
        files: { rows: [['cart.ts', 'feeFor(order)'], ['order.ts', 'feeFor(order)'], ['receipt.ts', 'feeFor(order)'], ['email.ts', 'feeFor(order)']], bad: [] },
        delivery: { lines: ['export function feeFor(order) { … }', 'const zones = new Map()'], hot: [0], label: 'zones ไม่ได้ export' },
      },
      wires: { ask: { to: 'delivery.0', bad: false, color: 'teal', label: 'เรียกผ่านประตูนี้' } },
      hud: [{ label: 'ต้องแก้ตาม', value: '0 ไฟล์', tone: 'good' }],
    },
    'real-sms': {
      show: ['test', 'order', 'phone'], focus: ['test', 'order', 'phone'], set: { order: { bad: [1] }, phone: { badge: 'ได้ข้อความจริง', badgeTone: 'rose' } },
      wires: { run: { from: 'test', to: 'order', color: 'amber' }, out: { from: 'order.2', to: 'phone', color: 'rose', label: 'SMS' } },
    },
    'pass-in': {
      show: ['shop', 'order', 'phone'], focus: ['shop', 'order', 'phone'], set: { order: { lines: inject, hot: [0] } },
      wires: { run: { from: 'shop', to: 'order', color: 'amber', label: 'ส่ง realSms เข้าไป' }, out: { from: 'order.1', to: 'phone', color: 'teal', label: 'SMS' } },
    },
    fake: {
      show: ['test', 'order', 'fakeSms'], focus: ['test', 'order', 'fakeSms'], set: { order: { lines: inject, hot: [0] }, test: { lines: ['placeOrder(sample, fakeSms)'], hot: [0] } },
      wires: { run: { from: 'test', to: 'order', color: 'amber', label: 'ส่ง fakeSms เข้าไป' }, out: { from: 'order.1', to: 'fakeSms', color: 'teal', label: 'send' } },
      hud: [{ label: 'SMS ที่ออกไปจริง', value: '0', tone: 'good' }],
    },
    'too-early': {
      show: ['fee', 'vase', 'merged'], focus: ['fee', 'vase', 'merged'],
      wires: { a: { from: 'fee', to: 'merged', color: 'rose' }, b: { from: 'vase', to: 'merged', color: 'rose' } },
      hud: [{ label: 'สวิตช์ true, false', value: '3 ตัว', tone: 'bad' }],
    },
    'split-back': {
      show: ['fee', 'vase'], focus: ['fee', 'vase'],
      set: { fee: { at: [220, 190], w: 330, title: 'fee.ts', lines: ['let fee = 50 + km * 10', 'if (isRaining) fee += 20', 'return fee'], hot: [1], label: 'เปลี่ยนเมื่อค่าขนส่งเปลี่ยน' }, vase: { at: [490, 440], w: 330, title: 'vase.ts', lines: ['// วันแรกฟรี', 'const paid = days - 1', 'return 50 + paid * 10'], hot: [0, 1], label: 'เปลี่ยนเมื่อโปรโมชันเปลี่ยน' } },
      hud: [{ label: 'สวิตช์ true, false', value: '1 ตัว', tone: 'good' }],
    },
    sort: {
      show: ['call', 'engine', 'sorted'], focus: ['call', 'engine', 'sorted'],
      wires: { a: { from: 'call.1', to: 'engine', color: 'amber', label: 'วิธีเทียบ' }, b: { from: 'engine', to: 'sorted', color: 'teal', flip: true } },
    },
    recap: { like: 'small-door', hud: [{ label: 'เปลี่ยนหนึ่งเรื่อง', value: 'แก้ที่เดียว', tone: 'good' }] },
  },
});
