# Pillar 06 — Databases & Storage Engine Internals (`databases-storage`)

> **ทำไมเสานี้สำคัญ:** นี่คือเสาที่แยก Junior ออกจาก Mid-Level ได้ชัดที่สุดในห้องสัมภาษณ์ เพราะแอปเกือบทุกตัวคอขวดที่ฐานข้อมูล ถ้าคุณเข้าใจตั้งแต่ SQL Semantics, B+Tree, กฎ ESR vs ERS, วิธีอ่าน `EXPLAIN`, MVCC จริงของ Postgres/MySQL, N+1, Connection Pool ไปจนถึง Zero-Downtime Migration และ Replication Lag คุณจะตอบคำถามฐานข้อมูลได้ลึกและมั่นใจแบบคนละชั้นเลย

**จำนวนบท:** 11 บท (`v1 Core` 6 บท · `v2 Expansion` 5 บท) · **Layer:** Web & Storage Core · **สีประจำเสา:** Hit Emerald (`hit`)

---

## 1. `p06-db-paradigms-storage` — Relational, Document, Key-Value และ Columnar เลือกยังไง
- **Short Title:** `DB Paradigms` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Database Paradigms: Relational, Document, Key-Value & Columnar
- **กับดักตอนสัมภาษณ์:** โดนถาม *"SQL กับ NoSQL ต่างกันยังไง เลือกยังไง?"* → คำตอบผิวๆ ตอบแค่ *"SQL มี Schema ชัดเจน NoSQL ไม่มี Schema และ Scale ดีกว่า"* ซึ่งเป็นความเชื่อเก่าและผิวเผินมาก
- **ภาพในหัวที่ต้องได้:** ความต่างที่แท้จริงอยู่ที่ **Access Pattern และวิธีวางข้อมูลบนดิสก์**:
  - **Relational (Row-Oriented):** เก็บทีละแถวแยกตารางเชื่อมด้วย Foreign Key เด่นเรื่อง ACID, Join หลายมุมมอง และการอัปเดตข้อมูลที่แชร์หลายที่
  - **Document:** รวมข้อมูลที่อ่านพร้อมกันบ่อยๆ เป็นก้อนเดียว (Aggregate/JSON) ลดการ Join แต่ถ้าทำซ้ำหลายที่เวลาแก้ต้องตามอัปเดตทุกจุด
  - **Key-Value:** หยิบด้วย Key เดียวไวสุด (`O(1)`) เหมาะกับ Cache/Session
  - **Columnar:** เก็บเรียงตามคอลัมน์ ทำให้คำนวณ SUM/AVG ข้ามร้อยล้านแถว (OLAP) เร็วมากโดยไม่ต้องอ่านคอลัมน์ที่ไม่เกี่ยว
- **Skill Map:** Prerequisites: `p02-hash-tables-collisions`, `p02-trees-bst-btree-trie` · Related: `p07-caching-strategies-pitfalls`
- **ไอเดีย Bespoke Lab:** **Disk Layout X-Ray (Row vs Document vs Columnar)** — แสดงข้อมูลคำสั่งซื้อชุดเดียวกันวางบน Disk Block 3 แบบ กดรัน 2 งาน: (1) เปิดดูใบสั่งซื้อ #1042 พร้อมรายการสินค้า (2) หายอดขายรวมทั้งปี — เห็นจำนวน Disk Blocks ที่ต้องอ่านต่างกันชัด
- **ไอเดีย Branching Scenario:** ระบบมี 3 ส่วน: ยอดเงินบัญชีลูกค้า, แค็ตตาล็อกสินค้าสเปกต่างกันทุกหมวด, และ Log วิเคราะห์ย้อนหลัง 1 ปี — ให้เลือก Database Paradigm ให้ตรงงานพร้อมบอก Trade-off
- **มุมมองยุค Agentic AI:** AI ชอบเชียร์ Document DB สำหรับทุกงานโดยอ้างว่า "ยืดหยุ่นดี" ทั้งที่ข้อมูลมีความสัมพันธ์ Many-to-Many และต้องการ Transaction เข้มงวด
- **Rubric Checkpoints:**
  1. เทียบ 4 Paradigms ด้วย **Access Pattern และ Disk Layout** ไม่ใช่แค่มี/ไม่มี Schema
  2. บอกจุดแข็ง-จุดอ่อนของ Relational vs Document ได้
  3. อธิบายได้ว่าทำไม Columnar DB เหมาะกับ OLAP (Analytics) แต่ไม่เหมาะกับ OLTP (อัปเดตทีละแถว)
  4. เลือกฐานข้อมูลตาม Query Pattern และระดับ Consistency ที่ต้องการได้

---

## 2. `p06-sql-semantics-joins-windows` — SQL Query Semantics: ลำดับรัน, กับดัก JOIN/NULL และ Windows
- **Short Title:** `SQL Joins & Windows` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** A
- **English Title:** SQL Execution Order, JOIN/NULL Pitfalls & Window Functions
- **กับดักตอนสัมภาษณ์:** โดนถามโจทย์ SQL ยอดฮิต *"หาผู้ใช้ที่ยังไม่เคยสั่งซื้อ"* หรือ *"หา Top 3 ออเดอร์ล่าสุดของลูกค้าแต่ละคน"* → คำตอบผิวๆ (โดยเฉพาะคนที่โตมากับ ORM/AI) มักเผลอเอาเงื่อนไขของตารางขวาไปใส่ใน `WHERE` จน `LEFT JOIN` กลายเป็น `INNER JOIN`, โดนกับดัก `NOT IN (NULL)` คืน 0 แถว, และไม่รู้จัก Window Functions (`ROW_NUMBER()`, `PARTITION BY`)
- **ภาพในหัวที่ต้องได้:** ลำดับที่เราพิมพ์ SQL (`SELECT → FROM → WHERE`) **ไม่ตรงกับลำดับที่ฐานข้อมูลรันจริง (`FROM/JOIN → WHERE → GROUP BY → HAVING → Window → SELECT → ORDER BY → LIMIT`)**! พอเข้าใจลำดับนี้จะเก็ตทันที 3 เรื่อง:
  1. **กับดัก `LEFT JOIN`:** กรองตารางขวาใน `ON` = คงแถวฝั่งซ้ายไว้เป็น `NULL` · กรองใน `WHERE` = ตัดแถว `NULL` ทิ้งจนกลายเป็น `INNER JOIN`!
  2. **3-Valued Logic ของ `NULL`:** `NULL = NULL` ได้ `UNKNOWN` (ไม่ใช่ True!) → `WHERE id NOT IN (SELECT user_id ...)` ถ้ามี `NULL` โผล่มาแค่ตัวเดียวผลลัพธ์จะว่างเปล่าทั้งตาราง! ใช้ `NOT EXISTS` หรือ `IS NULL` ปลอดภัยกว่ามาก
  3. **Window Functions (`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`):** คำนวณจัดอันดับ/ยอดสะสมข้ามกลุ่มได้โดย **ไม่ยุบแถวทิ้งเหมือน `GROUP BY`** — แก้โจทย์ Top-N per group ได้ใน Query เดียว!
