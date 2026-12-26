# Pillar 01 — OS, Memory & Runtime Internals (`os-runtime`)

> **ทำไมเสานี้สำคัญ:** โค้ดทุกบรรทัดที่เราเขียนสุดท้ายต้องลงไปรันบน CPU และหน่วยความจำจริง ถ้าไม่เห็นภาพ Stack, Heap, ข้อมูลไบนารี/UTF-8, Thread และ Event Loop เวลาเจอแอปค้าง ทศนิยมเพี้ยน แรมบวม หรือ Race Condition เราจะเดาแบบตาบอดทันที

**จำนวนบท:** 8 บท (`v1 Core` 5 บท · `v2 Expansion` 3 บท) · **Layer:** Foundations · **สีประจำเสา:** Flow Blue (`flow`)

---

## 1. `p01-memory-stack-heap` — Stack กับ Heap ต่างกันยังไง และหน่วยความจำทำงานยังไง
- **Short Title:** `Stack vs Heap` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Memory Model: Stack vs Heap, Call by Sharing & Escape Analysis
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Stack กับ Heap ต่างกันยังไง?"* → คำตอบผิวๆ มักท่องแค่ *"Stack เก็บ primitive, Heap เก็บ object"* แต่อธิบายไม่ได้ว่าทำไม Stack ถึงไวกว่า ทำไมส่ง Object เข้าฟังก์ชันแล้วแก้ค่าข้างในกระทบตัวนอกแต่ตั้งค่า parameter ใหม่ (`obj = {}`) กลับไม่กระทบตัวนอก
- **ภาพในหัวที่ต้องได้:** Stack คือชั้นวางจานที่เรียงตามลำดับการเรียกฟังก์ชัน พอฟังก์ชันจบก็เลื่อน Pointer คืนพื้นที่ทันทีเลยไวมาก ส่วน Heap คือพื้นที่เก็บข้อมูลที่ขนาดไม่แน่นอนหรืออายุยาวกว่าฟังก์ชันนั้น (ใน Go/JVM/Rust คอมไพเลอร์ทำ **Escape Analysis** เก็บ Object ที่ไม่หลุดออกนอกฟังก์ชันไว้บน Stack ได้ด้วย และใน JS/Python primitive ที่ถูก Closure จับไว้จะถูกย้ายไป Heap!) ส่วนภาษาส่วนใหญ่ส่ง Object ด้วย **Call by Sharing (Copy Reference by Value)**: แก้ฟิลด์ข้างในกระทบของชิ้นเดียวกัน แต่เปลี่ยนตัวแปร parameter ไปชี้ก้อนใหม่ไม่กระทบตัวแปรนอกฟังก์ชัน
- **Skill Map:** Prerequisites: `[]` · Related: `p02-arrays-linked-lists-cache`
- **ไอเดีย Bespoke Lab:** **Live Memory Split-Screen** — ด้านซ้ายเป็น Pseudocode (เรียกฟังก์ชันซ้อน, แก้ property ใน Object, Reassign parameter `user = newUser`, ปุ่มกดแกล้งทำ Infinite Recursion) ด้านขวาแบ่ง `Call Stack` กับ `Heap` กดสเต็ปทีละบรรทัดเห็น Stack Frame ซ้อนขึ้น เส้น Pointer โยงไป Heap และเห็นชัดจังหวะ Reassign เปลี่ยนแค่ป้ายบน Stack ของฟังก์ชันลูก!
- **ไอเดีย Branching Scenario:** เจอบั๊กข้อมูลในหน้าแก้ไขโปรไฟล์เปลี่ยนเองโดยที่ยังไม่ได้กดบันทึกทั้งที่คัดลอก Object มาแล้ว — ให้ไล่แยก Shallow Copy vs Deep Copy และ Shared Reference
- **มุมมองยุค Agentic AI:** AI ชอบเขียนโค้ดที่เข้าไปแก้ค่าใน Object เดิมตรงๆ (Mutate) หรือสร้าง Recursion ลึกๆ บนข้อมูลใหญ่โดยไม่เช็กความลึกของ Stack ทำให้เทสเล็กผ่านแต่พังตอนข้อมูลจริง
- **Rubric Checkpoints:**
  1. แยกโครงสร้างและวงจรชีวิตของ Stack Frame กับ Heap Allocation ได้ (พร้อมโน้ตเรื่อง Escape Analysis / Closure)
  2. อธิบายเหตุผลที่ Stack เร็วกว่า (Pointer เลื่อนตรงๆ vs Heap ต้องจองและเก็บกวาดพื้นที่)
  3. อธิบาย **Call by Sharing (Copy Reference by Value)** — ทำไมแก้ property กระทบตัวนอกแต่ reassign ไม่กระทบ
  4. แยกสาเหตุของ Stack Overflow กับ Out-of-Memory (OOM) ได้ชัด

