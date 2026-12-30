import { defineStory } from '@/stage/types';

const root = { id: 'w', text: 'งานแต่ง', kids: [{ id: 'm', text: 'เช้า', kids: [{ id: 'p', text: 'พิธี' }, { id: 'g', text: 'แขก' }] }, { id: 'e', text: 'เย็น', kids: [{ id: 'c', text: 'เค้ก' }, { id: 'd', text: 'เต้นรำ' }] }] };
const summed = { id: 'w', text: 'รวม 110', kids: [{ id: 'm', text: 'เช้า 65', kids: [{ id: 'p', text: 'พิธี 40' }, { id: 'g', text: 'แขก 25' }] }, { id: 'e', text: 'เย็น 45', kids: [{ id: 'c', text: 'เค้ก 15' }, { id: 'd', text: 'เต้น 30' }] }] };

export default defineStory({
  cast: {
    tree: { kind: 'tree', at: [360, 190], color: 'teal', root, hot: ['w'], what: 'โฟลเดอร์ของงานแต่งหนึ่งงาน แต่ละกล่องคือหนึ่งโฟลเดอร์' },
    note: { kind: 'table', at: [360, 460], color: 'violet', title: 'ถามว่า มีรูปกี่ใบ', cols: ['ถามใคร', 'ตอบว่า'], rows: [['งานแต่ง', 'ขอถามเช้ากับเย็นก่อน'], ['เช้า', 'ขอถามพิธีกับแขกก่อน'], ['พิธี', '?']], hot: [0], w: 460, what: 'คำถามเดียวกันทุกแถว เปลี่ยนแค่คนที่ถูกถาม' },
    code: { kind: 'code', at: [360, 450], color: 'blue', title: 'count.js', lines: ['function count(folder) {', '  let sum = folder.photos.length', '  for (const f of folder.folders) sum += count(f)', '  return sum', '}'], hot: [1, 2], w: 480, what: 'ฟังก์ชันที่เรียกตัวเองกับโฟลเดอร์ข้างใน' },
    post: { kind: 'tree', at: [190, 300], color: 'amber', root: { id: 'a', text: 'ความเห็น', kids: [{ id: 'b', text: 'ตอบ', kids: [{ id: 'c', text: 'ตอบ' }] }, { id: 'd', text: 'ตอบ' }] }, hot: ['a'], label: 'ความเห็นที่ตอบกัน', what: 'คำตอบแต่ละอันก็เป็นความเห็นเหมือนกัน' },
    html: { kind: 'tree', at: [530, 300], color: 'blue', root: { id: 'a', text: 'body', kids: [{ id: 'b', text: 'ul', kids: [{ id: 'c', text: 'li' }, { id: 'e', text: 'li' }] }, { id: 'd', text: 'p' }] }, hot: ['a'], label: 'หน้าเว็บ', what: 'กล่อง HTML ที่ซ้อนอยู่ในกล่อง' },
    row: { kind: 'cells', at: [360, 170], color: 'amber', cells: ['120', '180', '60'], cellW: 130, hot: [0, 1, 2], label: 'ตะกร้าเป็นแถวเดียว ใช้ลูป', what: 'ไม่มีอะไรซ้อนกัน วนจากซ้ายไปขวาก็พอ' },
    todo: { kind: 'table', at: [360, 440], color: 'violet', title: 'ใช้ลูปกับของที่ซ้อนกัน', cols: ['เปิดอยู่', 'รอเปิด'], rows: [['งานแต่ง', 'เช้า, เย็น'], ['เย็น', 'เช้า, เค้ก, เต้นรำ'], ['เต้นรำ', 'เช้า, เค้ก']], hot: [2], w: 480, what: 'รายการของเราเองที่จำว่าเหลือโฟลเดอร์ไหน' },
    ask: { kind: 'tree', at: [360, 190], color: 'rose', root: { id: 'a', text: '5 ขั้น', kids: [{ id: 'b', text: '4', kids: [{ id: 'c', text: '3' }, { id: 'd', text: '2' }] }, { id: 'e', text: '3', kids: [{ id: 'f', text: '2' }, { id: 'g', text: '1' }] }] }, bad: ['c', 'e'], what: 'เรื่อง 3 ขั้นถูกถามสองครั้ง ทั้งที่คำตอบเหมือนเดิม' },
  },
  steps: {
    nested: { show: ['tree', 'note'], focus: ['tree', 'note'], set: { note: { color: 'rose', title: 'ถ้าเขียนลูปซ้อนลูป', cols: ['งาน', 'ซ้อนกี่ชั้น', 'ต้องเขียน'], rows: [['งานนี้', '3', 'ลูปซ้อน 3 ชั้น'], ['งานหน้า', '5', 'แก้โค้ดใหม่'], ['งานถัดไป', '?', 'เดาไม่ได้']], hot: [], bad: [1, 2], what: 'ลูปซ้อนต้องรู้จำนวนชั้นล่วงหน้า' } } },
    'same-question': { show: ['tree', 'note'], focus: ['tree', 'note'], set: { tree: { hot: ['w', 'm', 'e'] }, note: { hot: [0, 1] } } },
    stop: { show: ['tree', 'note'], focus: ['tree', 'note'], set: { tree: { hot: ['p'] }, note: { rows: [['งานแต่ง', 'รอเช้ากับเย็น'], ['เช้า', 'รอพิธีกับแขก'], ['พิธี', '40 ใบ ตอบได้เลย']], hot: [2] } } },
    up: { show: ['tree', 'note'], focus: ['tree', 'note'], set: { tree: { root: summed, hot: ['w', 'm', 'e'] }, note: { title: 'รวมจากล่างขึ้นบน', cols: ['โฟลเดอร์', 'บวกอะไร', 'ได้'], rows: [['เช้า', '40 + 25', '65'], ['เย็น', '15 + 30', '45'], ['งานแต่ง', '65 + 45', '110']], hot: [2] } }, hud: [{ label: 'ทั้งหมด', value: '110 ใบ', tone: 'good' }] },
    code: { show: ['tree', 'code'], focus: ['tree', 'code'], set: { tree: { root: summed, hot: ['w'] } } },
    waiting: { show: ['tree', 'note'], focus: ['tree', 'note'], set: { tree: { hot: ['w', 'm', 'p'] }, note: { title: 'สแตก บนสุดคือตัวที่กำลังทำ', cols: ['โฟลเดอร์', 'สถานะ'], rows: [['พิธี', 'กำลังนับ'], ['เช้า', 'รอพิธี'], ['งานแต่ง', 'รอเช้า']], hot: [0], what: 'รายการที่เครื่องต้องจำไว้ระหว่างรอคำตอบ' } } },
    circle: { show: ['tree', 'note'], focus: ['tree', 'note'], set: { tree: { root: { ...root, kids: [root.kids[0], { id: 'e', text: 'เย็น', kids: [{ id: 'c', text: 'เค้ก' }, { id: 'd', text: 'ทางลัด' }] }] }, hot: [], bad: ['d', 'w'] }, note: { color: 'rose', title: 'เดินตามทางลัด', cols: ['รอบ', 'เปิดอะไร'], rows: [['1', 'งานแต่ง > เย็น > ทางลัด'], ['2', 'งานแต่ง > เย็น > ทางลัด'], ['3', 'งานแต่ง > เย็น > ...']], hot: [], bad: [1, 2], what: 'ทุกรอบเหมือนเดิม ไม่มีอะไรเล็กลง' } } },
    order: { show: ['tree', 'note'], focus: ['tree', 'note'], set: { tree: { hot: ['p', 'g'] }, note: { title: 'ลำดับที่ทำจริง', cols: ['งาน', 'เริ่มจาก', 'จบที่'], rows: [['ลบทั้งชุด', 'พิธี แขก แล้วเช้า', 'งานแต่ง'], ['คัดลอกทั้งชุด', 'งานแต่ง แล้วเช้า', 'เต้นรำ']], hot: [0], what: 'งานเดียวกันเดินต้นไม้เดียวกัน ต่างกันที่ลงมือก่อนหรือหลังถามข้างใน' } } },
    'asked-again': { show: ['ask', 'note'], focus: ['ask', 'note'], set: { note: { title: 'บันได 30 ขั้น', cols: ['วิธี', 'คิดจริงกี่ครั้ง'], rows: [['ถามใหม่ทุกครั้ง', '2,692,537'], ['จดคำตอบไว้', '31']], hot: [1], bad: [0], what: 'ได้คำตอบเดียวกัน แต่ทำงานต่างกันมาก' } }, hud: [] },
    everyday: { show: ['post', 'html'], focus: ['post', 'html'] },
    'or-loop': { show: ['row', 'todo'], focus: ['row', 'todo'] },
    recap: { like: 'up' },
  },
});
