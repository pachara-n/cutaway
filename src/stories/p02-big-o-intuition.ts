import { defineStory } from '@/stage/types';

const N2 = { name: 'O(n²)', points: [0, 1, 4, 9, 16, 25, 36], tone: 'rose' as const };
const N = { name: 'O(n)', points: [0, 1, 2, 3, 4, 5, 6], tone: 'blue' as const };
const LOG = { name: 'O(log n)', points: [0, 1, 1.58, 2, 2.32, 2.58, 2.81, 3], tone: 'violet' as const };
const small = { label: '50 ชิ้น', value: 2500, text: '2,500', tone: 'teal' as const };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export default defineStory({
  cast: {
    code: { kind: 'code', at: [230, 160], color: 'blue', title: 'พัสดุที่ยังไม่มีคนรับ', w: 400, lines: ['const waiting = parcels.filter(', '  p => !picked.includes(p.id)', ')'], what: 'โค้ดที่คัดเฉพาะพัสดุซึ่งไม่อยู่ในรายการที่รับแล้ว' },
    laptop: { kind: 'laptop', at: [580, 160], color: 'blue', label: 'เครื่องของเนม', what: 'เครื่องที่ใช้ทดสอบโค้ดก่อนเปิดให้คนอื่นใช้' },
    phone: { kind: 'phone', at: [130, 420], color: 'blue', label: 'มือถือเก่า', what: 'เครื่องที่ช้ากว่า แต่ต้องทำจำนวนก้าวเท่ากัน' },
    work: { kind: 'bars', at: [360, 420], w: 640, color: 'slate', title: 'ต้องเทียบอย่างมาก (ครั้ง)', max: 100_000_000, bars: [small], what: 'จำนวนครั้งที่โค้ดต้องเทียบเลขพัสดุ นับกรณีที่ต้องดูจนครบ' },
    parcels: { kind: 'cells', at: [360, 320], color: 'amber', cellW: 72, cells: ['A12', 'B07', 'C33', 'D41', 'E09', 'F28', 'G15', 'H50'], badge: 'parcels: filter วนทีละชิ้น', what: 'พัสดุทั้งหมด filter หยิบมาถามทีละชิ้น' },
    picked: { kind: 'cells', at: [360, 470], color: 'slate', cellW: 72, cells: ['K02', 'A12', 'M19', 'E09', 'P31', 'B07', 'Q44', 'R08'], label: 'picked: includes ไล่ดูทุกช่อง', what: 'รายการที่มีคนมารับแล้ว' },
    timing: { kind: 'table', at: [470, 300], w: 440, color: 'slate', title: 'สมมติรันโค้ดเดียวกัน พัสดุ 1,000 ชิ้น', cols: ['เครื่อง', 'เวลา', 'เทียบอย่างมาก'], rows: [['โน้ตบุ๊ก', '3 ms', '1,000,000'], ['มือถือเก่า', '20 ms', '1,000,000']], what: 'เวลาเปลี่ยนตามเครื่อง แต่จำนวนก้าวขึ้นกับโค้ดและข้อมูล' },
    plot: { kind: 'plot', at: [360, 320], w: 640, color: 'slate', series: [N2, N], xLabel: 'จำนวนข้อมูล (n)', yLabel: 'จำนวนก้าว', what: 'กราฟรูปแบบการโต ยิ่งชันยิ่งช้าเร็วเมื่อข้อมูลเพิ่ม' },
    shelf: { kind: 'cells', at: [360, 170], color: 'teal', cellW: 62, index: true, cells: ['A12', 'B07', 'C33', 'D41', 'E09', 'F28', 'G15', 'H50', 'J66', 'K02'], label: 'ชั้นวางที่มีเลขช่อง', what: 'รู้เลขช่องก็เปิดได้เลย ไม่ต้องไล่ดูช่องก่อนหน้า' },
    pick: { kind: 'code', at: [175, 430], w: 230, color: 'amber', title: 'หยิบตรงช่อง', lines: ['shelf[2]'], what: 'บอกเลขช่องที่ต้องการตรงๆ' },
    sorted: { kind: 'cells', at: [360, 130], color: 'teal', cellW: 41, cells: ['03', '08', '12', '19', '23', '30', '37', '41', '48', '55', '64', '70', '77', '82', '90', '96'], hot: [10], dim: [...range(0, 7), ...range(12, 15)], pointers: { '1': 8, '2': 12, '3': 10, '4': 11 }, label: 'เลขพัสดุที่เรียงไว้ ตัวเลขเหลืองคือลำดับที่ดู', what: 'ข้อมูลที่เรียงแล้ว ดูตัวกลางก็รู้ว่าคำตอบอยู่ฝั่งไหน' },
    left: { kind: 'bars', at: [205, 420], w: 370, color: 'teal', title: 'เหลือให้ดูกี่ชิ้น', max: 16, bars: [{ label: 'เริ่ม', value: 16, text: '16' }, { label: 'รอบ 1', value: 8, text: '8' }, { label: 'รอบ 2', value: 4, text: '4' }, { label: 'รอบ 3', value: 2, text: '2' }, { label: 'รอบ 4', value: 1, text: '1' }], what: 'จำนวนที่เหลือหลังทิ้งไปทีละครึ่ง' },
    copy: { kind: 'cells', at: [360, 290], color: 'teal', cellW: 72, cells: ['A12', 'B07', 'E09', 'K02', 'M19', 'P31', 'Q44', 'R08'], badge: 'pickedSet: ชุดที่เก็บเพิ่ม', what: 'Set เก็บข้อมูลอีกชุดในรูปที่ค้นได้เร็ว' },
    trade: { kind: 'table', at: [360, 460], w: 600, color: 'slate', title: 'รายการละ 10,000 ชิ้น', cols: ['วิธี', 'จำนวนก้าว', 'เก็บเพิ่ม'], rows: [['includes ในลูป', '100,000,000', 'ไม่มี'], ['สร้าง Set ก่อน', '20,000', '10,000 รายการ']], what: 'ตารางเทียบสิ่งที่ได้กับสิ่งที่จ่าย' },
    growth: { kind: 'table', at: [360, 190], w: 660, color: 'slate', title: 'จำนวนก้าวโดยประมาณ', cols: ['รูปแบบ', 'n = 10', 'n = 1,000', 'n = 1,000,000'], rows: [['O(1)', '1', '1', '1'], ['O(log n)', '4', '10', '20'], ['O(n)', '10', '1,000', '1,000,000'], ['O(n²)', '100', '1,000,000', '1,000,000,000,000']], what: 'แทน n ด้วยขนาดข้อมูลจริง แล้วดูว่าก้าวเยอะแค่ไหน' },
  },
  steps: {
    'fast-at-50': { show: ['code', 'laptop', 'work'], focus: ['code', 'laptop', 'work'], hud: [{ label: 'พัสดุ', value: '50 ชิ้น', tone: 'good' }] },
    'slow-at-10000': {
      like: 'fast-at-50', set: { laptop: { fault: true, label: 'หน้าเว็บค้าง' }, work: { bars: [small, { label: '1,000 ชิ้น', value: 1_000_000, text: '1 ล้าน', tone: 'amber' }, { label: '10,000 ชิ้น', value: 100_000_000, text: '100 ล้าน', tone: 'rose' }] } },
      hud: [{ label: 'พัสดุ', value: '10,000 ชิ้น', tone: 'bad' }],
    },
    'hidden-loop': {
      show: ['code', 'parcels', 'picked'], focus: ['code', 'parcels', 'picked'], set: { code: { hot: [1] }, parcels: { hot: [2] } },
      wires: { a: { from: 'parcels.2', to: 'picked.0', color: 'amber' }, b: { from: 'parcels.2', to: 'picked.7', color: 'amber', label: 'เทียบทีละช่อง', labelT: 0.55 } },
      hud: [{ label: 'พัสดุ 1 ชิ้น', value: '8 ครั้ง', tone: 'warn' }, { label: 'ครบ 8 ชิ้น', value: '64 ครั้ง', tone: 'bad' }],
    },
    'count-steps': {
      show: ['code', 'laptop', 'phone', 'timing'], focus: ['laptop', 'phone', 'timing'], set: { code: { at: [470, 460], title: 'โค้ดเดียวกัน' }, laptop: { at: [130, 170] }, timing: { at: [470, 270] } },
      wires: { l: { from: 'laptop', to: 'timing.0', color: 'blue', flow: 'none' }, p: { from: 'phone', to: 'timing.1', color: 'blue', flow: 'none' } },
    },
    'big-o': { show: ['plot'], focus: ['plot'] },
    constant: {
      show: ['shelf', 'pick', 'plot'], focus: ['shelf', 'pick', 'plot'],
      set: { shelf: { hot: [2] }, plot: { at: [520, 430], w: 360, series: [N, { name: 'O(1)', points: [1, 1, 1, 1, 1, 1, 1], tone: 'teal' }] } },
      wires: { go: { from: 'pick', to: 'shelf.2', color: 'amber' } }, hud: [{ label: '10 ช่อง', value: '1 ก้าว', tone: 'good' }, { label: 'ล้านช่อง', value: '1 ก้าว', tone: 'good' }],
    },
    halve: {
      show: ['sorted', 'left', 'plot'], focus: ['sorted', 'left', 'plot'],
      set: { plot: { at: [555, 420], w: 290, series: [{ ...N, points: [0, 1, 2, 3, 4, 5, 6, 7] }, LOG] } },
      hud: [{ label: '16 ชิ้น', value: '4 รอบ', tone: 'good' }, { label: 'ล้านชิ้น', value: 'ราว 20 รอบ', tone: 'good' }],
    },
    'set-fix': {
      show: ['code', 'laptop', 'work'], focus: ['code', 'laptop', 'work'],
      set: {
        code: { lines: ['const pickedSet = new Set(picked)', 'const waiting = parcels.filter(', '  p => !pickedSet.has(p.id)', ')'], hot: [0, 2] }, laptop: { label: 'เปิดได้เร็ว' },
        work: { title: 'จำนวนก้าว เมื่อมีรายการละ 10,000 ชิ้น', bars: [{ label: 'includes', value: 100_000_000, text: '100 ล้าน', tone: 'rose' }, { label: 'Set', value: 20_000, text: '20,000', tone: 'teal' }] },
      },
      hud: [{ label: 'งานเหลือ', value: '20,000 ก้าว', tone: 'good' }],
    },
    'memory-cost': {
      show: ['picked', 'copy', 'trade'], focus: ['picked', 'copy', 'trade'], set: { picked: { at: [360, 150], label: undefined, badge: 'picked: ชุดเดิม' }, trade: { hot: [1] } },
      wires: { dup: { from: 'picked', to: 'copy', color: 'teal' } }, hud: [],
    },
    'real-size': { show: ['growth', 'plot'], focus: ['growth', 'plot'], set: { growth: { bad: [3] }, plot: { at: [360, 435], w: 400 } } },
    recap: {
      like: 'real-size', set: { growth: { w: 620, bad: [], title: 'เห็นแบบนี้ เดาได้ว่า', cols: ['โค้ดทำอะไร', 'งานโตแบบ'], rows: [['หยิบตรงช่อง หรือถาม Set', 'O(1)'], ['ข้อมูลเรียงไว้ ตัดทีละครึ่ง', 'O(log n)'], ['วนดูทุกชิ้นหนึ่งรอบ', 'O(n)'], ['includes อยู่ในลูป', 'O(n²)']] } },
    },
  },
});
