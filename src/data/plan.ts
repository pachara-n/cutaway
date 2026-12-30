import type { StepLink } from '@/practice/types';
import type { LayerId } from './pillarVisuals';

export interface PlanQuestion {
  layer: LayerId;
  askTh: string;
  /** What happens if nobody asks, then what teams usually choose */
  whyTh: string;
  link?: StepLink;
  /** A lab where the reader can watch it happen */
  lab?: string;
}

export interface Feature {
  id: string;
  /** Short name on the picker */
  nameTh: string;
  questions: PlanQuestion[];
}

/** What to settle before building a common feature. Listed from the screen down to the machine. */
export const FEATURES: Feature[] = [
  {
    id: 'login',
    nameTh: 'ล็อกอิน',
    questions: [
      { layer: 'screen', askTh: 'ใส่รหัสผิด จะบอกผู้ใช้ว่าอะไร', whyTh: 'ถ้าบอกว่า "ไม่มีอีเมลนี้" คนอื่นจะไล่เช็กได้ว่าใครมีบัญชีบ้าง ส่วนใหญ่จึงบอกรวมๆ ว่าอีเมลหรือรหัสผ่านไม่ถูกต้อง', link: { lesson: 'p05-usable-without-a-mouse', step: 'tell-error' } },
      { layer: 'network', askTh: 'คุกกี้ล็อกอินถูกส่งไปที่ไหนได้บ้าง', whyTh: 'เบราว์เซอร์แนบคุกกี้ให้เอง แม้คำขอจะมาจากเว็บอื่น ตั้ง HttpOnly, Secure และ SameSite ไว้ตั้งแต่แรก', link: { lesson: 'p10-xss-and-csrf', step: 'samesite' } },
      { layer: 'server', askTh: 'จะจำคนที่ล็อกอินแล้วด้วยเซสชันหรือโทเคน', whyTh: 'ต่างกันตรงที่สั่งให้ออกจากระบบทันทีได้ง่ายแค่ไหน ถ้าเป็นเว็บเดียวและยังไม่แน่ใจ เริ่มที่เซสชันได้', link: { lesson: 'p07-authn-authz-oauth-jwt', step: 'choose' } },
      { layer: 'server', askTh: 'ล็อกอินแล้ว เปิดดูของใครได้บ้าง', whyTh: 'รู้ว่าเป็นใครยังไม่พอ ถ้าไม่ตรวจเจ้าของ แค่เปลี่ยนเลขในลิงก์ก็เห็นข้อมูลคนอื่น', link: { lesson: 'p10-broken-access-control-idor', step: 'two-questions' } },
      { layer: 'server', askTh: 'มีคนลองรหัสเป็นพันครั้ง จะหยุดอย่างไร', whyTh: 'โปรแกรมลองรหัสยอดนิยมได้เรื่อยๆ ถ้าไม่มีใครห้าม จำกัดจำนวนครั้งต่อบัญชีและต่อเครื่องที่ส่งมา' },
      { layer: 'data', askTh: 'รหัสผ่านถูกเก็บในรูปไหน', whyTh: 'ถ้าฐานข้อมูลหลุด รหัสต้องยังอ่านไม่ออก ใช้ไลบรารีที่ทำมาเพื่อรหัสผ่านโดยเฉพาะ อย่าคิดวิธีเอง', link: { lesson: 'p10-hashing-encryption-encoding', step: 'library' } },
    ],
  },
  {
    id: 'order',
    nameTh: 'สั่งซื้อและจ่ายเงิน',
    questions: [
      { layer: 'screen', askTh: 'ระหว่างรอผลจ่ายเงิน หน้าจอบอกอะไร', whyTh: 'ถ้าจอนิ่ง คนจะกดซ้ำ และถ้าเน็ตหลุดกลางทาง อย่าเพิ่งบอกว่าไม่สำเร็จ เพราะเงินอาจถูกตัดไปแล้ว', link: { lesson: 'p00-client-server-api-db', step: 'waiting' } },
      { layer: 'network', askTh: 'คำขอเดิมถูกส่งมาสองครั้ง จะตัดเงินกี่รอบ', whyTh: 'การส่งซ้ำเกิดขึ้นแน่ ทั้งจากคนกดและจากเน็ตที่หลุด แนบรหัสประจำการสั่งครั้งนั้นไปด้วย เซิร์ฟเวอร์จะได้รู้ว่าเคยทำแล้ว', link: { lesson: 'p07-api-design-idempotency', step: 'key' }, lab: '/lab/payment' },
      { layer: 'server', askTh: 'ราคาที่ใช้คิดเงินมาจากไหน', whyTh: 'ตัวเลขจากหน้าเว็บถูกแก้ก่อนส่งได้ รับมาแค่รหัสสินค้ากับจำนวน แล้วหาราคาจากฐานข้อมูลเอง', link: { lesson: 'p00-client-server-api-db', step: 'trust' } },
      { layer: 'server', askTh: 'บริการจ่ายเงินช้าหรือล่ม จะรอนานแค่ไหน', whyTh: 'ถ้ารอไม่มีกำหนด คำขอจะค้างจนหน้าอื่นใช้ไม่ได้ไปด้วย ตั้งเวลาเลิกรอ แล้วมีทางตรวจผลทีหลัง', link: { lesson: 'p09-resilience-timeouts-retries', step: 'timeout' } },
      { layer: 'data', askTh: 'ของเหลือชิ้นเดียว แต่มีคนกดพร้อมกันสองคน', whyTh: 'ถ้าดูจำนวนก่อนแล้วค่อยหัก ทั้งสองคนจะเห็นว่ายังเหลือ ให้ตรวจและหักในคำสั่งเดียว', link: { lesson: 'p06-acid-isolation-levels', step: 'atomic-update' }, lab: '/lab/seats' },
      { layer: 'data', askTh: 'ออเดอร์มีสถานะอะไรได้บ้าง และเปลี่ยนไปทางไหนได้', whyTh: 'วาดออกมาก่อนจะเจอคำถามที่ยังไม่มีใครตอบ เช่น ส่งของแล้วยังยกเลิกได้ไหม', link: { lesson: 'p09-state-machines-domain-modeling', step: 'arrows' } },
    ],
  },
  {
    id: 'booking',
    nameTh: 'จองคิวหรือที่นั่ง',
    questions: [
      { layer: 'screen', askTh: 'ที่ว่างบนจอเก่าไปแล้ว ผู้ใช้จะรู้ไหม', whyTh: 'ระหว่างที่เลือกอยู่ คนอื่นอาจจองไปแล้ว จอเป็นแค่สำเนา ต้องมีข้อความสำหรับตอนที่กดแล้วไม่ทัน', link: { lesson: 'p05-where-state-lives', step: 'server-copy' } },
      { layer: 'server', askTh: 'จองแล้วไม่จ่าย จะเก็บที่ไว้ให้นานแค่ไหน', whyTh: 'ถ้าไม่กำหนด ที่จะเต็มด้วยคนที่ไม่มา ตกลงเวลา แล้วเพิ่มสถานะหมดเวลาไว้ในแผนผัง', link: { lesson: 'p09-state-machines-domain-modeling', step: 'arrows' } },
      { layer: 'server', askTh: 'ใครเป็นคนปล่อยที่ที่หมดเวลา', whyTh: 'งานตั้งเวลาจะทำซ้ำเมื่อมีเซิร์ฟเวอร์หลายเครื่อง เพราะทุกเครื่องตั้งนาฬิกาไว้เหมือนกัน', link: { lesson: 'p07-load-balancing-scaling', step: 'files-and-timers' } },
      { layer: 'data', askTh: 'สองคนกดที่เดียวกันพร้อมกัน ใครได้', whyTh: 'ให้ฐานข้อมูลเป็นคนตัดสิน คนที่มาทีหลังแก้ได้ 0 แถว แล้วแอปบอกว่าที่นี้ไม่ว่างแล้ว', link: { lesson: 'p06-acid-isolation-levels', step: 'seat' }, lab: '/lab/seats' },
      { layer: 'machine', askTh: 'นาทีที่เปิดจอง จะมีคนเข้ามาเท่าไร', whyTh: 'ค่าเฉลี่ยทั้งวันบอกเรื่องนี้ไม่ได้ กะช่วงที่คนแน่นที่สุดออกมาเป็นคำขอต่อวินาที', link: { lesson: 'p00-napkin-math-junior', step: 'peak' }, lab: '/lab' },
    ],
  },
  {
    id: 'search',
    nameTh: 'หน้าค้นหา',
    questions: [
      { layer: 'screen', askTh: 'ค้นแล้วไม่เจออะไรเลย หน้าจอแสดงอะไร', whyTh: 'จอว่างดูเหมือนพัง คิดหน้าตาตอนรอ ตอนไม่เจอ และตอนพลาดไว้ตั้งแต่แรก', link: { lesson: 'p00-think-before-code', step: 'faces' } },
      { layer: 'screen', askTh: 'พิมพ์เร็วๆ แล้วคำตอบเก่ามาถึงทีหลัง จะแสดงอันไหน', whyTh: 'คำตอบไม่ได้กลับมาตามลำดับที่ถาม ก่อนนำไปแสดงให้ดูว่ายังตรงกับคำค้นล่าสุดไหม', link: { lesson: 'p05-browser-event-loop-microtasks', step: 'stale' } },
      { layer: 'screen', askTh: 'ส่งลิงก์ผลค้นหาให้เพื่อนได้ไหม', whyTh: 'ถ้าคำค้นอยู่แค่ในหน้าจอ รีเฟรชหรือแชร์แล้วจะหาย เก็บคำค้นกับตัวกรองไว้ในลิงก์', link: { lesson: 'p05-where-state-lives', step: 'in-url' } },
      { layer: 'network', askTh: 'เจอหมื่นรายการ จะส่งกลับมากี่รายการ', whyTh: 'ส่งมาทั้งหมดจะช้าทั้งสองฝั่ง และช้าขึ้นทุกวันที่ข้อมูลเพิ่ม แบ่งเป็นหน้าตั้งแต่วันแรก', link: { lesson: 'p07-api-design-idempotency', step: 'pages' } },
      { layer: 'server', askTh: 'คำที่พิมพ์มา ถูกต่อเข้าไปในคำสั่งไหม', whyTh: 'ช่องค้นหาเป็นจุดที่คนลองแทรกคำสั่งก่อนที่อื่น ส่งคำค้นแยกจากคำสั่งเสมอ', link: { lesson: 'p10-injection-sql-nosql-command', step: 'params' } },
      { layer: 'data', askTh: 'ค้นจากช่องไหน และรู้คำแค่บางส่วนได้ไหม', whyTh: 'สารบัญปกติช่วยได้เมื่อรู้ตัวอักษรต้นคำ ถ้าต้องหาคำที่อยู่กลางข้อความ ต้องใช้สารบัญอีกแบบ', link: { lesson: 'p06-indexing-deep-dive', step: 'like' }, lab: '/lab/indexes' },
    ],
  },
  {
    id: 'upload',
    nameTh: 'อัปโหลดรูป',
    questions: [
      { layer: 'screen', askTh: 'รูปใหญ่ใช้เวลานาน ผู้ใช้รู้ไหมว่าถึงไหนแล้ว', whyTh: 'บนเน็ตมือถืออาจใช้หลายสิบวินาที ถ้าไม่มีอะไรขยับ คนจะปิดหน้าไปก่อน', link: { lesson: 'p00-client-server-api-db', step: 'waiting' } },
      { layer: 'server', askTh: 'รับไฟล์แบบไหน ใหญ่สุดเท่าไร', whyTh: 'การกันที่หน้าเว็บช่วยคนที่ตั้งใจดี แต่คำขอส่งตรงมาได้ เซิร์ฟเวอร์จึงต้องตรวจขนาดและชนิดไฟล์อีกรอบ', link: { lesson: 'p00-client-server-api-db', step: 'trust' } },
      { layer: 'server', askTh: 'ย่อรูปตอนนั้นเลย หรือทำทีหลัง', whyTh: 'ถ้าทำเลย ผู้ใช้ต้องรอจนเสร็จ รับไฟล์ไว้ ตอบกลับก่อน แล้วค่อยให้ตัวทำงานเบื้องหลังย่อ', link: { lesson: 'p07-message-queues-async-workers', step: 'accepted' } },
      { layer: 'server', askTh: 'ใครเปิดดูไฟล์นี้ได้บ้าง', whyTh: 'ทางดาวน์โหลดมักถูกลืมตรวจสิทธิ์ ทั้งที่หน้าแสดงผลตรวจแล้ว', link: { lesson: 'p10-broken-access-control-idor', step: 'every-route' } },
      { layer: 'machine', askTh: 'เก็บไฟล์ไว้ในเครื่องไหน', whyTh: 'ถ้าเก็บในเซิร์ฟเวอร์เครื่องแรก พอเพิ่มเครื่องที่สอง บางรูปจะเปิดไม่ขึ้น ใช้ที่เก็บไฟล์กลาง แล้วจดแค่ที่อยู่ไว้ในฐานข้อมูล', link: { lesson: 'p07-load-balancing-scaling', step: 'files-and-timers' } },
      { layer: 'machine', askTh: 'หนึ่งปีจะใช้พื้นที่เท่าไร', whyTh: 'คูณจำนวนต่อวันกับขนาดไฟล์แบบคร่าวๆ ก็พอรู้ว่าเป็นเรื่องเล็กหรือเรื่องที่ต้องคุยเรื่องเงิน', link: { lesson: 'p00-napkin-math-junior', step: 'storage' } },
    ],
  },
  {
    id: 'comments',
    nameTh: 'คอมเมนต์',
    questions: [
      { layer: 'screen', askTh: 'ถ้าคนพิมพ์โค้ดลงมา หน้าเว็บจะทำอะไรกับมัน', whyTh: 'ถ้าถูกอ่านเป็น HTML โค้ดนั้นจะทำงานบนเครื่องของทุกคนที่เปิดดู ให้แสดงเป็นข้อความธรรมดา', link: { lesson: 'p10-xss-and-csrf', step: 'text-content' } },
      { layer: 'screen', askTh: 'กดส่งแล้วขึ้นเลย หรือรอเซิร์ฟเวอร์ก่อน', whyTh: 'ขึ้นเลยจะรู้สึกเร็วกว่า แต่ต้องคิดไว้ว่าถ้าส่งไม่สำเร็จ ข้อความที่พิมพ์ไปแล้วจะอยู่ที่ไหน', link: { lesson: 'p05-where-state-lives', step: 'optimistic' } },
      { layer: 'network', askTh: 'เปิดหน้ามาครั้งแรก โหลดกี่ข้อความ', whyTh: 'กระทู้ที่มีคนตอบสามพันข้อความไม่ควรส่งมาทีเดียว ตกลงจำนวนต่อหน้าและลำดับก่อน', link: { lesson: 'p07-api-design-idempotency', step: 'pages' } },
      { layer: 'server', askTh: 'ใครแก้หรือลบได้บ้าง', whyTh: 'การซ่อนปุ่มลบไม่ได้ห้ามใคร ให้ค้นคอมเมนต์ด้วยรหัสคู่กับเจ้าของที่เซิร์ฟเวอร์', link: { lesson: 'p10-broken-access-control-idor', step: 'scoped' } },
      { layer: 'data', askTh: 'แสดงชื่อคนเขียน ต้องถามฐานข้อมูลกี่ครั้ง', whyTh: 'ถ้าวนถามทีละคอมเมนต์ 50 ข้อความคือ 51 ครั้ง รวบรหัสไปถามครั้งเดียว', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'batch' } },
      { layer: 'data', askTh: 'กดลบแล้วหายจริง หรือแค่ซ่อนไว้', whyTh: 'ซ่อนไว้กู้คืนง่ายและยังตอบข้อร้องเรียนได้ แต่ถ้าผู้ใช้ขอลบข้อมูลส่วนตัว ต้องมีทางลบจริงด้วย' },
    ],
  },
  {
    id: 'notify',
    nameTh: 'ส่งอีเมลหรือ SMS',
    questions: [
      { layer: 'network', askTh: 'บริการส่งข้อความไม่ตอบ จะลองใหม่อย่างไร', whyTh: 'ถ้าทุกคำขอลองใหม่ทันที บริการที่กำลังล้มจะล้มหนักกว่าเดิม เว้นช่วงให้นานขึ้นเรื่อยๆ และมีจำนวนครั้งสูงสุด', link: { lesson: 'p09-resilience-timeouts-retries', step: 'growing-wait' }, lab: '/lab/retry' },
      { layer: 'server', askTh: 'ผู้ใช้ต้องรอจนส่งเสร็จไหม', whyTh: 'การสมัครสมาชิกไม่ควรล้มเพราะส่งอีเมลไม่ได้ จดงานไว้ในคิว แล้วตอบผู้ใช้ก่อน', link: { lesson: 'p07-message-queues-async-workers', step: 'accepted' } },
      { layer: 'server', askTh: 'งานเดิมถูกหยิบมาทำซ้ำ ลูกค้าจะได้กี่ข้อความ', whyTh: 'คิวส่วนใหญ่ส่งงานซ้ำได้ จดไว้ว่างานเลขไหนส่งไปแล้ว ก่อนส่งให้ดูก่อน', link: { lesson: 'p07-message-queues-async-workers', step: 'twice' } },
      { layer: 'server', askTh: 'ตอนทดสอบ จะไม่ส่งหาลูกค้าจริงได้อย่างไร', whyTh: 'ส่งตัวส่งข้อความเข้ามาเป็นพารามิเตอร์ ตอนทดสอบจะได้เปลี่ยนเป็นตัวปลอม', link: { lesson: 'p09-modularity-coupling-cohesion', step: 'fake' } },
      { layer: 'data', askTh: 'บันทึกสำเร็จ แต่ดับก่อนใส่คิว จะเกิดอะไร', whyTh: 'ข้อมูลอยู่ครบแต่ข้อความไม่เคยถูกส่ง และไม่มี error ให้เห็น จดงานลงฐานข้อมูลพร้อมกับข้อมูลหลัก', link: { lesson: 'p07-message-queues-async-workers', step: 'gap' } },
      { layer: 'machine', askTh: 'คีย์ของบริการส่งข้อความอยู่ที่ไหน', whyTh: 'คีย์ที่อยู่ในโค้ดหลุดได้ง่าย และคนที่ได้ไปส่งข้อความด้วยเงินของเราได้ วางไว้นอกโค้ดและตั้งเพดานการใช้', link: { lesson: 'p11-config-and-secrets', step: 'outside' } },
    ],
  },
  {
    id: 'report',
    nameTh: 'หน้าสรุปยอด',
    questions: [
      { layer: 'screen', askTh: 'ตัวเลขไม่ตรงกับอีกหน้า จะเชื่ออันไหน', whyTh: 'ตกลงก่อนว่าตัวจริงอยู่ที่ไหน และเขียนบนหน้าว่าข้อมูลล่าสุดเมื่อกี่โมง', link: { lesson: 'p00-client-server-api-db', step: 'truth' } },
      { layer: 'server', askTh: 'ยอดที่เห็นช้าไปกี่นาทีได้', whyTh: 'ถ้าช้าได้ห้านาที คิดครั้งเดียวแล้วใช้ซ้ำได้ทั้งห้านาที ถามคนใช้งานก่อน มักช้าได้กว่าที่คิด', link: { lesson: 'p07-caching-strategies-pitfalls', step: 'expire' } },
      { layer: 'server', askTh: 'พนักงานแต่ละคนเห็นยอดของใครได้', whyTh: 'รู้ว่าเป็นผู้จัดการยังไม่พอ ต้องรู้ด้วยว่าเป็นผู้จัดการของสาขาไหน', link: { lesson: 'p07-authn-authz-oauth-jwt', step: 'role-owner' } },
      { layer: 'data', askTh: 'ข้อมูลโตขึ้นสิบเท่า หน้านี้ยังทันไหม', whyTh: 'ตอนเริ่มมีไม่กี่ร้อยแถว ทุกวิธีเร็วเหมือนกันหมด ลองกับข้อมูลจำนวนใกล้เคียงของจริงก่อน', link: { lesson: 'p06-query-plans-explain', step: 'analyze' }, lab: '/lab/growth' },
      { layer: 'data', askTh: 'ตอนรวมยอดทั้งปี ลูกค้าที่กำลังสั่งของช้าลงไหม', whyTh: 'รายงานใหญ่แย่งแรงของฐานข้อมูลตัวเดียวกับที่ลูกค้าใช้ ถ้าหนักจริงให้แยกที่เก็บสำหรับรายงาน', link: { lesson: 'p06-db-paradigms-storage', step: 'sum-rows' } },
    ],
  },
];
