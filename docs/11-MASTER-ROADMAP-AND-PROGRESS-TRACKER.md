# 11 — แผนการสร้างระยะยาวและตารางติดตามความคืบหน้า (Master Roadmap & Progress Tracker)

หลักสูตรทั้งหมดของ **Cutaway** มี **12 เสา · 90 บทเรียน** พร้อม Bespoke Lab เฉพาะตัวแทบทุกบท เพื่อให้โปรเจกต์เดินหน้าได้จริงโดยไม่หมดไฟและเว็บช่วงแรกไม่ร้างเต็มไปด้วยป้าย `Planned` เราจึงใช้กลยุทธ์ **Walking Skeleton** คู่กับการแบ่งคลื่นหลักสูตรเป็น **`v1 Core` (50 บท — DAG ปิดสมบูรณ์ครบทั้ง 12 เสา)** และ **`v2 Expansion` (40 บท)**

---

## 0. รอบยกเครื่องล่าสุด (2026-12-29): Guided Story + `00. Foundations` (52 บท)

- เปลี่ยนหน้าบทเรียนมาตรฐานเป็น **Guided Story 2.5D** (`GuidedStoryStudio` + `LabFrame variant="story"`): กด **`ถัดไป →`** ปุ่มเดียว, การ์ดโน้ตลอย `StoryNoteCard`, รายการ `รอบนี้เปลี่ยนอะไร`, เช็กลิสต์ `สิ่งที่จะได้เรียนรู้`
- เพิ่มหมวด **`00. Foundations` (3 บท)**: ย้าย `p04-request-lifecycle-e2e` ขึ้นเป็นบทแรก + เพิ่ม `p00-client-server-api-db` และ `p00-napkin-math-junior` → **รวมทั้งหมด 52 บท Published**
- เพิ่มป้ายความสำคัญ **`ต้องรู้` / `ไว้สัมภาษณ์` / `รู้เสริม`** ใน `src/data/lessonImportance.ts`, `CourseSidebar`, `/curriculum`, และหัวบทเรียน
- เปลี่ยน Light Mode เป็น **Foggy Slate** (`#d8dee6` / `#e2e7ee` / `#cfd6df`) เพื่อความสบายตา
- *หมายเหตุ: ลิสต์ 90 บทด้านล่างเป็น Blueprint เดิม ส่วนการแปลง Guided Story ทั้ง 52 บทติดตามจริงได้จาก git history*

---

## 1. แผนการพัฒนาแบบ Walking Skeleton (Phase 0 → Phase 6)

### Phase 0: Walking Skeleton, Concept 1 Workbench & Procedural 3D Kit
**เป้าหมาย:** วางโครงสร้าง Astro v5 + หน้าตา Concept 1 Dark Workbench (รวม Split Hardware Tag Badge คมชัด) + Procedural 3D Cutaway Kit โค้ดล้วน เพื่อพร้อมปั้นบทนำร่อง 3D ทันที
- ตั้งโปรเจกต์ Astro v5 (`src/content.config.ts`, `<ClientRouter />`, `render()`) + React 19 + TypeScript Strict + Tailwind CSS v4 + Motion + Nanostores + **Vanilla `three` (`@types/three`)** + Vitest
- ลง Concept 1 Dark-First Design Tokens (รวม **Split Hardware Tag Badge**, Tactile Switches, 5 Semantic Colors + Self-host subsetted WOFF2 `IBM Plex Sans Thai Looped` / `IBM Plex Sans Thai` / `JetBrains Mono`)
- สร้าง `HeadBootstrap.astro` (`data-theme`, `data-cram`, `data-reduced-motion` + `astro:after-swap`) และ App Shell แบบ **Vanilla Nanostores** (`Header`, `MasteryPicker` — ไร้ React `client:load`, Initial JS < 15 KB)
- สร้าง **Procedural 3D Cutaway Kit (`src/lib/cutaway3d/`)**: `CutawayCanvas.tsx` (พร้อม WebGL `dispose()`, `dpr <= 2`, `visibilitychange` pause และ 2D Fallback), `BlueprintStage`, `GlassNode`, `OpticalPipe`, `DiskPlatter`, `ServerBlade`, `FloatingLabel3D`
- สร้างหน้าใช้งานจริง 4 หน้า: `/` (Home), `/curriculum` (List + Filter v1 Core), `/curriculum/[pillar]` และ `/learn/[slug]` (**Concept 1 Split-Screen 7-Step Studio** + 1-click **Cram Sheet Mode**)
- ลง `src/content/pillars/*.yaml` (12 เสา) + Metadata ของ `v1 Core` (50 บท) + สคริปต์ `scripts/verify-graph.ts`
- *ยังไม่สร้าง `/map`, `/drill`, `Cmd+K`, `/settings` และ Shared Lab Kit ครบ 8 ตัวใน Phase 0 — เก็บไว้สร้างจากของจริงใน Phase 1–2!*

