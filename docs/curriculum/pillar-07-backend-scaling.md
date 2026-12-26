# Pillar 07 — Backend Architecture, Caching & Scaling (`backend-scaling`)

> **ทำไมเสานี้สำคัญ:** นี่คือจุดเปลี่ยนจาก "เขียน Endpoint ให้ทำงานได้" ไปเป็น "ออกแบบหลังบ้านที่รับมือผู้ใช้จริงและเน็ตเวิร์กที่ไว้ใจไม่ได้" — ตั้งแต่กันตัดเงินซ้ำด้วย Idempotency, วางระบบ Auth ให้ปลอดภัย, ใช้ Cache โดยไม่เจอบั๊กข้อมูลค้าง, โยนงานเข้า Queue ไปจนถึงตอบโจทย์ System Design พื้นฐานได้เป็นขั้นเป็นตอน

**จำนวนบท:** 8 บท (`v1 Core` 5 บท · `v2 Expansion` 3 บท) · **Layer:** Production Systems · **สีประจำเสา:** Hit Emerald (`hit`)

---

## 1. `p07-api-design-idempotency` — ออกแบบ API ให้ทนมือ: Cursor Pagination และ Idempotency
- **Short Title:** `API & Idempotency` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Robust API Design: Cursor Pagination, Error Contracts & Idempotency
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าลูกค้ากดจ่ายเงินแล้วเน็ตหลุดก่อนได้ Response แอปเลย Retry ซ้ำ จะกันไม่ให้ตัดเงิน 2 รอบยังไง?"* → คำตอบผิวๆ ตอบแค่ *"Disable ปุ่มฝั่งหน้าบ้าน"* ซึ่งกันเน็ตหลุดหรือการ Retry อัตโนมัติไม่ได้เลย และเรื่อง Pagination มักลืมข้อจำกัดของ Cursor Pagination
- **ภาพในหัวที่ต้องได้:**
  - **Idempotency Key:** บนเน็ตเวิร์กจริงคำขออาจถึงเซิร์ฟเวอร์แล้วแต่คำตอบหล่นหาย Client จึงแนบ UUID ประจำคำสั่งนั้นใน Header (`Idempotency-Key`) เซิร์ฟเวอร์เก็บ Key คู่กับผลลัพธ์ไว้พร้อม Unique Constraint/Lock ถ้าเจอ Key เดิมยิงซ้ำจะคืนผลลัพธ์เดิมทันทีโดยไม่ตัดเงินรอบสอง
  - **Offset vs Cursor Pagination:** `LIMIT/OFFSET` ช้าลงเรื่อยๆ ในหน้าลึกและเกิดแถวซ้ำเมื่อมีข้อมูลใหม่แทรก ส่วน **Cursor Pagination** ไวในระดับ **`O(log n + k)`** *เมื่อมี Index ตรงคอลัมน์ที่เรียงเท่านั้น* — และต้องรู้ Trade-off ด้วยว่ากระโดดข้ามไปหน้า 7 ตรงๆ ไม่ได้ แถมถ้าคอลัมน์ sort ซ้ำกันได้ (เช่น `created_at` เท่ากัน) ต้องใช้ **Composite Tie-Breaker `(created_at, id)`** ไม่งั้นข้อมูลจะหายระหว่างหน้า!
