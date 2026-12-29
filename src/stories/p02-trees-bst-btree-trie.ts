import { defineStory, type TreeNode } from '@/stage/types';

const n = (v: number, ...kids: TreeNode[]): TreeNode => ({ id: `k${v}`, text: `${v}`, kids });
const gap = (id: string): TreeNode => ({ id, text: 'ว่าง' });
const full = n(200, n(100, n(60), n(150)), n(320, n(260), n(450)));
const grown = n(200, n(100, n(60), n(150, gap('g'), n(180))), n(320, n(260), n(450)));
const line = n(60, gap('g1'), n(100, gap('g2'), n(150, gap('g3'), n(200, gap('g4'), n(260)))));
const even = n(100, n(60), n(200, n(150), n(260)));

export default defineStory({
  cast: {
    ask: { kind: 'card', at: [150, 160], w: 210, color: 'amber', title: 'ลูกค้าถาม', lines: ['ราคา 90 ถึง 190'], what: 'สิ่งที่กำลังหา' },
    fresh: { kind: 'card', at: [560, 160], w: 170, color: 'amber', title: 'กระเป๋าใหม่', lines: ['180 บาท'], what: 'ราคาที่ต้องเพิ่มเข้าไปให้ถูกลำดับ' },
    shelf: { kind: 'cells', at: [360, 390], color: 'slate', cellW: 90, index: true, cells: ['60', '100', '150', '200', '260', '320', '450'], ok: [1, 2], bad: [3, 4, 5, 6], label: 'Array ที่เรียงราคาไว้', what: 'หาเป็นช่วงง่าย แต่แทรกตรงกลางต้องเลื่อนตัวที่เหลือ' },
    tree: { kind: 'tree', at: [360, 390], w: 620, color: 'teal', root: full, what: 'แต่ละโหนดมีได้สองกิ่ง ซ้ายน้อยกว่า ขวามากกว่า' },
    less: { kind: 'card', at: [125, 170], w: 180, color: 'violet', lines: ['น้อยกว่า 200', 'ไปทางซ้าย'], what: 'กติกาฝั่งซ้าย' },
    more: { kind: 'card', at: [595, 170], w: 180, color: 'violet', lines: ['มากกว่า 200', 'ไปทางขวา'], what: 'กติกาฝั่งขวา' },
    trail: { kind: 'card', at: [570, 160], w: 230, color: 'violet', title: 'เส้นทาง', lines: ['150 < 200 ไปซ้าย', '150 > 100 ไปขวา', '150 เจอแล้ว'], hot: [2], what: 'การเทียบทีละก้าว' },
    db: { kind: 'database', at: [560, 190], color: 'blue', label: 'ฐานข้อมูลบนดิสก์', what: 'ข้อมูลจำนวนมากเก็บบนดิสก์ ซึ่งอ่านช้ากว่าหน่วยความจำ' },
    levels: { kind: 'cells', at: [360, 340], color: 'rose', cellW: 32, cells: Array.from({ length: 20 }, (_, i) => `${i + 1}`), label: 'หนึ่งช่อง = หนึ่งชั้น = อ่านดิสก์หนึ่งรอบ', what: 'ต้องเดินลงทีละชั้น จะรู้ว่าไปไหนต่อก็เมื่ออ่านชั้นนี้เสร็จ' },
    reads: { kind: 'bars', at: [360, 480], w: 640, color: 'slate', title: 'ต้องอ่านดิสก์อย่างมากกี่รอบ (ข้อมูล 1 ล้านแถว)', max: 20, bars: [{ label: 'แยก 2 ทาง', value: 20, text: '20 รอบ', tone: 'rose' }], what: 'ตัวอย่างเมื่อแต่ละชั้นอยู่คนละหน้า' },
    btree: { kind: 'tree', at: [360, 230], w: 670, color: 'teal', root: { id: 'root', text: '100 | 200 | 320', kids: [{ id: 'l1', text: '60 | 90' }, { id: 'l2', text: '100 | 150 | 180' }, { id: 'l3', text: '200 | 260' }, { id: 'l4', text: '320 | 450' }] }, what: 'หนึ่งโหนดเก็บได้หลายค่า ในภาพย่อให้เหลือไม่กี่ค่า ของจริงเก็บได้หลายร้อย' },
    sql: { kind: 'code', at: [360, 160], w: 420, color: 'amber', title: 'SQL', lines: ['SELECT * FROM bags', 'WHERE price BETWEEN 90 AND 190'], hot: [1], what: 'คำสั่งขอกระเป๋าทุกใบที่ราคาอยู่ในช่วง' },
    box: { kind: 'screen', at: [140, 190], w: 220, color: 'amber', title: 'ค้นหาคำ', lines: ['กา|'], hot: [0], what: 'ผู้ใช้พิมพ์มาแล้วสองตัวอักษร' },
    trie: {
      kind: 'tree', at: [490, 320], w: 400, color: 'teal', what: 'แต่ละโหนดคือหนึ่งตัวอักษร คำที่ขึ้นต้นเหมือนกันใช้เส้นทางร่วมกัน',
      root: { id: 'top', text: 'เริ่ม', kids: [{ id: 'k', text: 'ก', kids: [{ id: 'ka', text: 'า', kids: [{ id: 'kaw', text: 'ว' }, { id: 'kang', text: 'ง' }] }, { id: 'kb', text: 'บ' }] }, { id: 'x', text: 'ข', kids: [{ id: 'xa', text: 'า', kids: [{ id: 'xaw', text: 'ว' }] }] }] },
    },
    found: { kind: 'card', at: [130, 440], w: 200, color: 'emerald', title: 'คำแนะนำ', lines: ['กา', 'กาว', 'กาง'], what: 'ทุกคำที่อยู่ใต้จุดที่เดินไปถึง' },
    guide: { kind: 'table', at: [360, 180], w: 650, color: 'slate', title: 'อยากทำอะไร ใช้อะไร', cols: ['งาน', 'โครงสร้าง'], rows: [['หาด้วยคีย์ตรงๆ', 'Hash Table'], ['หาเป็นช่วงหรือเรียงลำดับ ในหน่วยความจำ', 'ต้นไม้สมดุล'], ['หาเป็นช่วงหรือเรียงลำดับ ในฐานข้อมูล', 'ดัชนี B-tree'], ['หาคำที่ขึ้นต้นเหมือนกัน', 'Trie']], what: 'เลือกจากคำถามที่ถามบ่อยที่สุด' },
  },
  steps: {
    'price-range': {
      show: ['ask', 'fresh', 'shelf'], focus: ['ask', 'fresh', 'shelf'],
      wires: { r: { from: 'ask', to: 'shelf.1', color: 'teal', label: 'อยู่ตรงนี้' }, ins: { from: 'fresh', to: 'shelf.3', color: 'amber', label: 'ต้องแทรกหน้า 200', labelT: 0.6 } },
      hud: [{ label: 'ต้องเลื่อน', value: '4 ใบ', tone: 'bad' }],
    },
    'small-left': {
      show: ['less', 'more', 'tree'], focus: ['less', 'more', 'tree'], set: { tree: { hot: ['k200'] } },
      wires: { l: { from: 'less', to: 'tree.k100', color: 'violet' }, m: { from: 'more', to: 'tree.k320', color: 'violet' } },
    },
    search: {
      show: ['ask', 'trail', 'tree'], focus: ['ask', 'trail', 'tree'], set: { ask: { at: [150, 170], title: 'กำลังหา', lines: ['150 บาท'] }, tree: { hot: ['k200', 'k100', 'k150'] } },
      wires: { s: { from: 'ask', to: 'tree.k200', color: 'amber' } }, hud: [{ label: 'ดูไป', value: '3 จาก 7 ใบ', tone: 'good' }],
    },
    insert: {
      show: ['fresh', 'trail', 'tree'], focus: ['fresh', 'trail', 'tree'],
      set: { fresh: { at: [150, 170] }, trail: { lines: ['180 < 200 ไปซ้าย', '180 > 100 ไปขวา', '180 > 150 ไปขวา'], hot: [] }, tree: { at: [360, 410], root: grown, hot: ['k200', 'k100', 'k150', 'k180'] } },
      wires: { s: { from: 'fresh', to: 'tree.k200', color: 'amber' } }, hud: [{ label: 'ต้องเลื่อน', value: '0 ใบ', tone: 'good' }],
    },
    'range-walk': {
      show: ['ask', 'trail', 'tree'], focus: ['ask', 'trail', 'tree'],
      set: { ask: { at: [150, 170] }, trail: { title: 'ผลลัพธ์', color: 'emerald', lines: ['100', '150', '180'], hot: [] }, tree: { at: [360, 410], root: grown, hot: ['k100', 'k150', 'k180'] } },
      wires: { s: { from: 'ask', to: 'tree.k200', color: 'amber' } }, hud: [{ label: 'ข้ามไป', value: '3 ใบทางขวา', tone: 'good' }],
    },
    lopsided: {
      show: ['fresh', 'tree'], focus: ['fresh', 'tree'],
      set: { fresh: { at: [130, 330], w: 200, title: 'ใส่ตามลำดับนี้', lines: ['60, 100, 150,', '200, 260'] }, tree: { at: [475, 330], w: 420, root: line, hot: [], bad: ['k60', 'k100', 'k150', 'k200', 'k260'] } },
      hud: [{ label: 'หา 260 ต้องดู', value: '5 ตัว', tone: 'bad' }],
    },
    balance: {
      show: ['fresh', 'tree'], focus: ['fresh', 'tree'],
      set: { fresh: { at: [150, 470], w: 220, title: 'ใส่ตามลำดับเดิม', lines: ['60, 100, 150,', '200, 260'] }, tree: { at: [380, 270], w: 560, root: even, hot: ['k100', 'k200', 'k260'] } },
      hud: [{ label: 'หา 260 ต้องดู', value: '3 ตัว', tone: 'good' }],
    },
    disk: {
      show: ['ask', 'db', 'levels', 'reads'], focus: ['ask', 'db', 'levels', 'reads'], set: { db: { at: [560, 170] }, ask: { at: [180, 170], w: 260, title: 'หาหนึ่งแถว', lines: ['จาก 1,000,000 แถว'] } },
      wires: { q: { from: 'ask', to: 'db', color: 'amber', flow: 'both', label: 'อ่าน 20 รอบ' } }, hud: [{ label: 'ความสูง', value: 'ราว 20 ชั้น', tone: 'bad' }],
    },
    'wide-node': {
      show: ['btree', 'reads'], focus: ['btree', 'reads'],
      set: { btree: { label: 'หนึ่งกล่อง = หนึ่งหน้าบนดิสก์', sub: 'ภาพย่อ ของจริงหนึ่งกล่องแยกได้หลายร้อยทาง' }, reads: { bars: [{ label: 'แยก 2 ทาง', value: 20, text: '20 รอบ', tone: 'rose' }, { label: 'แยก 200 ทาง', value: 3, text: '3 รอบ', tone: 'teal' }] } },
      hud: [{ label: 'ความสูง', value: '3 ชั้น', tone: 'good' }],
    },
    leaves: {
      show: ['sql', 'btree'], focus: ['sql', 'btree'], set: { btree: { at: [360, 410], hot: ['root', 'l1', 'l2'] } },
      wires: { q: { from: 'sql', to: 'btree.root', color: 'amber' }, n1: { from: 'btree.l1', to: 'btree.l2', color: 'teal' }, n2: { from: 'btree.l2', to: 'btree.l3', color: 'slate' }, n3: { from: 'btree.l3', to: 'btree.l4', color: 'slate', flow: 'none' } },
      hud: [{ label: 'เดินลง', value: '1 ครั้ง', tone: 'good' }],
    },
    trie: {
      show: ['box', 'trie', 'found'], focus: ['box', 'trie', 'found'], set: { trie: { hot: ['top', 'k', 'ka'] } },
      wires: { r: { from: 'trie.ka', to: 'found', color: 'emerald' } }, hud: [{ label: 'เดิน', value: '2 ก้าว', tone: 'good' }, { label: 'เก็บคำ', value: '3 คำ' }],
    },
    recap: { show: ['guide', 'tree'], focus: ['guide', 'tree'], set: { tree: { at: [360, 440], w: 560, hot: ['k200', 'k100', 'k150'] } } },
  },
});
