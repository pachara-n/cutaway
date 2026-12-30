import { defineSheet } from '@/cheatsheets/types';

const DATA = 'p01-data-representation-utf8-floats';
const MEM = 'p01-memory-stack-heap';
const PROC = 'p01-process-vs-thread';
const RACE = 'p01-concurrency-race-conditions';
const LOOP = 'p01-event-loop-vs-thread-pool';

export default defineSheet({
  introTh: 'ข้อมูลเก็บอย่างไร อยู่ตรงไหน และใครทำงานกับมันพร้อมกันบ้าง สามคำถามนี้ช่วยไล่บั๊กแปลกๆ ได้หลายเรื่อง',
  picks: [
    { whenTh: 'ต้องเก็บจำนวนเงิน', useTh: 'จำนวนเต็มหน่วยสตางค์ หรือ numeric ในฐานข้อมูล', link: { lesson: DATA, step: 'satang' } },
    { whenTh: 'ต้องตัดข้อความไทยหรืออีโมจิ', useTh: 'Intl.Segmenter แบบ grapheme', link: { lesson: DATA, step: 'segmenter' } },
    { whenTh: 'ส่งรหัส 64 บิตให้หน้าเว็บ', useTh: 'ส่งเป็นข้อความใน JSON', link: { lesson: DATA, step: 'id-string' } },
    { whenTh: 'อยากคัดลอก Object ให้แยกกันทุกชั้น', useTh: 'structuredClone(obj)', link: { lesson: MEM, step: 'shallow' } },
    { whenTh: 'กันขายเกินสต็อกหรือถอนเกินยอด', useTh: 'UPDATE ที่มี WHERE แล้วเช็กจำนวนแถว', link: { lesson: RACE, step: 'atomic' } },
    { whenTh: 'ต้องเช็กหลายอย่างก่อนเขียน', useTh: 'ทรานแซกชันกับ SELECT ... FOR UPDATE', link: { lesson: RACE, step: 'row-lock' } },
    { whenTh: 'งานคำนวณหนักบน Node.js', useTh: 'Worker Threads หรือคิวงานเบื้องหลัง', link: { lesson: LOOP, step: 'worker' } },
    { whenTh: 'สองคนแก้ข้อมูลเดียวกันแล้วทับกัน', useTh: 'เก็บเลขรุ่นไว้ในแถว แล้วตรวจตอนบันทึก', link: { lesson: RACE, step: 'stale-edit' } },
    { whenTh: 'ห้ามมีชื่อหรืออีเมลซ้ำ', useTh: 'ตั้งกฎ unique ที่ฐานข้อมูล', link: { lesson: RACE, step: 'unique-rule' } },
  ],
  flow: {
    titleTh: 'เซิร์ฟเวอร์ตอบช้า ไล่ถามตามนี้',
    items: [
      { nameTh: 'รอหรือคำนวณ', noteTh: 'ดูว่าเวลาหมดไปกับการรอฐานข้อมูล หรือการคิดเลข' },
      { nameTh: 'ถ้ารอ', noteTh: 'ให้ช่วงรอซ้อนกันด้วย await Promise.all เมื่อไม่ต้องรอกัน' },
      { nameTh: 'ถ้าคำนวณ', noteTh: 'ย้ายออกจากเธรดหลัก ใช้เธรดใกล้เคียงจำนวนแกน' },
      { nameTh: 'วัดอีกครั้ง', noteTh: 'เทียบก่อนและหลังแก้ด้วยข้อมูลขนาดใกล้ของจริง' },
    ],
  },
  tables: [
    {
      titleTh: 'โปรเซสกับเธรด', cols: ['เรื่อง', 'โปรเซส', 'เธรด'],
      rows: [['หน่วยความจำ', 'แยกกัน', 'ใช้ฮีปร่วมกัน'], ['สแตก', 'ของตัวเอง', 'ของตัวเอง'], ['ถ้าพัง', 'ตัวอื่นยังอยู่', 'ไปทั้งโปรเซส'], ['คุยกัน', 'ผ่านระบบ', 'ผ่านข้อมูลร่วม']],
      noteTh: 'Worker Threads ของ Node.js มีฮีป JavaScript แยกกัน ข้อมูลที่ส่งจะถูกคัดลอกเป็นค่าเริ่มต้น',
    },
    {
      titleTh: 'คำว่า "ก้ำ" นับได้หลายแบบ', cols: ['นับอะไร', 'ได้', 'ใช้ตอนไหน'],
      rows: [['ตัวที่ตาเห็น', '1', 'ตัดข้อความ'], ['โค้ดพอยต์', '3', 'ดูว่ามีอะไรข้างใน'], ['ไบต์ใน UTF-8', '9', 'จำกัดขนาดข้อมูล']],
    },
    {
      titleTh: 'สองวิธีรับหลายคำขอ', cols: ['สถานการณ์', 'เธรดพูล', 'อีเวนต์ลูป'],
      rows: [['คนรอเยอะ', 'จำกัดด้วยขนาดพูล', 'รอซ้อนกันได้'], ['คำนวณยาว', 'กินหนึ่งเธรด', 'กั้นทุกคำขอ']],
    },
  ],
  cards: [
    { titleTh: 'ข้อมูลข้างในเครื่อง', points: ['float เก็บค่าใกล้เคียง จึงมีเศษตอนบวก', 'อักษรไทยใช้ 3 ไบต์ต่อโค้ดพอยต์ใน UTF-8', 'หนึ่งตัวที่ตาเห็นอาจมีหลายโค้ดพอยต์'], code: '0.1 + 0.2 === 0.3 // false\n"ก้ำ".length      // 3', watchTh: 'จำนวนเต็มเกิน 9007199254740991 อาจเพี้ยนใน JavaScript', link: { lesson: DATA, step: 'thai-length' } },
    { titleTh: 'Stack กับ Heap', points: ['สแตกเก็บเฟรม จบฟังก์ชันแล้วหายไป', 'ฮีปเก็บ Object ตัวแปรเก็บแค่ที่อยู่', 'แก้ข้างในกล่อง ทุกคนที่ชี้มาเห็นเหมือนกัน'], code: 'const copy = { ...cart }\nconst deep = structuredClone(cart)', watchTh: '{ ...obj } คัดลอกแค่ชั้นนอก', link: { lesson: MEM, step: 'mutate' } },
    { titleTh: 'Process กับ Thread', points: ['แยกโปรเซสเมื่ออยากจำกัดความเสียหาย', 'แกนหนึ่งทำได้ทีละเธรด ที่เหลือผลัดกัน', 'งานคำนวณ เริ่มที่จำนวนเธรดใกล้จำนวนแกน'], code: 'os.availableParallelism()', watchTh: 'เปิดเธรดเพิ่มไม่ได้ทำให้มีแกนเพิ่ม', link: { lesson: PROC, step: 'share' } },
    { titleTh: 'Race Condition', points: ['อ่าน เช็ก เขียน แยกกันคือจุดที่คนอื่นแทรกได้', 'รวมเงื่อนไขไว้ใน UPDATE คำสั่งเดียว', 'เทสต์ด้วยการยิงคำขอพร้อมกันหลายรอบ'], code: 'UPDATE accounts\nSET balance = balance - 800\nWHERE id = 7 AND balance >= 800', watchTh: 'ล็อกในตัวแปรใช้ข้ามเครื่องไม่ได้', link: { lesson: RACE, step: 'interleave' } },
    { titleTh: 'Event Loop กับ Thread Pool', points: ['await ทำให้ฟังก์ชันพัก แต่เธรดยังไปทำอย่างอื่นได้', 'งานไฟล์ของ Node.js ใช้เธรดผู้ช่วย ค่าเริ่มต้น 4 ตัว', 'งานคำนวณยาวกั้นเธรดหลัก'], code: 'const [a, b] = await Promise.all([\n  getUser(), getOrders()\n])', watchTh: 'เติม async หน้าลูปหนักๆ ไม่ได้ย้ายงานออก', link: { lesson: LOOP, step: 'no-waiting' } },
  ],
});