- **Skill Map:** Prerequisites: `p04-http-evolution`, `p06-acid-isolation-levels` · Related: `p09-resilience-timeouts-retries`
- **ไอเดีย Bespoke Lab:** **Double-Charge & Cursor Tie-Breaker Simulator** — โหมด 1: กดจ่ายเงินพร้อมปุ่ม **"ตัดเน็ตตอนส่ง Response กลับ"** แล้ว Client Retry ซ้ำ สลับไม่มี vs มี `Idempotency-Key` ดูยอดเงินถูกตัดครั้งเดียวเป๊ะ โหมด 2: เทียบ `OFFSET` vs `Cursor` ตอนมีโพสต์ใหม่แทรกด้านบน + เคส `created_at` ซ้ำกันที่ไม่มี vs มี tie-breaker `(created_at, id)`
- **ไอเดีย Branching Scenario:** ลูกค้าโดนตัดบัตร 2 ครั้งเวลาเน็ตมือถือสะดุด — ให้ไล่ออกแบบ Idempotency Key lifecycle (สร้าง Key ฝั่ง Client ตอนไหน, เก็บฝั่ง Server ที่ไหน, รับมือคำขอซ้ำที่วิ่งเข้ามาพร้อมกันเป๊ะด้วย Unique Constraint ยังไง)
- **มุมมองยุค Agentic AI:** AI แทบไม่เคยใส่ `Idempotency-Key` ใน API สร้างออเดอร์/จ่ายเงินให้เอง และมักเขียน `OFFSET` Pagination เป็นค่าเริ่มต้นแม้ข้อมูลมีเป็นล้านแถว
- **Rubric Checkpoints:**
  1. อธิบายเหตุผลที่ Disable ปุ่มหน้าบ้านไม่พอ และเล่า Flow ของ `Idempotency-Key` + Unique Constraint กัน Concurrent Duplicate ได้ครบ
  2. เทียบ Offset vs Cursor Pagination ได้แม่น (ความเร็ว `O(log n + k)` เมื่อมี Index, ปัญหาข้อมูลเลื่อน, และ Trade-off ของ Cursor ที่ข้ามหน้าตรงๆ ไม่ได้)
  3. อธิบายความจำเป็นของ Composite Tie-Breaker `(created_at, id)` ใน Cursor Pagination เมื่อค่า Sort ซ้ำกันได้
  4. ออกแบบ Error Response Contract ที่สม่ำเสมอ (HTTP Status ตรงความหมาย + Error Code + Request ID)

---

## 2. `p07-authn-authz-oauth-jwt` — AuthN vs AuthZ: Session vs JWT Revocation, OAuth2 และ RBAC
- **Short Title:** `Auth, JWT & OAuth2` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Authentication & Authorization: Sessions, JWT Revocation, OAuth2/OIDC & RBAC
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Session กับ JWT ต่างกันยังไง และถ้าจะเตะผู้ใช้คนนี้ออกจากระบบทันทีตอนใช้ JWT ทำยังไง?"* → คำตอบผิวๆ อวย JWT ว่า *"Stateless ดีกว่า Session ทุกอย่าง"* แต่ไปไม่เป็นทันทีพอโดนถามเรื่อง **Token Revocation** และมักลืมว่า **ทันทีที่เช็ก Redis Blacklist ทุก Request, JWT ก็หมดความเป็น Stateless แล้ว!**
- **ภาพในหัวที่ต้องได้:** *(บทนี้เป็นเจ้าของหลักเรื่องสถาปัตยกรรม Auth ส่วน Cookie Flags อยู่ที่ `p04` และ Password Hashing อยู่ที่ `p10`)*
  - **AuthN** (*คุณคือใคร?*) vs **AuthZ** (*คุณมีสิทธิ์ทำสิ่งนี้ไหม?* — RBAC/ABAC/Ownership)
  - **Stateful Session:** เก็บใน Redis/DB ส่ง ID สุ่มใน `HttpOnly` Cookie → เตะออกได้ทันทีแค่ลบใน Redis แต่ต้องเช็ก Store ทุกคำขอ
  - **Stateless JWT:** เซ็นลายเซ็นบน Payload (`Header.Payload.Signature` — ไม่ได้เข้ารหัส ใครก็ถอด Base64 อ่านได้!) ตรวจลายเซ็นได้โดยไม่เปิด DB แต่ **ยกเลิกก่อนหมดอายุไม่ได้** — ทางประนีประนอมที่ใช้จริงคือ **Short-lived Access Token (5–15 นาที) + Revocable Refresh Token (พร้อม Rotation)** (หากจะเช็ก Blacklist ใน Redis ทุกคำขอ เท่ากับเสียความเป็น Stateless กลับไปคล้าย Session!)
  - **OAuth2 + OIDC:** OAuth2 คือ Authorization (มอบอำนาจผ่าน Authorization Code + PKCE) ส่วน OIDC ต่อยอดด้านบนเพื่อยืนยันตัวตน (Authentication)
