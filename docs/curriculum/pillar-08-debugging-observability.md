# Pillar 08 — Debugging, Observability & Production Mindset (`debugging-observability`)

> **ทำไมเสานี้สำคัญ:** เวลาคนสัมภาษณ์ถาม *"ระบบมีบั๊กตรงนี้ ขั้นแรกคุณจะเช็กอะไร?"* เขาไม่ได้อยากได้คำตอบแค่ "ดู Log" แต่อยากเห็นวิธีคิดแบบนักสืบวิศวกร — ประเมินขอบเขตผลกระทบก่อน แยกชั้นปัญหาเป็น อ่าน Stack Trace / Waterfall / Metrics เป็น ดับไฟก่อนค่อยหาสาเหตุ และวางระบบกันไม่ให้บั๊กเดิมกลับมาอีก

**จำนวนบท:** 7 บท (`v1 Core` 4 บท · `v2 Expansion` 3 บท) · **Layer:** Production Systems · **สีประจำเสา:** Fault Rose (`fault`)

---

## 1. `p08-systematic-bug-triage` — ระบบพังขึ้นมา เช็กอะไรก่อน? กรอบไล่บั๊กแบบมีระบบ
- **Short Title:** `Systematic Triage` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Systematic Production Bug Triage & Reverse Layer Isolation
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ลูกค้าแจ้งว่ากดสั่งซื้อแล้วพัง ขั้นแรกคุณทำอะไร?"* → คำตอบผิวๆ ตอบแค่ *"เปิด Log ดู"* หรือ *"เปิดโค้ดไล่ดู"* โดยไม่เช็กว่าพังกี่คน ไม่เช็กว่าเพิ่ง Deploy อะไรไป และไม่ตัดชั้นปัญหาออกทีละส่วน
- **ภาพในหัวที่ต้องได้:** การไล่บั๊กที่มีระบบคือการ **ใช้ Binary Search ตัดครึ่งระบบ** ด้วยกรอบ 5 ขั้น:
  1. **Scope & Blast Radius:** เช็กก่อนว่าพังแค่ยูสเซอร์คนเดียว/เบราว์เซอร์เดียว หรือพังยกเว็บ (เพื่อรู้ว่าต้องรีบดับไฟก่อนไหม)
  2. **What Changed Recently?** มีการ Deploy โค้ด, แก้ Config, เปลี่ยน Schema, Cert หมดอายุ หรือ 3rd-party ล่มเมื่อไม่กี่นาทีก่อนไหม?
  3. **Reproduce & Gather Evidence:** ขอ Steps, Timestamp, Request ID, HTTP Status, Console/Network Log ไม่เดาในความมืด
  4. **Isolate the Layer:** แยกชั้นปัญหา `Client → Edge/CDN → App Server → Cache/Queue → DB → 3rd-Party` (ถ้า Network Tab ไม่ได้ยิง API ออกไปเลย แปลว่าพังหน้าบ้าน ไม่ต้องเปิด DB Log ให้เสียเวลา!)
  5. **Hypothesize → Verify → Fix:** ตั้งสมมติฐานที่พิสูจน์ได้ทีละข้อ อย่าแก้สุ่ม 5 อย่างพร้อมกัน