- **Skill Map:** Prerequisites: `p06-db-paradigms-storage` · Related: `p06-query-plans-explain`
- **ไอเดีย Bespoke Lab:** **SQL Execution Pipeline & NULL Trap Visualizer** — แสดง 2 ตาราง (`Users` + `Orders` ที่มี `NULL` ซ่อนอยู่) กดสเต็ปทีละขั้นของ Pipeline (`FROM → JOIN → WHERE → GROUP BY → Window → SELECT`) พร้อมสวิตช์ย้ายเงื่อนไข `orders.status = 'paid'` ระหว่าง **`ON`** กับ **`WHERE`** เห็นแถวลูกค้าที่ยังไม่ซื้อหายวับต่อหน้าต่อตา! + โหมดลอง `NOT IN` vs `NOT EXISTS` และ `ROW_NUMBER()`
- **ไอเดีย Branching Scenario:** รายงานลูกค้าที่ยังไม่เคยสั่งซื้อของปีนี้คืนค่าเป็น 0 คนทั้งที่รู้ว่ามีลูกค้าใหม่เพิ่งสมัครเพียบ — ให้แกะ Query ที่ใช้ `LEFT JOIN ... WHERE o.year = 2026` และ `NOT IN (subquery)` จนจับตัวการทั้งสองได้
- **มุมมองยุค Agentic AI:** ORM และ SQL ที่ AI เจนให้มักพลาดเรื่อง `LEFT JOIN` เงื่อนไขใน `WHERE` และ `NOT IN` ที่มีค่า `NULL` แถมเวลาเจอโจทย์ Top-N per group AI ชอบเขียน Correlated Subquery ช้าๆ แทน Window Function
- **Rubric Checkpoints:**
  1. ไล่ลำดับการรันจริงของ SQL ได้ (`FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT/Window → ORDER BY → LIMIT`)
  2. อธิบายความต่างของการใส่เงื่อนไขใน `ON` vs `WHERE` บน `LEFT JOIN` ได้ชัด
  3. อธิบาย 3-Valued Logic ของ `NULL` และกับดัก `NOT IN (NULL)` พร้อมวิธีแก้ (`NOT EXISTS` / `IS NULL`) ได้
  4. ใช้ Window Functions (`ROW_NUMBER`, `RANK`, `SUM() OVER`) แก้โจทย์ Top-N per group / Running Total ได้

---

## 3. `p06-indexing-deep-dive` — Database Indexing: B+Tree, Compound ESR vs ERS และ Trade-off
- **Short Title:** `Indexing & B+Tree` · **Tier:** `v1` (Phase 1 ★) · **Lab Archetype:** A
- **English Title:** Database Indexing Deep Dive: B+Tree, Compound ESR vs ERS, Covering & Write Cost
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำ Index ยังไง? ใส่แล้วเร็วขึ้นเพราะอะไร? แล้วทำไมไม่ใส่ทุกฟิลด์?"* → คำตอบผิวๆ ตอบแค่ *"ก็เพิ่ม Index ในฟิลด์ที่ค้นหาบ่อย"* แต่ไม่รู้ว่า B+Tree วิ่งหายังไง, ลำดับคอลัมน์ใน Compound Index สำคัญยังไง (**Left-Prefix และ ESR vs ERS Trade-off**), ทำไม `status` (Low Cardinality) ไม่คุ้มทำ Single Index, และต้นทุนฝั่ง Write/RAM คืออะไร
- **ภาพในหัวที่ต้องได้:** *(ใส่ Mini-Recap B+Tree 2 ย่อหน้าในบทนี้เพื่อให้ยืนเดี่ยวได้ตั้งแต่ Phase 1!)* Index ใน Relational/Document DB ส่วนใหญ่คือ **B+Tree** (Internal Node เก็บเฉพาะ Key เพื่อเพิ่ม Fan-out ลดความสูงเหลือ 3–4 ชั้น ส่วน Leaf Node เก็บ Pointer และเชื่อมกันเป็น Linked List ทำให้ Range Scan วิ่งต่อกันได้เลย) แทนที่จะไล่เปิดทุกแถว (`Seq Scan / COLLSCAN`) มันโดดลงต้นไม้ (`Tree Traversal 3–4 Hops`) แล้วกวาดเฉพาะ Leaf ที่ตรงเงื่อนไข (`Leaf Scan`) ก่อนวิ่งไปหยิบแถวเต็ม (`Heap Fetch` ใน Postgres หรือ Secondary→PK Lookup ใน InnoDB Clustered Index) — แต่ถ้าทุกฟิลด์อยู่ใน Index หมดแล้วก็ข้ามขั้น Fetch ได้เลย (**Covering Index**)!
  - **Compound Index — ESR vs ERS อย่างตรงไปตรงมา (ห้ามท่องเป็นกฎตายตัว!):**
    - **กฎ ESR (Equality → Sort → Range)** (โด่งดังจาก MongoDB เพื่อเลี่ยง in-memory sort limit): ชนะเมื่อ **Range กว้างมาก + มี `LIMIT`** (เช่น ดึง 20 ออเดอร์ล่าสุดในรอบ 1 ปี — วิ่งเรียงตาม Sort เจอครบ 20 แถวก็หยุดเลย!)
    - **ลำดับ ERS (Equality → Range → Sort):** ชนะเมื่อ **Range แคบมาก (High Selectivity)** (เช่น กรองช่วง 1 ชั่วโมงเหลือแค่ 30 แถว — อ่าน 30 แถวแล้ว Sort ใน RAM เสร็จใน < 0.1ms เร็วกว่า ESR ที่ต้องไล่สแกนเป็นหมื่นแถวเพื่อกรองเวลา!)
  - **Trade-off:** ทุก `INSERT/UPDATE/DELETE` ต้องมาอัปเดต Index ทุกต้น + กินพื้นที่ RAM (Working Set)