- **Skill Map:** Prerequisites: `p04-cors-cookies-sessions-tokens`, `p10-hashing-encryption-encoding` · Related: `p10-broken-access-control-idor`, `p10-xss-and-csrf`
- **ไอเดีย Bespoke Lab:** **Session vs JWT Revocation Trade-off Lab** — ผู้ใช้ล็อกอินแล้วกดปุ่ม **"Token โดนขโมย! สั่ง Force Logout เดี๋ยวนี้!"** เทียบ 3 ท่า: (1) *Redis Session* (ดีด `401` ทันที, DB/Redis Hit = 1/req) (2) *Long-lived JWT 7d* (แฮกเกอร์ยังยิงผ่านฉลุย!) (3) *Short Access Token (5m) + Refresh Rotation* vs *JWT + Redis Blacklist* (โชว์ตัววัดชัดๆ ว่าพอใส่ Blacklist แล้ว DB/Redis Hit กลับมาเป็น 1/req เท่า Session!) พร้อมตัวแกะ JWT 3 ท่อน
- **ไอเดีย Branching Scenario:** ผู้ใช้กด "เปลี่ยนรหัสผ่านและออกจากระบบทุกอุปกรณ์" แต่เครื่องเก่าที่ถือ JWT อายุ 7 วันยังใช้งานต่อได้ — ให้เทียบ Trade-off และเลือกปรับสถาปัตยกรรมให้สมดุล
- **มุมมองยุค Agentic AI:** AI ชอบตั้งอายุ JWT ยาวเป็น `7d` หรือ `30d` โดยไม่ทำ Refresh Token Rotation และชอบใส่ข้อมูลลับลง JWT Payload
- **Rubric Checkpoints:**
  1. แยก AuthN กับ AuthZ และเทียบ Stateful Session กับ Stateless JWT ในเรื่อง **Revocation** ได้ตรงไปตรงมา
  2. อธิบายโครงสร้าง JWT (Signed ไม่ใช่ Encrypted) และชี้ Trade-off ของ Short Access + Refresh Rotation vs Blacklist (ที่ทำให้เสีย Statelessness) ได้
  3. แยกบทบาท OAuth2 (Authorization) กับ OIDC (Authentication) และความจำเป็นของ Authorization Code + PKCE ได้
  4. แยก RBAC (เช็ก Role) กับ Resource Ownership Check (เช็กว่าเป็นเจ้าของข้อมูลชิ้นนั้นจริง) ได้

---

## 3. `p07-caching-strategies-pitfalls` — Caching Strategies, Invalidation และกัน Cache Stampede
- **Short Title:** `Caching & Stampede` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Caching Strategies, Invalidation, Residual Races & Cache Stampede
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ใช้ Redis แคชข้อมูลยังไง และถ้าแคชหมดอายุพร้อมกันตอนคนเข้าหมื่นคนจะเกิดอะไรขึ้น?"* → คำตอบผิวๆ ตอบแค่ *"เก็บลง Redis แล้วตั้ง TTL"* แต่ไม่รู้ขั้นตอน Cache-Aside, ไม่รู้วิธีล้างแคชตอนข้อมูลเปลี่ยน และไม่รู้จัก **Cache Stampede**
- **ภาพในหัวที่ต้องได้:** Cache ซื้อความเร็วด้วย RAM โดยแลกกับความเสี่ยงเรื่อง **ข้อมูลเก่า (Stale Data)**:
  - **Cache-Aside (นิยมสุด):** อ่าน Cache ก่อน → Miss ค่อยอ่าน DB แล้วเขียนกลับ Cache · ตอนเขียน: อัปเดต DB แล้ว **ลบ Key ใน Cache ทิ้ง** (ดีกว่าพยายามเขียนทับ Cache ตรงๆ — แต่ยังมีโอกาสเกิด Race เล็กๆ จาก Read Miss ช้าๆ ที่เขียนค่าเก่าทับกลับเข้ามาได้ จึง **ต้องตั้ง TTL เป็นตาข่ายนิรภัยเสมอ!**)
  - **Write-Through / Write-Behind:** เขียน Cache คู่ DB (ชัวร์แต่เขียนช้าขึ้น) vs เขียน Cache ก่อนค่อยทยอยลง DB (ไวมากแต่เสี่ยงหายถ้า Cache ดับ)
  - **3 ภัยพิบัติ:** **Cache Stampede** (Key ยอดฮิตหมดอายุพร้อมกันจน 5,000 คำขอทะลักถล่ม DB → แก้ด้วย Singleflight Lock / TTL Jitter), **Cache Penetration** (ยิงหา ID ไม่มีจริงทะลุถึง DB → Cache `null` สั้นๆ / Bloom Filter), **Cache Avalanche** (Key จำนวนมากหมดอายุพร้อมกันเป๊ะ → เติม Random Jitter ให้ TTL)