- **Skill Map:** Prerequisites: `p04-request-lifecycle-e2e` · Related: `p09-code-review-tech-communication`
- **ไอเดีย Bespoke Lab:** **Reverse Binary-Search Triage Detective** — ต่างจาก `p04` (ที่วิ่งไปข้างหน้าทีละสถานี) บทนี้เปิดมาด้วย **"ตั๋วแจ้งเหตุจากลูกค้า"** 5 เคสจริง (เช่น *กดปุ่มแล้วเงียบ*, *ได้ 502*, *403 เฉพาะบางคน*, *หมุน 15 วิแล้ว 504*) ให้ผู้ใช้เลือกเจาะตรวจจุดกึ่งกลาง (Edge Log / DevTools / App Trace / DB Metrics) เพื่อตัดชั้นที่ "ปกติ" ทิ้งแบบ Binary Search จนจับต้นตอได้ภายในไม่เกิน 3 คลิก!
- **ไอเดีย Branching Scenario:** 10:15 น. ทีมซัพพอร์ตทักมา *"ลูกค้าจ่ายเงินไม่ได้!"* — เดิน Decision Tree 4 ขั้นเต็ม: เช็ก Blast Radius & Recent Deploy → แกะ Correlation ID → เจอ 3rd-party Payment ช้าจน Connection Pool เต็ม → เลือกลำดับรับมือที่ถูก
- **มุมมองยุค Agentic AI:** การโยน Error บรรทัดเดียวไปถาม AI โดยไม่แยกชั้นปัญหาก่อน มักทำให้ AI เดาผิดชั้นและแก้โค้ดพังเพิ่ม — การไล่ Triage เป็นทำให้คุณสั่ง AI แก้บั๊กได้แม่นกว่าเดิมหลายเท่า
- **Rubric Checkpoints:**
  1. เริ่มจากเช็กขอบเขตผลกระทบ (Blast Radius) และสิ่งที่เพิ่งเปลี่ยน (Recent Deploy/Config/External) ก่อนเสมอ
  2. เก็บหลักฐานที่ชัดเจน (Reproduce steps, Timestamp, Status, Request ID) แทนการเดา
  3. อธิบายการแยกชั้นปัญหา (Client → Network/Edge → App → DB/External) เพื่อตัดพื้นที่ค้นหาได้
  4. ตั้งสมมติฐานและพิสูจน์ทีละข้อ พร้อมแยก "การบรรเทาอาการเฉพาะหน้า" ออกจาก "การแก้ต้นตอถาวร"

---

## 2. `p08-reading-stack-traces-waterfalls` — แกะ Stack Trace และ Network Waterfall ให้เจอต้นตอใน 2 นาที
- **Short Title:** `Traces & Waterfalls` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** C
- **English Title:** Reading Stack Traces, DevTools Network Waterfalls & HAR Files
- **กับดักตอนสัมภาษณ์:** เจอ Stack Trace ยาว 40 บรรทัดหรือหน้าเว็บช้า → คำตอบผิวๆ ตกใจกับความยาวของ Stack Trace อ่านจากบรรทัดผิดด้าน หรือดู Network Tab เห็น Status `200` แล้วอ่านแถบสี `Queueing / DNS / TLS / TTFB / Download` ไม่เป็น
- **ภาพในหัวที่ต้องได้:**
  - **Stack Trace:** คือภาพถ่ายของ Call Stack ณ วินาทีที่พัง อ่าน **Error Message + Root Cause (`Caused by`)** ก่อน แล้วไล่หา **"บรรทัดแรกที่เป็นโค้ดของเรา"** (ข้ามเฟรมของเฟรมเวิร์ก/Library ไปก่อน) — และระวังกับดัก Swallowed Error ที่จับ `catch` แล้วโยน Error ใหม่โดยไม่เก็บ Error ต้นฉบับกับ Stack Trace ไว้ด้วย!
  - **Network Waterfall:** แถบสีบอกต้นตอทันที: **Queueing นาน** = ติดคิว Connection เบราว์เซอร์, **DNS/TLS นาน** = เน็ตเวิร์ก/ไม่ได้ใช้ Connection ซ้ำ, **Waiting (TTFB) นาน** = **เซิร์ฟเวอร์หรือ DB ช้า!**, **Content Download นาน** = Payload ใหญ่เกินไป (ลืมบีบอัด/Pagination)
