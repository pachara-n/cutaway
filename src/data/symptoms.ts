import type { StepLink } from '@/practice/types';
import type { LayerId } from './pillarVisuals';

export interface Cause {
  layer: LayerId;
  titleTh: string;
  /** What to look at to be sure */
  checkTh: string;
  /** What to do once it is confirmed */
  doTh: string;
  link: StepLink;
}

export interface Question {
  askTh: string;
  /** Where to look to be able to answer */
  hintTh?: string;
  choices: Array<{ textTh: string; to: string }>;
}

/** From what the reader sees to the layer it most likely comes from. Every `to` is a question or a cause below. */
export const QUESTIONS: Record<string, Question> = {
  start: {
    askTh: 'ตอนนี้เจออะไรอยู่',
    choices: [
      { textTh: 'มีข้อความผิดพลาดขึ้นมา', to: 'error' },
      { textTh: 'ช้า หรือหมุนไม่หยุด', to: 'slow' },
      { textTh: 'กดแล้วไม่มีอะไรเกิดขึ้น', to: 'dead' },
      { textTh: 'ข้อมูลผิด ซ้ำ หรือหายไป', to: 'wrong' },
      { textTh: 'เครื่องเราใช้ได้ แต่ที่อื่นไม่ได้', to: 'elsewhere' },
    ],
  },
  error: {
    askTh: 'ข้อความนั้นบอกว่าอะไร',
    hintTh: 'กด F12 แล้วเปิดแท็บ Network ดูเลขของคำขอที่เป็นสีแดง',
    choices: [
      { textTh: '401 หรือ 403', to: 'no-access' },
      { textTh: '500', to: 'server-code' },
      { textTh: '502 หรือ 504', to: 'gateway' },
      { textTh: 'มีคำว่า CORS', to: 'cors' },
      { textTh: 'ข้อความแดงใน Console', to: 'console' },
      { textTh: 'พอร์ตถูกใช้อยู่ (EADDRINUSE)', to: 'port' },
    ],
  },
  slow: {
    askTh: 'เวลาส่วนใหญ่หมดไปกับอะไร',
    hintTh: 'กด F12 เปิดแท็บ Network โหลดหน้าใหม่ แล้วดูแถบที่ยาวที่สุด',
    choices: [
      { textTh: 'รอเซิร์ฟเวอร์ตอบ', to: 'waiting' },
      { textTh: 'ดาวน์โหลดไฟล์ใหญ่', to: 'big-file' },
      { textTh: 'หลายไฟล์รอกันเป็นทอด', to: 'chain' },
      { textTh: 'โหลดเสร็จแล้ว แต่จอยังค้าง', to: 'busy-screen' },
      { textTh: 'ช้าเฉพาะตอนคนใช้เยอะ', to: 'crowd' },
    ],
  },
  waiting: {
    askTh: 'ระหว่างนั้นเซิร์ฟเวอร์ทำอะไรอยู่',
    hintTh: 'ดู log ของคำสั่งที่ส่งไปฐานข้อมูลในคำขอนั้น',
    choices: [
      { textTh: 'ส่งคำสั่งหน้าตาเหมือนกันหลายสิบครั้ง', to: 'many-queries' },
      { textTh: 'มีคำสั่งเดียวที่ใช้เวลานาน', to: 'slow-query' },
      { textTh: 'รอนานกว่าจะได้เริ่มส่งคำสั่ง', to: 'no-connection' },
      { textTh: 'ทำงานหนัก หรือรอระบบอื่น', to: 'heavy-job' },
    ],
  },
  dead: {
    askTh: 'ตอนกด มีคำขอออกไปไหม',
    hintTh: 'เปิดแท็บ Network ค้างไว้ แล้วกดปุ่มอีกครั้ง',
    choices: [
      { textTh: 'ไม่มีอะไรออกไปเลย', to: 'no-request' },
      { textTh: 'มี และสำเร็จ แต่จอเหมือนเดิม', to: 'screen-state' },
      { textTh: 'มี แต่ขึ้นเป็นสีแดง', to: 'error' },
    ],
  },
  'no-request': {
    askTh: 'ถ้ารอสักครู่แล้วกดใหม่ล่ะ',
    choices: [
      { textTh: 'กดได้ เป็นแค่ตอนเพิ่งเปิดหน้า', to: 'not-ready' },
      { textTh: 'รอแค่ไหนก็กดไม่ได้', to: 'console' },
    ],
  },
  wrong: {
    askTh: 'ผิดแบบไหน',
    choices: [
      { textTh: 'สองที่แสดงไม่ตรงกัน', to: 'mismatch' },
      { textTh: 'มีรายการซ้ำ ทั้งที่ทำครั้งเดียว', to: 'twice' },
      { textTh: 'ยอดเพี้ยนตอนหลายคนกดพร้อมกัน', to: 'race' },
      { textTh: 'แก้แล้วบันทึกได้ แต่ค่าเดิมกลับมา', to: 'overwritten' },
      { textTh: 'หายหลังเซิร์ฟเวอร์เริ่มใหม่', to: 'in-memory' },
      { textTh: 'เห็นข้อมูลของคนอื่น', to: 'other-people' },
      { textTh: 'เผลอแก้หรือลบผิดแถว', to: 'deleted' },
    ],
  },
  mismatch: {
    askTh: 'โหลดหน้าใหม่แล้วตรงกันไหม',
    choices: [
      { textTh: 'ตรงแล้ว', to: 'screen-state' },
      { textTh: 'ยังเป็นค่าเก่าอยู่', to: 'old-cache' },
    ],
  },
  elsewhere: {
    askTh: 'ที่อื่นเจอแบบไหน',
    choices: [
      { textTh: 'เพื่อนเปิดลิงก์ localhost ไม่ได้', to: 'localhost' },
      { textTh: 'แอปบนเครื่องจริงเปิดไม่ขึ้น', to: 'missing-config' },
      { textTh: 'เปิดได้ แต่ไม่มีข้อมูลเลย', to: 'empty-data' },
      { textTh: 'แก้แล้ว แต่ยังเห็นของเก่า', to: 'old-version' },
      { textTh: 'คอนเทนเนอร์รันอยู่ แต่เข้าไม่ได้', to: 'container-port' },
    ],
  },
};

