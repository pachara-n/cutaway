export type LessonImportance = 'core' | 'interview' | 'deep';

export interface LessonImportanceMeta {
  level: LessonImportance;
  whyTh: string;
}

export const IMPORTANCE_BADGE: Record<
  LessonImportance,
  { labelTh: string; shortTh: string; color: string; bg: string; border: string }
> = {
  core: {
    labelTh: 'ต้องรู้',
    shortTh: 'ต้องรู้',
    color: 'var(--brand-ink)',
    bg: 'color-mix(in srgb, var(--brand-solid) 13%, transparent)',
    border: 'color-mix(in srgb, var(--brand-solid) 32%, transparent)',
  },
  interview: {
    labelTh: 'ไว้สัมภาษณ์',
    shortTh: 'สัมภาษณ์',
    color: 'var(--tone-amber-ink)',
    bg: 'var(--tint-amber)',
    border: 'color-mix(in srgb, var(--eng-warn) 32%, transparent)',
  },
  deep: {
    labelTh: 'รู้เสริม',
    shortTh: 'เสริม',
    color: 'var(--muted)',
    bg: 'var(--ctrl-bg)',
    border: 'var(--line)',
  },
};

export const LESSON_IMPORTANCE: Record<string, LessonImportanceMeta> = {
  // 00. Foundations (3)
  'p04-request-lifecycle-e2e': { level: 'core', whyTh: 'เห็นเส้นทางเว็บทั้งเส้น เวลาเว็บล่มจะได้ไม่เดาสุ่ม' },
  'p00-client-server-api-db': { level: 'core', whyTh: 'ปูศัพท์พื้นฐานทั้งหมดก่อนเข้าบทอื่น' },
  'p00-napkin-math-junior': { level: 'core', whyTh: 'กะขนาดระบบและอ่านตัวเลข req/s, ms, CPU% เป็น' },

  // 01. OS & Memory (5)
  'p01-memory-stack-heap': { level: 'interview', whyTh: 'เข้าใจทำไมแก้ Object ในฟังก์ชันแล้วกระทบตัวนอก' },
  'p01-data-representation-utf8-floats': { level: 'deep', whyTh: 'เลี่ยงบั๊กเงินเพี้ยน 0.1+0.2 และตัดคำไทยแหว่ง' },
  'p01-process-vs-thread': { level: 'interview', whyTh: 'เข้าใจการกิน RAM และการแชร์หน่วยความจำบนเซิร์ฟเวอร์' },
  'p01-concurrency-race-conditions': { level: 'interview', whyTh: 'กันบั๊กตัดสต็อก/โอนเงินซ้ำเมื่อคนกดพร้อมกัน' },
  'p01-event-loop-vs-thread-pool': { level: 'interview', whyTh: 'รู้ว่าทำไม Node.js ค้างถ้าเจอโค้ดคำนวณหนัก' },

  // 02. Data Structures (4)
  'p02-big-o-intuition': { level: 'interview', whyTh: 'เดาได้ว่าโค้ดจะพังตอนข้อมูลโตขึ้น 100 เท่าไหม' },
  'p02-arrays-linked-lists-cache': { level: 'deep', whyTh: 'เข้าใจว่าทำไม Array มักเร็วกว่า Linked List จริงๆ' },
  'p02-hash-tables-collisions': { level: 'interview', whyTh: 'โครงสร้างเบื้องหลัง Object/Map/Redis ที่ใช้ทุกวัน' },
  'p02-trees-bst-btree-trie': { level: 'deep', whyTh: 'เข้าใจต้นไม้เบื้องหลัง Index ในฐานข้อมูลและ Autocomplete' },

  // 03. Algorithm Patterns (3)
  'p03-two-pointers': { level: 'deep', whyTh: 'ช่วยทำโจทย์สัมภาษณ์ลดลูปซ้อน O(n²)' },
  'p03-sliding-window': { level: 'deep', whyTh: 'แพตเทิร์นคลาสสิกสำหรับคำนวณช่วงข้อมูล' },
  'p03-binary-search-and-answer': { level: 'deep', whyTh: 'ค้นหาไว O(log n) และตัดครึ่งคำตอบ' },

  // 04. Networking & Web (4 remaining)
  'p04-tcp-vs-udp': { level: 'interview', whyTh: 'รู้ความต่างระหว่างส่งชัวร์แต่ช้ากับส่งไวแบบไม่รอ' },
  'p04-tls-https-handshake': { level: 'interview', whyTh: 'เข้าใจแม่กุญแจสีเขียวและทำไมเปิดสายใหม่ถึงช้า' },
  'p04-http-evolution': { level: 'deep', whyTh: 'รู้ว่าทำไม HTTP/2 และ HTTP/3 ทำให้เว็บโหลดไวขึ้น' },
  'p04-cors-cookies-sessions-tokens': { level: 'core', whyTh: 'แก้บั๊ก CORS แดงและเก็บ Cookie/Session ให้ปลอดภัย' },

  // 05. Frontend & Browser (3)
  'p05-browser-rendering-pipeline': { level: 'deep', whyTh: 'แก้หน้าเว็บกระตุกจาก Reflow/Repaint' },
  'p05-browser-event-loop-microtasks': { level: 'deep', whyTh: 'เข้าใจลำดับ Promise vs setTimeout และทำไมจอค้าง' },
  'p05-rendering-modes-hydration': { level: 'interview', whyTh: 'เลือก CSR/SSR/SSG ให้เหมาะกับ SEO และความเร็ว' },

  // 06. Databases & Storage (6)
  'p06-db-paradigms-storage': { level: 'core', whyTh: 'เลือกฐานข้อมูลให้ตรงงาน (SQL vs Document vs KV)' },
  'p06-sql-semantics-joins-windows': { level: 'interview', whyTh: 'เขียน SQL ไม่พลาดกับดัก NULL และเข้าใจลำดับรันจริง' },
  'p06-indexing-deep-dive': { level: 'core', whyTh: 'แก้คิวรีช้าจากหลายวินาทีให้เหลือไม่กี่ ms' },
  'p06-query-plans-explain': { level: 'interview', whyTh: 'อ่านผล EXPLAIN จับจุดคิวรีที่ไล่อ่านทั้งตาราง' },
  'p06-acid-isolation-levels': { level: 'interview', whyTh: 'เข้าใจ Transaction กันข้อมูลเพี้ยนตอนแก้พร้อมกัน' },
  'p06-n-plus-one-and-pooling': { level: 'core', whyTh: 'แก้คอขวด DB อันดับ 1 ในงาน Backend จริง' },

  // 07. Backend & Scaling (5)
  'p07-api-design-idempotency': { level: 'core', whyTh: 'ออกแบบ API กันลูกค้ากดจ่ายเงินซ้ำสองรอบ' },
  'p07-authn-authz-oauth-jwt': { level: 'core', whyTh: 'ทำระบบ Login, JWT และตรวจสิทธิ์กันคนแอบดูข้อมูล' },
  'p07-caching-strategies-pitfalls': { level: 'core', whyTh: 'ใช้ Redis ลดโหลด DB และกันเว็บล่มตอนคีย์หมดอายุ' },
  'p07-message-queues-async-workers': { level: 'core', whyTh: 'แยกงานช้าๆ ไปทำเบื้องหลังไม่ให้ลูกค้ายืนรอ' },
  'p07-load-balancing-scaling': { level: 'core', whyTh: 'ขยายเว็บจาก 1 เครื่องเป็นหลายเครื่องได้ไม่ล่ม' },

  // 08. Debugging & Observability (4)
  'p08-systematic-bug-triage': { level: 'core', whyTh: 'ไล่บั๊กเป็นขั้นตอน ไม่แก้แบบเดาสุ่ม' },
  'p08-reading-stack-traces-waterfalls': { level: 'core', whyTh: 'อ่าน Error Log และ Network Tab หาจุดช้าได้ใน 2 นาที' },
  'p08-three-pillars-observability': { level: 'core', whyTh: 'รู้ความต่าง Metrics, Traces, Logs เวลาระบบมีปัญหา' },
  'p08-incident-response-mitigation': { level: 'core', whyTh: 'ดับไฟก่อนหาสาเหตุจริง เวลา Production ล่ม' },

  // 09. Design & Testing (4)
  'p09-modularity-coupling-cohesion': { level: 'interview', whyTh: 'แยกโค้ดให้อ่านง่าย แก้ที่เดียวไม่พังทั้งโปรเจกต์' },
  'p09-state-machines-domain-modeling': { level: 'interview', whyTh: 'กันบั๊กสถานะแปลกๆ เช่น ออเดอร์ยกเลิกแล้วแต่จ่ายซ้ำ' },
  'p09-resilience-timeouts-retries': { level: 'interview', whyTh: 'ตั้ง Timeout/Retry ให้ดี เวลา API ภายนอกล่ม' },
  'p09-testing-strategy-pyramid': { level: 'interview', whyTh: 'เลือกเขียน Unit/Integration/E2E ให้คุ้มเวลาที่สุด' },

  // 10. Security (4)
  'p10-hashing-encryption-encoding': { level: 'interview', whyTh: 'รู้ว่าข้อมูลไหนต้อง Hash, เข้ารหัส หรือแค่ Encode' },
  'p10-injection-sql-nosql-command': { level: 'core', whyTh: 'กันช่องโหว่ SQL/Command Injection พื้นฐาน' },
  'p10-xss-and-csrf': { level: 'core', whyTh: 'กันคนฝังสคริปต์ขโมยสิทธิ์ผู้ใช้บนหน้าเว็บ' },
  'p10-broken-access-control-idor': { level: 'core', whyTh: 'กันบั๊กเปลี่ยนเลข ID ใน URL แล้วดูของคนอื่นได้' },

  // 11. Linux, Containers & Delivery (3)
  'p11-linux-processes-signals-ports': { level: 'deep', whyTh: 'เข้าใจ Port ชนและการปิดเซิร์ฟเวอร์แบบไม่ตัดสายลูกค้า' },
  'p11-vm-vs-containers-docker': { level: 'core', whyTh: 'ใช้ Docker ให้เข้าใจจริง ไม่ใช่แค่ก็อปคำสั่ง' },
  'p11-cicd-and-release-strategies': { level: 'core', whyTh: 'Deploy โค้ดขึ้นเว็บจริงแบบไม่ทำให้เว็บล่ม' },

  // 12. AI-Era Engineering (4)
  'p12-how-llms-tokens-context-work': { level: 'deep', whyTh: 'เข้าใจข้อจำกัด Token และอาการหลอนของ LLM' },
  'p12-agent-loop-tool-calling-mcp': { level: 'deep', whyTh: 'เห็นกลไกจริงของ AI Agent ที่เรียกใช้เครื่องมือได้' },
  'p12-auditing-ai-generated-code': { level: 'core', whyTh: 'จับผิดจุดพลาดยอดฮิตในโค้ดที่ AI เขียนให้' },
  'p12-deterministic-guardrails': { level: 'interview', whyTh: 'ใช้ Type/Lint/Test เป็นรั้วกันโค้ด AI พัง' },
};

export function getLessonImportance(slug: string): LessonImportanceMeta {
  return (
    LESSON_IMPORTANCE[slug] ?? {
      level: 'interview',
      whyTh: 'เสริมความเข้าใจวิศวกรรมซอฟต์แวร์ให้แน่นขึ้น',
    }
  );
}