- **Skill Map:** Prerequisites: `p04-request-lifecycle-e2e`, `p08-systematic-bug-triage` · Related: `p01-blocking-vs-non-blocking-io`
- **ไอเดีย Bespoke Lab:** **Interactive Waterfall & Stack Trace Dissector** — 2 โหมด: (1) Network Waterfall จำลอง 6 Requests คลิกขยายดูสีแต่ละช่วง (`DNS`, `TCP/TLS`, `TTFB`, `Download`) ให้ชี้ว่าเคสไหนคือ *"Payload 15MB"*, *"DB ช้า"*, และ *"Request รอต่อคิวกัน"* (2) Stack Trace 25 บรรทัดพร้อมสวิตช์ **"ซ่อนเฟรมของ Library"** เห็นบรรทัดต้นตอในโค้ดเราเด้งเด่นทันที
- **ไอเดีย Branching Scenario:** ไฟล์ HAR แสดงว่า `/reports` มี `TTFB = 40ms` แต่ `Content Download = 7.4s` (28 MB) — ให้เลือกแก้ที่ Payload (Pagination + Compression + ตัดฟิลด์ที่ไม่ใช้) แทนการไปจูน SQL Index!
- **มุมมองยุค Agentic AI:** พออ่าน Stack Trace เป็น คุณจะเลือกส่งเฉพาะไฟล์ต้นตอและ `Caused by` ให้ AI ไม่ใช่แปะ 500 บรรทัดมั่วๆ จนกิน Context
- **Rubric Checkpoints:**
  1. แยกส่วนสำคัญของ Stack Trace ได้ (Error Type/Message, Root Cause Chain, เฟรมแรกในโค้ดเรา vs เฟรม Library)
  2. อ่านแถบเวลาหลักใน Network Waterfall ได้ (`Queueing`, `DNS/TCP/TLS`, `Waiting/TTFB`, `Content Download`)
  3. แยกได้ทันทีว่า `TTFB` สูง = Server/DB ช้า ส่วน `Download` สูง = Payload ใหญ่หรือเน็ตช้า
  4. จำกฎการจัดการ Error ได้: จับ `catch` แล้วต้องเก็บ Error ต้นฉบับกับ Stack Trace (`cause`) ไว้ด้วย

---

## 3. `p08-three-pillars-observability` — Logs, Metrics และ Distributed Traces (+ Correlation ID)
- **Short Title:** `Logs, Metrics, Traces` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Observability: Structured Logs, Metrics, Traces & Correlation IDs
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้า Request วิ่งข้ามหลาย Service แล้วพัง จะตามหา Log ของ Request นั้นยังไง?"* หรือ *"Logs, Metrics, Traces ต่างกันยังไง?"* → คำตอบผิวๆ พึ่งแต่ `console.log("here 1")` ซึ่งเวลาคนใช้พร้อมกัน 500 คน บรรทัด Log จะปนกันมั่วจนอ่านไม่ออก
- **ภาพในหัวที่ต้องได้:** 3 เครื่องมือที่ทำงานเสริมกัน:
  1. **Metrics (ตัวเลขภาพรวม — บอกว่า "ระบบกำลังป่วยไหม?"):** Error Rate (5xx %), Throughput (RPS), Latency แบบ **p50 / p95 / p99** (อย่าดูแค่ Average เพราะค่าเฉลี่ยซ่อนคน 5% ที่รอ 10 วิ!), CPU/RAM/DB Pool
  2. **Logs (เหตุการณ์ละเอียด — บอกว่า "เกิดอะไรขึ้น?"):** ใช้ **Structured JSON Log** ที่มี `level`, `timestamp`, `userId` และ **`requestId / correlationId`** (ห้าม Log รหัสผ่าน/Token!)
  3. **Distributed Traces (แผนที่การเดินทาง — บอกว่า "ช้าที่ด่านไหน?"):** แปะ `Trace ID` ส่งต่อใน Header ข้ามทุก Service/DB เพื่อวาด Span Timeline เห็นชัดว่า 900ms เสียไปกับ Redis 5ms, Payment API 850ms, DB 45ms
- **Skill Map:** Prerequisites: `p08-systematic-bug-triage` · Related: `p09-resilience-timeouts-retries`, `p11-pipes-logs-shell-diagnostics`
- **ไอเดีย Bespoke Lab:** **Observability Command Deck** — 3 พาเนลซิงก์กัน: (1) กราฟ Latency โชว์ชัดว่า `Avg = 120ms` ดูสวยแต่ `p99 = 4,200ms` กำลังพัง (2) สตรีม Log มั่วๆ 50 บรรทัด พอกดกรอง `correlationId: req_9a82` ปุ๊บเหลือ 4 บรรทัดของเคสนั้นเรียงสวย (3) Trace Span View คลิกดูด่านสีแดง
- **ไอเดีย Branching Scenario:** กราฟ Average Latency ปกติที่ 180ms แต่ลูกค้า VIP หลายคนบ่นว่าหน้าหมุน 6 วิ — ให้เปิดกราฟ `p95/p99` แล้วไล่จาก Trace ID ไปหา Span ที่ช้า
- **มุมมองยุค Agentic AI:** AI ชอบใส่ `console.log("Error:", err)` ไม่มี `requestId` แถมบางทีเผลอ Log `req.headers` หรือ `req.body` ที่มี Authorization Token หรือรหัสผ่านลูกค้าติดไปด้วย!
- **Rubric Checkpoints:**
  1. แยกหน้าที่ของ Logs, Metrics และ Traces ได้ชัดเจน
  2. อธิบายได้ว่าทำไม **p95 / p99 Latency** สำคัญกว่า Average
  3. อธิบายบทบาทของ **Structured Logging** และ **Correlation / Request ID** ในการตามรอยคำขอเดียวท่ามกลางทราฟฟิกหนาแน่น
  4. เลือกใช้ Log Levels (`DEBUG/INFO/WARN/ERROR`) เหมาะสมและไม่ Log ข้อมูลลับ/PII