export const CAUSES: Record<string, Cause> = {
  'no-access': { layer: 'server', titleTh: 'เซิร์ฟเวอร์ไม่ให้ผ่าน', checkTh: '401 คือยังไม่รู้ว่าเราเป็นใคร ส่วน 403 คือรู้แล้วแต่ไม่อนุญาต ดูว่าคำขอแนบคุกกี้หรือโทเคนไปด้วยไหม', doTh: 'ถ้าเป็น 401 ลองล็อกอินใหม่ ถ้าเป็น 403 ให้ดูกฎเรื่องสิทธิ์ของคำขอนั้น', link: { lesson: 'p00-client-server-api-db', step: 'status' } },
  'server-code': { layer: 'server', titleTh: 'โค้ดฝั่งเซิร์ฟเวอร์พลาด', checkTh: 'หน้าเว็บมักไม่บอกรายละเอียด ให้เปิด log ของเซิร์ฟเวอร์ในเวลาเดียวกัน', doTh: 'หาบรรทัดแรกที่เป็นไฟล์ของเราในข้อความผิดพลาด แล้วดูค่าที่ส่งเข้าไปตรงนั้น ถ้าเป็น Python ให้ไล่จากล่างขึ้นบน', link: { lesson: 'p08-reading-stack-traces-waterfalls', step: 'our-line' } },
  gateway: { layer: 'network', titleTh: 'เครื่องด่านหน้าไม่ได้คำตอบจากแอป', checkTh: '502 มักแปลว่าต่อกับแอปไม่ได้ หรือแอปตอบกลับมาไม่ครบ ส่วน 504 คือรอแอปนานเกินเวลาที่ตั้งไว้', doTh: 'เจอ 502 ให้ดูว่าแอปยังรันอยู่ไหม เจอ 504 ให้หาว่าแอปกำลังรออะไร', link: { lesson: 'p04-request-lifecycle-e2e', step: 'gateway' } },
  cors: { layer: 'network', titleTh: 'API ยังไม่อนุญาตให้หน้าเว็บนี้อ่าน', checkTh: 'ดูว่าหน้าเว็บกับ API อยู่คนละที่อยู่หรือคนละพอร์ตหรือเปล่า ถ้าคำขอนั้นได้ 500 หรือ 502 ด้วย ให้แก้อันนั้นก่อน เพราะคำตอบที่พังมักไม่มีคำอนุญาตติดมา', doTh: 'แก้ที่ API ให้ตอบว่าอนุญาตที่อยู่ของหน้าเว็บนี้ แก้ที่หน้าเว็บอย่างเดียวไม่ได้', link: { lesson: 'p04-cors-cookies-sessions-tokens', step: 'allow' } },
  console: { layer: 'screen', titleTh: 'โค้ดในหน้าเว็บหยุดกลางทาง', checkTh: 'เปิดแท็บ Console แล้วอ่านข้อความแดงอันแรกสุด อันที่ตามมามักเป็นผลต่อเนื่อง', doTh: 'อ่านให้ได้สองอย่าง คือเกิดอะไรขึ้น และเกิดที่ไฟล์ไหนบรรทัดไหน', link: { lesson: 'p08-reading-stack-traces-waterfalls', step: 'message' } },
  port: { layer: 'machine', titleTh: 'มีโปรแกรมอื่นใช้พอร์ตนี้อยู่', checkTh: 'มักเป็นแอปตัวเดิมที่ยังไม่ปิด ลองดูหน้าต่างเทอร์มินัลอื่นก่อน', doTh: 'หาว่าโปรเซสไหนถือพอร์ตนี้ แล้วสั่งปิดตามปกติ หรือเปลี่ยนไปใช้พอร์ตอื่น', link: { lesson: 'p11-linux-processes-signals-ports', step: 'find-owner' } },
  'many-queries': { layer: 'data', titleTh: 'ถามฐานข้อมูลทีละแถวในลูป', checkTh: 'นับคำสั่งในคำขอเดียว ถ้าจำนวนเพิ่มตามจำนวนรายการบนหน้า แปลว่าใช่', doTh: 'รวบรหัสทั้งหมดไปถามในครั้งเดียว', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'batch' } },
  'slow-query': { layer: 'data', titleTh: 'ฐานข้อมูลอ่านมากกว่าที่ใช้', checkTh: 'รัน EXPLAIN ANALYZE แล้วดูว่าอ่านมากี่แถวแต่ทิ้งไปเท่าไร คำสั่งนี้รันจริง อย่าใช้กับคำสั่งที่แก้หรือลบข้อมูล', doTh: 'ถ้าอ่านทั้งตารางเพื่อหาไม่กี่แถว ให้ดูว่าควรมี index ที่ช่องไหน', link: { lesson: 'p06-query-plans-explain', step: 'analyze' } },
  'no-connection': { layer: 'data', titleTh: 'สายไปฐานข้อมูลถูกยืมหมด', checkTh: 'ดูว่ามีงานไหนถือสายไว้นาน เช่น เรียกระบบอื่นระหว่างที่ทรานแซกชันยังเปิดอยู่', doTh: 'คืนสายให้เร็วที่สุดก่อน แล้วค่อยคิดเรื่องเพิ่มจำนวนสาย', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'queue' } },
  'heavy-job': { layer: 'server', titleTh: 'ให้ผู้ใช้รองานที่ไม่ต้องรอ', checkTh: 'ถามว่าผู้ใช้ต้องได้ผลตอนนี้เลยไหม เช่น สร้างไฟล์หรือส่งอีเมล มักไม่ต้อง', doTh: 'รับเรื่องไว้แล้วตอบทันที จากนั้นให้ตัวทำงานเบื้องหลังทำต่อ', link: { lesson: 'p07-message-queues-async-workers', step: 'accepted' } },
  'big-file': { layer: 'network', titleTh: 'ไฟล์ใหญ่เกินกว่าที่หน้านี้ใช้', checkTh: 'เรียงไฟล์ตามขนาดในแท็บ Network มักเป็นรูปที่ใหญ่กว่าที่แสดงจริง', doTh: 'ย่อรูปให้พอดีกับที่แสดง และส่งไฟล์แบบบีบอัด', link: { lesson: 'p08-reading-stack-traces-waterfalls', step: 'which-part' } },
  chain: { layer: 'network', titleTh: 'ต้องได้ไฟล์แรกก่อน จึงรู้ว่าต้องขอไฟล์ต่อไป', checkTh: 'ในแท็บ Network แถบจะเรียงเป็นขั้นบันได แทนที่จะเริ่มพร้อมกัน', doTh: 'บอกเบราว์เซอร์ให้ขอไฟล์ที่ต้องใช้แน่ๆ ตั้งแต่ต้น', link: { lesson: 'p04-request-lifecycle-e2e', step: 'waterfall' } },
  'busy-screen': { layer: 'screen', titleTh: 'เบราว์เซอร์คำนวณอยู่ จึงวาดจอไม่ได้', checkTh: 'อัดในแท็บ Performance แล้วหาแถบงานที่ยาวกว่า 50 ms', doTh: 'แบ่งงานเป็นก้อนเล็กแล้วเว้นช่องให้วาดจอ การเติม async อย่างเดียวไม่ช่วย', link: { lesson: 'p05-browser-event-loop-microtasks', step: 'long-task' } },
  crowd: { layer: 'server', titleTh: 'มีบางส่วนรับงานไม่ทัน', checkTh: 'ดูในช่วงที่คนเยอะว่าอะไรเต็มก่อน ซีพียูของเซิร์ฟเวอร์ หรือฐานข้อมูล', doTh: 'แก้ส่วนที่เต็มก่อน ถ้าฐานข้อมูลเต็มอยู่ การเพิ่มเซิร์ฟเวอร์จะยิ่งหนัก', link: { lesson: 'p07-load-balancing-scaling', step: 'too-many' } },
  'screen-state': { layer: 'screen', titleTh: 'หน้าจอถือสำเนาเก่าอยู่', checkTh: 'ดูว่าเรื่องเดียวกันถูกจำไว้กี่ที่ ถ้ามีสองที่ มักมีที่หนึ่งไม่ได้แก้ตาม', doTh: 'ให้มีเจ้าของข้อมูลที่เดียว และโหลดใหม่หลังบันทึกสำเร็จ', link: { lesson: 'p05-where-state-lives', step: 'one-owner' } },
  'not-ready': { layer: 'screen', titleTh: 'เห็นปุ่มแล้ว แต่โค้ดของปุ่มยังมาไม่ถึง', checkTh: 'ลองจำกัดเน็ตให้ช้าในแท็บ Network แล้วกดทันทีที่เห็นปุ่ม', doTh: 'ส่งโค้ดของปุ่มสำคัญมาก่อน และลดโค้ดที่หน้านี้ไม่ได้ใช้', link: { lesson: 'p05-rendering-modes-hydration', step: 'dead-button' } },
  twice: { layer: 'server', titleTh: 'คำขอเดิมมาถึงสองรอบ', checkTh: 'ดู log ว่ามีคำขอเหมือนกันห่างกันไม่กี่วินาทีไหม อาจมาจากการกดซ้ำหรือส่งซ้ำอัตโนมัติ', doTh: 'แนบรหัสประจำการกระทำไปด้วย เซิร์ฟเวอร์จะได้รู้ว่าเป็นเรื่องเดิม', link: { lesson: 'p07-api-design-idempotency', step: 'key' } },
  race: { layer: 'data', titleTh: 'สองคนอ่านค่าเดิม แล้วเขียนทับกัน', checkTh: 'หาโค้ดที่อ่านค่าออกมา คิด แล้วเขียนกลับ ช่วงตรงกลางมีคนอื่นแทรกได้', doTh: 'ให้ฐานข้อมูลคิดในคำสั่งเดียว พร้อมเงื่อนไขที่กันยอดติดลบ', link: { lesson: 'p06-acid-isolation-levels', step: 'atomic-update' } },
  overwritten: { layer: 'data', titleTh: 'อาจมีคนบันทึกทับด้วยหน้าที่เปิดค้างไว้', checkTh: 'ดูว่ามีใครบันทึกรายการเดียวกันหลังเราไหม และหน้าแก้ไขส่งไปทุกช่อง หรือส่งแค่ช่องที่แก้', doTh: 'ให้แต่ละแถวมีเลขรุ่น ถ้ารุ่นเปลี่ยนไปแล้ว ให้แจ้งคนที่บันทึกทีหลังแทนการเขียนทับ', link: { lesson: 'p01-concurrency-race-conditions', step: 'stale-edit' } },
  'in-memory': { layer: 'server', titleTh: 'เก็บไว้ในตัวแปร ไม่ได้เก็บลงฐานข้อมูล', checkTh: 'หาว่าข้อมูลนี้ถูกเขียนลงที่ไหน ถ้าอยู่แค่ในตัวแปร จะหายทุกครั้งที่เริ่มใหม่', doTh: 'เขียนลงฐานข้อมูลก่อน แล้วค่อยตอบผู้ใช้ว่าสำเร็จ', link: { lesson: 'p00-client-server-api-db', step: 'restart' } },
  'other-people': { layer: 'server', titleTh: 'เซิร์ฟเวอร์ไม่ได้ตรวจว่าใครเป็นเจ้าของ', checkTh: 'สร้างบัญชีทดสอบสองบัญชี ล็อกอินบัญชีแรก แล้วเปิดลิงก์ของบัญชีที่สอง ถ้าเห็นข้อมูลแปลว่าใช่', doTh: 'ใส่เจ้าของเป็นเงื่อนไขตอนค้น และถือเป็นเรื่องด่วน เพราะข้อมูลรั่วอยู่', link: { lesson: 'p10-broken-access-control-idor', step: 'scoped' } },
  deleted: { layer: 'data', titleTh: 'ข้อมูลถูกเขียนทับไปแล้ว', checkTh: 'จดเวลาที่พลาดไว้ แล้วดูว่ามีข้อมูลสำรองถึงช่วงไหน', doTh: 'กู้ไว้ข้างๆ แล้วหยิบเฉพาะส่วนที่พัง อย่าเขียนทับฐานข้อมูลจริง', link: { lesson: 'p06-backups-and-safe-changes', step: 'side-by-side' } },
  'old-cache': { layer: 'server', titleTh: 'ได้คำตอบเก่าจากแคช', checkTh: 'เทียบค่าในฐานข้อมูลกับที่ API ตอบ ถ้าไม่ตรง น่าจะมีแคชคั่นอยู่ตรงกลาง', doTh: 'ลบแคชหลังแก้ข้อมูลสำเร็จ และตั้งวันหมดอายุไว้กันพลาด', link: { lesson: 'p07-caching-strategies-pitfalls', step: 'change-then-delete' } },
  localhost: { layer: 'machine', titleTh: 'localhost หมายถึงเครื่องของคนที่เปิด', checkTh: 'พอเพื่อนเปิดลิงก์นี้ เบราว์เซอร์จะไปหาแอปในเครื่องของเพื่อน ซึ่งไม่มี', doTh: 'นำแอปขึ้นเครื่องที่คนอื่นเข้าถึงได้ แล้วส่งที่อยู่ของเครื่องนั้นแทน', link: { lesson: 'p00-from-laptop-to-users', step: 'localhost' } },
  'missing-config': { layer: 'machine', titleTh: 'เครื่องจริงขาดค่าที่ตั้งไว้', checkTh: 'อ่าน log ช่วงที่แอปเริ่ม แล้วเทียบรายชื่อค่าใน .env ของเรากับเครื่องจริง', doTh: 'เติมค่าที่ขาด และให้แอปหยุดพร้อมบอกชื่อค่าที่ขาดตั้งแต่ตอนเริ่ม', link: { lesson: 'p11-config-and-secrets', step: 'missing' } },
  'empty-data': { layer: 'data', titleTh: 'เครื่องจริงใช้ฐานข้อมูลคนละตัว', checkTh: 'การนำโค้ดขึ้นเครื่องไม่ได้พาข้อมูลไปด้วย ดูว่าแอปต่อกับฐานข้อมูลไหนอยู่', doTh: 'สร้างตารางและข้อมูลเริ่มต้นที่เครื่องจริง อย่าชี้ไปที่ฐานข้อมูลทดลอง', link: { lesson: 'p00-from-laptop-to-users', step: 'empty-data' } },
  'old-version': { layer: 'machine', titleTh: 'เครื่องจริงอาจยังรันโค้ดชุดเก่า', checkTh: 'ดูเวอร์ชันที่เครื่องจริงรันอยู่ ว่าใช่ชุดที่เพิ่งแก้ไหม', doTh: 'ถ้ายังไม่ใช่ ให้นำขึ้นเครื่องอีกครั้ง ถ้าใช่แล้ว ลองเปิดในหน้าต่างส่วนตัว เผื่อเบราว์เซอร์จำไฟล์เก่าไว้', link: { lesson: 'p00-from-laptop-to-users', step: 'old-version' } },
  'container-port': { layer: 'machine', titleTh: 'แอปรับเฉพาะคนที่อยู่ข้างในคอนเทนเนอร์', checkTh: 'ดูตอนแอปเริ่ม ถ้าขึ้นว่าฟังที่ 127.0.0.1 แปลว่าข้างนอกเข้าไม่ถึง', doTh: 'ให้แอปฟังที่ 0.0.0.0 แล้วเปิดพอร์ตของคอนเทนเนอร์ออกมา', link: { lesson: 'p11-linux-processes-signals-ports', step: 'localhost' } },
};

/** Every cause that can still be reached from here */
export function reachable(id: string, seen = new Set<string>()): string[] {
  if (CAUSES[id]) return [id];
  if (seen.has(id)) return [];
  seen.add(id);
  return [...new Set(QUESTIONS[id]!.choices.flatMap((c) => reachable(c.to, seen)))];
}