### Phase 1: Vertical Slice — 3 บทนำร่อง (2 บท 3D WebGL + 1 บท Precision 2D) + สกัด Shared Lab Kit (`3 บท · รวม 3/50 v1`)
**เป้าหมาย:** ปั้น 3 บทจริงให้สุดฝีมือ ครอบคลุมครบ A + B + C แล้วค่อยสกัด **Shared Lab Kit 8 ตัว** ออกมาจากของจริง (Rule of Three) พร้อม Deploy ขึ้น Cloudflare Pages / Vercel ใช้งานได้ทันที:
1. **`p06-indexing-deep-dive`** *(Archetype A · **`webgl-3d`** — โหนดแก้ว B+Tree 3 ชั้น + ท่อแสงอำพัน + จานดิสก์ผ่าเสี้ยว + ESR vs ERS + Write Penalty)*
2. **`p04-request-lifecycle-e2e`** *(Archetype B · **`webgl-3d`** — Root 0-prereq: โมดูลฮาร์ดแวร์ 3 มิติ 7 สถานีตั้งแต่ URL ถึงพิกเซล + 4 Fault Injectors)*
3. **`p01-concurrency-race-conditions`** *(Archetype C · **`precision-2d`** — Double-Spend Timeline Stepper ภายใต้กรอบ Concept 1 Workbench + สวิตช์ Atomic)*

### Phase 2: Foundation Core + เปิด Platform Features เต็มรูป (`12 บท · รวม 15/50 v1`)
**เป้าหมาย:** ปูบทฐานรากที่ถูกพึ่งพาสูงสุดใน P01, P02, P04, P06 และ P10 ก่อน (แก้ปัญหา Prerequisite ชี้ไปทางตัน!) แล้วเมื่อมีบทจริงครบ **15 บท** ค่อยสร้างฟีเจอร์แพลตฟอร์มอีก 4 ตัวให้คุ้มค่า:
- **12 บทที่สร้าง:** `p01-memory-stack-heap`, `p01-data-representation-utf8-floats`, `p01-process-vs-thread`, `p01-event-loop-vs-thread-pool`, `p02-big-o-intuition`, `p02-arrays-linked-lists-cache`, `p02-hash-tables-collisions`, `p02-trees-bst-btree-trie`, `p04-tcp-vs-udp`, `p10-hashing-encryption-encoding`, `p04-tls-https-handshake`, `p06-db-paradigms-storage`
- **Platform Milestone (เมื่อครบ 15 บท):** เปิดหน้า **`/map`** (Skill Map คำนวณพิกัดกลาง `graphLayout.ts`), **`/drill`** (Daily Recall Drill), **`Cmd+K`** (Custom Thai Search `Intl.Segmenter`) และ **`/settings`** (Export/Import JSON + Smart Merge)

### Phase 3: Web, Database & Production Debugging Core (`17 บท · รวม 32/50 v1`)
**เป้าหมาย:** ปิดชุด `v1 Core` ของ Algorithm พื้นฐาน, Web/Browser, Databases และ Debugging ครบเส้นทางสัมภาษณ์หลัก
- **17 บทที่สร้าง:** P03 (`3`), P04 (`2`: HTTP Evolution, CORS/Cookies), P05 (`3`), P06 (`4`: SQL Semantics, Query Plans, ACID/MVCC, N+1 & Pooling), P07 (`1`: API Idempotency), P08 (`4`)