- **Skill Map:** Prerequisites: `p02-trees-bst-btree-trie`, `p06-db-paradigms-storage` · Related: `p08-memory-leaks-cpu-slow-queries`
- **ไอเดีย Bespoke Lab:** **B+Tree Index & ESR vs ERS Trade-off Lab (Phase 1 Flagship!)** — ตาราง `orders` ปรับขนาด `1,000 → 100,000` แถว กับ Query ที่มี High-Cardinality Equality + Range + Sort + `LIMIT`: `WHERE user_id = 42 AND created_at >= ... ORDER BY total DESC LIMIT 20` ให้สลับทั้ง Index (`No Index`, `Wrong Prefix`, `ESR (user_id, total, created_at)`, `ERS (user_id, created_at, total)`, `Covering Index`) **และปรับ Slider ความกว้างของ Range (แคบ 1% vs กว้าง 80%)** — เห็นตัวเลข `Tree Hops + Leaf Rows Scanned + Heap Fetches + Sort Cost` เปลี่ยนสดๆ จนเห็นกับตาว่าตอน Range แคบ **ERS ชนะ** แต่ตอน Range กว้าง + `LIMIT 20` **ESR ชนะ**! พร้อมปุ่ม **`Simulate 1,000 INSERTs`** เมื่อมี Index 1 ต้น vs 8 ต้นดู `Write Cost` พุ่งขึ้นจริง!
- **ไอเดีย Branching Scenario:** API หน้าประวัติคำสั่งซื้อช้าขึ้นเรื่อยๆ — พาเลือกสร้าง Compound Index ที่เหมาะกับ Selectivity จริง และรับมือคำถาม Follow-up เรื่อง Low Cardinality (`is_active`), การใส่ฟังก์ชันครอบคอลัมน์ (`LOWER(email)`) ที่ทำให้ Index พัง และ Clustered vs Heap lookup
- **มุมมองยุค Agentic AI:** AI ชอบสั่งสร้าง Single-Field Index แยก 4 ตัวแทน Compound Index 1 ตัวที่เข้ากับ Query จริง หรือเขียน `WHERE YEAR(created_at) = 2026` จนฐานข้อมูลหยิบ Index ไปใช้ไม่ได้
- **Rubric Checkpoints:**
  1. อธิบายโครงสร้าง **B+Tree** (Tree Traversal Hops + Linked Leaf Scan) และความต่างของ `Fetch` vs **Covering Index** (พร้อมโน้ต InnoDB Clustered vs Postgres Heap) ได้
  2. อธิบาย Compound Index, กฎ Left-Prefix และ **Trade-off ระหว่าง ESR กับ ERS** ตาม Selectivity ของ Range และ `LIMIT` ได้อย่างแม่นยำ
  3. อธิบาย Selectivity/Cardinality และเคสที่ Index ใช้งานไม่ได้ (`LOWER(col)`, `LIKE '%abc'`, Type Mismatch)
  4. อธิบาย Trade-off ฝั่ง Write Penalty + RAM Working Set และยืนยันผลจริงด้วย `EXPLAIN` ได้

---

## 4. `p06-query-plans-explain` — อ่าน Query Plan (EXPLAIN) ให้เป็น: จับ Full Scan และ Sort
- **Short Title:** `Reading EXPLAIN` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Reading Query Execution Plans (`EXPLAIN` / `EXPLAIN ANALYZE`)
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ใส่ Index ไปแล้ว จะรู้ได้ยังไงว่าฐานข้อมูลหยิบ Index ไปใช้จริงไหม?"* → คำตอบผิวๆ ตอบแค่ *"ลองยิง API จับเวลาดู"* ซึ่งหลอกตาได้ง่ายเพราะ Buffer Cache หรือข้อมูลเทสที่น้อยเกินไป
- **ภาพในหัวที่ต้องได้:** Query Planner เลือกแผนอ่านข้อมูลเองจากสถิติตาราง (บางทีมี Index แต่มันเลือกไม่ใช้เพราะตารางเล็กหรือเงื่อนไขตรงเกือบทั้งตาราง) วิธีดูความจริงคือรัน `EXPLAIN ANALYZE` (SQL — ระวังรันจริงถ้าเป็น `DELETE/UPDATE` ให้หุ้ม `BEGIN ... ROLLBACK`!) หรือ `.explain("executionStats")` (MongoDB) แล้วจับตา 4 สัญญาณ: (1) `Seq Scan / COLLSCAN` บนตารางใหญ่ (2) อัตราส่วน **`Examined : Returned`** สูงผิดปกติ (3) `Sort / Filesort / Temp Disk` (4) Estimated Rows เพี้ยนจาก Actual Rows มาก (สถิติตารางเก่าต้อง `ANALYZE`)
- **Skill Map:** Prerequisites: `p06-indexing-deep-dive` · Related: `p08-memory-leaks-cpu-slow-queries`
- **ไอเดีย Bespoke Lab:** **Query Plan Detective** — แสดงผล `EXPLAIN` (สลับดูได้ทั้งสไตล์ Postgres Plan Tree และ MongoDB `executionStats`) คลิกแต่ละโหนดเพื่อถอดรหัส + ลองกดแก้ Query/Index ทีละอย่าง ดูแผนเปลี่ยนจากสีแดง (`Seq Scan + Sort`, `100,000 : 12`) เป็นสีเขียว (`Index Only Scan`, `12 : 12`)
- **ไอเดีย Branching Scenario:** ใส่ Index ในคอลัมน์ `email` แล้วแต่ยังทำ Full Scan — ให้แกะ `EXPLAIN` หาสาเหตุ (Type Mismatch ส่งเลขไปเทียบ String, ใส่ฟังก์ชันครอบฟิลด์, หรือสถิติตารางเก่า)
- **มุมมองยุค Agentic AI:** ORM Query ที่ AI เจน (Nested Include/Populate หรือ Dynamic Filter) มักสร้าง SQL ที่ดูสั้นแต่เบื้องหลังทำ Full Scan + Temp Sort — การจับเข้า `EXPLAIN` คือวิธีตรวจข้อสอบ AI ที่ตรงที่สุด
- **Rubric Checkpoints:**
  1. แยก `EXPLAIN` (แผนคาดการณ์) กับ `EXPLAIN ANALYZE` (รันจริง — ระวัง Side Effects กับ `UPDATE/DELETE`) ได้
  2. อ่าน Scan Types ได้ (`Seq/COLLSCAN` vs `Index Scan` vs `Index-Only/Covered`)
  3. ใช้อัตราส่วน `Examined vs Returned` และอาการ `Sort / Temp Disk` วินิจฉัยคอขวดได้
  4. อธิบายได้ว่าทำไมบางครั้งมี Index อยู่แต่ Query Planner จงใจเลือก Full Scan

