import { defineSheet } from '@/cheatsheets/types';

const BIGO = 'p02-big-o-intuition';
const ARRAY = 'p02-arrays-linked-lists-cache';
const HASH = 'p02-hash-tables-collisions';
const LINE = 'p02-stack-and-queue';
const TREE = 'p02-trees-bst-btree-trie';

export default defineSheet({
  introTh: 'เลือกที่เก็บข้อมูลจากงานที่ทำบ่อยที่สุด แล้วลองกะดูว่าถ้าข้อมูลเยอะขึ้นจะช้าลงแค่ไหน',
  picks: [
    { whenTh: 'หาของด้วยรหัสหรือชื่อซ้ำหลายรอบ', useTh: 'Map (JavaScript) หรือ dict (Python)', link: { lesson: HASH, step: 'everyday' } },
    { whenTh: 'ถามแค่ว่ามีของนี้ไหม อยู่ในลูป', useTh: 'สร้าง Set ก่อนเข้าลูป แล้วใช้ has', link: { lesson: BIGO, step: 'set-fix' } },
    { whenTh: 'เก็บรายการแล้ววนอ่าน หรือหยิบตามลำดับที่', useTh: 'Array', link: { lesson: ARRAY, step: 'address' } },
    { whenTh: 'ทำคิวยาว เข้าท้ายแถว ออกหัวแถว', useTh: 'deque ใน Python หรือคิวที่ทำมาเพื่องานนี้', link: { lesson: ARRAY, step: 'choose' } },
    { whenTh: 'หาเป็นช่วงหรือเรียงลำดับ ในฐานข้อมูล', useTh: 'ดัชนี B-tree บนคอลัมน์นั้น', link: { lesson: TREE, step: 'leaves' } },
    { whenTh: 'หาคำที่ขึ้นต้นเหมือนที่ผู้ใช้พิมพ์', useTh: 'Trie และจำกัดจำนวนคำที่แสดง', link: { lesson: TREE, step: 'trie' } },
  ],
  flow: {
    titleTh: 'โค้ดช้าเมื่อข้อมูลเยอะ เริ่มดูตรงไหน',
    items: [
      { nameTh: 'หาลูป', noteTh: 'บรรทัดไหนถูกทำซ้ำตามจำนวนข้อมูล' },
      { nameTh: 'หาลูปที่ซ่อนอยู่', noteTh: 'ในลูปมี includes, find, indexOf หรือ shift ไหม' },
      { nameTh: 'แทนตัวเลขจริง', noteTh: 'ลองคูณด้วยขนาดข้อมูลที่คาดว่าจะเจอ' },
      { nameTh: 'เปลี่ยนวิธีหา', noteTh: 'สร้าง Set หรือ Map ก่อนเข้าลูป แล้วถามแทนการไล่ดู' },
      { nameTh: 'วัดอีกครั้ง', noteTh: 'ทดสอบกับข้อมูลขนาดใกล้ของจริง' },
    ],
  },
  tables: [
    {
      titleTh: 'งานเพิ่มขึ้นแค่ไหน',
      cols: ['รูปแบบ', 'หน้าตาในโค้ด', 'n = 1,000', 'n = 1,000,000'],
      rows: [
        ['O(1)', 'arr[5], map.get(k)', '1', '1'],
        ['O(log n)', 'ข้อมูลเรียงไว้ ตัดทีละครึ่ง', '10', '20'],
        ['O(n)', 'วนหนึ่งรอบ, includes', '1,000', '1 ล้าน'],
        ['O(n²)', 'ลูปซ้อนลูป', '1 ล้าน', '1 ล้านล้าน'],
      ],
      noteTh: 'เป็นจำนวนก้าวโดยประมาณ ไม่ใช่เวลา และ map.get เป็นค่าเฉลี่ย',
    },
    {
      titleTh: 'โครงสร้างไหนถนัดอะไร',
      cols: ['โครงสร้าง', 'หาด้วยคีย์', 'หาเป็นช่วง', 'เพิ่มของ'],
      rows: [
        ['Array ไม่เรียง', 'O(n)', 'O(n)', 'ท้ายแถว O(1) เฉลี่ย'],
        ['Array เรียงแล้ว', 'O(log n)', 'เร็ว', 'O(n) ต้องเลื่อน'],
        ['Linked List', 'O(n)', 'O(n)', 'O(1) ถ้าอยู่ตรงนั้นแล้ว'],
        ['Hash Table', 'O(1) เฉลี่ย', 'O(n)', 'O(1) เฉลี่ย'],
        ['ต้นไม้สมดุล, B-tree', 'O(log n)', 'เร็ว', 'O(log n)'],
      ],
      noteTh: 'หาเป็นช่วงแบบเร็ว คือหาจุดเริ่ม O(log n) แล้วอ่านต่อเท่าจำนวนที่ตรงช่วง',
    },
  ],
  cards: [
    { titleTh: 'Big-O', points: ['บอกรูปแบบการโตของจำนวนก้าวเมื่อข้อมูลเพิ่ม', 'O(n²) ข้อมูลเพิ่ม 10 เท่า งานเพิ่ม 100 เท่า', 'ตัดตัวคูณทิ้ง O(2n) เขียนเป็น O(n)'], code: 'const s = new Set(picked)\nparcels.filter(p => !s.has(p.id))', watchTh: 'ข้อมูลน้อยๆ ทุกแบบดูเร็วเหมือนกัน ต้องคิดที่ขนาดจริง', link: { lesson: BIGO, step: 'big-o' } },
    { titleTh: 'Array', points: ['ช่องติดกันและกว้างเท่ากัน จึงคำนวณที่อยู่ได้', 'เพิ่มท้ายแถวเฉลี่ย O(1) แม้บางครั้งต้องย้ายที่', 'อ่านเรียงกันเร็ว เพราะ CPU ยกมาทั้งก้อน'], watchTh: 'shift และ unshift ทำให้ทุกตัวที่เหลือต้องเลื่อน', link: { lesson: ARRAY, step: 'address' } },
    { titleTh: 'Linked List', points: ['แต่ละตัวจดที่อยู่ของตัวถัดไป', 'แทรกโดยแก้ตัวชี้ ไม่ต้องเลื่อนตัวอื่น', 'มักอยู่ข้างในเครื่องมืออื่น เช่น LinkedHashMap'], watchTh: 'ต้องเดินจากตัวแรกไปหาตำแหน่งก่อน', link: { lesson: ARRAY, step: 'relink' } },
    { titleTh: 'Stack กับ Queue', points: ['สแตก มาทีหลังออกก่อน ใช้กับการย้อนกลับ', 'คิว มาก่อนออกก่อน ใช้กับงานที่รอตามลำดับ'], watchTh: 'คิวที่ยาวขึ้นตลอด แปลว่างานเข้าเร็วกว่าที่ทำไหว', link: { lesson: LINE, step: 'choose' } },
    { titleTh: 'Hash Table', points: ['คำนวณเลขช่องจากคีย์ แล้วเปิดช่องนั้นเลย', 'สองคีย์ได้ช่องเดียวกันได้ จึงต้องเทียบคีย์ด้วย', 'เพิ่มจำนวนช่องเมื่อเริ่มแน่น'], code: 'const phone = new Map()\nphone.set("มะลิ", "081…")\nphone.get("มะลิ")', watchTh: 'ถ้าใช้ object เป็นคีย์ของ Map ใน JavaScript ต้องเป็น object ตัวเดิม หน้าตาเหมือนกันแต่คนละตัวจะหาไม่เจอ', link: { lesson: HASH, step: 'compute' } },
    { titleTh: 'ต้นไม้ BST', points: ['น้อยกว่าไปซ้าย มากกว่าไปขวา', 'ถ้าสมดุล แต่ละก้าวตัดทิ้งได้ราวครึ่ง', 'หาเป็นช่วงและเรียงลำดับได้'], watchTh: 'ใส่ข้อมูลที่เรียงมาแล้วโดยไม่ปรับสมดุล จะเอียงจนเป็น O(n)', link: { lesson: TREE, step: 'search' } },
    { titleTh: 'B-tree', points: ['หนึ่งโหนดมีหลายร้อยทางแยก ต้นไม้จึงเตี้ย', 'อ่านดิสก์น้อยรอบ', 'โหนดล่างสุดต่อกัน อ่านช่วงต่อเนื่องได้'], code: 'CREATE INDEX bags_price\n  ON bags (price);', link: { lesson: TREE, step: 'wide-node' } },
    { titleTh: 'Trie', points: ['แตกกิ่งตามตัวอักษร', 'เดินไปถึงคำที่พิมพ์ เท่ากับจำนวนตัวอักษร', 'การเก็บคำที่ตรงใช้เวลาเพิ่มตามจำนวนคำ'], link: { lesson: TREE, step: 'trie' } },
  ],
});
