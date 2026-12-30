import { defineSheet } from './types';

const PIPE = 'p05-browser-rendering-pipeline';
const LOOP = 'p05-browser-event-loop-microtasks';
const STATE = 'p05-where-state-lives';
const A11Y = 'p05-usable-without-a-mouse';
const MODE = 'p05-rendering-modes-hydration';

export default defineSheet({
  introTh: 'หน้าเว็บช้าได้หลายแบบ เริ่มจากดูว่าผู้ใช้เจออาการไหน แล้วค่อยเลือกวิธีแก้',
  picks: [
    { whenTh: 'แอนิเมชันเลื่อนกล่องแล้วกระตุก', useTh: 'ใช้ transform หรือ opacity แทน left, top, width', link: { lesson: PIPE, step: 'slide-transform' } },
    { whenTh: 'ลูปที่แก้หลายกล่องทำให้หน้าค้าง', useTh: 'อ่านขนาดให้ครบก่อน แล้วค่อยเขียน', link: { lesson: PIPE, step: 'batch' } },
    { whenTh: 'กดปุ่มแล้วจอนิ่งเพราะคำนวณนาน', useTh: 'แบ่งงานเป็นก้อน เว้นช่องด้วย setTimeout หรือย้ายไป Web Worker', link: { lesson: LOOP, step: 'split' } },
    { whenTh: 'ต้องขยับสิ่งของด้วย JavaScript', useTh: 'requestAnimationFrame', link: { lesson: LOOP, step: 'raf' } },
    { whenTh: 'เห็นปุ่มแล้วแต่กดไม่ติด', useTh: 'ลด JavaScript และส่งโค้ดของปุ่มนั้นมาก่อน', link: { lesson: MODE, step: 'islands' } },
    { whenTh: 'เปิดหน้ามาแล้วจอว่างนาน', useTh: 'ส่ง HTML ที่มีเนื้อหามาเลย ด้วย SSR หรือ SSG', link: { lesson: MODE, step: 'ssr' } },
    { whenTh: 'ปุ่มเลื่อนหนีตอนรูปโหลดเสร็จ', useTh: 'จองที่ให้รูปด้วย width และ height', link: { lesson: 'p05-browser-rendering-pipeline', step: 'shift' } },
    { whenTh: 'ผลค้นหาเก่ามาทับของใหม่', useTh: 'ตรวจว่ายังเป็นคำค้นล่าสุดก่อนนำไปแสดง', link: { lesson: 'p05-browser-event-loop-microtasks', step: 'stale' } },
    { whenTh: 'ขึ้นว่ากำลังส่งพร้อมกับส่งไม่สำเร็จ', useTh: 'จำเป็นสถานะเดียว แทนการจำแยกหลายตัว', link: { lesson: STATE, step: 'one-status' } },
    { whenTh: 'รีเฟรชแล้วของในตะกร้าหาย', useTh: 'เก็บในเบราว์เซอร์ หรือที่เซิร์ฟเวอร์ถ้าต้องใช้หลายเครื่อง', link: { lesson: STATE, step: 'survive' } },
    { whenTh: 'แชร์ลิงก์แล้วไม่ขึ้นชื่อหรือรูป', useTh: 'ให้ชื่อและเนื้อหาอยู่ใน HTML ตั้งแต่แรก', link: { lesson: MODE, step: 'link-preview' } },
  ],
  flow: {
    titleTh: 'จาก HTML ถึงภาพบนจอ',
    items: [
      { nameTh: 'อ่าน HTML', noteTh: 'ต่อแท็กเป็นต้นไม้ DOM' },
      { nameTh: 'จับคู่สไตล์ (Style)', noteTh: 'หาว่ากฎ CSS ไหนใช้กับกล่องไหน' },
      { nameTh: 'จัดตำแหน่ง (Layout)', noteTh: 'คำนวณขนาดและที่วาง' },
      { nameTh: 'ลงสี (Paint)', noteTh: 'วาดตัวหนังสือ สี และเงา' },
      { nameTh: 'ซ้อนชั้น (Composite)', noteTh: 'นำแผ่นมาวางทับกันตามลำดับ' },
    ],
  },
  tables: [
    {
      titleTh: 'แก้ CSS แล้วต้องทำอะไรใหม่', cols: ['แก้อะไร', 'จัดตำแหน่ง', 'ลงสี', 'ซ้อนชั้น'],
      rows: [['width, left, top', 'ทำ', 'ทำ', 'ทำ'], ['color, box-shadow', 'ข้าม', 'ทำ', 'ทำ'], ['transform, opacity', 'ข้าม', 'ข้าม', 'ทำ']],
      noteTh: 'แถวสุดท้ายเป็นจริงเมื่อกล่องนั้นมีแผ่นของตัวเอง',
    },
    {
      titleTh: 'งานรออยู่ที่ไหน', cols: ['ที่รอ', 'ตัวอย่าง', 'รันเมื่อ'],
      rows: [['คิวด่วน (microtask)', '.then, หลัง await', 'จบงานหนึ่งชิ้น ทำจนหมด'], ['คิวงาน (task)', 'คลิก, setTimeout', 'หยิบทีละหนึ่งชิ้น'], ['รอบของจอ', 'requestAnimationFrame', 'ก่อนวาดภาพครั้งถัดไป']],
    },
    {
      titleTh: 'วิธีสร้างหน้าเว็บ', cols: ['วิธี', 'เห็นหน้า', 'กดได้', 'เหมาะกับ'],
      rows: [['CSR', 'ช้า', 'พร้อมกับที่เห็น', 'หลังร้าน หลังล็อกอิน'], ['SSR', 'เร็วขึ้น', 'หลัง Hydration', 'ข้อมูลเปลี่ยนบ่อย'], ['SSG', 'เร็วที่สุด', 'หลัง Hydration', 'เหมือนกันทุกคน'], ['Islands', 'เร็ว', 'เร็ว ถ้าโค้ดเล็ก', 'อ่านเยอะ กดน้อย']],
      noteTh: 'เป็นแนวโน้มทั่วไป ผลจริงขึ้นกับขนาดโค้ด เน็ต และเครื่องของผู้ใช้ Islands ใช้คู่กับ SSR หรือ SSG',
    },
  ],
  cards: [
    { titleTh: 'การวาดหน้าเว็บ', points: ['แก้ที่ขั้นไหน ต้องทำใหม่ตั้งแต่ขั้นนั้นไปจนจบ', 'จอ 60 ครั้งต่อวินาที มีเวลาราว 16.7 ms ต่อเฟรม', 'display: none ยังอยู่ใน DOM แต่ไม่ถูกวาด'], watchTh: 'อย่าแยกแผ่นให้ทุกกล่อง เพราะแต่ละแผ่นกินหน่วยความจำ', link: { lesson: PIPE, step: 'cost' } },
    { titleTh: 'อ่านก่อน แล้วค่อยเขียน', points: ['อ่าน offsetHeight หลังเพิ่งแก้ บังคับให้จัดตำแหน่งทันที', 'แยกรอบอ่านกับรอบเขียน เหลือการจัดตำแหน่งไม่กี่รอบ'], code: 'const h = box.offsetHeight\nfor (const card of cards) {\n  card.style.height = h + "px"\n}', link: { lesson: PIPE, step: 'batch' } },
    { titleTh: 'Event Loop', points: ['ทำงานหนึ่งชิ้น ล้างคิวด่วนจนหมด แล้ววาดจอถ้าถึงรอบ', 'setTimeout 0 ยังต้องต่อคิวงาน', 'rAF ไม่ได้รันทุกวงรอบ อย่าเดาลำดับเทียบกับ setTimeout'], watchTh: 'คิวด่วนที่เติมตัวเองไม่หยุด ทำให้จอไม่ได้วาดและคลิกไม่ทำงาน', link: { lesson: LOOP, step: 'loop' } },
    { titleTh: 'เว้นช่องให้จอ', points: ['งานเกิน 50 ms นับเป็นงานยาว ผู้ใช้อาจรู้สึกว่าค้าง', 'await กับ Promise ที่เสร็จแล้ว ไม่ได้เว้นช่องให้วาดจอ'], code: 'const nextTask = () =>\n  new Promise((r) => setTimeout(r, 0))\n\nfor (const part of parts) {\n  await nextTask()\n  build(part)\n}', link: { lesson: LOOP, step: 'split' } },
    { titleTh: 'State อยู่ที่ไหน', points: ['หนึ่งเรื่องมีเจ้าของเดียว ส่วนอื่นรับไปแสดง', 'ค่าที่คิดจากของเดิมได้ ไม่ต้องจำแยก', 'วางให้ใกล้คนใช้ก่อน ยกขึ้นเมื่อมีคนอื่นต้องใช้', 'สิ่งที่อยากให้ติดไปกับลิงก์ เก็บในที่อยู่เว็บ'], watchTh: 'ข้อมูลที่โหลดจากเซิร์ฟเวอร์เป็นสำเนา เก่าได้เสมอ', link: { lesson: STATE, step: 'homes' } },
    { titleTh: 'ใช้ได้โดยไม่มีเมาส์', points: ['เลือกแท็กจากหน้าที่ ปุ่มใช้ button ลิงก์ใช้ a', 'กรอบตอนกด Tab ต้องเห็นชัด', 'ปุ่มไอคอนและช่องกรอกต้องมีชื่อ', 'ตัวหนังสือปกติ ความต่างสีอย่างน้อย 4.5 ต่อ 1'], watchTh: 'อย่าบอกเรื่องสำคัญด้วยสีอย่างเดียว', link: { lesson: A11Y, step: 'real-button' } },
    { titleTh: 'การรอสองแบบ', points: ['รอเห็นคือจอว่าง รอใช้คือเห็นแล้วแต่กดไม่ติด', 'Hydration คือการต่อคำสั่งเข้ากับหน้าที่วาดไว้แล้ว', 'ส่ง JavaScript น้อยลง การรอใช้ก็สั้นลง'], watchTh: 'วันที่ เวลา และค่าสุ่ม อาจทำให้หน้าสองฝั่งไม่ตรงกัน', link: { lesson: MODE, step: 'two-waits' } },
  ],
});