---

## 5. `p06-acid-isolation-levels` — ACID, MVCC และ Isolation Levels: ป้องกันข้อมูลเพี้ยน
- **Short Title:** `ACID & Isolation` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** C
- **English Title:** ACID Transactions, MVCC Snapshot Isolation & Real DB Behavior
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ACID และ Isolation Level ต่างกันยังไง?"* → คำตอบผิวๆ ท่องตาราง ANSI SQL-92 แบบเหมารวม โดยไม่รู้ว่าพฤติกรรมจริงของ **PostgreSQL** กับ **MySQL InnoDB** ไม่ตรงกับตารางตำราปี 1992!
- **ภาพในหัวที่ต้องได้:** Transaction มัดหลายคำสั่งเป็นแพ็กเกจเดียว (`Commit` ทั้งหมดหรือ `Rollback` ทั้งหมด) โดยฐานข้อมูลยุคใหม่ใช้ **MVCC (เก็บหลายเวอร์ชันของแถว)** เพื่อให้ *คนอ่านไม่บล็อกคนเขียน และคนเขียนไม่บล็อกคนอ่าน (แต่คนเขียนยังบล็อกคนเขียนแถวเดียวกัน!)* และความจริงของแต่ละระบบที่ต้องรู้ให้เป๊ะ:
  - **PostgreSQL (Default = `Read Committed`):** `Read Uncommitted` ทำงานเหมือน `Read Committed` (ไม่เกิด Dirty Read); **`Repeatable Read` ใช้ Snapshot Isolation ซึ่งกันได้ทั้ง Phantom Read และ Lost Update** (โยน Serialization Error) **แต่ยังเกิด `Write Skew` ได้** (เช่น หมอเวร 2 คนเช็กว่ามีหมออยู่ 2 คนเลยกดออกเวรพร้อมกันทั้งคู่!) → ต้องใช้ **`Serializable` (SSI)** หรือ Locking เพื่อกัน Write Skew
  - **MySQL InnoDB (Default = `Repeatable Read`):** plain `SELECT` เห็น Snapshot คงที่ แต่ **`SELECT` ธรรมดา → `UPDATE` ยังเกิด Lost Update ได้** ถ้าไม่ใช้ `FOR UPDATE` หรือ Atomic Conditional Update!
  - **กฎทอง:** ห้ามเปิด Transaction ค้างไว้ระหว่างยิง External HTTP API!
- **Skill Map:** Prerequisites: `p01-concurrency-race-conditions`, `p06-db-paradigms-storage` · Related: `p07-api-design-idempotency`
- **ไอเดีย Bespoke Lab:** **MVCC Timeline Lab (Postgres vs MySQL Engine Switch!)** — แสดง `Tx A` กับ `Tx B` วิ่งคู่ขนานพร้อมเวอร์ชันแถว MVCC ให้เลือกสลับทั้ง **Engine (`ANSI Textbook`, `PostgreSQL`, `MySQL InnoDB`)** และ **Isolation Level** แล้วรัน 4 เคสจริง (`Dirty Read`, `Non-Repeatable Read`, `Lost Update`, **`Write Skew: หมอเวร 2 คน`**) เห็นชัดความต่างระหว่างตำรากับโลกจริง!
- **ไอเดีย Branching Scenario:** ระบบจัดตารางเวรมีเงื่อนไขต้องมีเจ้าหน้าที่อย่างน้อย 1 คนเสมอ แต่สองคนกดออกเวรพร้อมกันที่ `Repeatable Read` แล้วผ่านทั้งคู่จนไม่มีใครเข้าเวร — ให้วินิจฉัย **Write Skew** และเลือกแก้ด้วย `Serializable` หรือ `SELECT ... FOR UPDATE`
- **มุมมองยุค Agentic AI:** AI ชอบเขียนโค้ดหักสต็อก + สร้างออเดอร์แยก Query กันโดยไม่หุ้ม Transaction หรือหุ้ม Transaction แล้วเผลอยิง External Payment API ค้างอยู่ข้างในจนถือ Connection และ Lock นานเกินไป
- **Rubric Checkpoints:**
  1. อธิบาย A-C-I-D ด้วยเคสโอนเงิน/สต็อก และอธิบายหลัก MVCC (คนอ่าน-คนเขียนไม่บล็อกกัน แต่คนเขียน-คนเขียนแถวเดียวกันยังชนกัน) ได้
  2. แยกความต่างระหว่าง ANSI SQL-92 กับพฤติกรรมจริงของ PostgreSQL และ MySQL InnoDB ได้
  3. อธิบาย **Write Skew** และเหตุผลที่แม้ `Repeatable Read` (Snapshot Isolation) ยังต้องการ `Serializable` หรือ Explicit Lock
  4. จำกฎทองได้: อย่าถือ DB Transaction ค้างระหว่างรอ External Network / API Call

---

## 6. `p06-n-plus-one-and-pooling` — N+1 Query และ Connection Pooling: สองคอขวดยอดฮิตฝั่ง DB
- **Short Title:** `N+1 & Conn Pooling` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Production DB Bottlenecks: N+1 Queries & Connection Pooling
- **กับดักตอนสัมภาษณ์:** โดนถาม *"N+1 Query คืออะไร?"* หรือ *"ทำไมตั้ง DB Connection Pool ไว้ 500 ถึงอาจทำให้ DB ช้ากว่าตั้งไว้ 20?"* → คำตอบผิวๆ ไม่รู้ว่า ORM แอบยิง Query ในลูปได้ยังไง และนึกว่าเพิ่มขนาด Pool เยอะๆ จะยิ่งรับโหลดได้เยอะขึ้น
- **ภาพในหัวที่ต้องได้:**
  1. **N+1 Query:** ยิง 1 Query ดึง 100 โพสต์ แล้ววนลูปยิงอีก 100 Query ดึงชื่อผู้เขียน (101 Network Round-trips!) — แก้ด้วย `JOIN`, `WHERE id IN (...)` Batching หรือ DataLoader
  2. **Connection Pooling:** การเปิด TCP+TLS+Auth หา DB ใหม่ทุก Request แพงมาก เราจึงเปิด **Connection Pool (ชุด Connection กองกลางที่เปิดรอไว้ให้ยืมใช้)** — แต่ขนาด Pool ห้ามใหญ่เกินกำลัง CPU/Disk ของ DB (สูตรเริ่มต้นมักอยู่แถว `จำนวน CPU Cores × 2` ถึงหลักสิบ ไม่ใช่ 500!) เพราะถ้า 500 Queries รันชนกันพร้อมกัน DB จะจมอยู่กับการสลับ Context Switch และถ้ามี Slow Query 1 ตัวถือ Connection ค้างไว้นาน Pool จะถูกยืมจนเกลี้ยงทำ Request อื่นรอจน Timeout หมด!