---

## 4. `p08-incident-response-mitigation` — ดับไฟก่อนหาสาเหตุ: Rollback และลำดับรับมือ Incident
- **Short Title:** `Incident Mitigation` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Incident Response: Mitigate First, Rollback & Recovery Playbook
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เพิ่ง Deploy โค้ดขึ้น Production ไป 5 นาที แล้ว Error 500 พุ่ง 40% คุณจะทำอะไรก่อน?"* → คำตอบผิวๆ ตอบว่า *"รีบเปิดโค้ดหาบั๊กแล้วดัน Hotfix ขึ้นไปใหม่"* ซึ่งเสี่ยงทำพังซ้ำและปล่อยให้เว็บล่มนานกว่าเดิมหลายเท่า!
- **ภาพในหัวที่ต้องได้:** กฎเหล็กของ Production Incident คือ **"ดับไฟให้ลูกค้าใช้งานได้ก่อน (Mitigate First) ค่อยไปรื้อหาต้นตอทีหลัง (RCA Later)"** ลำดับที่มืออาชีพใช้:
  1. **Acknowledge & Communicate:** แจ้งทีมให้ชัดว่าใครคุมเคสอยู่ (กัน 3 คนกดแก้ชนกัน)
  2. **Stabilize / Mitigate ไวที่สุด:** ปิด Kill Switch / Feature Flag (ถ้ามี — รายละเอียดที่ `p11-config-env-feature-flags`) → หรือ **Rollback** ไป Release ก่อนหน้า (1–3 นาที) → หรือ **Shed Load / Rate Limit** (อย่าลืมเซฟหลักฐาน Log/Snapshot สั้นๆ ก่อนรีสตาร์ตถ้าจำเป็น!)
  3. **Verify Recovery:** เช็กกราฟ Error Rate & Latency กลับมาเขียวจริง
  4. **Investigate Safely:** ค่อยแกะสาเหตุใน Staging/Local แบบใจเย็นโดยไม่มีลูกค้ายืนกดดัน
- **Skill Map:** Prerequisites: `p08-systematic-bug-triage`, `p08-three-pillars-observability` · Related: `p06-zero-downtime-migrations`, `p11-cicd-and-release-strategies`, `p11-config-env-feature-flags`
- **ไอเดีย Bespoke Lab:** **Live Outage War Room Simulator** — นาฬิกา Downtime เดินติ๊กๆ พร้อมจำนวนลูกค้าที่โดนผลกระทบเพิ่มขึ้นทุกวินาที ให้เลือกท่าจัดการเทียบกันระหว่าง *Rollback Release* (กู้ใน 2 นาที), *ปิด Kill Switch* (กู้ใน 15 วิ) กับ *พยายามเขียน Hotfix สดกลางความกดดัน* (เสี่ยงพังซ้ำ + Downtime 25 นาที!)
- **ไอเดีย Branching Scenario:** เพิ่งปล่อย Release ใหม่ที่มีทั้งโค้ดและเพิ่มคอลัมน์ใน DB แล้วเกิด 500 พุ่ง — ให้เลือก Rollback เฉพาะแอปโดยไม่สั่ง Drop คอลัมน์ทิ้ง (เชื่อมกับ Expand & Contract)
- **มุมมองยุค Agentic AI:** ในยุคที่เราปล่อยโค้ดไวขึ้นมากด้วย AI ความเร็วในการ **Rollback** สำคัญพอๆ กับความเร็วในการ Deploy
- **Rubric Checkpoints:**
  1. ยึดหลัก **Mitigate First, Root-Cause Later** และอธิบายได้ว่าทำไม Rollback ปลอดภัยกว่าเขียน Hotfix สดๆ
  2. เรียงลำดับเครื่องมือดับไฟจากไวสุดและเสี่ยงน้อยสุดได้ (Kill Switch → Rollback → Shed Load/Scale → Hotfix)
  3. จำเรื่องการสื่อสารในทีม (กำหนดคนคุมเหตุ + อัปเดตสถานะ) และเก็บหลักฐานก่อนทำลาย State
  4. เข้าใจข้อควรระวังเมื่อต้อง Rollback Release ที่มี Database Migration ปนอยู่

