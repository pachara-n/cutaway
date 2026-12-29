import { definePractice } from '@/practice/types';

const BIGO = 'p02-big-o-intuition';
const ARRAY = 'p02-arrays-linked-lists-cache';
const HASH = 'p02-hash-tables-collisions';
const TREE = 'p02-trees-bst-btree-trie';

const load = (find: [number, string], add: [number, string]) => [
  { label: 'หาช่วงราคา', value: find[0], text: find[1], tone: find[0] > 1000 ? ('rose' as const) : ('teal' as const) },
  { label: 'เพิ่มหนึ่งคัน', value: add[0], text: add[1], tone: add[0] > 1000 ? ('rose' as const) : ('teal' as const) },
];
const sorted = ['900', '1,200', '2,350', '2,900', '3,100', '4,900', '5,500', '7,800'];

export default definePractice([
  {
    type: 'fix',
    id: 'p02-bike-price-range',
    titleTh: 'ร้านจักรยานมือสองกับช่วงราคา',
    hookTh: 'ลูกค้าถามเป็นช่วงราคา และมีรถเข้าใหม่ทั้งวัน จะเก็บรายการอย่างไรดี',
    minutes: 4,
    takeawayTh: 'ดูให้ครบว่าข้อมูลถูกใช้แบบไหนบ้าง ถ้าต้องหาเป็นช่วงและเพิ่มของใหม่บ่อยทั้งคู่ โครงสร้างที่เรียงลำดับไว้ในตัว เช่น ต้นไม้ มักเข้ากับงานที่สุด',
    start: 'start',
    promptTh: 'สมมติร้านมีจักรยาน 40,000 คัน เก็บใน Array ตามลำดับที่รถเข้ามา ลูกค้าชอบถามว่า "ราคา 2,000 ถึง 3,000 บาทมีคันไหนบ้าง" ซึ่งมักเจอราว 25 คัน และมีรถเข้าใหม่ทั้งวัน ควรเปลี่ยนไปเก็บแบบไหน',
    options: [
      { textTh: 'ใช้ Map โดยให้ราคาเป็นคีย์', step: 'map', result: 'worse', titleTh: 'เพิ่มเร็ว แต่หาเป็นช่วงยังต้องดูทุกคีย์', whyTh: 'Map เก่งเมื่อรู้คีย์ที่แน่นอน เช่น ราคา 2,350 บาทพอดี แต่คำถามนี้เป็นช่วง และ Map ไม่ได้เรียงตามราคา จึงยังต้องดูทุกราคาที่มีอยู่', link: { lesson: HASH, step: 'no-order' } },
      { textTh: 'เรียง Array ตามราคา แล้วหาจุดเริ่มทีละครึ่ง', step: 'array', result: 'partial', titleTh: 'หาเร็วขึ้นมาก แต่เพิ่มรถแล้วต้องเลื่อน', whyTh: 'การหาเหลือราว 16 ก้าว แล้วอ่านต่ออีก 25 คัน ดีมากสำหรับร้านที่ของไม่ค่อยเปลี่ยน แต่ร้านนี้มีรถเข้าทั้งวัน แต่ละคันอาจทำให้ต้องเลื่อนได้ถึง 40,000 ช่อง', link: { lesson: ARRAY, step: 'insert-front' } },
      { textTh: 'ใช้ต้นไม้สมดุลที่เรียงตามราคา', step: 'tree', result: 'solved', titleTh: 'หาเป็นช่วงได้ และเพิ่มรถโดยไม่ต้องเลื่อนใคร', whyTh: 'เดินลงไปหาจุดเริ่มราว 16 ก้าว แล้วเก็บต่ออีก 25 คัน ตอนเพิ่มรถก็เดินลงไปราว 16 ก้าวแล้วต่อโหนดใหม่ ทั้งสองงานจึงเบา', link: { lesson: TREE, step: 'range-walk' } },
      { textTh: 'ใช้ Linked List ที่เรียงตามราคา', step: 'list', result: 'worse', titleTh: 'ไม่ต้องเลื่อน แต่ต้องเดินหาที่ก่อนทุกครั้ง', whyTh: 'การต่อรถคันใหม่แก้ตัวชี้ไม่กี่จุดก็จริง แต่กว่าจะถึงราคาที่ถูกต้องต้องเดินจากคันแรกทีละคัน ทั้งตอนหาและตอนเพิ่มจึงอาจเดินถึง 40,000 ก้าว', link: { lesson: ARRAY, step: 'walk' } },
    ],
    story: {
      cast: {
        ask: { kind: 'card', at: [170, 150], w: 250, color: 'amber', title: 'ลูกค้าถามบ่อย', lines: ['ราคา 2,000 ถึง 3,000'], what: 'คำถามเป็นช่วง ไม่ได้ถามราคาเดียว' },
        fresh: { kind: 'card', at: [560, 150], w: 220, color: 'amber', title: 'รถเข้าใหม่ทั้งวัน', lines: ['เช่น 2,490 บาท'], what: 'รายการที่ต้องเพิ่มเข้าไปเรื่อยๆ' },
        shelf: { kind: 'cells', at: [360, 310], color: 'slate', cellW: 80, cells: ['4,900', '1,200', '2,350', '7,800', '2,900', '900', '5,500', '3,100'], label: 'Array ตามลำดับที่รถเข้ามา', what: 'ตัวอย่าง 8 คันจากทั้งหมด 40,000 คัน' },
        tree: { kind: 'tree', at: [360, 235], w: 600, color: 'teal', hot: ['t2350', 't2490', 't2900'], root: { id: 't3100', text: '3,100', kids: [{ id: 't1200', text: '1,200', kids: [{ id: 't900', text: '900' }, { id: 't2490', text: '2,490', kids: [{ id: 't2350', text: '2,350' }, { id: 't2900', text: '2,900' }] }] }, { id: 't5500', text: '5,500', kids: [{ id: 't4900', text: '4,900' }, { id: 't7800', text: '7,800' }] }] }, what: 'ราคาน้อยอยู่ซ้าย ราคามากอยู่ขวา' },
        work: { kind: 'bars', at: [360, 480], w: 640, color: 'slate', title: 'จำนวนก้าวต่อครั้ง โดยประมาณ', max: 40000, bars: load([40000, '40,000'], [1, '1']), what: 'งานสองอย่างที่ร้านนี้ทำบ่อย' },
      },
      wires: { q: { from: 'ask', to: 'shelf', color: 'amber', label: 'ต้องดูทุกคัน' } },
      steps: {
        start: { show: ['ask', 'fresh', 'shelf', 'work'], focus: ['ask', 'fresh', 'shelf', 'work'], wires: { q: true }, hud: [{ label: 'จักรยาน', value: '40,000 คัน' }] },
        map: { like: 'start', set: { shelf: { color: 'blue', label: 'Map: ช่องไม่ได้เรียงตามราคา', cells: ['', '5,500', '2,350', '', '900', '3,100', '2,900', '1,200'] } }, wires: { q: { bad: true, label: 'ยังต้องดูทุกราคา' } }, hud: [{ label: 'หาช่วงราคา', value: 'ถึง 40,000 ก้าว', tone: 'bad' }] },
        array: { like: 'start', set: { shelf: { color: 'teal', label: 'Array ที่เรียงตามราคา', cells: sorted, ok: [2, 3], bad: [4, 5, 6, 7] }, work: { bars: load([41, '41'], [40000, 'ถึง 40,000']) } }, wires: { q: { to: 'shelf.2', color: 'teal', label: '' }, i: { from: 'fresh', to: 'shelf.3', bad: true, label: 'แทรกแล้วต้องเลื่อน', labelT: 0.8 } }, hud: [{ label: 'เพิ่มหนึ่งคัน', value: 'ถึง 40,000 ก้าว', tone: 'warn' }] },
        list: { like: 'start', set: { shelf: { color: 'rose', label: 'Linked List: ต้องเริ่มเดินจากตัวแรก', cells: sorted.map((s, i) => (i < 7 ? `${s} →` : s)), cellW: 82, hot: [0] }, work: { bars: load([40000, 'ถึง 40,000'], [40000, 'ถึง 40,000']) } }, wires: { q: { to: 'shelf.0', bad: true, label: 'เริ่มตรงนี้เสมอ' } }, hud: [{ label: 'ทั้งสองงาน', value: 'ถึง 40,000 ก้าว', tone: 'bad' }] },
        tree: { show: ['tree', 'work'], focus: ['tree', 'work'], set: { work: { bars: load([41, '41'], [16, '16']) } }, hud: [{ label: 'หาช่วงราคา', value: '41 ก้าว', tone: 'good' }, { label: 'เพิ่มหนึ่งคัน', value: '16 ก้าว', tone: 'good' }] },
      },
    },
  },
  {
    type: 'spot',
    id: 'p02-library-report',
    titleTh: 'รายงานห้องสมุดที่ช้าลงทุกเดือน',
    hookTh: 'โค้ดสั้นแค่ 8 บรรทัด มีบรรทัดหนึ่งทำงานมากกว่าที่เห็น',
    minutes: 3,
    takeawayTh: 'บรรทัดที่อยู่ในลูปถูกทำซ้ำตามจำนวนรอบ ถ้าบรรทัดนั้นไล่ดูรายการยาวๆ ด้วย งานจะคูณกัน',
    start: 'start',
    promptTh: 'รายงานนี้หาชื่อคนที่คืนหนังสือเกินกำหนดและยังไม่จ่ายค่าปรับ ตอนเปิดห้องสมุดใหม่ๆ เร็วดี แต่ตอนนี้ช้ามาก แตะบรรทัดที่ทำให้งานโตเร็วที่สุด',
    hintTh: 'มองหาบรรทัดที่อยู่ในลูป แล้วถามว่าบรรทัดนั้นต้องไล่ดูรายการทั้งแถวด้วยไหม',
    targets: [{ pick: 'code.5', titleTh: 'find เป็นลูปที่ซ่อนอยู่ในลูป', whyTh: 'find ไล่ดู paidFines ทีละรายการ อย่างมาก 6,000 ครั้ง และถูกเรียก 8,000 รอบ รวมแล้วถึง 48 ล้านครั้ง ถ้าเก็บเลขที่จ่ายแล้วไว้ใน Set ก่อนเข้าลูป การถามแต่ละรอบเหลือราวก้าวเดียว', step: 'fixed', link: { lesson: BIGO, step: 'hidden-loop' } }],
    misses: {
      'code.0': 'บรรทัดนี้แค่สร้าง Map ว่างหนึ่งครั้ง ไม่ขึ้นกับจำนวนข้อมูล',
      'code.1': 'เป็นลูปจริง แต่วนแค่รอบเดียว 3,000 ก้าว และไม่ได้อยู่ในลูปอื่น จึงโตตามจำนวนสมาชิกเท่านั้น',
      'code.3': 'ลูปนี้วน 8,000 รอบ ซึ่งจำเป็นเพราะต้องดูทุกรายการ สิ่งที่ทำให้หนักคืองานข้างในแต่ละรอบ',
      'code.4': 'members เป็น Map การหยิบด้วยรหัสสมาชิกใช้ราวก้าวเดียว ถึงจะอยู่ในลูปก็ยังเบา',
      'code.6': 'push เพิ่มที่ท้ายแถว ไม่ต้องเลื่อนใคร เฉลี่ยแล้วใช้ก้าวเดียว',
      sizes: 'ตารางนี้บอกขนาดข้อมูล ลองเอาตัวเลขไปคูณกับบรรทัดที่อยู่ในลูปดู',
    },
    story: {
      cast: {
        code: { kind: 'code', at: [360, 225], w: 620, color: 'blue', title: 'รายงานค่าปรับ', lines: ['const members = new Map()', 'for (const m of allMembers) members.set(m.id, m)', 'const late = []', 'for (const b of overdue) {', '  const m = members.get(b.memberId)', '  const paid = paidFines.find(f => f.borrowId === b.id)', '  if (!paid) late.push(m.name)', '}'], what: 'โค้ดที่สร้างรายงานทุกเช้า' },
        sizes: { kind: 'table', at: [360, 485], w: 620, color: 'slate', title: 'ขนาดข้อมูลตอนนี้ (สมมติ)', cols: ['รายการ', 'ชนิด', 'จำนวน'], rows: [['allMembers', 'Array', '3,000'], ['overdue', 'Array', '8,000'], ['paidFines', 'Array', '6,000']], what: 'จำนวนรายการในแต่ละชุด' },
        work: { kind: 'bars', at: [360, 490], w: 620, color: 'slate', title: 'จำนวนก้าว โดยประมาณ', bars: [{ label: 'ก่อนแก้', value: 48_000_000, text: '48 ล้าน', tone: 'rose' }, { label: 'หลังแก้', value: 30_000, text: 'ราว 3 หมื่น', tone: 'teal' }], what: 'รวมการสร้าง Set แล้ว' },
      },
      steps: {
        start: { show: ['code', 'sizes'], focus: ['code', 'sizes'] },
        fixed: { show: ['code', 'work'], focus: ['code', 'work'], set: { code: { lines: ['const members = new Map()', 'for (const m of allMembers) members.set(m.id, m)', 'const paidIds = new Set(paidFines.map(f => f.borrowId))', 'const late = []', 'for (const b of overdue) {', '  const m = members.get(b.memberId)', '  const paid = paidIds.has(b.id)', '  if (!paid) late.push(m.name)', '}'], hot: [2, 6] } } },
      },
    },
  },
  {
    type: 'quiz',
    id: 'p02-choose-structure',
    titleTh: 'เลือกโครงสร้างให้เข้ากับงาน',
    hookTh: '5 สถานการณ์สั้นๆ ที่ต้องเดาว่างานจะเบาหรือหนัก',
    minutes: 4,
    takeawayTh: 'เริ่มจากถามว่าโค้ดทำอะไรกับข้อมูลบ่อยที่สุด แล้วเลือกโครงสร้างที่ทำงานนั้นได้เบา',
    questions: [
      { askTh: 'โค้ดจับคู่ผู้เล่นทุกคนกับผู้เล่นทุกคนเพื่อหาคะแนนที่ใกล้กัน ถ้าผู้เล่นเพิ่มจาก 2,000 เป็น 6,000 คน งานเพิ่มราวกี่เท่า', choices: ['3 เท่า เพราะผู้เล่นเพิ่ม 3 เท่า', '6 เท่า เพราะมีลูปสองชั้น', '9 เท่า เพราะ 3 × 3', 'เท่าเดิม เพราะโค้ดไม่ได้เปลี่ยน'], answer: 2, whyTh: 'งานแบบทุกคนเทียบกับทุกคนโตตาม n² ข้อมูลเพิ่ม 3 เท่า งานจึงเพิ่ม 3 × 3 เป็น 9 เท่า', link: { lesson: BIGO, step: 'slow-at-10000' } },
      { askTh: 'ร้านตัดผมเก็บคิวไว้ใน Array และใช้ shift() เรียกคนแรกออก พอคิวยาวมากๆ เกิดอะไรขึ้น', choices: ['ทุกคนที่เหลือต้องเลื่อนมาหนึ่งช่อง', 'คนที่เหลืออยู่ช่องเดิม จึงเร็วเสมอ', 'คิวเรียงลำดับใหม่ตามชื่อลูกค้า'], answer: 0, whyTh: 'ช่องของ Array ต้องติดกัน พอเอาตัวแรกออก ตัวที่เหลือจึงเลื่อนมาแทน ยิ่งคิวยาวยิ่งเลื่อนมาก คิวแบบนี้เหมาะกับโครงสร้างที่เอาตัวแรกออกได้เร็ว เช่น deque', link: { lesson: ARRAY, step: 'insert-front' } },
      { askTh: 'รหัสคูปอง "RAIN" กับ "SUN9" ได้เลขช่องเดียวกันใน Hash Table พอค้น "SUN9" ตารางรู้ได้อย่างไรว่าต้องหยิบอันไหน', choices: ['หยิบอันที่ใส่เข้ามาล่าสุดเสมอ', 'คำนวณเลขช่องใหม่จนได้เลขที่ไม่ซ้ำ', 'หยิบทั้งสองอันแล้วให้โค้ดของเราเลือก', 'เทียบคีย์ที่เก็บไว้กับคีย์ที่ใช้ค้น'], answer: 3, whyTh: 'ตารางเก็บคีย์ไว้คู่กับข้อมูลเสมอ เลขช่องพาไปถูกที่ แล้วการเทียบคีย์ช่วยยืนยันว่าเป็นรายการที่ต้องการ', link: { lesson: HASH, step: 'chain' } },
      { askTh: 'รวมยอดขายหนึ่งล้านรายการ แบบ Array กับแบบ Linked List อ่านครบทุกตัวเหมือนกัน ทำไม Array มักเสร็จก่อน', choices: ['เพราะ Array อ่านแค่ครึ่งเดียวก็พอ', 'เพราะ CPU ได้ช่องข้างๆ ติดมาในก้อนเดียวกัน', 'เพราะ Array เรียงยอดขายจากน้อยไปมากไว้แล้ว'], answer: 1, whyTh: 'ทั้งสองแบบเป็น O(n) แต่ CPU ยกข้อมูลจาก RAM มาเป็นก้อน ช่องของ Array ที่อยู่ติดกันจึงมาพร้อมกัน ส่วนโหนดที่กระจายกันต้องไปหยิบหลายรอบ', link: { lesson: ARRAY, step: 'cache' } },
      { askTh: 'ช่องค้นหาชื่อเพลงใช้ Trie พิมพ์ "ร" ตัวเดียวกลับช้ากว่าพิมพ์ "รัก" เพราะอะไร', choices: ['คำสั้นต้องเดินผ่านตัวอักษรมากกว่า', 'Trie ต้องเรียงคำทั้งหมดใหม่ทุกครั้งที่พิมพ์', 'มีคำที่ขึ้นต้นตรงกันมากกว่า จึงเก็บนานกว่า', 'ตัวอักษรเดียวใช้เดินใน Trie ไม่ได้'], answer: 2, whyTh: 'เดินไปถึง "ร" ใช้ก้าวเดียว แต่ใต้จุดนั้นมีเพลงจำนวนมากที่ต้องเดินเก็บ การแสดงแค่สิบคำแรกจึงช่วยได้', link: { lesson: TREE, step: 'trie' } },
    ],
  },
]);
