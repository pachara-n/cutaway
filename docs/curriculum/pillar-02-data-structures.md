# Pillar 02 — Practical Data Structures & Complexity (`data-structures`)

> **ทำไมเสานี้สำคัญ:** โครงสร้างข้อมูลไม่ใช่แค่วิชาสอบมหาลัย แต่มันคือเครื่องยนต์จริงที่ซ่อนอยู่ในทุกเครื่องมือที่เราใช้ทุกวัน — Hash Table อยู่ใน Cache/JSON, B+Tree อยู่ใน Database, Ring Buffer อยู่ใน Log/Queue, Heap อยู่ใน Job Scheduler ถ้าเข้าใจของจริงพวกนี้ คุณจะเลือกโครงสร้างได้แม่นและเดาอาการช้าของระบบออกทันที

**จำนวนบท:** 8 บท (`v1 Core` 4 บท · `v2 Expansion` 4 บท) · **Layer:** Foundations · **สีประจำเสา:** Flow Blue (`flow`)

---

## 1. `p02-big-o-intuition` — Big-O แบบเห็นภาพ: ทำไม O(n²) ถึงพังเวลาข้อมูลโต
- **Short Title:** `Big-O Intuition` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Big-O Time & Space Complexity (Upper Bound, Amortized & Trade-offs)
- **กับดักตอนสัมภาษณ์:** โดนถาม *"โค้ดนี้ Big-O เท่าไหร่?"* → คำตอบผิวๆ มักนับแค่จำนวน `for` loop โดยไม่เห็นฟังก์ชันที่แอบวนลูปข้างใน (เช่น `.includes()` ในลูป) และเข้าใจผิดว่า `Big-O` แปลว่า Worst-Case เสมอ
- **ภาพในหัวที่ต้องได้:** `Big-O` คือ **ขอบเขตบน (Upper Bound)** ของอัตราการโตของงานเมื่อข้อมูล `N` ใหญ่ขึ้น (ใช้วัดได้ทั้ง Worst-Case, Average-Case หรือ **Amortized** — ค่าเฉลี่ยต่อครั้งเมื่อคิดรวมหลายรอบ เช่น การขยาย Dynamic Array ที่นานๆ แพงทีแต่เฉลี่ยแล้วยังเป็น `O(1)`) และอาวุธสำคัญสุดในงานจริงคือ **Space-Time Trade-off** — ยอมใช้ RAM เพิ่มนิดหน่อยสร้าง Lookup Map เพื่อหั่นเวลาจาก `O(n²)` เหลือ `O(n)`
- **Skill Map:** Prerequisites: `[]` · Related: `p03-two-pointers`, `p06-indexing-deep-dive`
- **ไอเดีย Bespoke Lab:** **Growth Explosion Curve & Hidden Loop Detector** — เลื่อน Slider ขนาดข้อมูล `N` จาก `10` → `100,000` เห็นเส้นจำนวน Operations พุ่งทะลุเพดาน พร้อมโหมดเทียบโค้ดกรอง 2 ลิสต์แบบ `Nested .includes() O(n × m)` vs `Hash Set O(n + m)` โชว์ทั้งเวลาและ RAM คู่กัน
- **ไอเดีย Branching Scenario:** ฟีเจอร์จับคู่รายชื่อรันบน Staging (500 แถว) ใช้เวลา 4ms แต่ขึ้น Production (120,000 แถว) เกิด Timeout — ให้จับ Hidden `O(n²)` และประเมิน RAM ที่ใช้เพิ่มเมื่อเปลี่ยนเป็น Set
- **มุมมองยุค Agentic AI:** AI ชอบเขียนโค้ดสั้นๆ สวยๆ อย่าง `users.filter(u => bannedIds.includes(u.id))` ซึ่งแอบซ่อน `O(n × m)` ไว้เงียบๆ ถ้าไม่เปลี่ยน `bannedIds` เป็น `Set`
- **Rubric Checkpoints:**
  1. อธิบายความหมายของ Big-O ในฐานะ Upper Bound ของ Growth Rate (และแยก Worst-Case vs Average vs Amortized ได้)
  2. ไล่ลำดับความโต `O(1) < O(log n) < O(n) < O(n log n) < O(n²)` ได้แม่น
  3. จับสังเกต Hidden Loop ภายในเมธอดมาตรฐาน (`.includes`, `.indexOf`, String Concatenation ในลูป) ได้
  4. อธิบาย Space-Time Trade-off พร้อมยกตัวอย่างจริงได้