### Phase 4: Backend, Craft, Security, Delivery & Agentic AI Core — ปิด `v1 Core` ครบ 50/50! (`18 บท · รวม 50/50 v1`)
**เป้าหมาย:** ปิดชุด **`v1 Core` ครบทั้ง 12 เสา 50 บท** พร้อมแชร์สาธารณะให้เพื่อนในสายงานใช้เป็นคัมภีร์เตรียมสัมภาษณ์ Junior→Mid ฉบับสมบูรณ์
- **18 บทที่สร้าง:** P07 (`4`: AuthN/Z, Caching, Queues, Load Balancing), P09 (`4`), P10 (`3`: Injection, XSS/CSRF, IDOR), P11 (`3`), P12 (`4`)

### Phase 5: `v2 Expansion` Wave 1 — เจาะลึก CS, Algo, DB & Backend (`20 บท · รวม 70/90`)
- เพิ่มบทขยายใน P01 (`3`), P02 (`4`), P03 (`4`), P04 (`2`), P05 (`3`), P06 (`4` แรกของ v2)

### Phase 6: `v2 Expansion` Wave 2 — ปิดครบ 90/90 + ฟีเจอร์เสริม v2.5 (`20 บท · รวม 90/90`)
- เพิ่มบทขยายที่เหลือใน P06 (`1`: Replication Lag), P07 (`3`), P08 (`3`), P09 (`4`), P10 (`2`), P11 (`4`), P12 (`3`)
- พิจารณาเปิดฟีเจอร์ต่อยอด v2.5 (Optional): Spaced Repetition (SM-2), Optional Local Voice Self-Playback Timer, โหมด `Mock Interview Gauntlet`

---

## 2. ตารางติดตามความคืบหน้าครบทั้ง 90 บท (Master Lesson Tracker)

> **กฎการซิงก์:** `titleTh` และ `shortTitleTh` ในตารางนี้ต้องตรงกับ `docs/curriculum/pillar-*.md` 100% (`titleTh ≤ 60` ตัวอักษร · `shortTitleTh ≤ 24` ตัวอักษร)  
> **สัญลักษณ์สถานะ:** `⬜ Blueprint` · `🔨 Building` · `✅ Published`

### Pillar 01 — OS, Memory & Runtime Internals (`os-runtime` · 8 บท: 5 v1 / 3 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 01 | `p01-memory-stack-heap` | `v1` | P2 | Stack กับ Heap ต่างกันยังไง และหน่วยความจำทำงานยังไง | Stack vs Heap | ⬜ Blueprint |
| 02 | `p01-data-representation-utf8-floats` | `v1` | P2 | ทำไม 0.1 + 0.2 !== 0.3, UTF-8 ภาษาไทย และ 64-bit ID | Floats, UTF-8 & IDs | ⬜ Blueprint |
| 03 | `p01-process-vs-thread` | `v1` | P2 | Process กับ Thread ต่างกันตรงไหน และ OS สลับงานยังไง | Process vs Thread | ⬜ Blueprint |
| 04 | `p01-concurrency-race-conditions` | `v1` | P1 ★ | Concurrency และ Race Condition เมื่อหลายงานแย่งแก้ข้อมูล | Concurrency & Races | ✅ Published |
| 05 | `p01-event-loop-vs-thread-pool` | `v1` | P2 | Event Loop กับ Thread Pool รับ Request เยอะๆ ต่างกันยังไง | Event Loop vs Pool | ⬜ Blueprint |
| 06 | `p01-garbage-collection` | `v2` | P5 | Garbage Collection เก็บขยะยังไง และทำไมยัง Leak ได้ | Garbage Collection | ⬜ Blueprint |
| 07 | `p01-locks-mutex-deadlock` | `v2` | P5 | Lock, Mutex และ Deadlock ในระดับ Thread ป้องกันยังไง | Locks & Deadlocks | ⬜ Blueprint |
| 08 | `p01-blocking-vs-non-blocking-io` | `v2` | P5 | Blocking กับ I/O Multiplexing: ทำไม I/O มักเป็นคอขวด | Blocking vs Non-Block | ⬜ Blueprint |

