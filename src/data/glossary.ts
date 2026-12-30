export interface GlossaryEntry {
  key: string;
  label: string;
  /** Words in lesson text that open this entry. */
  match: string[];
  plainTh: string;
  /** The lesson that teaches this word. The word is not marked inside that lesson. */
  lesson?: string;
  /** HTTP status numbers: marked only next to words that show the number is a status. */
  status?: true;
}

/** Short reminders for words a reader may meet before the lesson that teaches them. */
export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // Web
  { key: 'dns', label: 'DNS', match: ['DNS'], plainTh: 'ระบบที่แปลงชื่อเว็บเป็นเลขที่อยู่ของเครื่อง เพื่อให้เบราว์เซอร์รู้ว่าต้องติดต่อเครื่องไหน', lesson: 'p04-request-lifecycle-e2e' },
  { key: 'tcp', label: 'TCP', match: ['TCP'], plainTh: 'วิธีส่งข้อมูลที่ตรวจว่าถึงครบและเรียงถูกลำดับ ถ้าชิ้นไหนหายจะส่งใหม่', lesson: 'p04-tcp-vs-udp' },
  { key: 'udp', label: 'UDP', match: ['UDP'], plainTh: 'วิธีส่งข้อมูลที่ส่งออกไปเลย ไม่รอยืนยันว่าถึง เหมาะกับงานที่ของเก่าหมดความหมายเร็ว', lesson: 'p04-tcp-vs-udp' },
  { key: 'https', label: 'HTTPS และ TLS', match: ['HTTPS', 'TLS'], plainTh: 'การคุยกับเว็บแบบเข้ารหัส คนกลางทางอ่านหรือแก้ข้อความไม่ได้ และตรวจได้ว่าคุยอยู่กับเจ้าของชื่อเว็บนั้น แต่ไม่ได้แปลว่าเว็บนั้นไว้ใจได้', lesson: 'p04-tls-https-handshake' },
  { key: 'cdn', label: 'CDN', match: ['CDN'], plainTh: 'เครื่องที่วางไว้หลายเมืองเพื่อเก็บสำเนาไฟล์ ผู้ใช้จึงได้ไฟล์จากเครื่องที่อยู่ใกล้', lesson: 'p04-request-lifecycle-e2e' },
  { key: 'cookie', label: 'คุกกี้ (cookie)', match: ['คุกกี้'], plainTh: 'ข้อมูลชิ้นเล็กที่เบราว์เซอร์เก็บไว้ แล้วแนบกลับไปกับคำขอถึงเว็บเดิมให้เอง ตามเงื่อนไขที่เว็บตั้งไว้', lesson: 'p04-cors-cookies-sessions-tokens' },
  { key: 'session', label: 'เซสชัน (session)', match: ['เซสชัน'], plainTh: 'วิธีจำว่าใครล็อกอินอยู่ ผู้ใช้ถือแค่รหัสสุ่ม ส่วนข้อมูลจริงอยู่ที่เซิร์ฟเวอร์', lesson: 'p04-cors-cookies-sessions-tokens' },
  { key: 'cors', label: 'CORS', match: ['CORS'], plainTh: 'กฎของเบราว์เซอร์ที่ไม่ให้หน้าเว็บอ่านคำตอบจากเว็บอื่น เว้นแต่เว็บนั้นตอบกลับมาว่าอนุญาต', lesson: 'p04-cors-cookies-sessions-tokens' },
  { key: 'dom', label: 'DOM', match: ['DOM'], plainTh: 'ต้นไม้ของกล่องและข้อความที่เบราว์เซอร์สร้างจาก HTML แก้ต้นไม้นี้แล้วหน้าจอจะเปลี่ยนตาม', lesson: 'p05-browser-rendering-pipeline' },
  { key: 'api', label: 'API', match: ['API'], plainTh: 'ข้อตกลงว่าขออะไรได้บ้าง ต้องส่งอะไรไป และจะได้อะไรกลับมา', lesson: 'p00-client-server-api-db' },
  { key: 'json', label: 'JSON', match: ['JSON'], plainTh: 'รูปแบบเขียนข้อมูลเป็นข้อความ มีชื่อช่องคู่กับค่า ใช้ส่งข้อมูลระหว่างโปรแกรม' },
  { key: 'http-401', label: 'รหัส 401', match: ['401'], plainTh: 'เซิร์ฟเวอร์ยังไม่รู้ว่าผู้ขอเป็นใคร มักแก้ด้วยการล็อกอินใหม่', lesson: 'p00-client-server-api-db', status: true },
  { key: 'http-403', label: 'รหัส 403', match: ['403'], plainTh: 'เซิร์ฟเวอร์ไม่อนุญาตให้ทำสิ่งนี้ โดยทั่วไปคือรู้แล้วว่าเป็นใคร แต่ไม่มีสิทธิ์', lesson: 'p00-client-server-api-db', status: true },
  { key: 'http-404', label: 'รหัส 404', match: ['404'], plainTh: 'เซิร์ฟเวอร์ไม่พบสิ่งที่ขอ หรือไม่อยากบอกว่ามีอยู่', lesson: 'p00-client-server-api-db', status: true },
  { key: 'http-500', label: 'รหัส 500', match: ['500'], plainTh: 'โค้ดฝั่งเซิร์ฟเวอร์พลาดโดยไม่ได้เตรียมรับมือไว้ รายละเอียดมักอยู่ใน log', lesson: 'p00-client-server-api-db', status: true },
  { key: 'http-502', label: 'รหัส 502', match: ['502'], plainTh: 'เครื่องด่านหน้าต่อกับแอปไม่ได้ หรือได้คำตอบที่ใช้ไม่ได้', lesson: 'p04-request-lifecycle-e2e', status: true },
  { key: 'http-504', label: 'รหัส 504', match: ['504'], plainTh: 'เครื่องด่านหน้ารอคำตอบจากแอปนานเกินเวลาที่ตั้งไว้', lesson: 'p04-request-lifecycle-e2e', status: true },

  // Data and backend
  { key: 'index', label: 'Index', match: ['index', 'Index'], plainTh: 'สารบัญของตาราง ช่วยให้ฐานข้อมูลหาแถวที่ต้องการได้โดยไม่ต้องอ่านทั้งตาราง', lesson: 'p06-indexing-deep-dive' },
  { key: 'btree', label: 'B+Tree', match: ['B+Tree'], plainTh: 'ต้นไม้ที่แต่ละกล่องแตกกิ่งได้มาก จึงเตี้ย ฐานข้อมูลใช้ทำ index', lesson: 'p02-trees-bst-btree-trie' },
  { key: 'transaction', label: 'Transaction', match: ['transaction', 'Transaction'], plainTh: 'กลุ่มคำสั่งที่ต้องสำเร็จด้วยกันทั้งหมด ถ้าขั้นหนึ่งพลาด ฐานข้อมูลจะย้อนให้เหมือนไม่เคยเริ่ม', lesson: 'p06-acid-isolation-levels' },
  { key: 'join', label: 'JOIN', match: ['JOIN'], plainTh: 'การต่อแถวจากสองตารางที่มีค่าตรงกัน เช่น ออเดอร์กับลูกค้า', lesson: 'p06-sql-semantics-joins-windows' },
  { key: 'orm', label: 'ORM', match: ['ORM'], plainTh: 'ไลบรารีที่ให้เราเขียนโค้ดปกติแทนคำสั่ง SQL แล้วมันแปลงไปถามฐานข้อมูลให้' },
  { key: 'postgres', label: 'PostgreSQL', match: ['PostgreSQL'], plainTh: 'ฐานข้อมูลแบบตารางที่ใช้กันแพร่หลาย เปิดซอร์ส' },
  { key: 'redis', label: 'Redis', match: ['Redis'], plainTh: 'ที่เก็บข้อมูลแบบชื่อกับค่า ทำงานในหน่วยความจำเป็นหลัก นิยมใช้ทำแคชและเก็บเซสชัน' },
  { key: 'cache', label: 'แคช (cache)', match: ['แคช'], plainTh: 'สำเนาคำตอบที่เก็บไว้ใกล้มือ หยิบใช้ซ้ำได้เร็ว แต่อาจเก่ากว่าตัวจริง', lesson: 'p07-caching-strategies-pitfalls' },
  { key: 'jwt', label: 'JWT', match: ['JWT'], plainTh: 'บัตรที่มีข้อมูลผู้ใช้และลายเซ็นอยู่ในตัว เซิร์ฟเวอร์ตรวจได้โดยไม่ต้องค้นฐานข้อมูล', lesson: 'p07-authn-authz-oauth-jwt' },

  // Everyday work
  { key: 'p95', label: 'p95', match: ['p95'], plainTh: 'ค่าที่คำขอ 95 จาก 100 ครั้งเร็วกว่าหรือเท่ากับค่านี้ ใช้ดูกลุ่มที่ช้า ซึ่งค่าเฉลี่ยมักกลบไว้', lesson: 'p08-three-pillars-observability' },
  { key: 'xss', label: 'XSS', match: ['XSS'], plainTh: 'ช่องโหว่ที่ข้อความจากคนอื่นกลายเป็นสคริปต์ แล้วรันในหน้าเว็บของผู้ใช้', lesson: 'p10-xss-and-csrf' },
  { key: 'csrf', label: 'CSRF', match: ['CSRF'], plainTh: 'การที่เว็บอื่นทำให้เบราว์เซอร์ของเราส่งคำขอไปยังเว็บที่ล็อกอินค้างไว้ โดยเราไม่ได้ตั้งใจ', lesson: 'p10-xss-and-csrf' },
  { key: 'idor', label: 'IDOR', match: ['IDOR'], plainTh: 'ช่องโหว่ที่เปลี่ยนเลขในลิงก์แล้วเห็นข้อมูลของคนอื่น เพราะเซิร์ฟเวอร์ไม่ได้ตรวจเจ้าของ', lesson: 'p10-broken-access-control-idor' },
  { key: 'docker', label: 'Docker', match: ['Docker'], plainTh: 'เครื่องมือที่รวมแอปกับสิ่งที่มันต้องใช้เป็นชุดเดียว แล้วนำไปรันบนเครื่องอื่นได้เหมือนกัน', lesson: 'p11-vm-vs-containers-docker' },
  { key: 'container', label: 'คอนเทนเนอร์ (container)', match: ['คอนเทนเนอร์', 'container'], plainTh: 'แอปที่รันแยกพื้นที่ของตัวเอง แต่ใช้แกนกลางของระบบปฏิบัติการร่วมกับเครื่อง', lesson: 'p11-vm-vs-containers-docker' },
  { key: 'mcp', label: 'MCP', match: ['MCP'], plainTh: 'ข้อตกลงกลางให้โปรแกรม AI เชื่อมกับเครื่องมือและข้อมูลภายนอกได้ด้วยวิธีเดียวกัน', lesson: 'p12-agent-loop-tool-calling-mcp' },

  // Inside the machine
  { key: 'bigo', label: 'Big-O', match: ['O(n²)', 'O(n log n)', 'O(log n)', 'O(n)', 'O(1)', 'Big-O'], plainTh: 'วิธีบอกว่าเมื่อข้อมูลเพิ่ม จำนวนงานเพิ่มตามแบบไหน เช่น O(1) เท่าเดิม O(n) เพิ่มตามจำนวน', lesson: 'p02-big-o-intuition' },
  { key: 'hash', label: 'แฮช (hash)', match: ['แฮช'], plainTh: 'การคำนวณข้อความให้เป็นค่าความยาวคงที่ ข้อความเดิมได้ค่าเดิมเสมอ', lesson: 'p02-hash-tables-collisions' },
  { key: 'process', label: 'โปรเซส (process)', match: ['โปรเซส'], plainTh: 'โปรแกรมที่กำลังรันอยู่ มีหน่วยความจำของตัวเองแยกจากโปรแกรมอื่น', lesson: 'p01-process-vs-thread' },
  { key: 'thread', label: 'เธรด (thread)', match: ['เธรด'], plainTh: 'สายงานในโปรเซส โปรเซสหนึ่งมีได้หลายเธรดและใช้หน่วยความจำร่วมกัน', lesson: 'p01-process-vs-thread' },
  { key: 'race', label: 'Race condition', match: ['race condition', 'Race Condition'], plainTh: 'บั๊กที่ผลขึ้นกับว่าใครทำเสร็จก่อน มักเกิดเมื่อสองงานอ่านและแก้ข้อมูลเดียวกันพร้อมกัน', lesson: 'p01-concurrency-race-conditions' },
  { key: 'segmenter', label: 'Intl.Segmenter', match: ['Intl.Segmenter'], plainTh: 'เครื่องมือใน JavaScript ที่ตัดข้อความตามตัวอักษรหรือคำอย่างที่คนอ่าน' },
];