- **Skill Map:** Prerequisites: `p06-query-plans-explain` · Related: `p08-memory-leaks-cpu-slow-queries`, `p12-auditing-ai-generated-code`
- **ไอเดีย Bespoke Lab:** **N+1 Waterfall & Connection Pool Tank** — โหมด 1: เลื่อนจำนวนโพสต์ `5 → 200` เห็นแถบ Query แดงไหลเป็นน้ำตก 201 เส้น กดสวิตช์ `JOIN / Batch IN` ยุบเหลือ 2 เส้นทันที โหมด 2: ปรับขนาด Pool (`10` vs `200`) และกด **Fault Injector: "Slow Query ค้าง 5 วิ"** เห็น Connection ใน Pool ถูกยึดจน Request ดีๆ ต้องต่อคิว Timeout และเห็น DB CPU Thrashing เมื่อตั้ง Pool ใหญ่เกินกำลังเครื่อง
- **ไอเดีย Branching Scenario:** App Server มี 10 เครื่อง แต่ละเครื่องตั้ง Pool ไว้ 50 (รวม 500 Connections) พอทราฟฟิกพุ่ง DB ขึ้น `too many connections` — ให้คำนวณงบ Connection รวมทั้งคลัสเตอร์และใช้ External Pooler (เช่น PgBouncer Transaction Pooling)
- **มุมมองยุค Agentic AI:** โค้ด ORM ที่ AI เขียน (โดยเฉพาะ Lazy Loading ในลูป) มักซ่อน N+1 ไว้แนบเนียนที่สุด — ต้องเปิด Query Count Logger ใน Dev เสมอ
- **Rubric Checkpoints:**
  1. อธิบายอาการ N+1 Query, สาเหตุใน ORM และวิธีแก้ (`JOIN` / `IN` Batch / Eager Loading) ได้
  2. อธิบายเหตุผลที่ต้องใช้ Connection Pool (ลดต้นทุน TCP/Auth handshake และคุมโหลดไม่ให้ DB พัง)
  3. อธิบายได้ว่าทำไมตั้ง Pool ใหญ่เกินไปกลับช้าลง (CPU Contention/Memory ต่อ Connection) และคำนวณ `จำนวน App Instances × Pool Size` ได้
  4. เชื่อมโยงผลกระทบเมื่อ Slow Query หรือลืมปิด Transaction ทำให้ Pool หมดเกลี้ยงจนเว็บค้าง

---

## 7. `p06-btree-vs-lsm-tree` — B+Tree กับ LSM-Tree และ WAL: ฐานข้อมูลเขียนลงดิสก์ยังไง
- **Short Title:** `B+Tree vs LSM & WAL` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Storage Engines: B+Tree, LSM-Tree, WAL & Key Locality
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ฐานข้อมูลเก็บข้อมูลลงดิสก์ยังไงให้ทั้งเร็วและไม่หายเวลาไฟดับ?"* → คำตอบผิวๆ นึกแค่ *"ก็เซฟลงไฟล์"* ไม่รู้จัก **WAL (Write-Ahead Log)**, **B+Tree Page Split** และ **LSM-Tree (MemTable + SSTable + Compaction)**
- **ภาพในหัวที่ต้องได้:** การเขียนสุ่มตำแหน่งบนดิสก์ช้ากว่าการเขียนต่อท้ายไฟล์มาก ฐานข้อมูลจึงพึ่ง **WAL** (จดลงสมุดต่อท้ายไฟล์ก่อนแก้โครงสร้างจริง ไฟดับก็อ่านซ้ำกู้คืนได้ครบ = **Durability**) และแยกเป็น 2 สายหลัก:
  - **B+Tree Engine (PostgreSQL, MySQL InnoDB, SQLite, MongoDB WiredTiger):** อัปเดตทับหน้า Page เดิม (In-place) เด่นเรื่อง **อ่านไวสม่ำเสมอ** (โน้ตเรื่อง Key: บนเครื่องเดียว Key แบบสุ่ม UUID v4 ทำให้เกิด Page Split บ่อยกว่า ULID/UUID v7 แต่ใน Distributed Sharded DB คีย์ที่เรียงเพิ่มอย่างเดียวอาจสร้าง **Write Hotspot** บนโหนดเดียวได้!)
  - **LSM-Tree Engine (Cassandra, RocksDB):** เขียนลง RAM (`MemTable`) → เทเป็นไฟล์เรียงลำดับลงดิสก์ (`SSTable`) → รวมไฟล์ทีหลัง (`Compaction`) + ใช้ **Bloom Filter** ช่วยอ่าน เด่นเรื่อง **เขียนรัวๆ มหาศาล (Write-Heavy)**