---

## 5. `p08-memory-leaks-cpu-slow-queries` — จับอาการ Memory Leak, CPU 100% และ Slow Query บนระบบจริง
- **Short Title:** `Profiling Bottlenecks` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** C
- **English Title:** Diagnosing Production Bottlenecks: Memory Leaks, CPU Flame Graphs & Slow Queries
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าเซิร์ฟเวอร์ค่อยๆ ช้าลงแล้วดับ หรือ CPU พุ่ง 100% จะแยกยังไงว่าพังที่ Memory, CPU หรือ DB?"* → คำตอบผิวๆ ตอบว่า *"รีสตาร์ตเครื่องหรือเพิ่มสเปก"* โดยดูลายเซ็นกราฟไม่ออก
- **ภาพในหัวที่ต้องได้:** คอขวด 3 แบบทิ้ง **ลายเซ็นบนกราฟ** ต่างกันชัด:
  - **Memory Leak:** กราฟ RAM ไต่ขึ้นเป็นขั้นบันไดไม่ยอมลงหลัง GC จนโดน OOM Kill → ถ่าย **Heap Snapshot 2 จังหวะห่างกัน** แล้วเทียบ Diff ดูว่า Object ชนิดไหนโตไม่หยุด
  - **CPU Spike 100%:** Event Loop Lag พุ่ง / แอปนิ่งแม้ทราฟฟิกปกติ → เปิด **CPU Flame Graph** (แท่งกว้างสุด = กินเวลามากสุด เช่น ReDoS Regex, Infinite Loop, JSON Parse ยักษ์)
  - **Slow Query / DB Bottleneck:** App CPU ต่ำแต่ Latency พุ่ง + Connection Pool เต็ม → เปิด **Slow Query Log** แล้วเอาไปรัน `EXPLAIN ANALYZE`
- **Skill Map:** Prerequisites: `p01-garbage-collection`, `p06-query-plans-explain`, `p08-three-pillars-observability` · Related: `p06-n-plus-one-and-pooling`
- **ไอเดีย Bespoke Lab:** **3-Symptom Diagnostic Monitor** — หน้าปัด 4 กราฟ (`App CPU`, `App RAM`, `DB Pool`, `Latency`) สุ่มอาการพัง 3 เคสจริง แล้วเปิดเครื่องมือวิเคราะห์ตรงจุด (Heap Snapshot Diff / Interactive Flame Graph / Slow Query Plan) เพื่อชี้บรรทัดโค้ดต้นเหตุ
- **ไอเดีย Branching Scenario:** App CPU แค่ 12%, RAM 30% แต่ API ทุกตัวช้าเกิน 10 วิและเริ่ม 504 — ให้ตัด App CPU ออกทันทีแล้วพุ่งเป้าไปที่ I/O, DB Lock หรือ Connection Pool
- **มุมมองยุค Agentic AI:** Regex ที่ AI เขียนบางตัวมีช่องโหว่ Catastrophic Backtracking (ReDoS) ที่ทำให้ CPU พุ่ง 100% ทันทีเมื่อเจอข้อความยาวๆ — อ่าน Flame Graph เป็นจะชี้เจอใน 10 วินาที
- **Rubric Checkpoints:**
  1. อ่านลายเซ็นกราฟ Memory Leak (ไต่ขึ้นไม่ลงหลัง GC) และวิธีใช้ 2-Point Heap Snapshot Diff ได้
  2. อธิบายวิธีอ่าน **CPU Flame Graph** (ความกว้างของแท่ง = สัดส่วนเวลาบน CPU) ได้
  3. แยก App CPU-bound ออกจาก DB/I/O-bound จากกราฟได้ (App CPU ต่ำแต่ Latency สูง + Pool เต็ม)
  4. จำได้ว่าต้องเก็บ Snapshot/Profile *ก่อน* รีสตาร์ตเครื่อง ไม่งั้นหลักฐานหายเกลี้ยง

