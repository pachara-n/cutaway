# 00 — ภาพรวมหลักสูตร 12 เสาหลัก (Master Curriculum Overview)

หลักสูตรของ **Cutaway** ออกแบบมาเพื่อปูพื้นฐาน **Universal CS & SE Fundamentals ยุค Agentic AI** แบบไม่ผูกติด Stack ครบทั้ง **12 เสา · 90 บทเรียน** โดยแบ่งคลื่นการสร้างและแสดงผลบนเว็บออกเป็น 2 ระดับอย่างชัดเจน:
- **`v1 Core` (50 บท):** แก่นที่ออกสัมภาษณ์ Junior→Mid และใช้จริงบน Production บ่อยที่สุด ครบทั้ง 12 เสา โดยมีกราฟ Prerequisite **ปิดสมบูรณ์ 100%** (ไม่มีบท `v1` ไหนพึ่งพาบทใน `v2`)
- **`v2 Expansion` (40 บท):** บทเจาะลึกเพิ่มเติมที่ต่อยอดจาก `v1 Core` ให้ครบทุกมิติ

---

## 0. หมวดปูพื้นใหม่: `00. Foundations` (3 บท · บทแรกสุดของหลักสูตร)

ตั้งแต่รอบยกเครื่อง **Guided Story (2026-12-29)** Cutaway เพิ่มหมวด **`00. Foundations`** ไว้บนสุดของสารบัญเพื่อปูภาพรวมให้ Junior SWE ก่อนเข้าบทลึก:
1. `p04-request-lifecycle-e2e` — พิมพ์ชื่อเว็บแล้วกด Enter เกิดอะไรขึ้นบ้าง? (`ต้องรู้`)
2. `p00-client-server-api-db` — Client, Server, API และ DB คุยกันยังไง (`ต้องรู้`)
3. `p00-napkin-math-junior` — Napkin Math สำหรับ Junior: กะขนาดระบบให้เป็น (`ต้องรู้`)

พร้อมระบบ **ป้ายระดับความสำคัญ** (`src/data/lessonImportance.ts`): **`ต้องรู้` (`core`)** · **`ไว้สัมภาษณ์` (`interview`)** · **`รู้เสริม` (`deep`)**

**ลำดับการแสดงผลบนสารบัญ (เรียงตามความง่าย → ใช้ทำงานจริง → ลึก/สัมภาษณ์):**
`00. Foundations` → `01. Networking & Web` → `02. Backend & Scaling` → `03. Databases & Storage` → `04. Frontend & Browser` → `05. Security` → `06. Debugging & Traces` → `07. Design & Testing` → `08. Linux & Delivery` → `09. AI-Era Engineering` → `10. OS & Memory` → `11. Data Structures` → `12. Algorithm Patterns`

---

## 1. ตารางสรุปทั้ง 12 เสาหลัก (+ 00. Foundations)

| Layer | เสา | ชื่อเสา | v1 Core | v2 Expansion | รวม | เอกสารพิมพ์เขียวรายบท |
|---|---|---|---:|---:|---:|---|
| Foundations | `p01` | OS, Memory & Runtime Internals | 5 | 3 | 8 | [pillar-01-os-runtime.md](./pillar-01-os-runtime.md) |
| Foundations | `p02` | Practical Data Structures & Complexity | 4 | 4 | 8 | [pillar-02-data-structures.md](./pillar-02-data-structures.md) |
| Foundations | `p03` | Algorithm Patterns Visualized | 3 | 4 | 7 | [pillar-03-algorithm-patterns.md](./pillar-03-algorithm-patterns.md) |
| Web & Storage | `p04` | Networking & The Web End-to-End | 5 | 2 | 7 | [pillar-04-networking-web.md](./pillar-04-networking-web.md) |
| Web & Storage | `p05` | Frontend & Browser Engineering Internals | 3 | 3 | 6 | [pillar-05-frontend-browser.md](./pillar-05-frontend-browser.md) |
| Web & Storage | `p06` | Databases & Storage Engine Internals | 6 | 5 | 11 | [pillar-06-databases-storage.md](./pillar-06-databases-storage.md) |
| Production | `p07` | Backend Architecture, Caching & Scaling | 5 | 3 | 8 | [pillar-07-backend-scaling.md](./pillar-07-backend-scaling.md) |
| Production | `p08` | Debugging, Observability & Production Mindset | 4 | 3 | 7 | [pillar-08-debugging-observability.md](./pillar-08-debugging-observability.md) |
| Production | `p09` | Software Design, Testing & Engineering Craft | 4 | 4 | 8 | [pillar-09-design-testing-craft.md](./pillar-09-design-testing-craft.md) |
| Production | `p10` | Security Fundamentals | 4 | 2 | 6 | [pillar-10-security.md](./pillar-10-security.md) |
| Delivery & AI | `p11` | Linux, Containers & Delivery | 3 | 4 | 7 | [pillar-11-linux-containers-delivery.md](./pillar-11-linux-containers-delivery.md) |
| Delivery & AI | `p12` | Software Engineering in the Agentic AI Era | 4 | 3 | 7 | [pillar-12-agentic-ai-era.md](./pillar-12-agentic-ai-era.md) |
| **รวมทั้งหมด** | **12 เสา** | **Universal CS & SE Fundamentals** | **50** | **40** | **90** | **ครบทุกชั้นของงานวิศวกรรมซอฟต์แวร์** |

---

## 2. กติกาเส้นเชื่อมกราฟ (Single-Source Graph Contract)