### Pillar 02 — Practical Data Structures & Complexity (`data-structures` · 8 บท: 4 v1 / 4 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 09 | `p02-big-o-intuition` | `v1` | P2 | Big-O แบบเห็นภาพ: ทำไม O(n²) ถึงพังเวลาข้อมูลโต | Big-O Intuition | ⬜ Blueprint |
| 10 | `p02-arrays-linked-lists-cache` | `v1` | P2 | Array, Linked List และทำไม CPU Cache Locality ถึงสำคัญ | Arrays & Cache | ⬜ Blueprint |
| 11 | `p02-hash-tables-collisions` | `v1` | P2 | Hash Table ทำงานยังไง ทำไมค้นไว O(1) และตอน Hash ชนกัน | Hash Tables | ⬜ Blueprint |
| 12 | `p02-trees-bst-btree-trie` | `v1` | P2 | BST, B+Tree และ Trie: ทำไม DB กับค้นหาคำใช้ต้นไม้คนละแบบ | BST, B+Tree & Trie | ⬜ Blueprint |
| 13 | `p02-stacks-queues-ring-buffer` | `v2` | P5 | Stack, Queue และ Ring Buffer เบื้องหลัง Undo และ Stream | Stacks & Ring Buffer | ⬜ Blueprint |
| 14 | `p02-heaps-priority-queues` | `v2` | P5 | Heap & Priority Queue: จัดงานด่วนและ Top-K ไม่ต้อง Sort ใหม่ | Heaps & Top-K | ⬜ Blueprint |
| 15 | `p02-graphs-representation` | `v2` | P5 | กราฟในงานจริง: Adjacency List, Matrix และ Dependency | Graphs in Practice | ⬜ Blueprint |
| 16 | `p02-lru-cache-and-bloom-filter` | `v2` | P5 | ประกอบร่าง LRU Cache O(1) และ Bloom Filter กันยิงทะลุ DB | LRU & Bloom Filter | ⬜ Blueprint |

### Pillar 03 — Algorithm Patterns Visualized (`algorithm-patterns` · 7 บท: 3 v1 / 4 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 17 | `p03-two-pointers` | `v1` | P3 | Two Pointers: ลดลูปซ้อน O(n²) เหลือรอบเดียวด้วยตัวชี้สองฝั่ง | Two Pointers | ⬜ Blueprint |
| 18 | `p03-sliding-window` | `v1` | P3 | Sliding Window: เลื่อนกรอบคำนวณช่วงข้อมูลโดยไม่ต้องนับใหม่ | Sliding Window | ⬜ Blueprint |
| 19 | `p03-binary-search-and-answer` | `v1` | P3 | Binary Search และเทคนิคตัดครึ่งพื้นที่คำตอบ | Binary Search | ⬜ Blueprint |
| 20 | `p03-monotonic-stack` | `v2` | P5 | Monotonic Stack: หาค่ามากกว่า/น้อยกว่าถัดไปในรอบเดียว | Monotonic Stack | ⬜ Blueprint |
| 21 | `p03-recursion-backtracking` | `v2` | P5 | Recursion & Backtracking: มอง Call Stack ให้ออกตอนลองทุกทาง | Recursion & Backtrack | ⬜ Blueprint |
| 22 | `p03-bfs-dfs-topological-sort` | `v2` | P5 | BFS, DFS และ Topological Sort: หาทางสั้นสุดและเรียงลำดับงาน | BFS, DFS & Topo Sort | ⬜ Blueprint |
| 23 | `p03-dp-and-greedy-intuition` | `v2` | P5 | DP กับ Greedy: เมื่อไหร่ต้องจำคำตอบย่อย เมื่อไหร่ลุยเลยได้ | DP vs Greedy | ⬜ Blueprint |