---

## 2. `p02-arrays-linked-lists-cache` — Array, Linked List และทำไม CPU Cache Locality ถึงสำคัญ
- **Short Title:** `Arrays & Cache` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Arrays, Dynamic Resizing, Linked Lists & CPU Cache Locality
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Array กับ Linked List ต่างกันยังไง?"* → คำตอบผิวๆ ท่องแค่ *"Array แทรกตรงกลาง O(n), Linked List แทรก O(1)"* แต่ไม่รู้ว่าในโลกจริง Array มักเร็วกว่า Linked List แม้ Big-O เท่ากันเพราะเรียงติดกันใน Memory
- **ภาพในหัวที่ต้องได้:** Array เก็บข้อมูล **เรียงติดกันเป็นแถวใน Memory** ทำให้ CPU ดึงทีเดียวเป็นก้อนใหญ่ (Cache Line 64 bytes) เข้า L1/L2 Cache ได้เลย (**Cache Locality**) ส่วน Linked List เก็บกระจัดกระจายคนละมุม Heap แล้วโยง Pointer หากัน ทำให้ CPU ต้องกระโดดไปหยิบจาก RAM บ่อย (Cache Miss) ยังไม่จบแค่นั้น Dynamic Array ยังมีท่าขยายขนาดทีละ 2 เท่าที่ทำให้การต่อท้ายเฉลี่ยเป็น **Amortized `O(1)`** ด้วย
- **Skill Map:** Prerequisites: `p01-memory-stack-heap`, `p02-big-o-intuition` · Related: `p03-two-pointers`, `p03-binary-search-and-answer`
- **ไอเดีย Bespoke Lab:** **Memory Strip & Cache Line Explorer** — แสดงแถบช่อง Memory จริงเทียบ Array (เรียงติดใน Cache Line เดียว) กับ Linked List (กระโดดข้ามช่อง) กด `Traverse`, `Insert Middle` และ `Append until 2x Resize` ดูตัวเลข Cache Hit/Miss และจังหวะก๊อปปี้ Array ไปบ้านใหม่
- **ไอเดีย Branching Scenario:** ทีมกำลังเลือกโครงสร้างเก็บรายการสินค้าที่วนอ่านเรียงลำดับบ่อยมากและนานๆ ทีถึงแทรกข้อมูล — ให้ตัดสินใจเลือกโครงสร้างและอธิบายเหตุผลเชิง Hardware Cache ไม่ใช่แค่ Big-O บนกระดาษ
- **มุมมองยุค Agentic AI:** เวลาถามเรื่อง Performance AI มักอ้าง Big-O เชิงทฤษฎีแล้วเชียร์ Linked List สำหรับงานที่ต้องแทรกข้อมูล โดยลืมคิดเรื่อง Memory Overhead ของ Pointer และ Cache Miss
- **Rubric Checkpoints:**
  1. เทียบการวางข้อมูลใน Memory (Contiguous vs Pointer-linked) ได้เห็นภาพ
  2. อธิบายกลไก Dynamic Array Resizing (Amortized `O(1)` vs Worst-case `O(n)`) ได้
  3. อธิบายได้ว่าทำไม CPU Cache Locality ทำให้ Array ชนะ Linked List ในงานส่วนใหญ่มากกว่าที่ Big-O บอก
  4. ระบุเคสที่ Linked List ยังมีประโยชน์จริง (เช่น ใช้คู่กับ Hash Map ทำ LRU Cache)