---

## 2. `p01-data-representation-utf8-floats` — ทำไม 0.1 + 0.2 !== 0.3, UTF-8 ภาษาไทย และ 64-bit ID
- **Short Title:** `Floats, UTF-8 & IDs` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Data Representation: IEEE 754 Floats, UTF-8 & 64-bit JSON IDs
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำไมในฐานข้อมูลและโค้ดห้ามเก็บจำนวนเงินเป็น Float?"* หรือ *"ทำไม Emoji กับสระภาษาไทยนับความยาวตัวอักษรแล้วเพี้ยน?"* → คำตอบผิวๆ ตอบแค่ *"มันปัดเศษแปลกๆ"* แต่อธิบายเลขฐานสอง IEEE 754, UTF-8 Code Points vs Grapheme Clusters และขีดจำกัด 53-bit ของ JSON Number ไม่ได้
- **ภาพในหัวที่ต้องได้:** คอมพิวเตอร์เก็บทุกอย่างเป็นบิต 0 กับ 1 ซึ่งมีกับดักใหญ่ 3 เรื่องที่พังบน Production จริงบ่อยมาก:
  1. **IEEE 754 Floating-Point:** `0.1` ในฐานสองเป็นทศนิยมไม่รู้จบ (`0.000110011...`) เหมือน `1/3` ในฐานสิบ พอเอามาบวกกัน `0.1 + 0.2` เลยได้ `0.30000000000000004` — **เงินจึงต้องเก็บเป็นจำนวนเต็มหน่วยสตางค์ (Integer Cents/Satang) หรือชนิด `DECIMAL/NUMERIC` เสมอ**
  2. **UTF-8, Code Points & Grapheme Clusters:** คำไทยอย่าง `"ก้"` มี 2 Code Points (`ก` + `้`) และ Emoji ครอบครัวอาจมีถึง 7 Code Points — การตัดสตริงด้วย `.slice(0, 10)` ดิบๆ อาจผ่ากลางสระหรือผ่ากลาง Emoji จนได้ตัวอักษรพัง! (และใน MySQL ต้องใช้ `utf8mb4` ไม่ใช่ `utf8` 3-byte เก่า)
  3. **JSON & 53-bit Precision:** JSON ส่งตัวเลขแบบ 64-bit Float ที่แม่นยำสูงสุดแค่ `2^53 - 1` (`Number.MAX_SAFE_INTEGER`) ถ้าหลังบ้านส่ง 64-bit Snowflake ID เป็นตัวเลขดิบ ฝั่ง JS จะปัดเลขท้ายทิ้งจน ID 2 คนซ้ำกัน → **ต้องส่ง ID 64-bit เป็น String ใน JSON!**