### Pillar 04 — Networking & The Web End-to-End (`networking-web` · 7 บท: 5 v1 / 2 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 24 | `p04-request-lifecycle-e2e` | `v1` | P1 ★ | พิมพ์ URL แล้วกด Enter เกิดอะไรขึ้นตั้งแต่ต้นจนหน้าเว็บขึ้น | URL to Pixels Flow | ✅ Published |
| 25 | `p04-tcp-vs-udp` | `v1` | P2 | TCP 3-Way Handshake, Retransmission กับ UDP: ชัวร์ vs ไว | TCP vs UDP | ⬜ Blueprint |
| 26 | `p04-tls-https-handshake` | `v1` | P2 | HTTPS & TLS 1.3: คุยแบบเข้ารหัสได้ยังไงทั้งที่ไม่เคยเจอกัน | HTTPS & TLS 1.3 | ⬜ Blueprint |
| 27 | `p04-http-evolution` | `v1` | P3 | HTTP/1.1 → HTTP/2 → HTTP/3: แก้คอขวด Head-of-Line ยังไง | HTTP/1.1 to HTTP/3 | ⬜ Blueprint |
| 28 | `p04-cors-cookies-sessions-tokens` | `v1` | P3 | CORS, Cookies และกลไกจำตัวตนบนเบราว์เซอร์ | CORS & Cookies | ⬜ Blueprint |
| 29 | `p04-dns-resolution` | `v2` | P5 | DNS หา IP ของเว็บเจอได้ยังไง และทำไมย้ายเครื่องต้องลด TTL | DNS & TTL Cache | ⬜ Blueprint |
| 30 | `p04-rest-websocket-sse-grpc` | `v2` | P5 | REST, WebSocket, SSE และ gRPC: เลือกท่าสื่อสารให้ตรงงาน | REST, WS, SSE & gRPC | ⬜ Blueprint |

### Pillar 05 — Frontend & Browser Engineering Internals (`frontend-browser` · 6 บท: 3 v1 / 3 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 31 | `p05-browser-rendering-pipeline` | `v1` | P3 | Browser Rendering Pipeline: กว่าจะได้พิกเซล (Reflow/Paint) | Rendering Pipeline | ⬜ Blueprint |
| 32 | `p05-browser-event-loop-microtasks` | `v1` | P3 | Browser Event Loop: Microtask, rAF, Macrotask และเว็บค้าง | Browser Event Loop | ⬜ Blueprint |
| 33 | `p05-rendering-modes-hydration` | `v1` | P3 | CSR, SSR, SSG และ Hydration: เลือกท่าเรนเดอร์ให้เหมาะกับงาน | CSR, SSR & Hydration | ⬜ Blueprint |
| 34 | `p05-client-vs-server-state` | `v2` | P5 | Client State กับ Server State: แยกให้ขาดก่อนข้อมูลตีกัน | Client vs Server State | ⬜ Blueprint |
| 35 | `p05-browser-caching-web-vitals` | `v2` | P5 | Browser Caching (Cache-Control, ETag) และ Core Web Vitals | Browser Cache & CWV | ⬜ Blueprint |
| 36 | `p05-web-accessibility-semantics` | `v2` | P5 | Accessibility & Semantic HTML: ทำไมไม่ควรทำปุ่มจาก `<div>` | Accessibility (a11y) | ⬜ Blueprint |