- **Skill Map:** Prerequisites: `p02-trees-bst-btree-trie`, `p02-lru-cache-and-bloom-filter`, `p06-db-paradigms-storage` · Related: `p06-indexing-deep-dive`
- **ไอเดีย Bespoke Lab:** **Disk Write Arena (B+Tree vs LSM-Tree + ปลั๊กหลุด!)** — ยิง `WRITE` รัวๆ เทียบ B+Tree (กระโดดหา Page + Page Split) กับ LSM-Tree (MemTable → SSTable → Compaction + Bloom Filter) พร้อมปุ่ม **Fault Injector: "ชักปลั๊กไฟดับ!"** ดู WAL เล่นซ้ำกู้ข้อมูลกลับมาครบ 100%
- **ไอเดีย Branching Scenario:** ระบบ IoT รับ Telemetry 50,000 writes/วิ แต่แทบไม่อัปเดตแถวเดิม — ให้ชั่งน้ำหนัก B+Tree กับ LSM-Tree (รวมผลกระทบ Compaction Overhead)
- **มุมมองยุค Agentic AI:** เข้าใจ WAL และ Storage Engine ทำให้อ่านคำแนะนำ Tuning จาก AI เรื่อง `fsync`, `checkpoint` และ Write Amplification ได้อย่างมีวิจารณญาณ
- **Rubric Checkpoints:**
  1. อธิบายหน้าที่ของ WAL (Write-Ahead Log) ในการรับประกัน Durability และ Crash Recovery
  2. เทียบ B+Tree (อ่านไวสม่ำเสมอ, Write มี Page Split) กับ LSM-Tree (เขียน Sequential ไวมาก, อ่านเช็กหลาย SSTable + Bloom Filter + Compaction)
  3. อธิบายบทบาทของ Buffer Pool (RAM Cache ของหน้า Page ดิสก์)
  4. อธิบาย Trade-off ของ Random UUID v4 vs Time-Ordered ULID/UUID v7 (ลด Page Split บน Single-Node vs ระวัง Write Hotspot บน Sharded DB)

---

## 8. `p06-data-modeling-normalization` — Normalization vs Denormalization: แยกหรือรวมตารางตอนไหนดี
- **Short Title:** `Data Modeling` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Data Modeling: Normalization, Denormalization & Historical Snapshots
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Normalization คืออะไร ต้องทำถึง 3NF เสมอไหม?"* → คำตอบผิวๆ ท่องนิยาม 1NF/2NF/3NF โดยไม่รู้ว่าเมื่อไหร่ควร Denormalize และแยกไม่ออกระหว่าง "Denormalize เพื่อความเร็ว" กับ "การเก็บ Historical Fact"
- **ภาพในหัวที่ต้องได้:** **Normalization** ลดการเก็บข้อมูลซ้ำเพื่อให้ข้อมูลแต่ละเรื่องมีแหล่งเก็บหลักแค่ที่เดียว (Single Source of Truth) แก้ชื่อผู้ใช้ 1 ที่ทุกตารางตรงกันหมดไม่เกิด Update Anomaly แต่แลกกับการ Join ตอนอ่าน ส่วน **Denormalization** คือการจงใจเก็บสำเนาไว้เพื่อให้อ่านไวขึ้น (แต่ต้องดูแลให้ซิงก์ตอนเขียน) — แถมบางข้อมูล **จำเป็นต้องเก็บสำเนาตามกฎธุรกิจ** เช่น **ราคาสินค้าในใบเสร็จ (`order_items.unit_price`)** ห้าม Join ไปดูราคาล่าสุดในตารางสินค้า ไม่งั้นพอร้านขึ้นราคา ใบเสร็จเก่าของลูกค้าจะเปลี่ยนยอดตาม!
- **Skill Map:** Prerequisites: `p06-db-paradigms-storage` · Related: `p07-caching-strategies-pitfalls`
- **ไอเดีย Bespoke Lab:** **Schema Ripple Simulator** — ตาราง `Orders` + `Customers` + `Products` สลับ Normalized vs Denormalized กด 2 เหตุการณ์: (1) **"ลูกค้าเปลี่ยนชื่อ"** (เห็นข้อมูลฝั่ง Denormalized เริ่มไม่ตรงกัน) (2) **"ร้านขึ้นราคาสินค้า 20%"** (เห็นฝั่งที่ Join ราคาล่าสุดทำยอดใบเสร็จเก่าเพี้ยนทั้งตาราง!)
- **ไอเดีย Branching Scenario:** หน้าฟีดโพสต์ต้องโชว์จำนวน Like ท่ามกลาง 10 ล้าน Likes — ให้เทียบ `COUNT(*)` สดทุกครั้งกับคอลัมน์ `like_count` (Denormalized Counter) พร้อมกลไกกันตัวเลขเพี้ยน
- **มุมมองยุค Agentic AI:** AI ชอบออกแบบ Schema โดยไม่แยกว่าฟิลด์ไหนคือ "Snapshot ณ เวลาซื้อ" (ที่อยู่จัดส่ง, ราคาตอนจ่าย) กับฟิลด์ไหนคือ "ข้อมูลปัจจุบัน" (ชื่อโปรไฟล์)
- **Rubric Checkpoints:**
  1. อธิบายเป้าหมายของ Normalization (ป้องกัน Insert/Update/Delete Anomaly) ด้วยภาษาเข้าใจง่าย
  2. เทียบ Trade-off ของ Normalization (เขียนสะอาด อ่านต้อง Join) กับ Denormalization (อ่านไว แต่ต้องดูแลการซิงก์ตอนเขียน)
  3. แยก "Denormalization เพื่อความเร็ว" ออกจาก "Historical Snapshot ทางธุรกิจ" ได้ชัด
  4. ยึดหลักออกแบบ Normalized ให้สะอาดก่อน แล้วค่อย Denormalize เฉพาะจุดที่วัดแล้วว่าเป็นคอขวด

---

## 9. `p06-locks-deadlocks-concurrency` — Row Locks, Optimistic vs Pessimistic และ Database Deadlock
- **Short Title:** `DB Locks & Deadlocks` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** C
- **English Title:** Database Locking: Optimistic vs Pessimistic, Atomic Updates & DB Deadlocks
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าลูกค้า 2 คนกดซื้อของชิ้นสุดท้ายพร้อมกัน จะป้องกันขายเกินสต็อกใน Database ยังไง?"* → คำตอบผิวๆ ตอบแค่ *"หุ้ม Transaction"* ซึ่งใน `Read Committed` (และ plain SELECT ของ MySQL RR) ยังเกิด Lost Update ขายเกินสต็อกได้!
- **ภาพในหัวที่ต้องได้:** 3 ท่าหลักป้องกันการเขียนทับกันใน DB:
  1. **Atomic Conditional Update (`UPDATE items SET stock = stock - 1 WHERE id = ? AND stock >= 1`):** ง่าย แรง และสั้นที่สุดสำหรับตัวนับ/ยอดเงิน!
  2. **Pessimistic Locking (`SELECT ... FOR UPDATE`):** ล็อกแถวไว้ก่อนค่อยคำนวณ — เหมาะเมื่อคนแย่งแถวเดียวกันหนัก (High Contention) เช่น Flash Sale แต่ต้องระวัง **Database Deadlock** (หาก 2 Transaction ล็อกแถว A กับ B สลับลำดับกัน DB Deadlock Detector จะสั่ง Rollback 1 ฝั่งทิ้ง → ป้องกันด้วยการเรียงลำดับ ID ก่อนล็อก!)
  3. **Optimistic Locking (`version` column + `WHERE id = ? AND version = ?`):** ไม่ล็อกก่อน แต่ตอนเซฟเช็กว่ามีใครแอบแก้ตัดหน้าไหม ถ้า `0 rows affected` ให้ Retry — เด่นมากเมื่อโอกาสชนน้อย (Low Contention) เช่น แก้เอกสาร/โปรไฟล์