- **Skill Map:** Prerequisites: `[]` · Related: `p08-flaky-and-heisenbugs`, `p06-db-paradigms-storage`
- **ไอเดีย Bespoke Lab:** **Bit-Level X-Ray (Float / UTF-8 / 64-bit JSON)** — 3 แท็บกดลองสด: (1) พิมพ์ราคาสินค้าแล้วดูบิต Sign/Exponent/Mantissa ของ IEEE 754 เทียบยอดรวม 1,000 บิลระหว่าง `float` (เงินหายไปหลายสตางค์!) กับ `integer satang` (2) พิมพ์คำไทยมีสระซ้อนและ Emoji (`น้ำใจ 👨‍👩‍👧‍👦`) เห็นความต่างของ `Bytes` vs `UTF-16 length` vs `Grapheme Clusters` พร้อมกดลองตัดข้อความให้พัง (3) พิมพ์ 64-bit ID แล้วเห็นเลขท้ายถูกปัดเพี้ยนตอนแกะ JSON Number
- **ไอเดีย Branching Scenario:** ระบบบัญชีแจ้งว่ายอดรวมใบเสร็จปลายวันขาดไป 0.03 บาท และ ID ใบสั่งซื้อจากระบบคู่ค้าลงท้ายด้วยเลข `00` เหมือนกันหมดทุกใบ — ให้จับต้นตอ Float Precision กับ 64-bit JSON Number truncation
- **มุมมองยุค Agentic AI:** AI ชอบตั้งคอลัมน์ราคาเป็น `FLOAT/DOUBLE`, ชอบใช้ `.length` / `.slice()` ตัดข้อความไทยตรงๆ และชอบส่ง `BIGINT` ออก JSON เป็น Number โดยไม่แปลงเป็น String
- **Rubric Checkpoints:**
  1. อธิบายเหตุผลที่ `0.1 + 0.2 !== 0.3` (เลขฐานสองเก็บ `1/10` แบบไม่รู้จบใน IEEE 754) และวิธีเก็บเงินที่ถูกต้อง (Integer Minor Units หรือ `DECIMAL`)
  2. แยกความต่างของ Byte (UTF-8), Code Point และ Grapheme Cluster (โดยเฉพาะสระ/วรรณยุกต์ไทยและ Emoji) ได้
  3. อธิบายกับดัก `2^53 - 1` (`Number.MAX_SAFE_INTEGER`) เมื่อส่ง 64-bit ID ผ่าน JSON และวิธีแก้ (Serialize เป็น String)
  4. รู้จักความต่างของ `utf8mb4` กับ `utf8` เก่าเวลาเก็บ Emoji ในฐานข้อมูล

---

## 3. `p01-process-vs-thread` — Process กับ Thread ต่างกันตรงไหน และ OS สลับงานยังไง
- **Short Title:** `Process vs Thread` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** C
- **English Title:** Processes, Threads & OS Context Switching
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Process กับ Thread ต่างกันยังไง?"* → คำตอบผิวๆ ท่องแค่ *"Process หนักกว่า Thread"* แต่ไม่รู้ว่าอะไรที่มัน **แชร์กัน** อะไรที่ **แยกกัน** และทำไมเปิด Thread เยอะเกินไปเครื่องกลับช้าลง
- **ภาพในหัวที่ต้องได้:** Process เหมือน "บ้านคนละหลัง" มีรั้วกั้นพื้นที่ Memory แยกขาดจากกัน พังหลังหนึ่งไม่พาลไปพังอีกหลัง แต่จะส่งข้อมูลคุยกันต้องผ่านท่อ (IPC) ส่วน Thread เหมือน "คนหลายคนที่อยู่ในบ้านหลังเดียวกัน" แชร์ Heap ร่วมกันเลยคุยกันไวมาก แต่แต่ละคนมี Stack และ Registers ส่วนตัว และถ้ามี Thread แย่ง CPU เยอะเกินไป OS จะเสียเวลาไปกับการสลับคนเข้าออก (**Context Switch**) มากกว่าทำงานจริง
- **Skill Map:** Prerequisites: `p01-memory-stack-heap` · Related: `p11-linux-processes-signals-ports`, `p11-vm-vs-containers-docker`
- **ไอเดีย Bespoke Lab:** **CPU Core & Context Switch Simulator** — แสดง CPU 2 Core กับจำนวน Thread ที่ปรับด้วย Slider (`1` → `32 Threads`) เห็น OS Scheduler แบ่ง Time Slice สลับงานบน Timeline พร้อมเกจวัด % เวลาที่ทำ "งานจริง" เทียบกับ % เวลาที่เสียฟรีไปกับการสลับบริบท (Context Switch) คู่กับผัง Memory ของ 2 Processes vs 2 Threads
- **ไอเดีย Branching Scenario:** ทีมอยากเร่งความเร็วสคริปต์ประมวลผลรูปภาพเลยเพิ่ม Worker Thread จาก 4 เป็น 200 ตัวบนเครื่อง 4-Core แล้วเครื่องกลับอืดกว่าเดิม — ให้แยกงาน CPU-bound กับ I/O-bound และปรับจำนวน Worker ให้เหมาะ
- **มุมมองยุค Agentic AI:** เวลาสั่ง AI ให้ "ทำให้เร็วขึ้นด้วย Parallel" AI มักเปิด Concurrency แบบไม่จำกัดจนเกิด Thread Exhaustion หรือ Context-Switch Thrashing
- **Rubric Checkpoints:**
  1. แยกได้ชัดว่า Process แยก Memory Space ส่วน Thread แชร์ Heap แต่แยก Stack/Registers
  2. อธิบายข้อดี-ข้อเสียเรื่อง Isolation (พัง 1 Process vs 1 Thread) และความเร็วในการสื่อสาร
  3. อธิบายกลไก Context Switching และสาเหตุที่เพิ่ม Thread เกินพอดีแล้วเครื่องช้าลง
  4. แยกงาน CPU-bound กับ I/O-bound เพื่อตั้งขนาด Worker Pool ได้