### Pillar 06 — Databases & Storage Engine Internals (`databases-storage` · 11 บท: 6 v1 / 5 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 37 | `p06-db-paradigms-storage` | `v1` | P2 | Relational, Document, Key-Value และ Columnar เลือกยังไง | DB Paradigms | ⬜ Blueprint |
| 38 | `p06-sql-semantics-joins-windows` | `v1` | P3 | SQL Query Semantics: ลำดับรัน, กับดัก JOIN/NULL และ Windows | SQL Joins & Windows | ⬜ Blueprint |
| 39 | `p06-indexing-deep-dive` | `v1` | P1 ★ | Database Indexing: B+Tree, Compound ESR vs ERS และ Trade-off | Indexing & B+Tree | ✅ Published |
| 40 | `p06-query-plans-explain` | `v1` | P3 | อ่าน Query Plan (EXPLAIN) ให้เป็น: จับ Full Scan และ Sort | Reading EXPLAIN | ⬜ Blueprint |
| 41 | `p06-acid-isolation-levels` | `v1` | P3 | ACID, MVCC และ Isolation Levels: ป้องกันข้อมูลเพี้ยน | ACID & Isolation | ⬜ Blueprint |
| 42 | `p06-n-plus-one-and-pooling` | `v1` | P3 | N+1 Query และ Connection Pooling: สองคอขวดยอดฮิตฝั่ง DB | N+1 & Conn Pooling | ⬜ Blueprint |
| 43 | `p06-btree-vs-lsm-tree` | `v2` | P5 | B+Tree กับ LSM-Tree และ WAL: ฐานข้อมูลเขียนลงดิสก์ยังไง | B+Tree vs LSM & WAL | ⬜ Blueprint |
| 44 | `p06-data-modeling-normalization` | `v2` | P5 | Normalization vs Denormalization: แยกหรือรวมตารางตอนไหนดี | Data Modeling | ⬜ Blueprint |
| 45 | `p06-locks-deadlocks-concurrency` | `v2` | P5 | Row Locks, Optimistic vs Pessimistic และ Database Deadlock | DB Locks & Deadlocks | ⬜ Blueprint |
| 46 | `p06-zero-downtime-migrations` | `v2` | P5 | Safe Schema Migration (Expand & Contract) ไม่ทำเว็บล่ม | Zero-Downtime Mig. | ⬜ Blueprint |
| 47 | `p06-replication-lag-consistency` | `v2` | P6 | Database Replication, Replication Lag และ Read-Your-Writes | Replication & Lag | ⬜ Blueprint |

### Pillar 07 — Backend Architecture, Caching & Scaling (`backend-scaling` · 8 บท: 5 v1 / 3 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 48 | `p07-api-design-idempotency` | `v1` | P3 | ออกแบบ API ให้ทนมือ: Cursor Pagination และ Idempotency | API & Idempotency | ⬜ Blueprint |
| 49 | `p07-authn-authz-oauth-jwt` | `v1` | P4 | AuthN vs AuthZ: Session vs JWT Revocation, OAuth2 และ RBAC | Auth, JWT & OAuth2 | ⬜ Blueprint |
| 50 | `p07-caching-strategies-pitfalls` | `v1` | P4 | Caching Strategies, Invalidation และกัน Cache Stampede | Caching & Stampede | ⬜ Blueprint |
| 51 | `p07-message-queues-async-workers` | `v1` | P4 | Message Queue & Workers: At-Least-Once, Idempotency และ DLQ | Queues & Workers | ⬜ Blueprint |
| 52 | `p07-load-balancing-scaling` | `v1` | P4 | Load Balancing, Stateless Services และขยายระบบแนวนอน | LB & Scaling | ⬜ Blueprint |
| 53 | `p07-rate-limiting-algorithms` | `v2` | P6 | Rate Limiting: Token Bucket กับ Sliding Window กันเว็บล่ม | Rate Limiting | ⬜ Blueprint |
| 54 | `p07-system-design-url-shortener` | `v2` | P6 | Case Study: ออกแบบ URL Shortener ตั้งแต่ต้นจนจบ Flow | Design: URL Shortener | ⬜ Blueprint |
| 55 | `p07-system-design-notification-feed` | `v2` | P6 | Case Study: ออกแบบ Notification & Webhook ให้ส่งชัวร์ | Design: Notifications | ⬜ Blueprint |