- **Skill Map:** Prerequisites: `p02-hash-tables-collisions`, `p06-db-paradigms-storage` · Related: `p02-lru-cache-and-bloom-filter`, `p05-browser-caching-web-vitals`, `p06-replication-lag-consistency`
- **ไอเดีย Bespoke Lab:** **Cache Stampede & Invalidation Simulator** — ยิง Request เข้าหน้าสินค้ายอดฮิตต่อเนื่อง พอ TTL นับถอยหลังถึง `0` เห็นฝูง Request สีแดงทะลุไปถล่ม DB จนแดงเถือก กดเปิด **"Singleflight Lock + TTL Jitter"** แล้วลองใหม่ เห็น Request แรกไปอ่าน DB แค่ 1 ครั้ง ที่เหลือรอรับของจาก Cache หมด พร้อมโหมดจำลอง Stale Read-Miss Race เพื่อเห็นความสำคัญของ TTL!
- **ไอเดีย Branching Scenario:** ทุกๆ เที่ยงคืนเป๊ะ DB CPU พุ่งแตะ 100% นาน 2 นาทีทั้งที่ทราฟฟิกปกติ — ให้จับต้นตอ Aligned TTL Expiration (Cache Avalanche) และใส่ Random Jitter
- **มุมมองยุค Agentic AI:** AI มักใส่ `TTL = 3600` เป็นเลขกลมเท่ากันทุก Key และมักลืมลบ Cache ตอนเขียน Endpoint `PUT/DELETE` จนผู้ใช้แก้ข้อมูลแล้วเห็นของเก่าไปอีกชั่วโมง
- **Rubric Checkpoints:**
  1. เล่า Flow ของ Cache-Aside (Read Hit/Miss และ Write → Update DB + Delete Cache + ตั้ง TTL กัน Residual Race) ได้แม่น
  2. เทียบ Cache-Aside, Write-Through และ Write-Behind พร้อมข้อดี-ข้อเสียได้
  3. แยก Cache Stampede, Penetration และ Avalanche พร้อมวิธีแก้ (Singleflight, TTL Jitter, Null Caching/Bloom Filter) ได้
  4. เข้าใจว่า Cache ไม่ใช่ Primary Database (ข้อมูลหายต้องฟื้นจาก DB ได้) และรู้จัก Eviction Policy (LRU/LFU)

---

## 4. `p07-message-queues-async-workers` — Message Queue & Workers: At-Least-Once, Idempotency และ DLQ
- **Short Title:** `Queues & Workers` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Asynchronous Architecture: Message Queues, Delivery Guarantees & DLQ
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เมื่อไหร่ควรใช้ Message Queue และถ้า Worker ทำงานไปครึ่งทางแล้วดับ ระบบจะรู้ได้ยังไง?"* → คำตอบผิวๆ ตอบแค่ *"เอาไว้ส่งอีเมลแบบ Async จะได้เร็ว"* แต่ไม่รู้จัก **ACK / Visibility Timeout**, **At-Least-Once Delivery**, **Idempotent Consumer** และ **Dead-Letter Queue (DLQ)**
- **ภาพในหัวที่ต้องได้:** Message Queue คือ **"ถังพักกันกระแทก"** ระหว่าง Producer กับ Consumer ช่วยลด Latency หน้าเว็บ, ซับแรงกระแทกตอนทราฟฟิกพุ่ง (Load Leveling) และทำให้งานไม่หายตอน Consumer ล่ม — แต่กฎเหล็กของระบบกระจายคือ **Message อาจถูกส่งซ้ำได้ (At-Least-Once Delivery)** เช่น Worker ส่งอีเมลแล้วแต่ไฟดับก่อนส่ง `ACK` กลับคิว คิวจึงส่งงานเดิมให้ Worker อีกตัวทำซ้ำ! ดังนั้น **Consumer ทุกตัวต้องรับงานซ้ำได้ (Idempotent)** และถ้างานไหนพังซ้ำครบโควตา Retry ต้องย้ายลง **Dead-Letter Queue (DLQ)** เพื่อไม่ให้ขวางคิวงานดี (Poison Pill)
- **Skill Map:** Prerequisites: `p07-api-design-idempotency` · Related: `p02-stacks-queues-ring-buffer`, `p09-resilience-timeouts-retries`
- **ไอเดีย Bespoke Lab:** **Queue Conveyor Belt & Poison Pill Lab** — สายพานงานจาก Producer → Queue → 3 Workers มีปุ่มแกล้ง 2 อย่าง: (1) **"ฆ่า Worker กลางทางก่อนส่ง ACK"** (เห็น Visibility Timeout หมดแล้วงานเด้งกลับคิว → ลองสลับเปิด/ปิด Idempotent Consumer) (2) **"โยน Poison Message"** เห็นมันวนขวางสายพานจนกว่าจะเปิด **Max Retries + DLQ**
- **ไอเดีย Branching Scenario:** ลูกค้าได้รับอีเมลยืนยันคำสั่งซื้อซ้ำ 4 รอบเวลา Worker ช้ากว่า Visibility Timeout — ให้ไล่แก้ Visibility Timeout, จุดส่ง `ACK` และการเช็ก `processed_event_id`
- **มุมมองยุค Agentic AI:** AI ชอบเขียน Worker แบบ Auto-ACK ทันทีที่หยิบงาน (พอพังงานหาย) หรือไม่ตั้ง Max Retry + DLQ ทำให้ข้อความพังชิ้นเดียววน Retry จนกิน CPU และค่า Cloud บาน
- **Rubric Checkpoints:**
  1. บอกประโยชน์หลักของ Message Queue ได้ (Decoupling, Async UX, Load Leveling, Fault Tolerance)
  2. อธิบายกลไก `ACK` และ `Visibility Timeout` ได้
  3. อธิบายความต่างของ At-Most-Once vs At-Least-Once และเหตุผลที่ Consumer ต้องเป็น **Idempotent**
  4. อธิบายปัญหา Poison Pill และบทบาทของ **Dead-Letter Queue (DLQ)** + Backpressure ได้