---

## 4. `p01-concurrency-race-conditions` — Concurrency และ Race Condition เมื่อหลายงานแย่งแก้ข้อมูล
- **Short Title:** `Concurrency & Races` · **Tier:** `v1` (Phase 1 ★) · **Lab Archetype:** C
- **English Title:** Concurrency vs Parallelism & Race Conditions
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Concurrency กับ Parallelism ต่างกันยังไง และ Race Condition เกิดได้ยังไง?"* → คำตอบผิวๆ มักคิดว่าเป็นคำเดียวกัน และนึกว่าโค้ดสั้นๆ อย่าง `if (balance >= 800) balance -= 800` จะทำงานรวดเดียวจบไม่มีใครมาแทรกกลางทาง
- **ภาพในหัวที่ต้องได้:** **Concurrency** คือการสลับจัดการหลายงานในช่วงเวลาเดียวกัน (เกิดได้แม้มี CPU แกนเดียว) ส่วน **Parallelism** คือการรันหลายงานพร้อมกันเป๊ะๆ บนหลายแกน CPU และความอันตรายของ **Race Condition** คือคำสั่งที่เราคิดว่าเป็น 1 ก้าว จริงๆ ข้างในแตกเป็น 3 ก้าว (`Read → Check → Write`) ถ้าสองงานสลับจังหวะมาแทรกกันกลางทาง เงินในบัญชีจะถูกถอนเกินวงเงินหรือยอดขายเกินสต็อกได้ทันที
- **Skill Map:** Prerequisites: `p01-process-vs-thread` · Related: `p06-acid-isolation-levels`, `p07-api-design-idempotency`, `p08-flaky-and-heisenbugs`, `p12-auditing-ai-generated-code`
- **ไอเดีย Bespoke Lab:** **The Double-Spend Timeline Stepper (Phase 1 Flagship!)** — จำลองยอดเงินเริ่มต้น `1,000 บาท` มี Request ถอน `800 บาท` วิ่งเข้ามาพร้อมกัน 2 รอบ (`Req A` และ `Req B`) ให้ผู้ใช้ลากเลื่อนจังหวะ `Read`, `Check`, `Write` บนแกนเวลาได้เอง เห็นทันทีว่าตารางเวลาไหนรอดและตารางเวลาไหนที่ทั้งคู่เช็กผ่านจนถอนออกไป `1,600 บาท` พร้อมปุ่มสลับเปิด **`Atomic Compare-and-Swap / Lock`** เพื่อพิสูจน์ว่ากันได้ทุกตารางเวลา!
- **ไอเดีย Branching Scenario:** ระบบขายตั๋วคอนเสิร์ตมี 100 ใบ แต่หลังเปิดขาย 10 วินาทีมีคำสั่งซื้อสำเร็จ 104 ใบทั้งที่มี `if (stock > 0)` ดักไว้แล้ว — ให้ไล่หา Check-Then-Act Race Condition และเลือกวิธีแก้ที่ถูกชั้น
- **มุมมองยุค Agentic AI:** แพตเทิร์น `Check-Then-Act` (`find → check → update`) เป็นบั๊กอันดับต้นๆ ที่ AI เขียนบ่อยที่สุดเพราะมันดูถูกต้อง 100% เมื่ออ่านทีละบรรทัดแบบเส้นตรง
- **Rubric Checkpoints:**
  1. แยก Concurrency (จัดการหลายงานสลับกัน) กับ Parallelism (รันพร้อมกันจริงบนหลาย Core) ได้ชัด
  2. อธิบายวงจร `Read → Check → Write` ที่ทำให้เกิด Lost Update / Check-Then-Act ได้
  3. อธิบายได้ว่าทำไมบั๊ก Race Condition ถึงเกิดบ้างไม่เกิดบ้าง (ขึ้นกับจังหวะ Scheduling)
  4. เสนอทางป้องกันระดับพื้นฐานได้ (Atomic Operation, Locking หรือลดการแชร์ Mutable State)