---

## 6. `p08-flaky-and-heisenbugs` — รับมือบั๊กผีหลอก: ทำไมเครื่องเราไม่พัง แต่ Production พัง
- **Short Title:** `Flaky & Race Bugs` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** C
- **English Title:** Hunting Flaky Bugs, Race Conditions & Environment Drift
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เคยเจอบั๊กที่รันบนเครื่องตัวเองไม่พัง แต่ขึ้น Production แล้วพังไหม? มีวิธีไล่จับยังไง?"* → คำตอบผิวๆ ตอบแค่ *"ใส่ Log แล้วรันซ้ำไปเรื่อยๆ"* โดยไม่รู้จัก 5 ตัวแปรซ่อนเร้นที่เป็นต้นเหตุ
- **ภาพในหัวที่ต้องได้:** ไม่มีบั๊กไหนเกิดจากผีหลอก ทุกตัวล้วนมี **ตัวแปรซ่อนเร้น (Hidden Inputs)** 5 กลุ่ม: (1) **Concurrency & Timing** (Production มีคนใช้พร้อมกัน) (2) **Data Scale & Weird Data** (`null`, UTF-8 ภาษาไทย/Emoji, Float, แสนแถว) (3) **Time & Timezone** (`UTC` vs `+07:00`, เที่ยงคืน, ปีอธิกสุรทิน) (4) **Environment / OS Drift** (Linux case-sensitive vs Windows/macOS, Env var ต่างกัน) (5) **Shared State / Cache** (Request เก่าทิ้งขยะไว้) — วิธีจับคือ **ล็อกตัวแปรซ่อนเร้นให้คงที่** (ฉีด Clock/Seed, รัน Concurrent Stress Test) เพื่อทำให้พังซ้ำได้ 100% ก่อนแก้
- **Skill Map:** Prerequisites: `p01-concurrency-race-conditions`, `p01-data-representation-utf8-floats`, `p06-locks-deadlocks-concurrency`, `p08-systematic-bug-triage` · Related: `p05-client-vs-server-state`, `p09-testing-strategy-pyramid`
- **ไอเดีย Bespoke Lab:** **Production Reality Diff Lab** — โค้ด 4 ชิ้นที่ขึ้นเขียว "Pass on Local!" ให้ผู้ใช้เปิดสวิตช์จำลองโลก Production (`สลับเป็น UTC`, `ยิงพร้อมกัน 20 คน`, `Linux Case-Sensitive FS`, `ใส่สระไทย/Emoji/null`) ดูบั๊กซ่อนเร้นโผล่สีแดงพร้อมวิธีทำ Deterministic Reproduction
- **ไอเดีย Branching Scenario:** ฟีเจอร์รับคูปองรายวันรันถูกบนเครื่อง Dev ทั้งบ่าย แต่ขึ้น Prod ลูกค้ากดตอน 00:30 น. เวลาไทยแล้วขึ้นว่าหมดเขตตั้งแต่เมื่อวาน — ให้จับตัวการ Timezone Drift (`UTC` vs `+07:00`) และแก้มาตรฐาน (เก็บ UTC เสมอ แปลงตาม Timezone ผู้ใช้ชัดเจนตอนคำนวณขอบวัน)
- **มุมมองยุค Agentic AI:** Test ที่ AI เจนมักเป็น Flaky Test (พึ่ง `new Date()`, `Math.random()`, `sleep(100ms)` หรือไม่เคลียร์ State) รู้จัก 5 ตัวการนี้ช่วยให้รีวิวเทสได้เฉียบขึ้นมาก
- **Rubric Checkpoints:**
  1. ระบุ 5 สาเหตุหลักของ "Works on my machine" ได้ (Concurrency, Data/Scale, Time/Timezone, Env/OS Drift, Shared State)
  2. อธิบายวิธีทำให้บั๊กผีหลอก Reproduce ซ้ำได้ 100% (ฉีด Clock/Seed, Concurrent Stress Test, จำลองข้อมูลจริง)
  3. อธิบายวิธีจัดการ Timezone ที่ถูกต้อง (เก็บ Timestamp เป็น UTC / ISO-8601 เสมอ)
  4. ไม่ปล่อยผ่าน Flaky Test ด้วยคำว่า "รันใหม่ก็เขียวแล้ว" เพราะมันมักซ่อน Race Bug จริงไว้