---

## 5. `p07-load-balancing-scaling` — Load Balancing, Stateless Services และขยายระบบแนวนอน
- **Short Title:** `LB & Scaling` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Load Balancing, Stateless Design & Vertical vs Horizontal Scaling
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าเว็บเริ่มช้าเพราะคนเยอะขึ้น จะ Scale ยังไง? แล้วทำไมต้องทำ App Server ให้ Stateless?"* → คำตอบผิวๆ ตอบแค่ *"เพิ่มเครื่องแล้วใส่ Load Balancer"* แต่ลืมว่าถ้ายังเก็บ Session/ไฟล์อัปโหลดไว้ในเครื่อง พอเพิ่มเป็น 3 เครื่องผู้ใช้จะหลุดล็อกอินสลับไปมาทันที!
- **ภาพในหัวที่ต้องได้:**
  - **Vertical Scaling (Scale Up):** อัปสเปกเครื่องให้แรงขึ้น → ง่ายสุดไม่ต้องแก้โค้ด แต่มีเพดานและเป็น Single Point of Failure
  - **Horizontal Scaling (Scale Out):** เพิ่มหลายเครื่องแล้ววาง **Load Balancer** (Round Robin, Least Connections, Health Checks) กระจายงาน — **เงื่อนไขบังคับ** คือ App Server ต้องเป็น **Stateless** (ย้าย Session ไป Redis, ย้ายไฟล์ไป Object Storage, ย้ายข้อมูลถาวรไป DB และแยก Scheduled Job ออกไม่ให้รันซ้ำทุกเครื่อง!) และมักต้องรู้ว่าท้ายที่สุด **Database** จะเป็นคอขวดก่อน (จึงต้องผสาน Caching / Read Replicas)
