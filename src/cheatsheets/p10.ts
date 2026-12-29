import { defineSheet } from './types';

const pw = 'p10-hashing-encryption-encoding';
const inj = 'p10-injection-sql-nosql-command';
const web = 'p10-xss-and-csrf';
const acc = 'p10-broken-access-control-idor';

export default defineSheet({
  introTh: 'ช่องโหว่ที่เจอบ่อยในเว็บแอป พร้อมโค้ดฝั่งที่ใช้ได้ เปิดดูตอนเขียนหรือตรวจโค้ดที่รับข้อมูลจากผู้ใช้',
  picks: [
    { whenTh: 'ต้องเก็บรหัสผ่าน', useTh: 'ไลบรารี Argon2id', link: { lesson: pw, step: 'library' } },
    { whenTh: 'ต้องเก็บความลับที่ต้องอ่านกลับมาใช้', useTh: 'เข้ารหัสลับ และแยกที่เก็บกุญแจ', link: { lesson: pw, step: 'key-leak' } },
    { whenTh: 'นำค่าจากผู้ใช้ไปใส่ใน SQL', useTh: 'ส่งผ่าน $1 แยกจากคำสั่ง', link: { lesson: inj, step: 'params' } },
    { whenTh: 'ให้ผู้ใช้เลือกคอลัมน์ที่เรียง', useTh: 'รายการที่อนุญาตของเราเอง', link: { lesson: inj, step: 'order-by' } },
    { whenTh: 'แสดงข้อความที่คนอื่นพิมพ์', useTh: 'textContent', link: { lesson: web, step: 'text-content' } },
    { whenTh: 'ใช้คุกกี้ล็อกอิน และมีคำขอที่แก้ข้อมูล', useTh: 'CSRF token และ SameSite', link: { lesson: web, step: 'token' } },
    { whenTh: 'เปิดข้อมูลจากเลขใน URL', useTh: 'ค้นด้วยเลขคู่กับเจ้าของ', link: { lesson: acc, step: 'scoped' } },
  ],
  flow: {
    titleTh: 'ตรวจหนึ่งคำขอที่เซิร์ฟเวอร์',
    items: [
      { nameTh: 'เป็นใคร', noteTh: 'อ่านตัวตนจากเซสชัน' },
      { nameTh: 'มาจากหน้าเราไหม', noteTh: 'ตรวจ CSRF token ถ้าใช้คุกกี้และแก้ข้อมูล' },
      { nameTh: 'ข้อมูลถูกชนิดไหม', noteTh: 'รับเฉพาะช่องและชนิดที่กำหนด' },
      { nameTh: 'มีสิทธิ์ไหม', noteTh: 'ตรวจเจ้าของหรือหน้าที่' },
      { nameTh: 'ส่งค่าแยกจากคำสั่ง', noteTh: 'ใช้พารามิเตอร์ทุกครั้งที่คุยกับฐานข้อมูล' },
    ],
  },
  tables: [
    {
      titleTh: 'แปลงรูปแบบ เข้ารหัสลับ หรือแฮช',
      cols: ['วิธี', 'แปลงกลับ', 'ใช้กับ', 'ตัวอย่าง'],
      rows: [
        ['แปลงรูปแบบ', 'ใครก็ทำได้', 'ส่งข้อมูลเป็นตัวอักษร', 'Base64'],
        ['เข้ารหัสลับ', 'ต้องมีกุญแจ', 'ข้อมูลที่ต้องอ่านกลับ', 'AES'],
        ['แฮชแบบเร็ว', 'ไม่ได้', 'ตรวจว่าไฟล์เปลี่ยนไหม', 'SHA-256'],
        ['แฮชแบบช้า + salt', 'ไม่ได้', 'รหัสผ่าน', 'Argon2id'],
      ],
    },
    {
      titleTh: 'ช่องโหว่ ต้นเหตุ และทางแก้',
      cols: ['ช่องโหว่', 'ต้นเหตุ', 'แก้ที่'],
      rows: [
        ['Injection', 'ข้อมูลปนกับคำสั่ง', 'ส่งค่าแยก'],
        ['XSS', 'ข้อความถูกอ่านเป็น HTML', 'จุดที่แสดงผล'],
        ['CSRF', 'คุกกี้ถูกแนบไปเอง', 'เซิร์ฟเวอร์และคุกกี้'],
        ['IDOR', 'ไม่ตรวจเจ้าของ', 'คำสั่งค้น'],
        ['Mass assignment', 'บันทึกทั้งก้อน', 'เลือกช่องที่รับ'],
      ],
    },
    {
      titleTh: 'ตั้งค่าคุกกี้ล็อกอิน',
      cols: ['ค่า', 'ช่วยเรื่อง', 'ไม่ช่วยเรื่อง'],
      rows: [
        ['HttpOnly', 'โค้ดในหน้าอ่านคุกกี้ไม่ได้', 'XSS ยังส่งคำขอได้'],
        ['Secure', 'ส่งผ่าน HTTPS เท่านั้น', 'โค้ดในหน้ายังอ่านได้'],
        ['SameSite=Lax', 'POST จากเว็บอื่นไม่มีคุกกี้', 'ลิงก์ GET ยังมีคุกกี้'],
      ],
      noteTh: 'ใช้พร้อมกันทั้งสามค่าได้ แต่ละค่ากันคนละเรื่อง',
    },
  ],
  cards: [
    {
      titleTh: 'เก็บและตรวจรหัสผ่าน',
      points: ['salt ต่างกันทุกคน ไลบรารีสุ่มให้', 'ปรับให้ช้าพอดีกับเซิร์ฟเวอร์ ไม่เกิน 1 วินาทีต่อครั้ง', 'ระบบเดิมที่ใช้ bcrypt ยังใช้ต่อได้'],
      code: 'const stored = await argon2.hash(password)\nconst ok = await argon2.verify(stored, input)',
      watchTh: 'SHA-256 อย่างเดียวเร็วเกินไปสำหรับรหัสผ่าน แม้จะใส่ salt แล้ว',
      link: { lesson: pw, step: 'salt' },
    },
    {
      titleTh: 'ส่งค่าแยกจากคำสั่ง',
      points: ['ค่าใน SQL ใช้พารามิเตอร์', 'ค่าใน MongoDB ตรวจชนิดก่อน', 'โปรแกรมอื่นเรียกด้วย execFile'],
      code: "db.query('SELECT * FROM pets WHERE name = $1', [name])\n\nif (typeof code !== 'string')\n  return res.status(400).end()",
      watchTh: 'การลบอักขระต้องห้ามตามไม่ทัน และทำให้ข้อมูลปกติเสีย',
      link: { lesson: inj, step: 'mixed' },
    },
    {
      titleTh: 'แสดงข้อความจากผู้ใช้',
      points: ['ใช้ textContent หรือให้เฟรมเวิร์กแสดงตัวแปร', 'ถ้าต้องรับ HTML ให้กรองก่อน', 'ลิงก์รับเฉพาะ http และ https'],
      code: 'box.textContent = comment\n\n// เมื่อต้องรับ HTML จริงๆ\nbox.innerHTML = DOMPurify.sanitize(html)',
      watchTh: 'onerror ในแท็กรูปรันโค้ดได้ แม้แท็ก script ที่ใส่ผ่าน innerHTML จะไม่ทำงาน',
      link: { lesson: web, step: 'onerror' },
    },
    {
      titleTh: 'กันคำขอจากเว็บอื่น',
      points: ['แก้ข้อมูลด้วย POST, PATCH หรือ DELETE', 'ใช้ระบบกัน CSRF ของเฟรมเวิร์กถ้ามี', 'ตั้ง SameSite เป็นชั้นเสริม'],
      code: 'Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax',
      watchTh: 'ถ้ามี XSS อยู่ในหน้า ด่านเหล่านี้ถูกข้ามได้',
      link: { lesson: web, step: 'csrf' },
    },
    {
      titleTh: 'ตรวจเจ้าของทุกครั้ง',
      points: ['ล็อกอินแล้วไม่ได้แปลว่ามีสิทธิ์', 'ใช้ตัวตนจากเซสชัน', 'ตรวจทุกทาง ทั้งดู แก้ ลบ และดาวน์โหลด', 'มีเทสต์ที่ใช้ผู้ใช้อีกคน'],
      code: 'db.receipts.find({\n  id: req.params.id,\n  ownerId: req.session.userId,\n})',
      watchTh: 'UUID และการซ่อนปุ่มไม่ใช่การตรวจสิทธิ์',
      link: { lesson: acc, step: 'two-questions' },
    },
    {
      titleTh: 'รับเฉพาะช่องที่แก้ได้',
      points: ['ระบุชื่อช่องที่อนุญาต', 'ช่องที่เพิ่มในอนาคตจะปิดไว้ก่อน'],
      code: 'const { name, phone } = req.body\nawait db.users.update(me, { name, phone })',
      link: { lesson: acc, step: 'extra-field' },
    },
  ],
});