---

## 3. `p02-hash-tables-collisions` — Hash Table ทำงานยังไง ทำไมค้นไว O(1) และตอน Hash ชนกัน
- **Short Title:** `Hash Tables` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Hash Tables, Hash Functions, Collisions & Rehashing
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Hash Map หาข้อมูลเร็ว O(1) ได้ยังไง?"* → คำตอบผิวๆ ตอบแค่ *"มันเก็บเป็น Key-Value"* โดยอธิบายไม่ได้ว่าทำไมไม่ต้องไล่หาทีละตัว และจะเกิดอะไรขึ้นถ้า Key สองตัวได้เลขช่องเดียวกัน
- **ภาพในหัวที่ต้องได้:** ข้างในของ Hash Table คือ **Array ธรรมดา** ที่มี **Hash Function** คอยแปลง Key (เช่น `"user_42"`) เป็นเลขช่อง Index ทันที เลยโดดไปหยิบได้ใน `O(1)` แต่เพราะจำนวนช่องมีจำกัด Key ต่างกันอาจคำนวณได้ช่องเดียวกัน (**Collision**) จึงต้องมีวิธีจัดการ เช่น ต่อเป็นลิสต์ในช่องนั้น (Chaining) หรือเขยิบหาช่องว่างถัดไป (Open Addressing) และพอช่องเริ่มแน่นเกิน Load Factor ก็ต้องขยายตารางและ Rehash ใหม่ทั้งหมด
- **Skill Map:** Prerequisites: `p02-arrays-linked-lists-cache` · Related: `p03-sliding-window`, `p06-db-paradigms-storage`, `p07-caching-strategies-pitfalls`
- **ไอเดีย Bespoke Lab:** **Hash Bucket & Collision Simulator** — พิมพ์ Key เองหรือกดเติม Key รัวๆ เห็นเส้นทาง `key → Hash() → mod size → bucket[i]` ทีละขั้น สลับ `Chaining` vs `Linear Probing` และกดปุ่ม **Fault Injector: "ใช้ Hash Function ห่วยๆ ที่คืนเลขเดิมตลอด"** เพื่อดูมันช้าลงฮวบจาก `O(1)` กลายเป็น `O(n)` ต่อหน้าต่อตา พร้อมดูจังหวะ Resize & Rehash
- **ไอเดีย Branching Scenario:** API โดนยิง Request ส่ง Key หน้าตาประหลาดจำนวนมากจน CPU พุ่ง 100% (Hash Flooding) — ให้วิเคราะห์ว่าทำไม Lookup ถึงตกลงจาก `O(1)` เป็น `O(n)` และแนวทางป้องกัน (Randomized Hash Seed / Limit Input)
- **มุมมองยุค Agentic AI:** AI ชอบใช้ Object/Map โดยไม่ระวังเรื่อง Key Serialization หรือใช้ Mutable Object เป็น Key ในภาษาที่ค่า Hash เปลี่ยนเมื่อแก้ข้อมูลข้างใน ทำให้หาของที่เพิ่งใส่เข้าไปไม่เจอ
- **Rubric Checkpoints:**
  1. อธิบายขั้นตอน `Key → Hash Function → Bucket Index` ได้ชัดเจน
  2. อธิบาย Collision และอย่างน้อย 1 วิธีแก้ (Chaining หรือ Open Addressing) ได้
  3. อธิบาย Load Factor, การ Resize/Rehash และเคส Worst-Case `O(n)` ได้
  4. เข้าใจว่าทำไม Hash Table เด่นเรื่อง Exact Match (`=`) แต่ไม่เหมาะกับ Range Query (`>`, `BETWEEN`)

---

