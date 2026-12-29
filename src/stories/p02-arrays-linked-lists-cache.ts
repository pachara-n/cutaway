import { defineStory } from '@/stage/types';

const songs = ['ฟ้า', 'ลม', 'ฝน', 'ดาว', 'เมฆ', 'เดือน', 'คลื่น', 'ทราย'];
const addr = songs.map((_, i) => String(1024 + i * 8));

export default defineStory({
  cast: {
    code: { kind: 'code', at: [180, 180], w: 290, color: 'amber', title: 'กดเพลงที่ 6', lines: ['const song = songs[5]', 'play(song)'], what: 'โค้ดที่ขอเพลงด้วยเลขช่อง เลขช่องเริ่มนับจาก 0' },
    app: { kind: 'screen', at: [540, 180], w: 260, color: 'blue', title: 'เพลย์ลิสต์', lines: ['5  เมฆ', '6  เดือน', '7  คลื่น'], hot: [1], what: 'หน้าจอที่ผู้ใช้เห็น นับเพลงแรกเป็น 1' },
    row: { kind: 'cells', at: [360, 440], color: 'teal', cellW: 80, index: true, cells: songs, label: 'songs ในหน่วยความจำ', what: 'Array วางทุกช่องติดกันและกว้างเท่ากัน' },
    math: { kind: 'card', at: [520, 180], w: 290, color: 'violet', title: 'หาที่อยู่ของช่อง 5', lines: ['เริ่มที่ 1024', '5 × 8 ไบต์ = 40', '1024 + 40 = 1064'], hot: [2], what: 'ที่อยู่เริ่มต้น บวกเลขช่องคูณความกว้างของช่อง' },
    before: { kind: 'cells', at: [200, 190], color: 'slate', cellW: 80, cells: songs.slice(0, 4), badge: 'ที่เดิม 4 ช่อง เต็มแล้ว', what: 'แถวก่อนเปลี่ยนแปลง' },
    fresh: { kind: 'card', at: [560, 190], w: 110, color: 'amber', title: 'เพลงใหม่', lines: ['เมฆ'], what: 'เพลงที่กำลังจะเพิ่มเข้าไป' },
    a: { kind: 'card', at: [125, 200], w: 170, color: 'teal', title: 'ที่อยู่ 1000', lines: ['ฟ้า', 'ถัดไป 3200'], what: 'เพลงแรก จดไว้ว่าเพลงถัดไปอยู่ที่ 3200' },
    b: { kind: 'card', at: [585, 200], w: 170, color: 'teal', title: 'ที่อยู่ 3200', lines: ['ลม', 'ถัดไป 1840'], what: 'เพลงที่สอง อยู่ไกลจากเพลงแรกก็ได้' },
    c: { kind: 'card', at: [125, 440], w: 170, color: 'teal', title: 'ที่อยู่ 1840', lines: ['ฝน', 'ถัดไป 5072'], what: 'เพลงที่สาม' },
    d: { kind: 'card', at: [585, 440], w: 170, color: 'teal', title: 'ที่อยู่ 5072', lines: ['ดาว', 'ถัดไป: ไม่มี'], what: 'เพลงสุดท้าย ไม่มีเพลงถัดไป' },
    add: { kind: 'card', at: [355, 130], w: 170, color: 'amber', title: 'ที่อยู่ 6400', lines: ['ไฟ', 'ถัดไป 3200'], hot: [1], what: 'เพลงใหม่ วางตรงที่ว่างที่ไหนก็ได้' },
    cpu: { kind: 'cpu', at: [110, 180], color: 'blue', label: 'CPU', what: 'ส่วนที่คำนวณ อ่านจากแคชได้เร็วกว่าอ่านจาก RAM มาก' },
    near: { kind: 'cells', at: [460, 180], color: 'violet', cellW: 56, cells: songs, label: 'แคช ที่พักของใกล้ CPU', what: 'หน่วยความจำขนาดเล็กที่เร็วมาก' },
    trips: { kind: 'bars', at: [360, 490], w: 640, color: 'slate', title: 'อ่าน 8 เพลงในตัวอย่างนี้ ไป RAM กี่รอบ', max: 8, bars: [{ label: 'Array', value: 1, text: '1 รอบ', tone: 'teal' }, { label: 'Linked List', value: 8, text: '8 รอบ', tone: 'rose' }], what: 'ตัวอย่างเมื่อช่องกว้าง 8 ไบต์ และ 8 ช่องอยู่ในก้อน 64 ไบต์เดียวกัน' },
    guide: { kind: 'table', at: [360, 190], w: 640, color: 'slate', title: 'งานไหนเหมาะกับแบบไหน', cols: ['งาน', 'Array', 'Linked List'], rows: [['หยิบลำดับที่ต้องการ', 'ก้าวเดียว', 'เดินทีละตัว'], ['วนอ่านทั้งหมด', 'มักเร็วกว่า', 'มักช้ากว่า'], ['เพิ่มที่หัวแถว', 'เลื่อนทุกตัว', 'เปลี่ยนตัวชี้'], ['เพิ่มที่ท้ายแถว', 'เฉลี่ยก้าวเดียว', 'ก้าวเดียว ถ้าจำตัวท้ายไว้']], what: 'ตารางเทียบงานที่ทำบ่อย' },
    deque: { kind: 'code', at: [360, 440], w: 480, color: 'blue', title: 'Python: คิวที่เอาตัวแรกออกได้เร็ว', lines: ['from collections import deque', 'queue = deque(["ฟ้า", "ลม"])', 'queue.append("ฝน")', 'queue.popleft()'], hot: [3], what: 'deque เพิ่มและลบได้เร็วทั้งหัวและท้าย' },
  },
  wires: {
    ab: { from: 'a.1', to: 'b.1', color: 'teal' },
    bc: { from: 'b.1', to: 'c', color: 'teal', straight: true },
    cd: { from: 'c.1', to: 'd.1', color: 'teal' },
  },
  steps: {
    playlist: { show: ['code', 'app', 'row'], focus: ['code', 'app', 'row'], set: { row: { pointers: { 'songs[5]': 5 } } }, wires: { tap: { from: 'app', to: 'code', color: 'amber' } } },
    address: {
      show: ['code', 'math', 'row'], focus: ['code', 'math', 'row'], set: { row: { hot: [5], index: addr, label: 'ที่อยู่ในหน่วยความจำ' } },
      wires: { calc: { from: 'code', to: 'math', color: 'amber' }, go: { from: 'math', to: 'row.5', color: 'teal', label: 'ไปที่ 1064', labelT: 0.55 } },
      hud: [{ label: 'คิดเลข', value: '1 ครั้ง', tone: 'good' }],
    },
    full: {
      show: ['before', 'fresh', 'row'], focus: ['before', 'fresh', 'row'], set: { row: { cells: [...songs.slice(0, 5), '', '', ''], hot: [4], label: 'ที่ใหม่ 8 ช่อง เหลือที่ว่าง 3 ช่อง' } },
      wires: { m0: { from: 'before.0', to: 'row.0', color: 'blue' }, m3: { from: 'before.3', to: 'row.3', color: 'blue', label: 'ย้าย 4 เพลง' }, put: { from: 'fresh', to: 'row.4', color: 'amber' } },
      hud: [{ label: 'จำนวนช่อง', value: '4 เป็น 8' }],
    },
    'insert-front': {
      show: ['before', 'fresh', 'row'], focus: ['before', 'fresh', 'row'],
      set: { before: { at: [425, 190], cellW: 64, cells: songs, badge: 'ก่อนแทรก' }, fresh: { at: [80, 190], lines: ['ไฟ'] }, row: { cellW: 71, cells: ['ไฟ', ...songs], hot: [0], bad: [1, 2, 3, 4, 5, 6, 7, 8], label: 'หลังแทรก ทุกเพลงเลขช่องเปลี่ยน' } },
      wires: { put: { from: 'fresh', to: 'row.0', color: 'amber' }, m0: { from: 'before.0', to: 'row.1', color: 'rose', straight: true }, m3: { from: 'before.3', to: 'row.4', color: 'rose', straight: true }, m7: { from: 'before.7', to: 'row.8', color: 'rose', straight: true } },
      hud: [{ label: 'ต้องเลื่อน', value: '8 เพลง', tone: 'bad' }],
    },
    chain: { show: ['a', 'b', 'c', 'd'], focus: ['a', 'b', 'c', 'd'], set: { a: { hot: [1] }, b: { hot: [1] }, c: { hot: [1] } }, wires: { ab: true, bc: true, cd: true } },
    relink: {
      show: ['a', 'b', 'c', 'd', 'add'], focus: ['a', 'add', 'b'], set: { a: { lines: ['ฟ้า', 'ถัดไป 6400'], hot: [1] } },
      wires: { bc: true, cd: true, n1: { from: 'a.1', to: 'add.1', color: 'amber' }, n2: { from: 'add.1', to: 'b.1', color: 'amber' } },
      hud: [{ label: 'แก้', value: '2 จุด', tone: 'good' }],
    },
    walk: {
      like: 'chain', set: { a: { hot: [], badge: 'ก้าวที่ 1' }, b: { hot: [], badge: 'ก้าวที่ 2' }, c: { hot: [], badge: 'ก้าวที่ 3' }, d: { hot: [0], badge: 'ก้าวที่ 4 เจอแล้ว', badgeTone: 'amber' } },
      hud: [{ label: 'ไปเพลงที่ 4', value: '4 ก้าว', tone: 'warn' }],
    },
    cache: {
      show: ['cpu', 'near', 'row'], focus: ['cpu', 'near', 'row'], set: { row: { index: addr, hot: [0], ok: [1, 2, 3, 4, 5, 6, 7], label: 'RAM: 8 ช่อง ช่องละ 8 ไบต์' }, near: { hot: [0], ok: [1, 2, 3, 4, 5, 6, 7] } },
      wires: { load: { from: 'row', to: 'near', color: 'violet', label: 'ยกมาทั้งก้อน 64 ไบต์' }, read: { from: 'near', to: 'cpu', color: 'teal' } },
      hud: [{ label: 'ไป RAM', value: '1 รอบ', tone: 'good' }],
    },
    scattered: {
      show: ['cpu', 'a', 'b', 'c', 'd', 'trips'], focus: ['cpu', 'a', 'b', 'c', 'd', 'trips'],
      set: { cpu: { at: [100, 150] }, a: { at: [330, 135], badge: 'ไป RAM รอบ 1', badgeTone: 'rose' }, b: { at: [590, 135], badge: 'ไป RAM รอบ 2', badgeTone: 'rose' }, c: { at: [330, 330], badge: 'ไป RAM รอบ 3', badgeTone: 'rose' }, d: { at: [590, 330], badge: 'ไป RAM รอบ 4', badgeTone: 'rose', lines: ['ดาว', 'ถัดไป 7216'] } },
      wires: { ab: true, bc: { to: 'c.0' }, cd: true, go: { from: 'cpu', to: 'a', color: 'blue' } },
    },
    choose: { show: ['guide', 'deque'], focus: ['guide', 'deque'] },
    recap: {
      show: ['row', 'a', 'add', 'b'], focus: ['row', 'a', 'add', 'b'],
      set: { row: { at: [360, 190], label: 'Array: วางติดกัน คำนวณที่อยู่ได้', hot: [5] }, a: { at: [125, 440], lines: ['ฟ้า', 'ถัดไป 6400'] }, add: { at: [355, 410], color: 'teal', hot: [], badge: 'Linked List: จดที่อยู่ของตัวถัดไป' }, b: { at: [585, 440] } },
      wires: { n1: { from: 'a.1', to: 'add.1', color: 'teal' }, n2: { from: 'add.1', to: 'b.1', color: 'teal' } },
    },
  },
});