- **Skill Map:** Prerequisites: `p01-event-loop-vs-thread-pool`, `p04-http-evolution`, `p07-caching-strategies-pitfalls` · Related: `p06-replication-lag-consistency`, `p11-reverse-proxy-cdn-edge`
- **ไอเดีย Bespoke Lab:** **Stateful Crash vs Stateless Scaling Lab** — เริ่มจาก 1 เครื่องแล้วกด **"Scale Out เป็น 3 เครื่อง"** ในโหมด Stateful เห็นผู้ใช้ล็อกอินเครื่อง #1 พอ Request ถัดไปโดนส่งเข้าเครื่อง #2 เด้ง `401` ทันที! จากนั้นย้าย Session ไป Shared Store + กด **Fault Injector: "ดับเครื่อง #2"** ดู Health Check ตัดเครื่องพังออกโดยลูกค้าไม่สะดุด
- **ไอเดีย Branching Scenario:** ทีมจะเพิ่ม App Server จาก 1 เป็น 4 เครื่องในวันโปรโมชัน แต่ระบบเซฟรูปลงโฟลเดอร์ `uploads/` ในเครื่องและฝัง Cron Job ไว้ในเว็บเซิร์ฟเวอร์ — ให้ชี้ 2 จุดที่จะพังทันทีและวางแผนแยก State ออก
- **มุมมองยุค Agentic AI:** แอปต้นแบบที่ AI สร้างให้มักเซฟไฟล์ลง Disk ในเครื่อง, เก็บสถานะในตัวแปร Global และฝัง Cron Job ในโปรเซสเว็บ (พอขยายเป็น 4 เครื่อง Cron ยิงซ้ำ 4 รอบ!)
- **Rubric Checkpoints:**
  1. เทียบ Vertical Scaling vs Horizontal Scaling (ต้นทุน, เพดาน, Single Point of Failure, ความซับซ้อน) ได้
  2. อธิบายเหตุผลที่ Horizontal Scaling บังคับให้ App Server ต้องเป็น **Stateless** (แยก Session, Uploads, Cron Jobs)
  3. อธิบายหน้าที่ของ Load Balancer (L4 vs L7, Round Robin vs Least Connections, Health Checks)
  4. ชี้ได้ว่าการเพิ่ม App Server อย่างเดียวไม่ช่วยถ้าคอขวดอยู่ที่ Database

---

## 6. `p07-rate-limiting-algorithms` — Rate Limiting: Token Bucket กับ Sliding Window กันเว็บล่ม
- **Short Title:** `Rate Limiting` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** A
- **English Title:** Rate Limiting Algorithms: Fixed Window, Sliding Log, Sliding Counter & Token Bucket
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ออกแบบ Rate Limiter 100 req/นาที ยังไง?"* → คำตอบผิวๆ ตอบ *"นับ Counter ใน Redis แล้วตั้ง Expire 60 วิ"* โดยไม่รู้จักกับดัก **Boundary Burst** (ยิง 100 ครั้งตอนวินาทีที่ 59 + อีก 100 ครั้งตอนวินาทีที่ 01 = 200 ครั้งใน 2 วิ!) และมักสับสนระหว่าง Sliding Window Log กับ Counter
- **ภาพในหัวที่ต้องได้:** แยก 4 ท่าให้ชัด:
  - **Fixed Window Counter:** ง่ายและกินแรม `O(1)` แต่มีช่องโหว่ Boundary Burst ตรงรอยต่อนาที
  - **Sliding Window Log:** เก็บ Timestamp ของทุก Request ที่ผ่านมาในหน้าต่าง (`O(N)` RAM) → แม่นเป๊ะ 100% แต่เปลืองแรมเมื่อทราฟฟิกสูง
  - **Sliding Window Counter:** เก็บแค่ตัวนับของหน้าต่างปัจจุบันกับหน้าต่างก่อนหน้า (`O(1)` RAM) แล้ว **เฉลี่ยน้ำหนักประมาณค่า** ตามสัดส่วนเวลา → สมดุลดีมากระหว่างความแม่นกับแรม
  - **Token Bucket (นิยมสุด):** มีถังเหรียญที่เติมตามอัตราคงที่ ยอมให้ยิงถี่ช่วงสั้นๆ (**Burst Tolerance**) ขอแค่ยังมีเหรียญเหลืออยู่ในถัง พอหมดถังตอบ **`429 Too Many Requests`** พร้อม `Retry-After`