### Pillar 08 — Debugging, Observability & Production Mindset (`debugging-observability` · 7 บท: 4 v1 / 3 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 56 | `p08-systematic-bug-triage` | `v1` | P3 | ระบบพังขึ้นมา เช็กอะไรก่อน? กรอบไล่บั๊กแบบมีระบบ | Systematic Triage | ⬜ Blueprint |
| 57 | `p08-reading-stack-traces-waterfalls` | `v1` | P3 | แกะ Stack Trace และ Network Waterfall ให้เจอต้นตอใน 2 นาที | Traces & Waterfalls | ⬜ Blueprint |
| 58 | `p08-three-pillars-observability` | `v1` | P3 | Logs, Metrics และ Distributed Traces (+ Correlation ID) | Logs, Metrics, Traces | ⬜ Blueprint |
| 59 | `p08-incident-response-mitigation` | `v1` | P3 | ดับไฟก่อนหาสาเหตุ: Rollback และลำดับรับมือ Incident | Incident Mitigation | ⬜ Blueprint |
| 60 | `p08-memory-leaks-cpu-slow-queries` | `v2` | P6 | จับอาการ Memory Leak, CPU 100% และ Slow Query บนระบบจริง | Profiling Bottlenecks | ⬜ Blueprint |
| 61 | `p08-flaky-and-heisenbugs` | `v2` | P6 | รับมือบั๊กผีหลอก: ทำไมเครื่องเราไม่พัง แต่ Production พัง | Flaky & Race Bugs | ⬜ Blueprint |
| 62 | `p08-rca-and-blameless-postmortem` | `v2` | P6 | เขียน RCA และ Blameless Post-mortem ให้บั๊กเดิมไม่กลับมาอีก | RCA & Post-Mortems | ⬜ Blueprint |

### Pillar 09 — Software Design, Testing & Engineering Craft (`design-testing-craft` · 8 บท: 4 v1 / 4 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 63 | `p09-modularity-coupling-cohesion` | `v1` | P4 | Coupling กับ Cohesion: แยกโค้ดยังไงให้แก้ง่ายไม่พันกัน | Coupling & Cohesion | ⬜ Blueprint |
| 64 | `p09-state-machines-domain-modeling` | `v1` | P4 | Finite State Machines: ออกแบบ Model กันสถานะที่เป็นไปไม่ได้ | State Machines | ⬜ Blueprint |
| 65 | `p09-resilience-timeouts-retries` | `v1` | P4 | Resilience: Timeouts, Backoff + Jitter และ Circuit Breaker | Timeouts & Retries | ⬜ Blueprint |
| 66 | `p09-testing-strategy-pyramid` | `v1` | P4 | กลยุทธ์การเทส (Unit / Integration / E2E): เลือกให้คุ้มเวลา | Testing Strategy | ⬜ Blueprint |
| 67 | `p09-clean-boundaries-di` | `v2` | P6 | Clean Boundaries & Dependency Injection ให้โค้ดเทสได้จริง | Clean Boundaries & DI | ⬜ Blueprint |
| 68 | `p09-test-doubles-mocking` | `v2` | P6 | Mock, Stub, Fake และ Spy: ใช้ให้เป็นไม่ให้เทสผ่านหลอกๆ | Test Doubles & Mocks | ⬜ Blueprint |
| 69 | `p09-git-internals-workflows` | `v2` | P6 | ผ่าไส้ใน Git: Commit Graph, Merge vs Rebase และ git bisect | Git Internals | ⬜ Blueprint |
| 70 | `p09-code-review-tech-communication` | `v2` | P6 | Code Review และศิลปะการเล่า Technical Flow ให้คนฟังเก็ต | Code Review & Flow | ⬜ Blueprint |

### Pillar 10 — Security Fundamentals (`security` · 6 บท: 4 v1 / 2 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 71 | `p10-hashing-encryption-encoding` | `v1` | P2 | Encoding, Hashing และ Encryption: 3 คำที่ห้ามจำสลับกัน | Crypto Basics | ⬜ Blueprint |
| 72 | `p10-injection-sql-nosql-command` | `v1` | P4 | SQL, NoSQL & Command Injection: ทำไมข้อมูลกลายเป็นคำสั่ง | Injection Attacks | ⬜ Blueprint |
| 73 | `p10-xss-and-csrf` | `v1` | P4 | XSS และ CSRF: ขโมยสิทธิ์ผ่านเบราว์เซอร์ยังไงและกันยังไง | XSS & CSRF | ⬜ Blueprint |
| 74 | `p10-broken-access-control-idor` | `v1` | P4 | IDOR & Broken Access Control: เปลี่ยนเลข ID ก็เห็นของคนอื่น | IDOR & Access Control | ⬜ Blueprint |
| 75 | `p10-ssrf-and-webhook-security` | `v2` | P6 | SSRF และความปลอดภัยของ Webhook (HMAC Signature & Replay) | SSRF & Webhooks | ⬜ Blueprint |
| 76 | `p10-secrets-and-supply-chain` | `v2` | P6 | จัดการ Secrets, Key Rotation และความเสี่ยงจาก Dependencies | Secrets & Supply Chain | ⬜ Blueprint |

