import { GLOSSARY_ENTRIES } from './glossary';

export interface Word {
  label: string;
  plainTh: string;
  /** Pillar the word is listed under */
  pillar: string;
  /** lesson#step that shows it in a picture */
  at?: string;
}

/** The step that shows each word marked inside lessons */
const STEP_OF: Record<string, string> = {
  dns: 'p04-request-lifecycle-e2e#address', tcp: 'p04-tcp-vs-udp#numbers', udp: 'p04-tcp-vs-udp#udp', https: 'p04-tls-https-handshake#three-needs',
  cdn: 'p04-request-lifecycle-e2e#distance', cookie: 'p04-cors-cookies-sessions-tokens#cookie', session: 'p04-cors-cookies-sessions-tokens#session', cors: 'p04-cors-cookies-sessions-tokens#blocked',
  dom: 'p05-browser-rendering-pipeline#dom', api: 'p00-client-server-api-db#api',
  'http-401': 'p00-client-server-api-db#status', 'http-403': 'p00-client-server-api-db#status', 'http-404': 'p00-client-server-api-db#status', 'http-500': 'p00-client-server-api-db#status',
  'http-502': 'p04-request-lifecycle-e2e#gateway', 'http-504': 'p04-request-lifecycle-e2e#gateway',
  index: 'p06-indexing-deep-dive#book-index', btree: 'p02-trees-bst-btree-trie#wide-node', transaction: 'p06-acid-isolation-levels#transaction', join: 'p06-sql-semantics-joins-windows#join',
  orm: 'p06-n-plus-one-and-pooling#hidden', cache: 'p07-caching-strategies-pitfalls#board', jwt: 'p07-authn-authz-oauth-jwt#signed',
  p95: 'p08-three-pillars-observability#percentile', xss: 'p10-xss-and-csrf#as-html', csrf: 'p10-xss-and-csrf#csrf', idor: 'p10-broken-access-control-idor#change-id',
  docker: 'p11-vm-vs-containers-docker#image', container: 'p11-vm-vs-containers-docker#container', mcp: 'p12-agent-loop-tool-calling-mcp#mcp',
  bigo: 'p02-big-o-intuition#big-o', hash: 'p02-hash-tables-collisions#compute', process: 'p01-process-vs-thread#walls', thread: 'p01-process-vs-thread#two-workers', race: 'p01-concurrency-race-conditions#name-it',
  segmenter: 'p01-data-representation-utf8-floats#segmenter',
};
const HOME: Record<string, string> = { json: 'p00', postgres: 'p06', redis: 'p07' };

const more = (pillar: string, rows: Array<[label: string, plainTh: string, at: string]>): Word[] => rows.map(([label, plainTh, at]) => ({ label, plainTh, pillar, at }));