---

## 5. `p01-event-loop-vs-thread-pool` — Event Loop กับ Thread Pool รับ Request เยอะๆ ต่างกันยังไง
- **Short Title:** `Event Loop vs Pool` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** B
- **English Title:** Concurrency Models: Event Loop vs Thread Pool
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Single-threaded Event Loop รองรับผู้ใช้หลายพันคนพร้อมกันได้ยังไง?"* → คำตอบผิวๆ ตอบวนๆ ว่า *"มันทำงานแบบ Async"* แต่อธิบายไม่ได้ว่าใครเป็นคนไปรอ I/O แทน และทำไมถ้ามีงานคำนวณ CPU หนักๆ โผล่มาแค่ 1 ตัว เว็บทั้งระบบถึงค้างหมด
- **ภาพในหัวที่ต้องได้:** **Thread Pool** เหมือนร้านอาหารที่มีพนักงานเสิร์ฟ 50 คน รับลูกค้าโต๊ะละคน ถ้าโต๊ะไหนรอนาน พนักงานคนนั้นก็ยืนรออยู่เฉยๆ (กินแรมต่อ Thread) ส่วน **Event Loop** เหมือนบาริสต้ามือไวคนเดียวที่รับออเดอร์แล้วโยนใบสั่งเข้าครัว (OS I/O Multiplexing) ทันที ไม่ยืนรอ พอครัวเสร็จค่อยกดกริ่งเรียกมาเสิร์ฟ — เลยรับ Connection ได้เยอะด้วยแรมน้อยนิด **แต่ถ้าลูกค้าคนไหนชวนบาริสต้าคิดเลขหนักๆ 5 วินาที (CPU-bound) คิวทั้งร้านจะหยุดนิ่งทันที**
- **Skill Map:** Prerequisites: `p01-process-vs-thread` · Related: `p05-browser-event-loop-microtasks`, `p07-load-balancing-scaling`
- **ไอเดีย Bespoke Lab:** **Restaurant Counter Simulator (Event Loop vs Thread Pool)** — วาง 2 โมเดลคู่กัน ยิง I/O Request เข้ามาพร้อมกัน แล้วกดปุ่ม **Fault Injector: "ยิงงานคำนวณ CPU หนัก 1 ชิ้น"** เห็นฝั่ง Event Loop คิวแดงค้างทั้งแผง ขณะที่ฝั่ง Thread Pool ยังมี Thread อื่นรับงานต่อได้
- **ไอเดีย Branching Scenario:** API ฝั่ง Event Loop ตอบช้าทุก Endpoint พร้อมกันทุกครั้งที่มีแอดมินกด Export ไฟล์ PDF ใหญ่ๆ — ให้เลือกแก้ด้วยการแยก Worker Thread หรือโยนไป Background Queue
- **มุมมองยุค Agentic AI:** AI ชอบเขียนโค้ดแกะ JSON ก้อนยักษ์, รัน Regex หนักๆ หรือคำนวณ Crypto แบบ synchronous ตรงกลาง Handler ของ Event Loop โดยไม่เตือนว่ามันบล็อกคนอื่นทั้งระบบ
- **Rubric Checkpoints:**
  1. เทียบการจัดการ Connection ระหว่าง Thread Pool กับ Event Loop ได้เห็นภาพ
  2. อธิบายได้ว่าทำไม Event Loop ถึงรับ I/O พร้อมกันได้จำนวนมากแม้มี Main Thread เดียว
  3. ชี้จุดอ่อนร้ายแรงของ Event Loop (CPU-bound บล็อกคิวทั้งหมด) และทางแก้ (Worker Thread / Background Queue)
  4. เลือกโมเดลให้เหมาะกับลักษณะ Workload ได้

