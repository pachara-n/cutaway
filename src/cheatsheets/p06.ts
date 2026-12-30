import { defineSheet } from './types';

export default defineSheet({
  introTh: 'ใช้หน้านี้ตอนคำสั่งช้า ผลลัพธ์ไม่ครบ หรือกำลังเลือกฐานข้อมูล ถ้ายังไม่รู้ว่าช้าเพราะอะไร ให้เริ่มที่ EXPLAIN',
  picks: [
    { whenTh: 'ข้อมูลเดียวกันถูกจดหลายที่แล้วไม่ตรงกัน', useTh: 'แยกเป็นตารางของมันเอง แล้วใช้รหัสชี้หา', link: { lesson: 'p06-sql-semantics-joins-windows', step: 'split' } },
    { whenTh: 'อยากได้ทุกคน แม้บางคนไม่มีข้อมูลอีกฝั่ง', useTh: 'LEFT JOIN และใส่เงื่อนไขฝั่งขวาใน ON', link: { lesson: 'p06-sql-semantics-joins-windows', step: 'on-fix' } },
    { whenTh: 'อยากได้ยอดรวมแต่ยังต้องเห็นทุกแถว', useTh: 'Window function: SUM() OVER (PARTITION BY …)', link: { lesson: 'p06-sql-semantics-joins-windows', step: 'window' } },
    { whenTh: 'คำสั่งช้าแต่ไม่รู้ว่าช้าตรงไหน', useTh: 'EXPLAIN ANALYZE แล้วเทียบแถวที่อ่านกับที่ใช้', link: { lesson: 'p06-query-plans-explain', step: 'analyze' } },
    { whenTh: 'กรองด้วยรหัสและเรียงตามวันที่', useTh: 'Index สองคอลัมน์ (รหัส, วันที่)', link: { lesson: 'p06-indexing-deep-dive', step: 'column-order' } },
    { whenTh: 'log มีคำสั่งหน้าตาเหมือนกันหลายสิบบรรทัด', useTh: 'รวมรหัสไปถามด้วย IN หรือใช้ include ของ ORM', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'batch' } },
    { whenTh: 'หักยอดหรือตัดสต็อกที่หลายคนกดพร้อมกัน', useTh: 'UPDATE ที่มีเงื่อนไข แล้วเช็กจำนวนแถวที่ถูกแก้', link: { lesson: 'p06-acid-isolation-levels', step: 'atomic-update' } },
    { whenTh: 'รวมยอดจากหลายล้านแถวเพื่อทำรายงาน', useTh: 'ฐานข้อมูลแบบคอลัมน์ แยกจากฐานข้อมูลหลัก', link: { lesson: 'p06-db-paradigms-storage', step: 'column-layout' } },
    { whenTh: 'ไม่แน่ใจว่าจะสร้าง index ตัวไหน', useTh: 'เริ่มจากคำสั่งที่ถูกเรียกบ่อยและมีคนรอ', link: { lesson: 'p06-indexing-deep-dive', step: 'from-questions' } },
    { whenTh: 'เผลอแก้หรือลบข้อมูลจริงผิดแถว', useTh: 'กู้ไว้ข้างๆ แล้วหยิบเฉพาะส่วนที่พัง', link: { lesson: 'p06-backups-and-safe-changes', step: 'side-by-side' } },
    { whenTh: 'ลดรอบแล้วแต่ยังช้า', useTh: 'ดูว่าดึงข้อมูลที่หน้านี้ไม่ได้ใช้มาด้วยหรือเปล่า', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'too-much' } },
  ],
  flow: {
    titleTh: 'ลำดับที่ SQL คิด',
    items: [
      { nameTh: 'FROM / JOIN', noteTh: 'เลือกตารางและจับคู่แถว' },
      { nameTh: 'WHERE', noteTh: 'เก็บเฉพาะแถวที่เงื่อนไขเป็นจริง' },
      { nameTh: 'GROUP BY', noteTh: 'จัดกลุ่ม แล้วกรองกลุ่มด้วย HAVING' },
      { nameTh: 'SELECT', noteTh: 'คำนวณช่องและตั้งชื่อใหม่' },
      { nameTh: 'ORDER BY', noteTh: 'เรียง แล้วตัดจำนวนด้วย LIMIT' },
    ],
  },
  tables: [
    { titleTh: 'ความสัมพันธ์ของข้อมูล', cols: ['แบบ', 'ตัวอย่าง', 'จดรหัสไว้ที่ไหน'], rows: [['หนึ่งต่อหลาย', 'ลูกค้ากับออเดอร์', 'ฝั่งที่มีหลายแถว'], ['หลายต่อหลาย', 'ออเดอร์กับสินค้า', 'ตารางตรงกลาง'], ['หนึ่งต่อหนึ่ง', 'ผู้ใช้กับการตั้งค่า', 'ฝั่งใดฝั่งหนึ่ง และห้ามซ้ำ']] },
    {
      titleTh: 'คำที่เจอบ่อยใน EXPLAIN',
      cols: ['PostgreSQL', 'MySQL', 'แปลว่า'],
      rows: [
        ['Seq Scan', 'type = ALL', 'อ่านทั้งตาราง'],
        ['Index Scan', 'มีชื่อใน key', 'ค้นด้วย index แล้วหยิบแถว'],
        ['Index Only Scan', 'Using index', 'ตอบจาก index ได้'],
        ['Sort', 'Using filesort', 'มีขั้นเรียงเพิ่ม'],
        ['rows', 'rows', 'จำนวนแถวที่คาด'],
      ],
      noteTh: 'Using filesort ไม่ได้แปลว่าใช้ดิสก์เสมอ และ Index Only Scan ของ PostgreSQL อาจยังแวะดูตารางบางแถว',
    },
    {
      titleTh: 'ระดับการแยกของ transaction',
      cols: ['ระดับ', 'SELECT เห็นอะไร', 'ค่าเริ่มต้นของ'],
      rows: [
        ['Read Committed', 'ค่าที่ COMMIT ล่าสุดในทุกคำสั่ง', 'PostgreSQL'],
        ['Repeatable Read', 'ภาพเดิมตั้งแต่อ่านครั้งแรก', 'MySQL (InnoDB)'],
        ['Serializable', 'ผลเหมือนทำทีละงาน', 'ต้องเลือกเอง'],
      ],
      noteTh: 'ถ้าอ่านมาคิดในโค้ดแล้วเขียนกลับ สองระดับแรกยังต้องระวังการเขียนทับ โดยเฉพาะใน MySQL',
    },
    {
      titleTh: 'ฐานข้อมูลสี่แบบ',
      cols: ['แบบ', 'เหมาะกับ', 'ไม่ถนัด'],
      rows: [
        ['เชิงสัมพันธ์', 'ข้อมูลเชื่อมกัน ต้องถูกต้อง', 'รวมยอดหลายล้านแถว'],
        ['เอกสาร', 'ก้อนข้อมูลที่อ่านพร้อมกัน', 'ข้อมูลร่วมที่เปลี่ยนบ่อย'],
        ['key-value', 'รู้กุญแจ ต้องการค่าเร็ว', 'ค้นด้วยเงื่อนไขอื่น'],
        ['คอลัมน์', 'รายงาน ใช้ไม่กี่คอลัมน์', 'แก้ทีละแถวบ่อยๆ'],
      ],
    },
  ],
  cards: [
    { titleTh: 'JOIN กับ NULL', points: ['LEFT JOIN เก็บทุกแถวฝั่งซ้าย ฝั่งที่ไม่มีคู่เป็น NULL', 'ON ใช้ตอนจับคู่ WHERE ใช้หลังจับคู่', 'หาช่องว่างด้วย IS NULL'], code: "LEFT JOIN orders o\n  ON o.customer_id = c.id\n  AND o.status = 'paid'", watchTh: 'NOT IN ที่มี NULL ปนอยู่จะไม่คืนแถวใดเลย ใช้ NOT EXISTS แทน', link: { lesson: 'p06-sql-semantics-joins-windows', step: 'left-join' } },
    { titleTh: 'Index', points: ['ข้อมูลอีกชุดที่เรียงไว้ พร้อมที่อยู่ของแถวจริง', 'หลายคอลัมน์จะเรียงตามตัวแรกก่อน', 'ทุก index ทำให้การเพิ่มแถวหนักขึ้น'], code: 'CREATE INDEX ON orders\n  (customer_id, created_at);', watchTh: "YEAR(created_at) = 2026 และ LIKE '%ชา' ใช้ลำดับใน index ปกติไม่ได้", link: { lesson: 'p06-indexing-deep-dive', step: 'book-index' } },
    { titleTh: 'อ่านแผน', points: ['เริ่มจากขั้นที่ย่อหน้าลึกที่สุด', 'ดู Rows Removed by Filter ว่าทิ้งไปเท่าไร', 'คาดกับจริงห่างกันมาก ให้รัน ANALYZE'], code: 'EXPLAIN ANALYZE\nSELECT … ;', watchTh: 'EXPLAIN ANALYZE รันคำสั่งจริง ระวัง UPDATE และ DELETE', link: { lesson: 'p06-query-plans-explain', step: 'read-tree' } },
    { titleTh: 'N+1', points: ['ดึงรายการ 1 ครั้ง แล้วถามเพิ่มอีก N ครั้งในลูป', 'มักซ่อนอยู่ใน ORM ที่ดึงข้อมูลตอนเรียกใช้', 'รวบไปถามครั้งเดียว จำนวนรอบจะคงที่'], code: 'WHERE id IN (7, 12, 31)', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'loop-code' } },
    { titleTh: 'Connection Pool', points: ['ยืมสายที่เปิดไว้แล้ว ใช้เสร็จก็คืน', 'สายหมด คำขอใหม่ต้องรอ', 'สายรวม = จำนวนเครื่อง x ขนาด pool'], code: 'try { await c.query(sql) }\nfinally { c.release() }', watchTh: 'อย่ารออีเมลหรือ API อื่นระหว่างถือสาย', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'pool' } },
    { titleTh: 'Transaction', points: ['ทำครบทั้งชุด หรือยกเลิกทั้งชุด', 'BEGIN กับ COMMIT อย่างเดียวไม่กันการเขียนทับ', 'ต้องคิดหลายขั้น ใช้ SELECT … FOR UPDATE'], code: 'UPDATE accounts\nSET balance = balance - 800\nWHERE id = 1 AND balance >= 800', watchTh: 'แก้ได้ 0 แถว แปลว่าเงื่อนไขไม่ผ่าน แอปต้องเช็กเอง', link: { lesson: 'p06-acid-isolation-levels', step: 'lost-update' } },
    { titleTh: 'สำรองและแก้ตาราง', points: ['เครื่องที่ตามสดทำตามคำสั่งผิดด้วย จึงไม่ใช่ข้อมูลสำรอง', 'เก็บคนละที่ คนละสิทธิ์ และลองกู้เป็นรอบ', 'แก้ด้วยมือให้เปิดทรานแซกชัน ดูจำนวนแถว แล้วค่อยบันทึก', 'เพิ่มช่องก่อน เลิกใช้ของเก่า แล้วค่อยลบ'], watchTh: 'ถอยโค้ดกลับได้ แต่ช่องที่ลบไปแล้วไม่กลับมาด้วย', link: { lesson: 'p06-backups-and-safe-changes', step: 'snapshot' } },
    { titleTh: 'เลือกฐานข้อมูล', points: ['ดูก่อนว่าอ่านแถวเดียวทุกช่อง หรือช่องเดียวทุกแถว', 'ไม่แน่ใจ ให้เริ่มที่ฐานข้อมูลเชิงสัมพันธ์', 'เพิ่มตัวใหม่เมื่อมีปัญหาจริง'], watchTh: 'สำเนาในฐานข้อมูลอีกตัวอาจตามหลังข้อมูลจริง', link: { lesson: 'p06-db-paradigms-storage', step: 'access-pattern' } },
  ],
});