- **Skill Map:** Prerequisites: `p01-locks-mutex-deadlock`, `p06-acid-isolation-levels` · Related: `p07-api-design-idempotency`, `p08-flaky-and-heisenbugs`
- **ไอเดีย Bespoke Lab:** **Flash Sale Stock Vault & DB Deadlock Detector** — ยิง 5 คำสั่งซื้อพร้อมกันใส่สินค้าเหลือ 1 ชิ้น สลับ 3 กลยุทธ์ (`Atomic Update`, `FOR UPDATE`, `Optimistic Version`) ดูแถวที่ติด Row Lock และจำนวน Retry + โหมด **DB Deadlock** (โอนเงิน A→B พร้อม B→A ใน DB) เห็น DB Deadlock Detector ยกเลิก 1 Transaction เพื่อปล่อยอีกรายเดินต่อ *(แยกชัดเจนจาก Thread Mutex Lab ใน P01)*
- **ไอเดีย Branching Scenario:** เจอ Log `ERROR: deadlock detected` บน Production เวลาโอนเงินระหว่างบัญชีคู่เดียวกันไปกลับ — ให้แก้ด้วย Lock Ordering (`ORDER BY id ASC`) และเพิ่ม Retry Handler เมื่อเป็น Deadlock Victim
- **มุมมองยุค Agentic AI:** AI เขียน `find → if (stock > 0) → update` แทบทุกครั้ง ซึ่งเป็นสูตรสำเร็จของการขายเกินสต็อกถ้าคนรีวิวไม่สั่งแก้เป็น Atomic Update หรือ Locking
- **Rubric Checkpoints:**
  1. อธิบายได้ว่าทำไมการหุ้ม Transaction เฉยๆ ยังเกิด Lost Update ได้
  2. เทียบ Atomic Conditional Update, Pessimistic (`FOR UPDATE`) และ Optimistic (`version`) ตามระดับ Contention ได้
  3. อธิบายวิธีป้องกัน Database Deadlock (เรียงลำดับ ID ก่อนล็อก, ทำ Transaction ให้สั้น) และวิธีจัดการเมื่อโดน DB เลือกเป็น Deadlock Victim (Retry)
  4. เข้าใจว่า `FOR UPDATE SKIP LOCKED` ใช้สร้างคิวงานง่ายๆ บน DB ได้โดยไม่รอซ้อนกัน

---

## 10. `p06-zero-downtime-migrations` — Safe Schema Migration (Expand & Contract) ไม่ทำเว็บล่ม
- **Short Title:** `Zero-Downtime Mig.` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** B
- **English Title:** Zero-Downtime Database Migrations: Expand & Contract Pattern
- **กับดักตอนสัมภาษณ์:** โดนถาม *"จะเปลี่ยนชื่อคอลัมน์หรือเพิ่ม Index บนตารางที่มี 10 ล้านแถวบน Production ยังไงไม่ให้เว็บล่ม?"* → คำตอบผิวๆ ตอบว่า *"รัน `ALTER TABLE RENAME COLUMN` ตอน Deploy เลย"* ซึ่งทำทั้ง Table Lock และทำให้ App เวอร์ชันเก่าที่ยังรันอยู่ระหว่าง Rolling Deploy พัง 500 ยกชุด!
- **ภาพในหัวที่ต้องได้:** ระหว่าง Rolling Deploy จะมี **โค้ดเวอร์ชันเก่า (v1) กับเวอร์ชันใหม่ (v2) รันพร้อมกันบน DB เดียวกัน** การเปลี่ยน Schema ที่ปลอดภัยจึงใช้ท่า **Expand & Contract 3 ระยะ**:
  1. **Expand:** เพิ่มคอลัมน์ใหม่แบบ `NULLABLE` (ไม่ล็อกตาราง!) + ปล่อยโค้ดที่ **เขียนคู่ (Dual-Write)** ลงทั้งคอลัมน์เก่าและใหม่ (สร้าง Index แบบ `CREATE INDEX CONCURRENTLY` ใน Postgres — **โน้ตสำคัญ: รันนอก Transaction Block เท่านั้น!**)
  2. **Backfill & Switch Read:** ทยอยเติมข้อมูลเก่าเป็น Batch โดยใส่เงื่อนไข **`WHERE new_col IS NULL`** (เพื่อไม่ให้ข้อมูลเก่าวิ่งไปทับค่าใหม่ที่ Dual-Write เพิ่งบันทึก!) แล้วปล่อยโค้ดให้อ่านจากคอลัมน์ใหม่
  3. **Contract:** เมื่อไม่มีโค้ดไหนแตะคอลัมน์เก่าแล้ว ค่อยลบคอลัมน์เก่าทิ้งใน Release ถัดไป