---

## 6. `p01-garbage-collection` — Garbage Collection เก็บขยะยังไง และทำไมยัง Leak ได้
- **Short Title:** `Garbage Collection` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Garbage Collection Strategies & Why Memory Leaks Still Happen
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ภาษาที่มี GC ยังเกิด Memory Leak ได้ไหม?"* → คำตอบผิวๆ มักตอบ *"ไม่น่าจะได้ เพราะ GC เก็บให้อัตโนมัติ"* หรือตอบได้แต่ยกตัวอย่างกลไกที่ทำให้ GC เก็บไม่ได้ไม่ออก
- **ภาพในหัวที่ต้องได้:** GC ไม่ได้เดาใจเราว่าของชิ้นไหนจะไม่ใช้แล้ว แต่มันดูตามกลไกของแต่ละ Runtime: บางภาษาใช้ **Reference Counting** (นับว่ามีคนชี้กี่เส้น — ไวแต่แพ้ Circular Reference เช่น Python/Swift จึงต้องมีตัวจับวงรอบเสริม) และส่วนใหญ่ใช้ **Tracing / Mark-and-Sweep** (ไล่จาก GC Roots ว่ายังโยงถึงไหม) พร้อมต่อยอดเป็น **Generational GC** (ของใหม่มักตายไว เก็บแยกโซน) และ **Concurrent Marking** เพื่อลดช่วงชะงัก (**Stop-the-World Pause**) — แต่ถ้าเราลืมถอด Listener หรือยัดของเข้า Cache แบบไม่จำกัดขนาด เส้นโยงจาก Root ยังอยู่ GC เลยไม่กล้าลบ แรมจึงบวมไม่หยุด
- **Skill Map:** Prerequisites: `p01-memory-stack-heap` · Related: `p08-memory-leaks-cpu-slow-queries`, `p11-linux-processes-signals-ports`
- **ไอเดีย Bespoke Lab:** **Mark-and-Sweep & RefCount Cycle Lab** — โชว์กราฟ Object ใน Heap 2 โหมด: (1) Mark-and-Sweep กดลืมถอด Listener สร้าง Leak แล้วกด `Run GC` ดูเฟส Mark สีเขียวและ Sweep กวาดก้อนหลุดออกพร้อมเกจ Pause (2) Reference Counting ลองผูก Object A ↔ B เป็นวงกลมให้เห็นว่า RefCount = 1 ค้างไม่ยอมเป็น 0 แม้ไม่มีใครอ้างถึงจาก Root แล้ว!
- **ไอเดีย Branching Scenario:** เซิร์ฟเวอร์ทำงานปกติตอนเช้า แต่ทุกๆ 6 ชั่วโมงแรมจะเต็มแล้วโดนรีสตาร์ต — ให้เลือกวิธีเก็บหลักฐาน (เทียบ Heap Snapshot 2 จังหวะ) แทนการรีบเพิ่ม RAM หนีปัญหา
- **มุมมองยุค Agentic AI:** AI ชอบสร้าง in-memory `Map` ไว้แคชข้อมูลโดยไม่กำหนด TTL หรือ Max Size และมักลืมคืนค่า/ถอด Listener ซึ่งเป็นต้นตอ Memory Leak ยอดฮิต
- **Rubric Checkpoints:**
  1. อธิบายหลัก Reachability (GC Roots → Mark → Sweep) และความต่างกับ Reference Counting (+ ปัญหา Circular Reference) ได้
  2. ยกตัวอย่างสาเหตุที่ภาษาที่มี GC ยังเกิด Memory Leak ได้อย่างน้อย 2 แบบ (Unbounded Cache, Detached Listeners/Closures)
  3. อธิบายข้อเสียของ GC Pause (อาการแอปชะงักชั่วคราวแบบ Stop-the-World) และแนวคิด Generational/Concurrent GC ที่ช่วยลด Pause
  4. แยกกราฟแรมปกติ (Sawtooth) ออกจาก Memory Leak (ไต่ขึ้นไม่ลงหลัง GC) ได้