---

## 7. `p08-rca-and-blameless-postmortem` — เขียน RCA และ Blameless Post-mortem ให้บั๊กเดิมไม่กลับมาอีก
- **Short Title:** `RCA & Post-Mortems` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** C
- **English Title:** Root Cause Analysis, Causal Fault Trees & Blameless Post-Mortems
- **กับดักตอนสัมภาษณ์:** โดนถาม *"หลังแก้บั๊กใหญ่บน Production จบแล้ว คุณทำอะไรต่อ?"* → คำตอบผิวๆ ตอบแค่ *"ปิด Ticket แล้วเตือนทีมให้ระวังขึ้น"* ซึ่งรับประกันได้เลยว่าอีก 3 เดือนบั๊กเดิมจะกลับมาพังซ้ำ!
- **ภาพในหัวที่ต้องได้:** ความผิดพลาดของคน (**Human Error**) ไม่ใช่ต้นตอ แต่มันคือ **สัญญาณว่าระบบยังไม่มีรั้วป้องกันความเผลอ** วัฒนธรรม **Blameless Post-mortem** จึงไม่หาแพะมาด่า (ทำให้ทุกคนกล้าเล่าความจริงโดยไม่กลัวโดนโทษ เพื่อเอาเวลาไปแก้ที่ระบบแทนการโทษคน) และแทนที่จะมองหาต้นตอแค่จุดเดียว เรามองเป็น **Contributing Factors / Fault Tree** เพื่อออก **Action Items เชิงระบบ** เช่น เพิ่ม Regression Test, Alert ก่อนเต็ม 80%, Dry-Run Guard หรือ Schema Check ใน CI
- **Skill Map:** Prerequisites: `p08-incident-response-mitigation` · Related: `p12-deterministic-guardrails`
- **ไอเดีย Bespoke Lab:** **Interactive Causal Fault Tree (AND/OR Gate Simulator)** — จำลองเหตุ *"สคริปต์ลบข้อมูลรันผิด Environment"* แสดงกราฟปัจจัยร่วมแบบ Logic Gate (`เครื่อง Dev ต่อ Prod ได้` **AND** `ไม่มี Dry-Run` **AND** `Credential มีสิทธิ์ DELETE`) ให้ผู้ใช้คลิก "ใส่มาตรการป้องกัน" ทีละจุดเพื่อพิสูจน์เชิงเหตุผลว่า **การเตือนคนให้ระวังไม่ได้ตัดวงจรพัง แต่การถอดสิทธิ์/แยก Env ตัดเส้นทางพังขาดจริง!** *(ไม่ซ้ำกับ BranchingSimulator และมีกลไกตรรกะจริง)*
- **ไอเดีย Branching Scenario:** ทีมกำลังสรุปเหตุเว็บล่ม 40 นาทีเพราะลืมใส่ Index บนตารางใหม่ — ให้คัดเลือก Action Items เชิงระบบที่กันซ้ำได้จริง (Automated `EXPLAIN` check / Staging realistic data / Slow Query Alert) แทนคำสัญญาเลื่อนลอย
- **มุมมองยุค Agentic AI:** แม้ในเคสที่ "AI เขียนโค้ดพังแล้วหลุดขึ้น Prod" แทนที่จะบ่นว่า "AI พลาด" ให้ถามแบบ Blameless ว่า **"เราขาด Test, Type Check หรือ Review Checklist ตัวไหนที่ปล่อยให้โค้ดนี้ผ่าน CI มาได้?"**
- **Rubric Checkpoints:**
  1. อธิบายเหตุผลของ **Blameless Culture** (ทุกคนกล้าเล่าความจริงโดยไม่กลัวโดนหาแพะ เพื่อเอาเวลาไปแก้ที่ระบบแทนการโทษคน)
  2. ใช้การไล่ต้นตอเชิงระบบ (5 Whys / Contributing Factors Fault Tree) แทนการหยุดแค่ "คนกดผิด" ได้
  3. ระบุองค์ประกอบหลักของ Post-mortem ได้ (Impact, Timeline, Contributing Factors, What Went Well/Wrong, Systemic Action Items)
  4. แยก Action Item ที่อ่อนแอ ("จะระวังมากขึ้น") ออกจาก Systemic Fix ที่กันซ้ำได้จริง (Test, Alert, Guardrail, Automation)