## 4. `p02-trees-bst-btree-trie` — BST, B+Tree และ Trie: ทำไม DB กับค้นหาคำใช้ต้นไม้คนละแบบ
- **Short Title:** `BST, B+Tree & Trie` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Trees in Practice: Balanced BST, B+Tree & Trie
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำไม Database ถึงใช้ B+Tree แทน Binary Search Tree (BST) ธรรมดา?"* → คำตอบผิวๆ ตอบแค่ *"มันเร็วกว่า"* โดยไม่เข้าใจความสัมพันธ์ระหว่าง **ความสูงของต้นไม้ (Fan-out)**, **ขนาด Disk Page** และ **Leaf Nodes ที่เชื่อมกันเป็น Linked List**
- **ภาพในหัวที่ต้องได้:** ต้นไม้ช่วยตัดพื้นที่ค้นหาทีละครึ่ง แต่ถ้าใส่เลขเรียงเข้า BST ธรรมดามันจะเอียงจนกลายเป็น Linked List (`O(n)`) เลยต้องบาลานซ์ และเมื่อข้อมูลอยู่บน Disk ที่อ่านทีละก้อนใหญ่ (Page 4–16 KB) ฐานข้อมูลจึงใช้ **B+Tree** (ใน SQL/DB มักเรียกสั้นๆ ว่า B-Tree) ที่ **"เตี้ยแต่กิ่งกว้าง (High Fan-out)"**: โหนดด้านในเก็บเฉพาะ Key + Pointer (ไม่เก็บข้อมูลแถวเต็ม ทำให้ยัด Key ได้เป็นร้อยใน 1 Page ข้อมูลล้านแถวจึงสูงแค่ 3–4 ชั้น!) และโหนดใบด้านล่างสุดถูก **เชื่อมต่อกันเป็น Linked List** ทำให้ Range Scan (`BETWEEN`, `ORDER BY`) วิ่งกวาดต่อกันได้เลยไม่ต้องไต่ขึ้นต้นไม้ใหม่ ส่วน **Trie** แตกกิ่งทีละตัวอักษร เหมาะสุดๆ กับ Autocomplete และ URL Routing
- **Skill Map:** Prerequisites: `p02-big-o-intuition` · Related: `p06-indexing-deep-dive`, `p06-btree-vs-lsm-tree`
- **ไอเดีย Bespoke Lab:** **Tree Family Cutaway (BST vs B+Tree vs Trie)** — 3 โหมด: (1) ใส่เลขเรียง `1..6` เข้า BST ดูมันเอียงพังเป็นเส้นตรง (2) เทียบจำนวน **Disk Hops** ระหว่าง Binary Tree (~20 ชั้น) กับ B+Tree (~3 ชั้น!) บนข้อมูล 1 ล้านแถว พร้อมเห็นเส้น Linked List ที่เชื่อม Leaf Nodes ตอนรัน Range Query (3) พิมพ์คำใน Trie ดูเส้นสีเขียววิ่งตามทีละตัวอักษร
- **ไอเดีย Branching Scenario:** ต้องสร้างฟีเจอร์ Autocomplete ค้นหาชื่อสินค้าตามคำนำหน้า 500,000 คำ — ให้เทียบ Trade-off ระหว่าง Array Scan, Hash Table (ทำ Prefix ไม่ได้), B+Tree Index และ Trie
- **มุมมองยุค Agentic AI:** เวลาสั่ง AI ทำ Autocomplete AI มักเขียน `LIKE '%keyword%'` หรือ `.filter(s => s.startsWith(q))` ทั้งชุดใน Memory โดยไม่คิดเรื่อง B+Tree Prefix Index หรือ Trie
- **Rubric Checkpoints:**
  1. อธิบายปัญหา Skewed BST และความจำเป็นของ Self-Balancing Tree ได้
  2. แยก **B+Tree** จาก BST/B-Tree ธรรมดาได้: Internal Nodes เก็บเฉพาะ Key เพื่อเพิ่ม Fan-out ลด Disk Hops + Leaf Nodes เชื่อมกันเป็น Linked List สำหรับ Range Scan
  3. อธิบายการทำงานของ Trie และเคสที่ใช้จริง (Autocomplete, Router Matching)
  4. เลือกโครงสร้างให้ตรงโจทย์ระหว่าง Exact Match, Range Query และ Prefix Search ได้