---

## 7. `p01-locks-mutex-deadlock` — Lock, Mutex และ Deadlock ในระดับ Thread ป้องกันยังไง
- **Short Title:** `Locks & Deadlocks` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** C
- **English Title:** Synchronization Primitives: Mutexes, Semaphores & Thread Deadlocks
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Mutex กับ Semaphore ต่างกันยังไง และ Deadlock ในระดับ Thread ป้องกันยังไง?"* → คำตอบผิวๆ ตอบแค่ *"มันรอซึ่งกันและกัน"* แต่ไม่รู้จักเงื่อนไขการเกิดและวิธีลดขนาด Critical Section
- **ภาพในหัวที่ต้องได้:** **Mutex** เหมือนกุญแจห้องน้ำที่มีดอกเดียว ใครถืออยู่คนอื่นต้องรอ ส่วน **Semaphore** เหมือนบัตรคิวที่มีจำกัด N ใบ (เช่น คุมให้เข้าใช้ Connection หรือ GPU พร้อมกันได้ไม่เกิน 4 งาน) และ **Deadlock** เกิดขึ้นเมื่อ Thread 1 ถือกุญแจ A แล้วรอกุญแจ B พร้อมกับที่ Thread 2 ถือกุญแจ B แล้วรอกุญแจ A — ทางรอดในโค้ดจริงคือ **บังคับลำดับการล็อก (Lock Ordering)**, ทำ Critical Section ให้สั้นที่สุด (อย่าถือ Lock ระหว่างรอ Network!) และตั้ง Lock Timeout *(ส่วน Deadlock ระดับ Database Row Lock เจาะลึกต่อใน `p06-locks-deadlocks-concurrency`)*
- **Skill Map:** Prerequisites: `p01-concurrency-race-conditions` · Related: `p06-locks-deadlocks-concurrency`, `p08-flaky-and-heisenbugs`
- **ไอเดีย Bespoke Lab:** **Multi-Thread Resource & Semaphore Contention Lab** — แสดง 2 Threads แย่งถือ 2 ทรัพยากรใน Memory (`CacheMutex` กับ `LoggerMutex`) กดสเต็ปจนเกิดวงจรล็อกตาย Circular Wait แล้วกดสลับเปิด **"Enforce Lock Ordering"** + โหมด 2 ทดลอง **Counting Semaphore** คุมโควตา 3 ช่องพร้อมกันเทียบกับกรณีถือ Mutex ยาวเกินจำเป็นจนเกิด Contention
- **ไอเดีย Branching Scenario:** Worker หลาย Thread เริ่มค้างสนิทหลังเพิ่ม Log ภายในส่วนที่ถือ Cache Lock อยู่ — ให้วิเคราะห์ Circular Lock ระหว่าง CacheLock กับ LogBufferLock แล้วแก้ด้วย Lock Ordering หรือดึงการเขียน Log ออกนอก Critical Section
- **มุมมองยุค Agentic AI:** เวลาขอให้ AI ใส่ Lock แก้ Race Condition AI มักใส่ Lock คลุมทั้งฟังก์ชันรวมถึงช่วงเรียก I/O ทำให้ Throughput ร่วงหนัก หรือล็อกหลายตัวสลับลำดับกันจนเกิด Deadlock ใหม่
- **Rubric Checkpoints:**
  1. แยก Mutex (สิทธิ์ถือคนเดียว) กับ Semaphore (จำกัดจำนวน N งานพร้อมกัน) ได้
  2. อธิบาย 4 เงื่อนไขของ Deadlock ด้วยภาษาคน (เน้นจุดที่เราตัดวงจรได้จริงคือ Circular Wait)
  3. อธิบายวิธีป้องกันจริง: Lock Ordering, Lock Timeout และทำ Critical Section ให้แคบที่สุด
  4. อธิบาย Trade-off ของการล็อก (ปลอดภัยขึ้นแต่เสี่ยง Lock Contention ทำให้ระบบช้าลง)