### Pillar 11 — Linux, Containers & Delivery (`linux-containers-delivery` · 7 บท: 3 v1 / 4 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 77 | `p11-linux-processes-signals-ports` | `v1` | P4 | Linux พื้นฐาน: Processes, SIGTERM/SIGKILL และ Ports | Linux & Signals | ⬜ Blueprint |
| 78 | `p11-vm-vs-containers-docker` | `v1` | P4 | VM กับ Container ต่างกันยังไง และ Docker Image Layers | Docker & Layers | ⬜ Blueprint |
| 79 | `p11-cicd-and-release-strategies` | `v1` | P4 | CI/CD และ Zero-Downtime Deploy (Rolling, Blue-Green, Canary) | CI/CD & Releases | ⬜ Blueprint |
| 80 | `p11-pipes-logs-shell-diagnostics` | `v2` | P6 | อ่าน Log และเช็กสุขภาพเซิร์ฟเวอร์ด้วย Unix Pipes | Shell Diagnostics | ⬜ Blueprint |
| 81 | `p11-container-networking-volumes` | `v2` | P6 | Container Networking, Port Mapping และ Volumes | Container Net & Vol. | ⬜ Blueprint |
| 82 | `p11-reverse-proxy-cdn-edge` | `v2` | P6 | Reverse Proxy, TLS Termination และ CDN Edge | Reverse Proxy & CDN | ⬜ Blueprint |
| 83 | `p11-config-env-feature-flags` | `v2` | P6 | 12-Factor Config, แยก Env และ Feature Flag Kill Switch | Config & Flags | ⬜ Blueprint |

### Pillar 12 — Software Engineering in the Agentic AI Era (`agentic-ai-era` · 7 บท: 4 v1 / 3 v2)
| # | Slug | Tier | Phase | titleTh | shortTitleTh | สถานะ |
|---:|---|---|---|---|---|---|
| 84 | `p12-how-llms-tokens-context-work` | `v1` | P4 | กลไก LLM: Tokens, Context Window, KV Cache และอาการหลอน | LLM & KV Cache | ⬜ Blueprint |
| 85 | `p12-agent-loop-tool-calling-mcp` | `v1` | P4 | Agent Loop, Tool Calling, RAG/Hybrid Search และ MCP | Agent Loop & MCP | ⬜ Blueprint |
| 86 | `p12-auditing-ai-generated-code` | `v1` | P4 | จับผิดโค้ดที่ AI เขียน: 6 จุดตายที่ AI ชอบพลาด | Auditing AI Code | ⬜ Blueprint |
| 87 | `p12-deterministic-guardrails` | `v1` | P4 | วางรั้วตรวจอัตโนมัติคุม AI: Types, Linters และ Tests | AI Guardrails | ⬜ Blueprint |
| 88 | `p12-context-and-spec-engineering` | `v2` | P6 | ออกแบบบริบทและสเปกยังไงให้ Coding Agent ทำงานตรงเป้า | Context & Spec Eng. | ⬜ Blueprint |
| 89 | `p12-evals-and-nondeterministic-testing` | `v2` | P6 | Evals & Testing ฟีเจอร์ AI เมื่อคำตอบไม่เหมือนเดิมทุกครั้ง | AI Evals & Testing | ⬜ Blueprint |
| 90 | `p12-human-in-the-loop-and-career-moat` | `v2` | P6 | Human-in-the-Loop, Agent Safety และจุดแข็งของวิศวกร | HITL & Engineer Moat | ⬜ Blueprint |