/** Words that are only listed on the words page. Lessons explain them where they come up. */
const MORE: Word[] = [
  ...more('p00', [
    ['Client', 'ฝั่งที่ผู้ใช้ถืออยู่ เช่น เบราว์เซอร์หรือแอปมือถือ มีหน้าที่แสดงผลและส่งคำขอ', 'p00-client-server-api-db#client'],
    ['Server', 'โปรแกรมที่เปิดรอรับคำขอ ตรวจกฎ แล้วตอบกลับ มักรันอยู่บนเครื่องที่เปิดตลอดเวลา', 'p00-client-server-api-db#server-work'],
    ['Database', 'ที่เก็บข้อมูลซึ่งอยู่ต่อได้แม้โปรแกรมปิดไป และค้นหรือแก้พร้อมกันได้หลายคน', 'p00-client-server-api-db#restart'],
    ['Stateless', 'เซิร์ฟเวอร์ไม่จำคำขอก่อนหน้า ทุกคำขอจึงต้องพกข้อมูลที่จำเป็นมาเอง', 'p00-client-server-api-db#forget'],
    ['localhost', 'ชื่อที่หมายถึงเครื่องที่กำลังใช้อยู่ คนอื่นเปิดชื่อนี้จะเจอเครื่องของตัวเขาเอง', 'p00-from-laptop-to-users#localhost'],
    ['Deploy', 'การนำโค้ดไปรันบนเครื่องที่ผู้ใช้เข้าถึงได้', 'p00-from-laptop-to-users#deploy'],
    ['Domain', 'ชื่อเว็บที่คนจำได้ ใช้แทนเลขที่อยู่ของเครื่อง', 'p00-from-laptop-to-users#domain'],
    ['Staging', 'ที่ลองของก่อนขึ้นจริง ตั้งค่าให้เหมือนเครื่องจริงที่สุดเท่าที่ทำได้', 'p00-from-laptop-to-users#stages'],
  ]),
  ...more('p04', [
    ['Certificate', 'ใบรับรองที่บอกว่ากุญแจนี้เป็นของเว็บชื่อนี้จริง เบราว์เซอร์ตรวจก่อนเริ่มคุย', 'p04-tls-https-handshake#certificate'],
    ['Preflight', 'คำถามที่เบราว์เซอร์ส่งไปถาม API ก่อน ว่าเว็บนี้ส่งคำขอแบบนี้ได้ไหม', 'p04-cors-cookies-sessions-tokens#preflight'],
    ['Origin', 'ต้นทางของหน้าเว็บ นับจากโปรโตคอล ชื่อเว็บ และพอร์ต ต่างกันแค่ส่วนเดียวก็ถือว่าคนละที่', 'p04-cors-cookies-sessions-tokens#origin'],
    ['TTFB', 'เวลาตั้งแต่เริ่มขอจนไบต์แรกของคำตอบมาถึง รวมทั้งเวลาเดินทางและเวลาที่เซิร์ฟเวอร์คิด', 'p04-request-lifecycle-e2e#where-time'],
    ['HTTP/2', 'รุ่นของ HTTP ที่ส่งหลายไฟล์สลับกันในสายเดียวได้ ไม่ต้องรอทีละไฟล์', 'p04-http-evolution#interleave'],
    ['QUIC', 'วิธีเชื่อมต่อที่ HTTP/3 ใช้ ข้อมูลของไฟล์หนึ่งหาย ไฟล์อื่นไม่ต้องหยุดรอ', 'p04-http-evolution#quic'],
  ]),
  ...more('p05', [
    ['State', 'สิ่งที่หน้าจอต้องจำไว้ตอนนี้ เช่น ของในตะกร้าหรือแท็บที่เปิดอยู่', 'p05-where-state-lives#what-is-state'],
    ['Render', 'การแปลงข้อมูลและโค้ดให้เป็นสิ่งที่เห็นบนจอ', 'p05-browser-rendering-pipeline#from-state'],
    ['Layout shift', 'หน้าเว็บขยับเองระหว่างโหลด เพราะของที่มาทีหลังไม่ได้ถูกเว้นที่ไว้', 'p05-browser-rendering-pipeline#shift'],
    ['Event loop', 'วงรอบที่หยิบงานจากคิวมาทำทีละชิ้น ชิ้นไหนนาน งานที่เหลือต้องรอ', 'p05-browser-event-loop-microtasks#loop'],
    ['CSR', 'ส่งหน้าเปล่ากับโค้ดไปให้เบราว์เซอร์สร้างหน้าเอง', 'p05-rendering-modes-hydration#csr'],
    ['SSR', 'เซิร์ฟเวอร์สร้าง HTML ให้เสร็จก่อนส่ง ผู้ใช้จึงเห็นเนื้อหาเร็วขึ้น', 'p05-rendering-modes-hydration#ssr'],
    ['Hydration', 'การต่อโค้ดเข้ากับหน้าที่เซิร์ฟเวอร์สร้างมาแล้ว ก่อนถึงตอนนั้นปุ่มอาจยังกดไม่ติด', 'p05-rendering-modes-hydration#hydrate'],
    ['Contrast', 'ความต่างของสีตัวหนังสือกับพื้น ถ้าน้อยไป หลายคนจะอ่านไม่ออก', 'p05-usable-without-a-mouse#contrast'],
    ['SSG', 'สร้างไฟล์ HTML ไว้ก่อนขึ้นเว็บ แล้วส่งไฟล์เดิมให้ทุกคน', 'p05-rendering-modes-hydration#static'],
    ['localStorage', 'ที่เก็บข้อมูลในเบราว์เซอร์เครื่องนั้น รีเฟรชแล้วยังอยู่ แต่ไม่ตามไปเครื่องอื่น', 'p05-where-state-lives#survive'],
  ]),
  ...more('p06', [
    ['Primary key', 'รหัสประจำแถวที่ไม่ซ้ำกัน ใช้ชี้ว่ากำลังพูดถึงแถวไหน', 'p06-sql-semantics-joins-windows#key'],
    ['NULL', 'ช่องที่ยังไม่รู้ค่า ไม่ใช่ศูนย์และไม่ใช่ข้อความว่าง', 'p06-sql-semantics-joins-windows#null-unknown'],
    ['N+1', 'การถามหนึ่งครั้งเพื่อเอารายการ แล้วถามซ้ำอีกทีละรายการ', 'p06-n-plus-one-and-pooling#many-queries'],
    ['Connection pool', 'สายไปฐานข้อมูลที่เปิดเตรียมไว้ ให้คำขอยืมใช้แล้วคืน', 'p06-n-plus-one-and-pooling#pool'],
    ['EXPLAIN', 'คำสั่งที่ให้ฐานข้อมูลบอกแผนว่าจะหาข้อมูลอย่างไร', 'p06-query-plans-explain#ask-plan'],
    ['Seq Scan', 'การอ่านทั้งตารางเพื่อหาแถวที่ตรง เหมาะเมื่อตารางเล็กหรือต้องใช้เกือบทุกแถว', 'p06-query-plans-explain#seq-scan'],
    ['Isolation level', 'ระดับที่กำหนดว่างานซึ่งทำพร้อมกัน จะเห็นการแก้ไขของกันและกันได้แค่ไหน', 'p06-acid-isolation-levels#read-committed'],
    ['Replica', 'สำเนาของฐานข้อมูลที่รับการแก้ไขตามตัวหลัก ช่วยเมื่อเครื่องพัง แต่ไม่ช่วยเมื่อลบผิด', 'p06-backups-and-safe-changes#replica'],
    ['Backup', 'ข้อมูลที่คัดลอกเก็บไว้ ณ เวลาหนึ่ง เพื่อย้อนกลับไปเอาได้', 'p06-backups-and-safe-changes#snapshot'],
  ]),
  ...more('p07', [
    ['Idempotent', 'ทำซ้ำกี่ครั้ง ผลที่ค้างอยู่ก็เหมือนทำครั้งเดียว', 'p07-api-design-idempotency#same-result'],
    ['Pagination', 'การแบ่งรายการยาวเป็นหน้าๆ แล้วส่งให้ทีละส่วน', 'p07-api-design-idempotency#pages'],
    ['Authentication', 'การตรวจว่าผู้ขอเป็นใคร', 'p07-authn-authz-oauth-jwt#two-questions'],
    ['Authorization', 'การตรวจว่าคนคนนี้ทำสิ่งนี้ได้ไหม', 'p07-authn-authz-oauth-jwt#check-owner'],
    ['OAuth', 'วิธีให้แอปหนึ่งเข้าถึงข้อมูลในอีกแอป โดยเราไม่ต้องบอกรหัสผ่าน', 'p07-authn-authz-oauth-jwt#no-password'],
    ['TTL', 'อายุของข้อมูลที่เก็บไว้ชั่วคราว ครบเวลาแล้วจะไม่ถูกใช้ต่อ', 'p07-caching-strategies-pitfalls#expire'],
    ['Load balancer', 'ตัวกลางที่แจกคำขอไปยังเซิร์ฟเวอร์หลายเครื่อง', 'p07-load-balancing-scaling#take-turns'],
    ['Health check', 'การถามเครื่องเป็นระยะว่าพร้อมรับงานไหม เครื่องที่ไม่พร้อมจะไม่ได้งาน', 'p07-load-balancing-scaling#ready'],
    ['Message queue', 'แถวรอของงานที่ไม่ต้องทำเสร็จทันที ผู้ใช้ได้คำตอบก่อน งานค่อยทำตามหลัง', 'p07-message-queues-async-workers#slips'],
    ['Worker', 'โปรแกรมที่หยิบงานจากคิวไปทำเบื้องหลัง', 'p07-message-queues-async-workers#worker'],
  ]),
  ...more('p08', [
    ['Log', 'บันทึกว่าเกิดอะไรขึ้นเมื่อไร ใช้ย้อนดูเหตุการณ์ทีละเรื่อง', 'p08-three-pillars-observability#log'],
    ['Metric', 'ตัวเลขที่วัดต่อเนื่อง ใช้ดูว่าทั้งระบบปกติไหม', 'p08-three-pillars-observability#metric'],
    ['Trace', 'เส้นทางของคำขอหนึ่งครั้ง บอกว่าผ่านส่วนไหนและใช้เวลาตรงไหน', 'p08-three-pillars-observability#trace'],
    ['Stack trace', 'รายชื่อฟังก์ชันที่เรียกต่อกันมาจนถึงจุดที่พัง', 'p08-reading-stack-traces-waterfalls#calls'],
    ['Rollback', 'การถอยกลับไปใช้เวอร์ชันก่อนหน้า เพื่อหยุดปัญหาให้เร็ว', 'p08-incident-response-mitigation#rollback'],
    ['Feature flag', 'สวิตช์เปิดปิดความสามารถบางส่วน โดยไม่ต้องนำโค้ดขึ้นใหม่', 'p08-incident-response-mitigation#flag'],
  ]),
  ...more('p09', [
    ['Commit', 'ภาพของโค้ดทั้งโปรเจกต์ที่บันทึกไว้ ณ จุดหนึ่ง', 'p09-git-snapshots-and-branches#snapshot'],
    ['Branch', 'ป้ายชื่อที่ชี้ไปยัง commit ล่าสุดของสายงานหนึ่ง', 'p09-git-snapshots-and-branches#branch'],
    ['Merge conflict', 'สองคนแก้จุดเดียวกัน Git จึงให้คนเลือกว่าจะเอาแบบไหน', 'p09-git-snapshots-and-branches#conflict'],
    ['Coupling', 'ความผูกกันของโค้ดสองส่วน ยิ่งผูกมาก แก้ที่หนึ่งยิ่งต้องแก้อีกที่', 'p09-modularity-coupling-cohesion#reach-inside'],
    ['Timeout', 'เวลาที่ยอมรอมากที่สุด เกินนี้แล้วเลิกรอ', 'p09-resilience-timeouts-retries#timeout'],
    ['Retry', 'การลองทำใหม่เมื่อพลาด ควรเว้นช่วง และใช้กับงานที่ทำซ้ำได้', 'p09-resilience-timeouts-retries#try-again'],
    ['Circuit breaker', 'ตัวที่หยุดเรียกระบบซึ่งพังอยู่ชั่วคราว แล้วค่อยลองใหม่ทีหลัง', 'p09-resilience-timeouts-retries#stop-calling'],
    ['Unit test', 'โค้ดที่ตรวจโค้ดชิ้นเล็กทีละชิ้น เร็ว แต่ไม่เห็นรอยต่อ', 'p09-testing-strategy-pyramid#unit'],
    ['Flaky test', 'เทสต์ที่ผ่านบ้างไม่ผ่านบ้าง ทั้งที่โค้ดไม่ได้เปลี่ยน', 'p09-testing-strategy-pyramid#flaky'],
    ['Pull request', 'คำขอรวมงานจากสาขาหนึ่ง ให้คนอื่นอ่านและถามได้ก่อนรวมจริง', 'p09-git-snapshots-and-branches#review'],
  ]),
  ...more('p10', [
    ['SQL injection', 'ข้อความจากผู้ใช้ถูกต่อเข้าไปในคำสั่ง จนกลายเป็นส่วนหนึ่งของคำสั่ง', 'p10-injection-sql-nosql-command#injected'],
    ['Encryption', 'การล็อกข้อมูลด้วยกุญแจ คนที่มีกุญแจเปิดกลับมาอ่านได้', 'p10-hashing-encryption-encoding#encrypt'],
    ['Encoding', 'การเปลี่ยนรูปแบบข้อมูลให้ส่งหรือเก็บได้ ใครก็แปลงกลับได้ จึงไม่ใช่การปกปิด', 'p10-hashing-encryption-encoding#encode'],
    ['Salt', 'ค่าสุ่มที่เติมก่อนแฮชรหัสผ่าน รหัสเดียวกันจึงได้ผลไม่เหมือนกัน', 'p10-hashing-encryption-encoding#salt'],
    ['Sanitize', 'การกรองแท็กอันตรายออกจากข้อความ ก่อนนำไปแสดงเป็น HTML', 'p10-xss-and-csrf#sanitize'],
  ]),
  ...more('p02', [
    ['Array', 'ของที่วางเรียงติดกัน หยิบตามลำดับที่ได้ทันที แต่แทรกข้างหน้าต้องขยับทั้งแถว', 'p02-arrays-linked-lists-cache#address'],
    ['Linked list', 'ของที่ร้อยต่อกันด้วยลูกศร แทรกง่าย แต่ต้องเดินไล่ไปทีละตัว', 'p02-arrays-linked-lists-cache#chain'],
    ['Stack', 'กองที่หยิบชิ้นล่าสุดออกก่อน เช่น ประวัติการย้อนกลับ', 'p02-stack-and-queue#pile'],
    ['Queue', 'แถวที่มาก่อนได้ก่อน', 'p02-stack-and-queue#queue'],
    ['Trie', 'ต้นไม้ที่เดินตามตัวอักษรทีละตัว ใช้หาคำที่ขึ้นต้นเหมือนกัน', 'p02-trees-bst-btree-trie#trie'],
  ]),
  ...more('p03', [
    ['Binary search', 'เปิดตรงกลางแล้วทิ้งครึ่งที่ไม่ใช่ ใช้ได้เมื่อข้อมูลเรียงแล้ว', 'p03-binary-search-and-answer#dictionary'],
    ['Recursion', 'ฟังก์ชันที่เรียกตัวเองด้วยงานที่เล็กลง จนถึงจุดที่ตอบได้เลย', 'p03-recursion#same-question'],
    ['Sliding window', 'เลื่อนช่วงไปทีละช่อง โดยเติมตัวใหม่และเอาตัวเก่าออก ไม่ต้องคิดใหม่ทั้งช่วง', 'p03-sliding-window#slide'],
    ['Two pointers', 'ใช้ตัวชี้สองตัวไล่ไปบนข้อมูลชุดเดียวกัน แทนการลองทุกคู่', 'p03-two-pointers#two-ends'],
    ['Memoization', 'จดคำตอบที่เคยคิดไว้ พอถามเรื่องเดิมก็เปิดดูแทนการคิดใหม่', 'p03-recursion#asked-again'],
  ]),
  ...more('p01', [
    ['UTF-8', 'วิธีเก็บตัวอักษรทุกภาษาเป็นไบต์ อักษรไทยหนึ่งตัวใช้ 3 ไบต์', 'p01-data-representation-utf8-floats#utf8'],
    ['Call stack', 'กองของฟังก์ชันที่ยังทำไม่จบ ตัวที่เรียกทีหลังจบก่อน', 'p01-memory-stack-heap#frames'],
    ['Heap', 'ที่เก็บของซึ่งหลายตัวแปรชี้มาที่เดียวกันได้', 'p01-memory-stack-heap#address'],
    ['Garbage collection', 'การเก็บกวาดหน่วยความจำที่ไม่มีใครชี้ถึงแล้ว', 'p01-memory-stack-heap#garbage'],
    ['Lock', 'การจองไว้ให้ทำทีละคน คนอื่นต้องรอจนกว่าจะปล่อย', 'p01-concurrency-race-conditions#row-lock'],
    ['Optimistic locking', 'ไม่กันใครไว้ก่อน แต่ตรวจเลขรุ่นตอนบันทึกว่ามีคนแก้ไปแล้วหรือยัง', 'p01-concurrency-race-conditions#stale-edit'],
  ]),
  ...more('p11', [
    ['Port', 'เลขที่บอกว่าข้อมูลที่เข้ามาถึงเครื่อง เป็นของโปรแกรมไหน', 'p11-linux-processes-signals-ports#port'],
    ['Image', 'ชุดสำเร็จที่มีแอปและสิ่งที่ต้องใช้ นำไปเริ่มเป็นคอนเทนเนอร์ได้หลายตัว', 'p11-vm-vs-containers-docker#image'],
    ['Virtual machine', 'เครื่องจำลองที่มีระบบปฏิบัติการของตัวเองครบชุด แยกกันชัด แต่กินที่มากกว่า', 'p11-vm-vs-containers-docker#three-vms'],
    ['Environment variable', 'ค่าที่ใส่ให้โปรแกรมจากข้างนอก โค้ดชุดเดิมจึงใช้ได้หลายที่', 'p11-config-and-secrets#outside'],
    ['CI', 'เครื่องกลางที่สร้างและรันเทสต์ให้ทุกครั้งที่ส่งโค้ด', 'p11-cicd-and-release-strategies#pipeline'],
    ['Canary release', 'การปล่อยของใหม่ให้ผู้ใช้ส่วนน้อยก่อน แล้วค่อยขยาย', 'p11-cicd-and-release-strategies#canary'],
  ]),
  ...more('p12', [
    ['Token', 'ชิ้นข้อความที่โมเดลภาษาอ่านและเขียนทีละชิ้น อาจเป็นทั้งคำหรือแค่บางส่วน', 'p12-how-llms-tokens-context-work#token'],
    ['Context window', 'ปริมาณข้อความที่โมเดลรับได้ในหนึ่งครั้ง', 'p12-how-llms-tokens-context-work#window'],
    ['Tool calling', 'โมเดลเขียนคำขอให้ใช้เครื่องมือ ส่วนโปรแกรมที่คั่นอยู่เป็นผู้ลงมือ', 'p12-agent-loop-tool-calling-mcp#request'],
    ['Lint', 'ตัวตรวจที่อ่านโค้ดแล้วเตือนรูปแบบที่เสี่ยง โดยไม่ต้องรันโปรแกรม', 'p12-deterministic-guardrails#lint'],
  ]),
];

const marked: Word[] = GLOSSARY_ENTRIES.map((g) => {
  const at = STEP_OF[g.key];
  const pillar = HOME[g.key] ?? at?.slice(0, 3);
  if (!pillar) throw new Error(`Glossary entry "${g.key}" needs a step in words.ts`);
  return { label: g.label, plainTh: g.plainTh, pillar, ...(at ? { at } : {}) };
});

export const WORDS: Word[] = [...marked, ...MORE];