---

## 5. `p02-stacks-queues-ring-buffer` — Stack, Queue และ Ring Buffer เบื้องหลัง Undo และ Stream
- **Short Title:** `Stacks & Ring Buffer` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Stacks, Queues, Deques & Circular Ring Buffers
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ใช้ Array ธรรมดาทำ Queue แล้วดึงตัวหน้าออก (`shift`) มีปัญหาอะไร?"* → คำตอบผิวๆ นึกว่าดึงออกก็จบ `O(1)` โดยลืมว่าสมาชิกที่เหลือทั้งแถวต้องขยับเลื่อนกลับมา 1 ช่องกลายเป็น `O(n)`
- **ภาพในหัวที่ต้องได้:** Stack (`LIFO`) ดันเข้า-ดึงออกปลายเดียวกันจึงเป็น `O(1)` บน Array ง่ายมาก ส่วน Queue (`FIFO`) ถอดหัวเติมท้าย ถ้าใช้ Array ตรงๆ จะเสียเวลาเลื่อนแถวทุกครั้ง วิธีแก้ที่ OS, Network Buffer และ Message Broker ใช้จริงคือ **Ring Buffer (Circular Queue)** — ใช้ Array วงกลมกับตัวชี้ `head` และ `tail` วนรอบด้วย modulo ทำให้ทั้ง Enqueue และ Dequeue เป็น `O(1)` แท้ๆ โดยไม่สร้างขยะให้ GC
- **Skill Map:** Prerequisites: `p02-arrays-linked-lists-cache` · Related: `p03-monotonic-stack`, `p07-message-queues-async-workers`
- **ไอเดีย Bespoke Lab:** **Naive Array Queue vs Ring Buffer Race** — วาง Queue สองแบบคู่กัน กด `Enqueue/Dequeue` รัวๆ เห็นฝั่ง Naive Array ต้องเลื่อนกล่องสีส้มทั้งแถวทุกครั้ง (Ops Counter พุ่ง) ส่วนฝั่ง Ring Buffer วงกลมแค่หมุนเข็ม `head`/`tail` ติ๊กเดียว พร้อมโหมดทดสอบ "Buffer Full (Backpressure)"
- **ไอเดีย Branching Scenario:** ระบบเก็บ Log ล่าสุด 10,000 บรรทัดใน Memory กิน CPU พุ่งเพราะใช้ `logs.shift()` ทุกครั้งที่มี Log ใหม่ — ให้เปลี่ยนเป็น Bounded Ring Buffer และอธิบายผลดีต่อ CPU และ GC
- **มุมมองยุค Agentic AI:** AI แทบทุกตัวเวลาเขียน Queue เล็กๆ หรือ BFS จะเขียน `queue.shift()` บน Array ธรรมดา ซึ่งเป็น `O(n)` แอบแฝงเมื่อคิวยาวหลักหมื่น
- **Rubric Checkpoints:**
  1. แยก LIFO (Stack) กับ FIFO (Queue) พร้อมยกตัวอย่างในระบบจริงได้
  2. อธิบายกับดัก `O(n)` ของการลบหัว Array ธรรมดาได้
  3. อธิบายกลไก Ring Buffer (`head`, `tail`, modulo wrap-around) ที่ทำให้ Queue เป็น `O(1)` ได้
  4. เข้าใจประโยชน์ของ Bounded Queue ในการคุม Memory และสร้าง Backpressure

---