- **Skill Map:** Prerequisites: `p03-sliding-window`, `p07-caching-strategies-pitfalls` · Related: `p09-resilience-timeouts-retries`
- **ไอเดีย Bespoke Lab:** **4-Algorithm Rate Limiter Stress Bench** — วางเทียบทั้ง 4 แบบพร้อมปุ่มยิงทราฟฟิก 3 แบบ (*Steady*, *Boundary Attack 0:59+1:01*, *Legitimate Burst*) โชว์ทั้ง `200 OK`, `429 Rejected` และ **RAM Usage** ของ Sliding Log vs Sliding Counter ชัดเจน!
- **ไอเดีย Branching Scenario:** App Server 3 เครื่องเก็บ Rate Limit Counter ไว้ใน Memory แยกกันทำให้ผู้ใช้ยิงทะลุโควตาได้ 3 เท่า — ให้ย้ายไปใช้ Shared Atomic Store (Redis + Lua Script) เพื่อกัน Race Condition
- **มุมมองยุค Agentic AI:** ระบบที่ต่อ LLM API มีต้นทุนต่อ Token สูง การทำ Rate Limit ทั้ง RPM และ TPM พร้อม `429 + Retry-After` เป็นสิ่งจำเป็นมาก (และกันบั๊ก Client ยิงวนลูปจนค่า API บาน!)
- **Rubric Checkpoints:**
  1. อธิบายช่องโหว่ Boundary Burst ของ Fixed Window Counter ได้
  2. แยก **Sliding Window Log** (`O(N)` RAM, เป๊ะ) ออกจาก **Sliding Window Counter** (`O(1)` RAM, เฉลี่ยน้ำหนัก) ได้ไม่ปนกัน
  3. อธิบาย Token Bucket (Refill Rate + Bucket Capacity รองรับ Burst) และ HTTP `429 + Retry-After` ได้
  4. อธิบายความท้าทายของ Distributed Rate Limiting (ต้องใช้ Shared Atomic Store อย่าง Redis แทน In-Memory รายเครื่อง)

---

## 7. `p07-system-design-url-shortener` — Case Study: ออกแบบ URL Shortener ตั้งแต่ต้นจนจบ Flow
- **Short Title:** `Design: URL Shortener` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** System Design Case Study 1: End-to-End URL Shortener
- **กับดักตอนสัมภาษณ์:** เจอโจทย์ *"ออกแบบเว็บย่อลิงก์ (bit.ly)"* → คำตอบผิวๆ โดดไปพูดชื่อเครื่องมือทันทีโดยไม่ถาม Requirements, ไม่แยกสัดส่วน Read:Write, ไม่รู้ความต่างของ **`301` vs `302`** และไม่คิดเรื่อง Collision หรือการนับคลิกลิงก์ไวรัล
- **ภาพในหัวที่ต้องได้:** การตอบ System Design ระดับ Junior→Mid ไม่ต้องออกแบบซับซ้อนเกินจำเป็น (Over-engineer) แต่ต้อง **ไล่ให้ครบ 5 ขั้น**: (1) ถาม Requirements & สัดส่วน Read-Heavy (เช่น Read 100 : Write 1) (2) API & Data Model (3) สร้าง Short Code (`Base62` จาก Unique ID vs Random + Collision Retry) (4) วาง **Read Path** ให้ไวสุด (`Edge/Browser → Redis Cache → DB Index` + เลือก `301 Permanent` ลดโหลดแต่เสียสถิติคลิก vs `302 Temporary` เก็บสถิติคลิกได้ครบ!) (5) แยก **Click Analytics** ออกไปทำแบบ Async/Batch ผ่าน Queue เพื่อไม่ให้ `UPDATE clicks = clicks + 1` ล็อก DB ตายตอนลิงก์เป็นไวรัล
- **Skill Map:** Prerequisites: `p06-indexing-deep-dive`, `p07-caching-strategies-pitfalls`, `p07-load-balancing-scaling` · Related: `[]`
- **ไอเดีย Bespoke Lab:** **Interactive URL Shortener Architecture Builder** — ผู้ใช้ประกอบท่อการทำงานจริง: สลับ `301` vs `302` (ดูผลต่อ Browser Cache และตัวนับคลิก!), สลับเปิด-ปิด `Redis Cache` และ `Async Click Queue` แล้วยิงทราฟฟิก 10,000 คลิก/วิ ดูว่า DB รอดหรือไม่และ Latency อยู่ที่กี่มิลลิวินาที
- **ไอเดีย Branching Scenario:** สัมภาษณ์ 4 เทิร์นต่อเนื่อง → เจอ Follow-up *"ถ้าลิงก์หนึ่งเป็นไวรัลคนคลิก 50,000 ครั้ง/วิ แต่เราต้องนับยอดคลิกด้วย จะแก้ยังไงไม่ให้ `UPDATE clicks` ล็อก DB ตาย?"*
- **มุมมองยุค Agentic AI:** การฝึก Case Study ทำให้เรารู้จักวาง Architecture Spec ชัดๆ ก่อนสั่ง AI Agent สร้างระบบ แทนที่จะให้ AI สร้าง Monolith ที่พังเมื่อโหลดจริงมา
- **Rubric Checkpoints:**
  1. เริ่มจากถาม Requirements และแยก Read Path vs Write Path (Read-Heavy) ได้เป็นระบบ
  2. อธิบายการสร้าง Short Code (Base62 / Hash + Collision handling) และ Index บน `short_code` ได้
  3. อธิบาย Trade-off ของ HTTP `301` (เบราว์เซอร์แคช ลดโหลด แต่เก็บสถิติคลิกไม่ได้ครบ) กับ `302` (วิ่งผ่านเซิร์ฟเวอร์ทุกครั้ง)
  4. แยกการนับยอดคลิกออกไปทำแบบ Async / Batch Aggregation เพื่อไม่หน่วงการ Redirect และไม่ล็อกแถว DB