- **Skill Map:** Prerequisites: `p06-locks-deadlocks-concurrency` · Related: `p11-cicd-and-release-strategies`, `p08-incident-response-mitigation`
- **ไอเดีย Bespoke Lab:** **Rolling Deploy Schema Clash Simulator** — แสดง 2 App Servers (`v1`, `v2`) ต่อ DB เดียวกัน ลองกด **"สั่ง Rename/Drop คอลัมน์ตรงๆ!"** เห็น `v1` ยิง 500 แดงเถือกและ Table Lock ค้างทั้งระบบ เทียบกับกดสเต็ป **Expand → Dual-Write → Safe Backfill (`WHERE new_col IS NULL`) → Switch → Contract** ที่ 500 = 0 ตลอดทาง!
- **ไอเดีย Branching Scenario:** ต้องเปลี่ยนชื่อคอลัมน์ `full_name` เป็น `display_name` บนตาราง `users` 5 ล้านแถวโดยห้ามมี Downtime — ให้วางแผน Migration ทีละ Release พร้อมเงื่อนไข Backfill ที่ปลอดภัย
- **มุมมองยุค Agentic AI:** สคริปต์ Migration ที่ AI เจนให้มักใส่ `ALTER TABLE ... NOT NULL` หรือ `CREATE INDEX` ธรรมดาที่ล็อกตารางตรงๆ โดยไม่แยก Expand-Contract และไม่ใส่ `CONCURRENTLY`
- **Rubric Checkpoints:**
  1. อธิบาย 2 อันตรายของการแก้ Schema บน Prod (Table Lock ค้างการอ่าน/เขียน + Schema ไม่เข้ากันระหว่างโค้ด v1 กับ v2 ช่วง Deploy)
  2. เล่าขั้นตอน **Expand → Dual-Write/Backfill → Switch Read → Contract** ได้ครบ
  3. รู้ข้อควรระวังหน้างาน: Backfill แบบ Batch + `WHERE new_col IS NULL` และ `CREATE INDEX CONCURRENTLY` (รันนอก Transaction ใน Postgres)
  4. ออกแบบ Migration ให้ย้อนกลับ (Rollback) โค้ดได้โดยข้อมูลไม่พัง

---

## 11. `p06-replication-lag-consistency` — Database Replication, Replication Lag และ Read-Your-Writes
- **Short Title:** `Replication & Lag` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** Database Replication, Replication Lag & Read-Your-Own-Writes
- **กับดักตอนสัมภาษณ์:** โดนถาม *"พอแยก Read Replica ช่วยรับโหลดอ่านแล้ว ทำไมลูกค้ากดแก้โปรไฟล์เสร็จพอรีเฟรชหน้าจอกลับเห็นข้อมูลเก่าอยู่?"* → คำตอบผิวๆ มักโทษ Browser Cache โดยไม่นึกถึง **Asynchronous Replication Lag** ระหว่าง Primary กับ Replica!
- **ภาพในหัวที่ต้องได้:** เมื่อฐานข้อมูลเครื่องเดียวรับโหลดอ่านไม่ไหว เรามักเพิ่ม **Read Replicas** โดยส่งคำสั่งเขียนทั้งหมดไปที่ **Primary** แล้วให้ Primary ส่ง WAL/Binlog ตามไปอัปเดต Replica:
  - **Asynchronous Replication (นิยมสุด):** Primary ตอบกลับผู้ใช้ทันทีไม่ต้องรอ Replica → เขียนไว แต่มีช่วงเหลื่อมเวลา (**Replication Lag** ตั้งแต่ไม่กี่ ms ถึงหลายวินาทีตอนโหลดหนัก!) ทำให้ผู้ใช้เจออาการ **"เพิ่งแก้ข้อมูลแต่รีเฟรชแล้วหาย"**
  - **Synchronous Replication:** Primary รอ Replica ยืนยันก่อนตอบ → ชัวร์กว่าแต่เขียนช้าขึ้นและถ้า Replica ล่มการเขียนอาจค้าง!
  - **วิธีแก้ให้ผู้ใช้ไม่ตกใจ (Read-Your-Own-Writes Consistency):** หลังผู้ใช้เขียนข้อมูลของตัวเอง ให้อ่านจาก **Primary ชั่วคราว** (เช่น 5–10 วินาที หรือส่ง LSN/Timestamp ไปเช็ก) ส่วนข้อมูลสาธารณะที่ยอมเหลื่อมนิดหน่อยได้ (เช่น ฟีดสินค้า) ค่อยส่งไปอ่านจาก Read Replica — และรู้แนวคิด **Failover / Split-Brain** เบื้องต้นเวลา Primary ดับ
- **Skill Map:** Prerequisites: `p06-acid-isolation-levels` · Related: `p07-load-balancing-scaling`, `p07-caching-strategies-pitfalls`
- **ไอเดีย Bespoke Lab:** **Primary-Replica Lag & Read-Your-Writes Simulator** — แสดง Primary DB + 2 Read Replicas พร้อม Slider ปรับ **`Replication Lag (10ms → 3,000ms)`** กดปุ่ม **"ผู้ใช้แก้ชื่อโปรไฟล์แล้วรีเฟรชทันที!"** เห็น Read ไปโดน Replica ที่ WAL ยังวิ่งมาไม่ถึงจนโชว์ชื่อเก่า! จากนั้นกดเปิด **"Read-Your-Own-Writes (Stick to Primary for 5s)"** ดูผู้ใช้เห็นข้อมูลใหม่ทันทีขณะที่คนอื่นยังกระจายโหลดอ่านจาก Replica ได้ปกติ
- **ไอเดีย Branching Scenario:** ทีมเพิ่งเปิดใช้ Read Replica แล้วลูกค้าแจ้งว่า *"เพิ่งสร้างใบสั่งซื้อเสร็จ พอกดดูหน้ารายละเอียดขึ้น 404 Not Found พอรีเฟรชอีกรอบถึงเจอ!"* — ให้จับอาการ Replication Lag และวาง Routing Rule แยก Primary vs Replica
- **มุมมองยุค Agentic AI:** แอปต้นแบบที่ AI เขียนมักต่อ DB แค่ตัวเดียว พอโตขึ้นและทีมใส่ Read Replica ผ่าน ORM Middleware ถ้าไม่ระบุจุดที่ต้องบังคับอ่านจาก Primary (เช่น หลัง Checkout / แก้โปรไฟล์) จะเกิดบั๊ก 404 ลึกลับทันที
- **Rubric Checkpoints:**
  1. อธิบายสถาปัตยกรรม Primary → Read Replicas (ส่ง WAL/Binlog) และเหตุผลที่ใช้ช่วยกระจายโหลดฝั่ง Read ได้
  2. เทียบ Asynchronous Replication (ไวแต่มี Lag และเสี่ยงข้อมูลล่าสุดหายถ้า Primary ดับกะทันหัน) กับ Synchronous Replication (ชัวร์แต่ Latency สูงและกระทบ Availability)
  3. อธิบายปัญหา **Replication Lag** และแนวทางทำ **Read-Your-Own-Writes** (Sticky-to-Primary ช่วงสั้นๆ หลัง Write / LSN check)
  4. เข้าใจภาพรวมของ Failover และความเสี่ยงเรื่อง Split-Brain เมื่อ Primary ขาดการติดต่อ