## 6. `p02-heaps-priority-queues` — Heap & Priority Queue: จัดงานด่วนและ Top-K ไม่ต้อง Sort ใหม่
- **Short Title:** `Heaps & Top-K` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Binary Heaps, Sift Operations, O(n) Heapify & Priority Queues
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้ามีสตรีมข้อมูลเข้ามาเรื่อยๆ อยากได้ Top 10 คะแนนสูงสุดตลอดเวลา จะทำยังไง?"* และคำถามดัก *"สร้าง Heap จาก Array N ตัวใช้เวลา `O(n log n)` หรือ `O(n)`?"* → คำตอบผิวๆ มักตอบ *"Sort ใหม่ทุกครั้ง"* และเข้าใจผิดว่า `Build-Heap / Heapify` ใช้ `O(n log n)`
- **ภาพในหัวที่ต้องได้:** Heap รักษาเงื่อนไขเดียวคือ **"ตัวที่สำคัญสุด (Min หรือ Max) อยู่บนยอดเสมอ"** และเก็บลง Array ธรรมดาได้ด้วยสูตรตำแหน่งง่ายๆ:
  - `Peek` = `O(1)`
  - `Push` (ใช้ **Sift-Up / Bubble-Up**) และ `Pop` (ใช้ **Sift-Down**) = **`O(log n)`**
  - **Build-Heap (`Heapify` จาก Array ทั้งก้อนด้วย Floyd's Algorithm)** = **`O(n)`** (เพราะโหนดครึ่งหนึ่งอยู่ชั้นใบล่างสุดแทบไม่ต้องขยับลง!)
  - และถ้าอยากหา Top-K จากสตรีมข้อมูลพันล้านตัว เราใช้ **Min-Heap ขนาดแค่ K ตัว** เก็บเฉพาะตัวเต็ง K อันดับแรก (`O(n log k)` และ RAM แค่ `O(k)`)
- **Skill Map:** Prerequisites: `p02-trees-bst-btree-trie` · Related: `p03-bfs-dfs-topological-sort`, `p07-message-queues-async-workers`
- **ไอเดีย Bespoke Lab:** **Binary Heap Dual View (Tree + Array) & Top-K Stream** — โชว์รูปต้นไม้ Heap ซิงก์กับ Array เบื้องหลัง กด `Push`/`Pop` ดูการ `Sift-Up`/`Sift-Down` พร้อมโหมดเทียบ `Build-Heap O(n)` vs `N × Push O(n log n)` และโหมด **Top-K Stream Simulator** เทียบต้นทุน Sort All กับ Min-Heap ขนาด K
- **ไอเดีย Branching Scenario:** ระบบแจ้งเตือนต้องส่ง OTP ด่วนแซงหน้าอีเมลโปรโมชันเมื่อมีงานค้าง 50,000 ชิ้น — ให้เทียบการใช้ Priority Queue กับการแยก Queue ตามระดับความสำคัญ
- **มุมมองยุค Agentic AI:** AI มักเขียน `.sort().slice(0, k)` เป็นนิสัยในโจทย์ Top-K โดยไม่คิดถึงต้นทุนเมื่อข้อมูลใหญ่หรือมาเป็น Stream
- **Rubric Checkpoints:**
  1. แยก Heap (Partial Order: ยอดสุดคือ Min/Max) กับ BST (เรียงซ้าย-ขวาครบ) ได้
  2. แยกความซับซ้อนได้เป๊ะ: `Peek O(1)`, `Push/Pop` (Sift-Up/Down) `O(log n)`, และ **`Build-Heap (Heapify)` `O(n)`**
  3. อธิบายเทคนิคหา Top-K ด้วย Min-Heap ขนาด K (`O(n log k)` เวลา, `O(k)` พื้นที่) ได้
  4. ยกตัวอย่างการใช้งานจริงได้ (Timer Queue, Job Scheduler, Dijkstra Shortest Path)

---

## 7. `p02-graphs-representation` — กราฟในงานจริง: Adjacency List, Matrix และ Dependency
- **Short Title:** `Graphs in Practice` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Graph Representations, Cycles & Real-World Dependency Modeling
- **กับดักตอนสัมภาษณ์:** โดนถาม *"จะเก็บข้อมูลความสัมพันธ์แบบ Graph ในโค้ดยังไงระหว่าง Adjacency List กับ Adjacency Matrix?"* → คำตอบผิวๆ มักนึกถึงกราฟแค่ในโจทย์หาเส้นทางแผนที่ ไม่รู้ว่าในโลกจริงเกือบทุกกราฟเป็น **Sparse Graph** (เส้นเชื่อมน้อยกว่า `V²` มาก) ถ้าใช้ Matrix จะเปลือง RAM มหาศาล!
- **ภาพในหัวที่ต้องได้:** Graph (Vertices + Edges) คือโมเดลของทุกความสัมพันธ์ที่ไม่ใช่แค่ต้นไม้ (มีหลายพ่อแม่หรือวนเป็นวงรอบได้) เช่น Social Network, เส้นทางส่งของ, Package Dependency และ Skill Map ของเว็บนี้เอง!
  - **Adjacency List (`O(V + E)` space):** เหมาะกับงานจริง 99% เพราะส่วนใหญ่เป็น Sparse Graph ไล่ดูเพื่อนบ้านไว
  - **Adjacency Matrix (`O(V²)` space):** เช็กว่า A ต่อกับ B ไหมได้ใน `O(1)` แต่ถ้ามี 100,000 โหนดจะกินแรมหลายสิบกิกะไบต์ทันที
  - แยก **Directed vs Undirected**, **Weighted vs Unweighted**, และ **DAG (Directed Acyclic Graph)** ที่ใช้คุม Workflow/Build Pipeline
- **Skill Map:** Prerequisites: `p02-hash-tables-collisions`, `p02-trees-bst-btree-trie` · Related: `p03-bfs-dfs-topological-sort`
- **ไอเดีย Bespoke Lab:** **Graph Representation & Sparsity Cost Lab** — วาด/คลิกเพิ่มโหนดและเส้นเชื่อมบน Canvas (สลับ Directed/Weighted ได้) ด้านข้างอัปเดต **Adjacency List** กับ **Adjacency Matrix** สดๆ พร้อม Slider ขยายจำนวนโหนดจาก `10` → `10,000` (Average Degree = 5) เพื่อเห็นช่องว่างสีเทาเปล่าๆ ใน Matrix กิน RAM พุ่งทะลุเพดานเทียบกับ List ที่เบานิดเดียว
- **ไอเดีย Branching Scenario:** ระบบจัดการแพ็กเกจมี 20,000 โมดูล โดยเฉลี่ยแต่ละตัวพึ่งพา 4 ตัว — ให้เลือกโครงสร้างเก็บกราฟและอธิบายว่าทำไมต้องตรวจ Cycle ก่อนสั่ง Build
- **มุมมองยุค Agentic AI:** โครงสร้าง Workflow ของ AI Agent หรือ Pipeline ที่ AI เจนให้มักลืมเช็ก Cycle ทำให้รันวนไม่รู้จบเมื่อเงื่อนไขย้อนกลับไปโหนดเดิม
- **Rubric Checkpoints:**
  1. เทียบ Adjacency List (`O(V + E)`) กับ Adjacency Matrix (`O(V²)`) ในแง่พื้นที่และความเร็วการค้นหาเพื่อนบ้านได้
  2. อธิบายความหมายของ Sparse vs Dense Graph และเหตุผลที่งานจริงส่วนใหญ่ใช้ Adjacency List
  3. แยก Directed/Undirected, Weighted/Unweighted และนิยามของ **DAG** ได้
  4. ยกตัวอย่างระบบจริงที่ใช้ Graph modeling (Social Graph, Dependency Resolution, Routing, Access Control Graph)

---

## 8. `p02-lru-cache-and-bloom-filter` — ประกอบร่าง LRU Cache O(1) และ Bloom Filter กันยิงทะลุ DB
- **Short Title:** `LRU & Bloom Filter` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Composite Data Structures: O(1) LRU Cache & Bloom Filters
- **กับดักตอนสัมภาษณ์:** โดนถาม *"สร้าง LRU Cache ที่ทั้งอ่านและเขียนเร็ว `O(1)` ยังไง?"* หรือ *"Bloom Filter เอาไว้ทำอะไร?"* → คำตอบผิวๆ นึกออกแค่ใช้ Hash Map แต่พอต้องหาตัวที่ไม่ได้ใช้นานสุดเพื่อเตะออกกลับต้องวนลูป `O(n)`
- **ภาพในหัวที่ต้องได้:** งานวิศวกรรมจริงมักเอาโครงสร้างพื้นฐานมา **ประกอบร่างกัน**:
  - **LRU Cache** = `Hash Map` (โดดไปเจอโหนดใน `O(1)`) + `Doubly Linked List` (ย้ายตัวที่เพิ่งใช้มาหัวแถวและตัดตัวท้ายสุดทิ้งใน `O(1)`)
  - **Bloom Filter** = Bit Array + หลาย Hash Function ใช้ตอบคำถามแบบประหยัดแรมสุดขีดว่า *"ของชิ้นนี้ **ไม่มีแน่นอน** หรือ **น่าจะมี**"* (ไม่มีวันเกิด False Negative แต่มี **False Positive** เล็กน้อยได้ ขึ้นกับขนาด Bit Array และจำนวน Hash) เหมาะไว้ดักหน้า Database/SSTable กันยิงหาของที่ไม่มีอยู่จริง
- **Skill Map:** Prerequisites: `p02-hash-tables-collisions`, `p02-arrays-linked-lists-cache` · Related: `p06-btree-vs-lsm-tree`, `p07-caching-strategies-pitfalls`
- **ไอเดีย Bespoke Lab:** **LRU Cache & Bloom Filter Dual Workbench** — แท็บ 1: **LRU Cache** (Capacity 4) กด `Get(k)`/`Put(k, v)` เห็น Hash Map ชี้ตรงไปโหนดใน Doubly Linked List แล้วโหนดพุ่งมาหน้าสุดพร้อมเตะหางทิ้งเมื่อเต็ม แท็บ 2: **Bloom Filter Bit-Flip** พิมพ์ชื่อเช็กข้อมูล เห็น 3 Hash Function เปิดบิตในแถว 16 บิต ลองปรับขนาดบิตจนเจอเคส **False Positive** กับตา!
- **ไอเดีย Branching Scenario:** ระบบเช็กชื่อ Username ซ้ำโดนบอตยิงเช็กชื่อมั่วๆ วันละหลายสิบล้านครั้งจน DB รับไม่ไหว — ให้เลือกเอา Bloom Filter มาดักหน้าและวาง Flow รับมือเมื่อเกิด False Positive (ค่อยวิ่งไปเช็ก DB เฉพาะเคสที่ Bloom บอกว่า "น่าจะมี")
- **มุมมองยุค Agentic AI:** เวลาสั่ง AI สร้าง In-Memory Cache มักได้แค่ `Map` ธรรมดาที่ไม่มี Eviction Policy จนแรมเต็มเครื่อง
- **Rubric Checkpoints:**
  1. อธิบายวิธีประกอบร่าง `Hash Map + Doubly Linked List` เพื่อให้ LRU Cache เป็น `O(1)` ทั้ง Get และ Put
  2. อธิบายหลักการทำงานของ Bloom Filter และความหมายของ "0% False Negative แต่มี False Positive ได้"
  3. อธิบายข้อจำกัดของ Bloom Filter ปกติ (ลบสมาชิกออกไม่ได้ตรงๆ เพราะบิตแชร์กัน — ต้องใช้ Counting Bloom Filter ถ้าจะลบ)
  4. ยกตัวอย่างใช้งานจริง (ดักหน้า LSM-Tree SSTable ใน Database, เช็ก URL อันตราย, กัน Cache Penetration)
