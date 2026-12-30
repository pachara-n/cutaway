import { defineSheet } from './types';

const L1 = 'p04-request-lifecycle-e2e';
const L2 = 'p04-tcp-vs-udp';
const L3 = 'p04-tls-https-handshake';
const L4 = 'p04-http-evolution';
const L5 = 'p04-cors-cookies-sessions-tokens';

export default defineSheet({
  introTh: 'หน้านี้ช่วยไล่ว่าปัญหาเว็บอยู่ที่ขั้นไหน เริ่มจากอาการที่เห็น แล้วค่อยไปดูจุดที่เกี่ยวข้อง',
  picks: [
    { whenTh: 'หน้าเว็บช้า แต่ไม่รู้ว่าช้าตรงไหน', useTh: 'เปิดแท็บ Network ดู Timing แล้วเริ่มที่ช่วงยาวที่สุด', link: { lesson: L1, step: 'where-time' } },
    { whenTh: 'เจอ 502', useTh: 'ดูว่าแอปหลังเครื่องด่านหน้ายังทำงานและต่อติดไหม', link: { lesson: L1, step: 'gateway' } },
    { whenTh: 'เจอ 504', useTh: 'ดูว่าแอปกำลังรออะไรนาน เช่น คำสั่งฐานข้อมูล', link: { lesson: L1, step: 'gateway' } },
    { whenTh: 'เบราว์เซอร์เตือนเรื่องใบรับรอง', useTh: 'ตรวจวันหมดอายุ ชื่อเว็บ และผู้ออกใบรับรอง', link: { lesson: L3, step: 'check' } },
    { whenTh: 'ขึ้น CORS error', useTh: 'แก้ที่ API ให้ระบุ origin ของหน้าเว็บที่อ่านคำตอบได้', link: { lesson: L5, step: 'allow' } },
    { whenTh: 'ทำระบบคุยเสียงหรือวิดีโอคอล', useTh: 'ใช้ไลบรารีที่ส่งบน UDP เช่น WebRTC และยอมให้บางชิ้นหายได้', link: { lesson: L2, step: 'live' } },
    { whenTh: 'ตั้งคุกกี้สำหรับล็อกอิน', useTh: 'ใส่ HttpOnly, Secure และ SameSite=Lax เป็นจุดเริ่มต้น', link: { lesson: L5, step: 'other-script' } },
    { whenTh: 'ไฟล์เล็กแต่หน้ายังช้า', useTh: 'ดูว่าไฟล์ไหนรอกันเป็นทอด แล้วขอพร้อมกัน', link: { lesson: 'p04-request-lifecycle-e2e', step: 'waterfall' } },
    { whenTh: 'ผู้ใช้อยู่ไกลจากเซิร์ฟเวอร์', useTh: 'วางไฟล์ที่ทุกคนใช้ร่วมกันไว้บน CDN', link: { lesson: 'p04-request-lifecycle-e2e', step: 'distance' } },
    { whenTh: 'เรียกระบบอื่นข้ามเครื่อง', useTh: 'กำหนดเวลารอสูงสุดทุกครั้ง', link: { lesson: 'p04-tcp-vs-udp', step: 'silence' } },
  ],
  flow: {
    titleTh: 'จากกด Enter ถึงเห็นหน้าเว็บ',
    items: [
      { nameTh: 'DNS', noteTh: 'ชื่อเว็บเป็นเลขไอพี' },
      { nameTh: 'TCP', noteTh: 'สร้างการเชื่อมต่อ' },
      { nameTh: 'TLS', noteTh: 'ตรวจตัวตนและตกลงกุญแจ' },
      { nameTh: 'คำขอ', noteTh: 'ด่านหน้าส่งต่อให้แอป' },
      { nameTh: 'คำตอบ', noteTh: 'เลขสถานะ header และเนื้อหา' },
      { nameTh: 'วาดหน้า', noteTh: 'ขอไฟล์เพิ่มแล้วแสดงผล' },
    ],
  },
  tables: [
    { titleTh: 'TCP กับ UDP', cols: ['เรื่อง', 'TCP', 'UDP'], rows: [['เริ่มคุย', 'จับมือก่อน', 'ส่งเลย'], ['ชิ้นหาย', 'ส่งซ้ำ', 'ไม่ส่งซ้ำ'], ['ลำดับ', 'เรียงให้', 'ไม่เรียงให้'], ['เหมาะกับ', 'ไฟล์ ออเดอร์', 'คุยเสียง วิดีโอคอล']] },
    { titleTh: 'HTTP แต่ละรุ่น', cols: ['รุ่น', 'ทำงานบน', 'หลายไฟล์พร้อมกัน', 'ถ้าชิ้นหนึ่งหาย'], rows: [['HTTP/1.1', 'TCP', 'เปิดหลายสาย', 'สายนั้นรอ'], ['HTTP/2', 'TCP', 'สลับชิ้นในสายเดียว', 'ทุกไฟล์รอ'], ['HTTP/3', 'QUIC บน UDP', 'สลับชิ้นในสายเดียว', 'ไฟล์นั้นรอ']] },
    { titleTh: 'ตั้งค่าคุกกี้', cols: ['ค่า', 'ช่วยเรื่อง', 'ไม่ได้ช่วยเรื่อง'], rows: [['HttpOnly', 'สคริปต์อ่านคุกกี้ไม่ได้', 'ไม่กันสคริปต์แปลกปลอมมารัน'], ['Secure', 'ส่งผ่าน HTTPS เท่านั้น', 'ไม่กันคนที่ใช้เครื่องนั้นอยู่'], ['SameSite=Lax', 'ไม่ไปกับฟอร์ม POST จากเว็บอื่น', 'ยังไปเมื่อกดลิงก์มาที่เว็บเรา'], ['SameSite=Strict', 'ไม่ไปกับคำขอจากเว็บอื่นเลย', 'มาจากลิงก์ภายนอกจะเหมือนยังไม่ล็อกอิน']], noteTh: 'SameSite=None ต้องใช้คู่กับ Secure เสมอ' },
  ],
  cards: [
    { titleTh: 'เส้นทางของหนึ่งคำขอ', points: ['TTFB รวมเวลาเน็ตเวิร์กกับเวลาของแอป', 'เปิดซ้ำเร็วขึ้นเพราะจำเลขไอพีและใช้การเชื่อมต่อเดิม', '502 และ 504 มาจากเครื่องด่านหน้า'], code: 'curl -v https://krua.example/menu', watchTh: 'TTFB สูงอาจมาจากระยะทาง ลองแยกดูทีละช่วงก่อนแก้โค้ด', link: { lesson: L1, step: 'where-time' } },
    { titleTh: 'TCP ตามของที่หาย', points: ['ติดเลขลำดับ จึงเรียงใหม่ได้', 'ไม่มี ACK ก็ส่งซ้ำ', 'ชิ้นหลังรอชิ้นที่หาย'], watchTh: 'ACK บอกว่าถึงเครื่อง ไม่ได้บอกว่าแอปทำงานเสร็จ', link: { lesson: L2, step: 'resend' } },
    { titleTh: 'HTTPS พิสูจน์ตัวตน', points: ['ใบรับรองผูกชื่อเว็บกับกุญแจสาธารณะ', 'กุญแจส่วนตัวลงลายเซ็นพิสูจน์ว่าเป็นเจ้าของ', 'กุญแจร่วมคำนวณได้เองทั้งสองฝั่ง'], watchTh: 'เว็บหลอกที่ใช้ชื่อของตัวเองก็มีใบรับรองได้ ให้อ่านชื่อเว็บเสมอ', link: { lesson: L3, step: 'fake-site' } },
    { titleTh: 'HTTP/2 สลับชิ้น', points: ['แต่ละชิ้นติดเบอร์สตรีมของตัวเอง', 'ไฟล์เล็กไม่ต้องรอไฟล์ใหญ่จบ', 'ดูรุ่นที่ใช้ได้จากคอลัมน์ Protocol'], watchTh: 'ถ้าแอปช้าเอง เปลี่ยนรุ่น HTTP ก็ยังช้า', link: { lesson: L4, step: 'interleave' } },
    { titleTh: 'เซสชันและคุกกี้', points: ['คุกกี้พกรหัส ข้อมูลอยู่ที่เซิร์ฟเวอร์', 'ลบเซสชันหนึ่งแถว มีผลกับเซสชันนั้นเท่านั้น', 'โทเคนตรวจได้จากตัวเอง แต่เรียกคืนยากกว่า'], code: 'Set-Cookie: sid=7f2a; HttpOnly; Secure; SameSite=Lax', link: { lesson: L5, step: 'session' } },
    { titleTh: 'CORS เมื่อแนบคุกกี้', points: ["หน้าเว็บใส่ credentials: 'include'", 'API ระบุ origin ตรงๆ และตอบ Allow-Credentials เป็น true', 'คุกกี้ต้องผ่านกฎ SameSite ด้วย'], code: 'Access-Control-Allow-Origin: https://tonmai.example\nAccess-Control-Allow-Credentials: true', watchTh: 'CORS ไม่ได้แทนการตรวจสิทธิ์ใน API', link: { lesson: L5, step: 'with-cookie' } },
  ],
});