---

## 8. `p07-system-design-notification-feed` — Case Study: ออกแบบ Notification & Webhook ให้ส่งชัวร์
- **Short Title:** `Design: Notifications` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** System Design Case Study 2: Reliable Notification & Webhook Pipeline
- **กับดักตอนสัมภาษณ์:** เจอโจทย์ *"ออกแบบระบบแจ้งเตือน (Email/Push/Webhook) เมื่อมีเหตุการณ์สำคัญ"* → คำตอบผิวๆ ยิงเรียก API ผู้ให้บริการ Email/Webhook ตรงๆ ในจังหวะลูกค้ากดสั่งซื้อ ทำให้ปลายทางช้าแล้วหน้าสั่งซื้อพังตาม
- **ภาพในหัวที่ต้องได้:** ระบบส่งออกสู่ 3rd-party ต้องถือว่า **"ปลายทางช้าและล่มได้เสมอ"** โครงสร้างที่แข็งแรงจึงไล่ครบทั้งเส้น: `Core Service → บันทึก Event (Transactional Outbox) → Message Queue (แยก Priority Queue: OTP แยกจาก Marketing!) → Workers (Rate Limit + Idempotency + Timeout) → Exponential Backoff Retry + Circuit Breaker → DLQ + Delivery Log` เพื่อให้คำสั่งซื้อหลักตอบไว แจ้งเตือนไม่ส่งซ้ำ และเช็กสถานะย้อนหลังได้ทุกชิ้น
- **Skill Map:** Prerequisites: `p07-message-queues-async-workers`, `p07-rate-limiting-algorithms`, `p09-resilience-timeouts-retries` · Related: `p10-ssrf-and-webhook-security`
- **ไอเดีย Bespoke Lab:** **Notification Pipeline Fault Lab** — แผนภาพ `Order Service → Outbox → Queue → Workers → 3rd-Party` กดแกล้ง **"Email Provider ล่ม 30 วิ"** และ **"OTP ด่วนแทรกกลางแคมเปญการตลาด 100,000 อีเมล"** กดแก้โดยแยก Priority Queue + ตั้ง Backoff + Circuit Breaker + DLQ ดู OTP วิ่งแซงถึงมือลูกค้าใน 1 วินาที
- **ไอเดีย Branching Scenario:** ระบบส่ง Webhook ให้ลูกค้าคู่ค้าล่มเพราะลูกค้าเจ้าหนึ่งเซิร์ฟเวอร์ค้าง 30 วิ จน Worker ติดแหง็กทั้งระบบ — ให้ใส่ Timeout, แยกคิว/Bulkhead และ Circuit Breaker
- **มุมมองยุค Agentic AI:** แอปยุคใหม่เชื่อม Integration หลายเจ้า (Email, LINE, Slack, Payment, AI Agents) พิมพ์เขียว Decoupled + Outbox + Retry นี้เอาไปใช้ได้จริงแทบทุกโปรเจกต์
- **Rubric Checkpoints:**
  1. อธิบายเหตุผลที่ต้องแยก Notification ออกจาก Core Request Path ด้วย Queue
  2. อธิบายการแยก Priority Queue (OTP แยกจาก Marketing) กันคิวอั้น
  3. วางเกราะความเสถียรครบ: Idempotency, Rate Limiting, Timeout, Exponential Backoff + Jitter, Circuit Breaker และ DLQ
  4. อธิบายปัญหา Dual-Write (เซฟ DB สำเร็จแต่ส่งเข้า Queue พัง) และแนวคิด Transactional Outbox ได้
