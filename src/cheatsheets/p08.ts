import { defineSheet } from './types';

const read = 'p08-reading-stack-traces-waterfalls';
const triage = 'p08-systematic-bug-triage';
const obs = 'p08-three-pillars-observability';
const inc = 'p08-incident-response-mitigation';

export default defineSheet({
  introTh: 'เปิดดูตอนมีอะไรพังหรือช้า แล้วยังไม่รู้ว่าจะเริ่มตรงไหน ทุกอย่างในหน้านี้ช่วยลดจำนวนที่ที่ต้องสงสัยก่อนลงมือแก้',
  picks: [
    { whenTh: 'มี error ยาวหลายบรรทัด', useTh: 'หาชนิดของ error แล้วเปิดไฟล์ของเราที่ใกล้ที่สุด', link: { lesson: read, step: 'our-line' } },
    { whenTh: 'หน้าเว็บช้าแต่ไม่มี error', useTh: 'เปิดแท็บ Network ดู Waterfall', link: { lesson: read, step: 'waterfall' } },
    { whenTh: 'มีคนแจ้งสั้นๆ ว่าใช้ไม่ได้', useTh: 'ถามว่าทำอะไร คาดว่าอะไร ได้อะไร', link: { lesson: triage, step: 'report' } },
    { whenTh: 'ไม่รู้ว่าผิดที่ส่วนไหน', useTh: 'ดูค่าตรงกลางเส้นทาง ตัดออกทีละครึ่ง', link: { lesson: triage, step: 'half' } },
    { whenTh: 'เคยใช้ได้ ไม่รู้พังตั้งแต่ commit ไหน', useTh: 'git bisect', link: { lesson: triage, step: 'bisect' } },
    { whenTh: 'ลูกค้าบอกว่าช้า แต่เราลองแล้วเร็ว', useTh: 'ดู p90 หรือ p95 แล้วเปิดเทรซที่ช้า', link: { lesson: obs, step: 'together' } },
    { whenTh: 'ระบบจริงเพิ่งพังหลังขึ้นรุ่นใหม่', useTh: 'บอกทีม แล้วเสนอถอยกลับก่อน', link: { lesson: inc, step: 'stop-first' } },
  ],
  flow: {
    titleTh: 'ไล่หาบั๊กทีละขั้น',
    items: [
      { nameTh: 'ทำซ้ำ', noteTh: 'ลองให้เจอปัญหาเอง' },
      { nameTh: 'เทียบ', noteTh: 'ใครเจอ ใครไม่เจอ' },
      { nameTh: 'ดูสิ่งที่เปลี่ยน', noteTh: 'โค้ด การตั้งค่า ข้อมูล' },
      { nameTh: 'ตัดครึ่ง', noteTh: 'ดูค่าตรงกลางเส้นทาง' },
      { nameTh: 'พิสูจน์', noteTh: 'ทดสอบคำเดาทีละข้อ' },
      { nameTh: 'กันซ้ำ', noteTh: 'แก้จุดเดียวแล้วเขียนเทสต์' },
    ],
  },
  tables: [
    {
      titleTh: 'error อยู่ตรงไหนของข้อความ',
      cols: ['ภาษา', 'ชนิดของ error', 'ฟังก์ชันที่พัง'],
      rows: [
        ['Node.js', 'บนสุดของสแตก', 'บรรทัด at แรก'],
        ['Python', 'บรรทัดสุดท้าย', 'File อันล่างสุด'],
        ['Java', 'บนสุด และดู Caused by', 'at แรกของแต่ละส่วน'],
      ],
      noteTh: 'ถ้าฟังก์ชันที่พังเป็นของไลบรารี ให้เลื่อนไปหาไฟล์ของเราที่ใกล้ที่สุด',
    },
    {
      titleTh: 'ช่วงที่ยาวในแท็บ Timing',
      cols: ['ช่วง', 'แปลว่า', 'ดูต่อที่'],
      rows: [
        ['Queueing', 'เบราว์เซอร์ยังไม่ส่ง', 'จำนวนไฟล์ที่ขอพร้อมกัน'],
        ['Waiting (TTFB)', 'รอไบต์แรก รวมการเดินทาง', 'เซิร์ฟเวอร์ ฐานข้อมูล ระยะทาง'],
        ['Content Download', 'กำลังรับข้อมูล', 'ขนาดไฟล์ การบีบอัด'],
      ],
    },
    {
      titleTh: 'ร่องรอยสามแบบ',
      cols: ['แบบ', 'ตอบว่า', 'ตัวอย่าง'],
      rows: [
        ['เมตริก', 'ผิดปกติไหม เมื่อไร', 'พัง 3% ที่ 14:10'],
        ['เทรซ', 'ช้าที่ส่วนไหน', 'ฐานข้อมูล 1,800 ms'],
        ['ล็อก', 'เกิดอะไรขึ้น', 'อ่าน 200,000 แถว'],
      ],
    },
  ],
  cards: [
    {
      titleTh: 'อ่าน stack trace',
      points: ['ชนิดและคำอธิบายบอกว่าเกิดอะไรขึ้น', 'ไฟล์:บรรทัด:ตัวอักษร บอกว่าอยู่ที่ไหน', 'ย้อนไปหาคนเรียก ถ้าค่าที่ผิดถูกส่งมา'],
      code: "TypeError: Cannot read properties\n  of undefined (reading 'perHour')\n  at rentalFee (src/fee.js:2:22)",
      watchTh: 'จุดที่พังอาจแค่รับค่าผิดมาจากที่อื่น',
      link: { lesson: read, step: 'address' },
    },
    {
      titleTh: 'อ่าน Waterfall',
      points: ['ซ้ายคือเริ่มก่อน ยาวคือนาน', 'หาแถบที่ทำให้แถบอื่นต้องรอ', 'เปิด Timing ดูว่าช้าช่วงไหน'],
      watchTh: 'ไฟล์ HAR อาจมีคุกกี้หรือโทเคน ตรวจก่อนส่งต่อ',
      link: { lesson: read, step: 'phases' },
    },
    {
      titleTh: 'ตัดครึ่งเพื่อหาบั๊ก',
      points: ['วาดเส้นทางของข้อมูล', 'ค่าตรงกลางถูก แปลว่าส่วนก่อนหน้าส่งมาถูก', 'หยุดเมื่อเจอส่วนที่ค่าเข้าถูกแต่ค่าออกผิด'],
      code: 'git bisect start\ngit bisect bad\ngit bisect good <commit ที่ยังดี>\n# ลอง แล้วตอบ good หรือ bad\ngit bisect reset',
      link: { lesson: triage, step: 'half-again' },
    },
    {
      titleTh: 'อัตราผิดพลาดและเปอร์เซ็นไทล์',
      points: ['อัตราผิดพลาด = พัง ÷ ทั้งหมด', 'p50 คือครึ่งหนึ่งของคำขอใช้ไม่เกินนี้', 'p90 คือ 90% ของคำขอใช้ไม่เกินนี้'],
      code: '12 ÷ 400 = 3%\n\n80 90 90 100 100 110 110 120 900 2300\np50 = 100   p90 = 900   เฉลี่ย = 400',
      watchTh: 'ค่าเฉลี่ยค่าเดียวซ่อนคนที่รอนานได้',
      link: { lesson: obs, step: 'percentile' },
    },
    {
      titleTh: 'ล็อกที่ค้นเจอ',
      points: ['เก็บเป็นช่อง ไม่เขียนเป็นประโยคยาว', 'ใส่รหัสเดียวกันในทุกบริการ', 'ตัดรหัสผ่าน โทเคน และเลขบัตรออก'],
      code: '{ "event": "search",\n  "ms": 2300,\n  "trace_id": "7f3a" }',
      watchTh: 'traceparent เป็นมาตรฐานของ W3C ส่วน x-request-id เป็นชื่อที่ตกลงกันเอง ใช้แทนกันตรงๆ ไม่ได้',
      link: { lesson: obs, step: 'same-id' },
    },
    {
      titleTh: 'ช่วยทีมตอนระบบล่ม',
      points: ['บอกว่าเห็นอะไร เริ่มเมื่อไร กระทบใคร', 'ถามคนนำว่าให้ช่วยอะไร', 'ถอยหรือปิดสวิตช์ก่อน แล้วค่อยหาสาเหตุ', 'ดูกราฟจนปกติ และจดเวลาไว้'],
      code: 'เห็น: คำขอพัง 24% ปกติ 1%\nเริ่ม: ราว 18:58\nกระทบ: คนที่กดเช่าจักรยาน\nสาเหตุ: ยังไม่รู้',
      watchTh: 'ก่อนถอยรุ่น ถามว่ารุ่นนี้เปลี่ยนฐานข้อมูลด้วยไหม',
      link: { lesson: inc, step: 'say' },
    },
  ],
});