เพื่อไม่ให้เส้นเชื่อมสองฝั่งขัดแย้งกัน ในเอกสารรายเสาและ MDX Frontmatter จะระบุความสัมพันธ์เพียง **2 ช่อง**:
1. **`Prerequisites` (เส้นทึบ `→`):** ระบุที่บทปลายทางเท่านั้นว่าควรเรียนอะไรก่อน — สคริปต์ตอน Build จะสร้างเส้นขากลับ (`Unlocks`) ให้อัตโนมัติ
2. **`Related` (เส้นประ `┄`):** บทที่เกี่ยวข้องข้ามเสาแต่ไม่ได้บังคับเรียนก่อน

---

## 3. เส้นทางแนะนำ 5 สาย (Single Source of Truth สำหรับ `src/data/tracks.ts`)

- **`web-e2e` (15 บท · อยู่ใน `v1 Core` ทั้งหมด):** `p04-request-lifecycle-e2e`, `p04-tcp-vs-udp`, `p10-hashing-encryption-encoding`, `p04-tls-https-handshake`, `p04-http-evolution`, `p04-cors-cookies-sessions-tokens`, `p05-browser-rendering-pipeline`, `p05-browser-event-loop-microtasks`, `p05-rendering-modes-hydration`, `p06-indexing-deep-dive`, `p07-api-design-idempotency`, `p07-authn-authz-oauth-jwt`, `p07-caching-strategies-pitfalls`, `p07-load-balancing-scaling`, `p08-systematic-bug-triage`
- **`db-backend` (16 บท · 10 v1 + 6 v2):** `p02-hash-tables-collisions`, `p02-trees-bst-btree-trie`, `p06-db-paradigms-storage`, `p06-sql-semantics-joins-windows`, `p06-indexing-deep-dive`, `p06-query-plans-explain`, `p06-acid-isolation-levels`, `p06-n-plus-one-and-pooling`, `p06-locks-deadlocks-concurrency`, `p06-zero-downtime-migrations`, `p06-replication-lag-consistency`, `p07-caching-strategies-pitfalls`, `p07-message-queues-async-workers`, `p07-rate-limiting-algorithms`, `p07-system-design-url-shortener`, `p07-system-design-notification-feed`
- **`prod-debugging` (13 บท · 8 v1 + 5 v2):** `p01-concurrency-race-conditions`, `p01-garbage-collection`, `p06-n-plus-one-and-pooling`, `p08-systematic-bug-triage`, `p08-reading-stack-traces-waterfalls`, `p08-three-pillars-observability`, `p08-incident-response-mitigation`, `p08-memory-leaks-cpu-slow-queries`, `p08-flaky-and-heisenbugs`, `p08-rca-and-blameless-postmortem`, `p09-resilience-timeouts-retries`, `p11-linux-processes-signals-ports`, `p11-pipes-logs-shell-diagnostics`
- **`interview-core` (20 บท · อยู่ใน `v1 Core` ทั้งหมด):** `p01-data-representation-utf8-floats`, `p01-process-vs-thread`, `p01-concurrency-race-conditions`, `p01-event-loop-vs-thread-pool`, `p02-big-o-intuition`, `p02-hash-tables-collisions`, `p03-two-pointers`, `p03-sliding-window`, `p04-request-lifecycle-e2e`, `p04-tls-https-handshake`, `p04-cors-cookies-sessions-tokens`, `p05-browser-event-loop-microtasks`, `p06-sql-semantics-joins-windows`, `p06-indexing-deep-dive`, `p06-acid-isolation-levels`, `p07-authn-authz-oauth-jwt`, `p07-caching-strategies-pitfalls`, `p08-systematic-bug-triage`, `p10-injection-sql-nosql-command`, `p12-auditing-ai-generated-code`
- **`ai-native` (13 บท · 10 v1 + 3 v2):** `p08-systematic-bug-triage`, `p09-modularity-coupling-cohesion`, `p09-state-machines-domain-modeling`, `p09-testing-strategy-pyramid`, `p10-injection-sql-nosql-command`, `p10-broken-access-control-idor`, `p12-how-llms-tokens-context-work`, `p12-agent-loop-tool-calling-mcp`, `p12-auditing-ai-generated-code`, `p12-deterministic-guardrails`, `p12-context-and-spec-engineering`, `p12-evals-and-nondeterministic-testing`, `p12-human-in-the-loop-and-career-moat`

---

## 4. มาตรฐานตัวอย่างโค้ดแบบ Universal

ทุกบทในทั้ง 12 เสาจะไม่ยึดติดภาษาใดภาษาหนึ่ง โดยยึดกติกา:
- **อัลกอริทึมและลอจิก:** ใช้ Pseudocode อ่านง่าย ไม่มี boilerplate ของเฟรมเวิร์ก คอมเมนต์ไทยสั้นๆ เฉพาะอธิบาย "ทำไม"
- **เน็ตเวิร์กและเว็บ:** ใช้ Raw HTTP Request/Response จริง (`GET /orders HTTP/1.1`, `Cache-Control`, `Set-Cookie`)
- **ฐานข้อมูล:** ใช้ SQL มาตรฐานคู่กับตัวอย่าง Document เมื่อเทียบ Relational กับ Document DB และระบุความต่างจริงของ PostgreSQL / MySQL InnoDB / MongoDB เมื่อพฤติกรรมจริงต่างจากตำรา
- **ระบบปฏิบัติการและดีบัก:** ใช้คำสั่ง Linux มาตรฐานและตัวอย่าง Log / Stack Trace กลางๆ ที่เจอเหมือนกันในทุกภาษา