---

## 8. `p01-blocking-vs-non-blocking-io` — Blocking กับ I/O Multiplexing: ทำไม I/O มักเป็นคอขวด
- **Short Title:** `Blocking vs Non-Block` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** B
- **English Title:** Blocking I/O, I/O Multiplexing & Latency Orders of Magnitude
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Sync/Async กับ Blocking/Non-Blocking ต่างกันยังไง? ทำไมโค้ดที่เรียก API ทีละตัวถึงช้ามาก?"* → คำตอบผิวๆ ใช้คำว่า Async เหมาทุกอย่างโดยไม่เห็นสเกลความต่างของเวลา CPU vs RAM vs Disk vs Network
- **ภาพในหัวที่ต้องได้:** ถ้าเปรียบ CPU อ่าน RAM ใช้เวลา 1 วินาที การยิง Network ใน Datacenter เดียวกัน (~0.5ms) ใช้เวลาราว 1.4 ชั่วโมง ส่วนการยิงข้ามภูมิภาค (**Cross-Region ~150–200ms**) เหมือนรอถึง **2–3 สัปดาห์**! การทำ **Blocking I/O** คือยืนรอเฉยๆ จนกว่าข้อมูลจะกลับ ส่วน **I/O Multiplexing** (เช่น `epoll` บน Linux / `kqueue` บน macOS) ให้ OS เฝ้าดู Socket เป็นหมื่นตัวแล้วสะกิดเรียกเมื่อมีข้อมูลพร้อม *(โน้ตสำคัญ: POSIX file I/O ปกติไม่รองรับ `epoll` Runtime อย่าง libuv เลยยังใช้ Thread Pool ช่วยอ่านไฟล์แทน)* และในระดับแอป การยิง I/O ที่ไม่ขึ้นต่อกันแบบพร้อมกัน (Concurrent) ช่วยลดเวลาได้มหาศาลกว่าการรอต่อคิวทีละตัว (Waterfall)
- **Skill Map:** Prerequisites: `p01-event-loop-vs-thread-pool` · Related: `p04-request-lifecycle-e2e`, `p06-n-plus-one-and-pooling`, `p08-reading-stack-traces-waterfalls`
- **ไอเดีย Bespoke Lab:** **Human-Scale Latency Ruler & Waterfall vs Concurrent Lab** — ส่วนแรกเป็นไม้บรรทัดเทียบสเกลเวลาจริง (`L1 Cache → RAM → NVMe SSD → Same-DC Network → Cross-Region Network`) ส่วนที่สองสลับโค้ดยิง 1 DB + 2 External APIs แบบ `Sequential Waterfall` vs `Concurrent Gather (Bounded)` ดูเวลา Total Latency ลดลงทันที
- **ไอเดีย Branching Scenario:** หน้า Dashboard โหลดช้า 2.8 วิ เพราะยิง Query 4 ตัวเรียงคิวทีละตัว — ให้วิเคราะห์จังหวะเปลี่ยนเป็นยิงพร้อมกัน พร้อมคุมเพดาน Concurrency ไม่ให้ซัด DB Connection Pool เต็ม
- **มุมมองยุค Agentic AI:** AI มักเขียนลูป `for ... await fetch()` ทีละตัวเพราะสั้นและอ่านง่าย ทำให้ Latency ทบกันฟรีๆ เมื่อจำนวนรายการเยอะขึ้น
- **Rubric Checkpoints:**
  1. เห็นภาพสเกลความต่างของความเร็วระหว่าง CPU/RAM, SSD, Same-DC และ Cross-Region Network
  2. แยก Blocking I/O กับ I/O Multiplexing (`epoll`/`kqueue`) ได้ (พร้อมรู้ว่า file I/O มักต้องพึ่ง Thread Pool หรือ `io_uring`)
  3. จับอาการ I/O Waterfall และใช้ Concurrent Execution พร้อม Concurrency Limit เพื่อไม่ให้ถล่มปลายทางได้
  4. เข้าใจว่าการลด I/O Round-trip มักเห็นผลเรื่องความเร็วมากกว่าการจูนโค้ด CPU เล็กๆ น้อยๆ
