# Pillar 03 — Algorithm Patterns Visualized (`algorithm-patterns`)

> **ทำไมเสานี้สำคัญ:** การท่องเฉลยโจทย์ 300 ข้อทำให้เหนื่อยและลืมง่าย แต่การเข้าใจ **7 แพตเทิร์นหลักแบบเห็นภาพขยับได้** ทำให้เราอ่านโจทย์ใหม่แล้วมองออกทันทีว่าโจทย์กำลังซ่อนโครงสร้างแบบไหนอยู่ ทั้งช่วยรอบสัมภาษณ์และช่วยเขียนโค้ดประมวลผลข้อมูลจริงให้ไวขึ้น

**จำนวนบท:** 7 บท (`v1 Core` 3 บท · `v2 Expansion` 4 บท) · **Layer:** Foundations · **สีประจำเสา:** Flow Blue (`flow`)

---

## 1. `p03-two-pointers` — Two Pointers: ลดลูปซ้อน O(n²) เหลือรอบเดียวด้วยตัวชี้สองฝั่ง
- **Short Title:** `Two Pointers` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** A
- **English Title:** Two Pointers Pattern (Opposite-End & Fast-Slow)
- **กับดักตอนสัมภาษณ์:** เจอโจทย์หาคู่ตัวเลขใน Array ที่เรียงแล้ว หรือลบค่าซ้ำโดยไม่สร้าง Array ใหม่ → คำตอบผิวๆ เขียนลูปซ้อนสองชั้น `O(n²)` และอธิบายไม่ได้ว่าทำไมการขยับตัวชี้ฝั่งเดียวถึงไม่เผลอตัดคำตอบที่ถูกต้องทิ้ง
- **ภาพในหัวที่ต้องได้:** เมื่อข้อมูลมีระเบียบ (เช่น เรียงลำดับแล้ว) การวางตัวชี้ซ้าย-ขวา (`left`, `right`) ทำให้เราตัดสินใจได้ทันทีว่าถ้าผลรวมมากไปให้ถอยขวาเข้า ถ้าน้อยไปให้ดันซ้ายเข้า — ทุกก้าวคือการ **ตัดพื้นที่คำตอบที่เป็นไปไม่ได้ทิ้งทั้งแถว** จนจบใน `O(n)` และ Space `O(1)` ส่วนแบบ **Fast & Slow** ใช้หาจุดกึ่งกลางหรือจับวงรอบ (Cycle Detection) โดยไม่ใช้ RAM เพิ่ม
- **Skill Map:** Prerequisites: `p02-arrays-linked-lists-cache` · Related: `p02-big-o-intuition`
- **ไอเดีย Bespoke Lab:** **Two Pointers Stage (Opposite & Fast-Slow)** — โหมด 1: หาคู่ที่บวกได้ Target บน Array เรียงลำดับ โดยมีเมทริกซ์คู่ทั้งหมดอยู่ข้างหลังคอยกากบาททิ้งทีละแถว/คอลัมน์ทุกก้าวที่ขยับ `L` หรือ `R` (พิสูจน์ให้เห็นกับตาว่าไม่พลาดคำตอบ!) โหมด 2: Fast & Slow วิ่งไล่จับกันบน Linked List ที่มีวงรอบ
- **ไอเดีย Branching Scenario:** คนสัมภาษณ์ถามสวน *"ถ้า Array ยังไม่ได้ Sort ล่ะ ยังใช้ Two Pointers ตรงๆ ได้ไหม หรือควรเปลี่ยนไปใช้อะไรแทน?"* — ให้ชั่งน้ำหนักระหว่าง Sort ก่อน `O(n log n)` (`O(1)` space) กับ Hash Set `O(n)` (`O(n)` space)
- **มุมมองยุค Agentic AI:** ถ้าเราไม่เข้าใจ Invariant (เงื่อนไขที่ต้องจริงเสมอของตัวชี้) เราจะดูไม่ออกเวลา AI เขียนเงื่อนไข `while (left < right)` vs `<=` ผิดจนเกิด Off-by-one Bug
- **Rubric Checkpoints:**
  1. แยกสองท่าหลักได้: Opposite-End (วิ่งสวนกัน) กับ Fast-Slow (วิ่งทางเดียวกันคนละความเร็ว)
  2. อธิบายเงื่อนไขสำคัญของ Opposite-End (ข้อมูลต้องเรียง/Monotonic เพื่อให้ตัดคำตอบทิ้งได้ปลอดภัย)
  3. เทียบ Trade-off ระหว่าง Two Pointers (`O(1)` space) กับ Hash Map (`O(n)` space) ได้
  4. เช็ก Edge Cases พื้นฐานได้ (Array ว่าง, 1 ตัว, เลขซ้ำ, `<` vs `<=`)

---

## 2. `p03-sliding-window` — Sliding Window: เลื่อนกรอบคำนวณช่วงข้อมูลโดยไม่ต้องนับใหม่
- **Short Title:** `Sliding Window` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** A
- **English Title:** Sliding Window Pattern (Fixed & Variable)
- **กับดักตอนสัมภาษณ์:** เจอโจทย์หาช่วงข้อมูลต่อเนื่องที่ยาวสุด/สั้นสุด → คำตอบผิวๆ เขียนลูปเริ่มนับใหม่ตั้งแต่ต้นทุกตำแหน่งกลายเป็น `O(n × k)` หรือ `O(n²)` และไม่รู้ว่าเมื่อข้อมูลมี **เลขติดลบ** Sliding Window อาจพัง!
- **ภาพในหัวที่ต้องได้:** นึกภาพกรอบหน้าต่างใสๆ เลื่อนไปบนแถบข้อมูล เวลาขยายขอบขวาเพิ่ม 1 ตัวเราแค่ **บวกตัวใหม่เข้า State** และเวลาหดขอบซ้ายออก 1 ตัวเราแค่ **ลบตัวเก่าออก** — ไม่ต้องนับข้างในใหม่ทั้งหมด! แม้โค้ดจะมีลูป `while` ซ้อนใน `for` แต่ทั้ง `left` และ `right` เดินไปข้างหน้าอย่างเดียวไม่เคยถอยหลัง รวมกันเดินไม่เกิน `2n` ก้าว จึงเป็น `O(n)` เสมอ (และเป็นหลักคิดเดียวกับ Rate Limiting ใน Pillar 7)
- **Skill Map:** Prerequisites: `p03-two-pointers`, `p02-hash-tables-collisions` · Related: `p07-rate-limiting-algorithms`
- **ไอเดีย Bespoke Lab:** **Dynamic Window Frame Visualizer** — แถบตัวอักษร/ตัวเลขที่มีกรอบหน้าต่างขยับขยาย-หดแบบ Spring Physics คู่กับกล่อง `Window State` (Hash Map นับความถี่) และเคาน์เตอร์ `Total Pointer Moves` โชว์ชัดว่าเดินรวมไม่เกิน `2n` พร้อมปุ่มแกล้ง **"ใส่เลขติดลบลง Array"** เพื่อดูจังหวะที่ Sliding Window พลาดคำตอบ!
- **ไอเดีย Branching Scenario:** เจอโจทย์ *"หาความยาว Subarray ที่ผลรวมเท่ากับ K"* แต่รอบนี้มีเลขติดลบได้ — ให้วิเคราะห์ว่าทำไมเงื่อนไขขยาย/หดไม่เป็นทิศทางเดียวแล้ว และเปลี่ยนไปใช้ `Prefix Sum + Hash Map`
- **มุมมองยุค Agentic AI:** AI ชอบหลงใช้ Sliding Window กับโจทย์ที่มีเลขติดลบ หรืออัปเดตตัวแปร State ตอนหดขอบซ้ายผิดลำดับจนเกิดบั๊กเงียบๆ
- **Rubric Checkpoints:**
  1. แยก Fixed-Size Window กับ Variable-Size Window (Expand Right → Shrink Left when invalid) ได้
  2. พิสูจน์ปากเปล่าได้ว่าทำไม `for + while` ใน Sliding Window ยังเป็น `O(n)` ไม่ใช่ `O(n²)`
  3. ระบุข้อจำกัดได้: ใช้ได้เมื่อการขยาย/หดหน้าต่างเปลี่ยนเงื่อนไขไปในทิศทางเดียว (เลขติดลบมักทำให้พัง)
  4. เชื่อมโยงไปงานจริงได้ (Rolling Average, Rate Limiting, TCP Congestion Window)

---

## 3. `p03-binary-search-and-answer` — Binary Search และเทคนิคตัดครึ่งพื้นที่คำตอบ
- **Short Title:** `Binary Search` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** A
- **English Title:** Binary Search & Binary Search on Answer
- **กับดักตอนสัมภาษณ์:** โดนถามเรื่อง Binary Search → คำตอบผิวๆ คิดว่าใช้ได้แค่ *"หาตัวเลขใน Array ที่เรียงแล้ว"* และมักติด Infinite Loop ตรง `left = mid` vs `left = mid + 1`
- **ภาพในหัวที่ต้องได้:** แก่นแท้ของ Binary Search ไม่ใช่คำว่า "Array เรียงแล้ว" แต่คือ **"เงื่อนไขตรวจสอบแบบ Monotonic (ฝั่งซ้ายเป็น False ทั้งหมด ฝั่งขวาเป็น True ทั้งหมด)"** เมื่อไหร่ที่เราเปลี่ยนโจทย์เป็นคำถามว่า *"ถ้าลองเดาคำตอบเป็น X มันทำได้ไหม?"* แล้วแยกซ้าย-ขวาได้ชัด เราตัดครึ่งพื้นที่คำตอบได้ใน `O(log n)` แม้ไม่มี Array เลย (หลักเดียวกันกับ `git bisect` ล่า Commit ที่ทำเว็บพัง!)
- **Skill Map:** Prerequisites: `p02-big-o-intuition`, `p02-arrays-linked-lists-cache` · Related: `p09-git-internals-workflows`
- **ไอเดีย Bespoke Lab:** **Monotonic Boundary Cutter** — โหมด 1: หาขอบแรกที่เป็น `True` ในแถบ `[F, F, F, T, T, T]` พร้อมปุ่มทดลองเขียน `left = mid` แบบผิดๆ เพื่อดู Loop หมุนติดกับดักไม่จบ! โหมด 2: **Binary Search on Answer** (หาความเร็วขั้นต่ำที่ส่งงานทันเวลา) เห็นช่วงคำตอบ `1..1000` ถูกหั่นครึ่งจนเจอคำตอบเป๊ะในไม่กี่ก้าว
- **ไอเดีย Branching Scenario:** ทีมต้องหาค่า Batch Size สูงสุดที่ไม่ทำให้ Worker แรมเต็ม หรือล่าหา Commit ตัวร้ายใน 500 Commits — ให้ใช้แนวคิด Binary Search แทนการไล่ลองทีละตัว
- **มุมมองยุค Agentic AI:** Off-by-one bug ใน Binary Search (`<` vs `<=`, `mid` overflow, `right = mid` vs `mid - 1`) เป็นจุดที่ AI เขียนพลาดบ่อยมากเวลาหาขอบแรก/ขอบสุดท้ายของค่าซ้ำ
- **Rubric Checkpoints:**
  1. อธิบายเงื่อนไขแท้จริงของ Binary Search (Monotonic Predicate `F...F T...T`) ไม่ใช่แค่ Sorted Array
  2. อธิบายความซับซ้อน `O(log n)` และวิธีกัน Infinite Loop / Off-by-One ด้วยการกำหนด Boundary Invariant ชัดเจน
  3. ยกตัวอย่าง Binary Search on Answer และ `git bisect` ได้
  4. รู้จักการหา Lower Bound / Upper Bound เมื่อข้อมูลมีค่าซ้ำ

---

## 4. `p03-monotonic-stack` — Monotonic Stack: หาค่ามากกว่า/น้อยกว่าถัดไปในรอบเดียว
- **Short Title:** `Monotonic Stack` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Monotonic Stack Pattern
- **กับดักตอนสัมภาษณ์:** เจอโจทย์แนว *"อีกกี่วันอุณหภูมิจะสูงกว่าวันนี้?"* หรือ *"หาแท่งกราฟที่กว้างที่สุด"* → คำตอบผิวๆ มองไปข้างหน้าทีละวันเป็นลูปซ้อน `O(n²)` เพราะไม่รู้จะเก็บเฉพาะ "ตัวที่ยังมีลุ้นเป็นคำตอบ" ไว้ยังไง
- **ภาพในหัวที่ต้องได้:** Monotonic Stack คือ Stack ที่รักษากติกาว่าของข้างในต้องเรียงจากมากไปน้อย (หรือน้อยไปมาก) เสมอ เวลาตัวใหม่เดินเข้ามาแล้วใหญ่กว่าตัวบนยอด แปลว่าตัวเก่าบนยอด "เจอคำตอบแล้ว!" เรา Pop ตัวเก่าออกมาบันทึกคำตอบได้เลย ทุกตัวเข้า Stack 1 ครั้งและออกไม่เกิน 1 ครั้ง รวมกันจึงเป็น `O(n)`
- **Skill Map:** Prerequisites: `p02-stacks-queues-ring-buffer` · Related: `p03-dp-and-greedy-intuition`
- **ไอเดีย Bespoke Lab:** **Daily Temperature Stack Stage** — กราฟแท่งอุณหภูมิรายวันคู่กับกล่อง Stack กดสเต็ปทีละวัน เมื่อวันไหนร้อนกว่าแท่งใน Stack แท่งที่เตี้ยกว่าจะเด้งออกพร้อมลากเส้นระยะห่างคำตอบให้เห็นทันที พร้อมเคาน์เตอร์ `Push / Pop Count` ยืนยัน `O(n)`
- **ไอเดีย Branching Scenario:** คนสัมภาษณ์ถามต่อ *"ถ้าข้อมูลวนเป็นวงกลม (Circular Array) ต้องแก้ยังไง?"* — ให้ต่อยอดเรื่องการเดิน `2n` รอบด้วย `% n` โดยไม่ต้องก๊อปปี้ Array
- **มุมมองยุค Agentic AI:** แพตเทิร์นนี้เวลาอ่านโค้ดที่ AI เจนให้จะงงมากถ้าไม่เห็นภาพว่า Stack เก็บ **"Index ของตัวที่ยังรอคำตอบ"** ไม่ใช่เก็บค่าตรงๆ
- **Rubric Checkpoints:**
  1. ระบุสัญญาณบอกว่าโจทย์นี้ใช้ Monotonic Stack (หา Next Greater / Next Smaller Element)
  2. อธิบายเหตุผลที่นิยมเก็บ `Index` ลงใน Stack แทน `Value` ตรงๆ
  3. พิสูจน์ความซับซ้อน `O(n)` ได้เพราะแต่ละตัวเข้าและออก Stack อย่างมาก 1 ครั้ง
  4. จัดการตัวที่ยังค้างอยู่ใน Stack ตอนจบลูปได้ถูกต้อง

---

## 5. `p03-recursion-backtracking` — Recursion & Backtracking: มอง Call Stack ให้ออกตอนลองทุกทาง
- **Short Title:** `Recursion & Backtrack` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** C
- **English Title:** Recursion, Call Stack & Backtracking State Space
- **กับดักตอนสัมภาษณ์:** เจอโจทย์จัดชุด Combination/Permutation → คำตอบผิวๆ งงตอนฟังก์ชันเรียกตัวเองซ้ำ ไม่เข้าใจว่าทำไมต้อง `pop()` กลับตอนจบ (Undo Choice) และประเมินเวลา/Stack Space ของต้นไม้ Recursion ไม่ออก
- **ภาพในหัวที่ต้องได้:** Recursion แค่เอาสถานะปัจจุบันไปวางซ้อนบน **Call Stack** จนถึง **Base Case** แล้วค่อยคลี่กลับลงมา ส่วน **Backtracking** คือสูตร 3 บรรทัด (`Choose → Explore → Unchoose`) ที่เดินสำรวจต้นไม้ทางเลือก และถ้าเห็นว่ากิ่งไหนไม่มีทางถูกแล้วก็ **ตัดกิ่งทิ้งทันที (Pruning)** เพื่อลดงานมหาศาล
- **Skill Map:** Prerequisites: `p01-memory-stack-heap`, `p02-trees-bst-btree-trie` · Related: `p03-bfs-dfs-topological-sort`
- **ไอเดีย Bespoke Lab:** **Decision Tree + Live Call Stack Sync** — โชว์ต้นไม้ทางเลือกฝั่งซ้าย คู่กับ `Call Stack` และ `currentPath` ฝั่งขวา กดสเต็ปดูจังหวะ `Choose`, `Explore`, `Unchoose` พร้อมสวิตช์เปิด-ปิด **Pruning** ดูจำนวนโหนดที่สำรวจลดฮวบ
- **ไอเดีย Branching Scenario:** ฟังก์ชันค้นหาหมวดหมู่ย่อยแบบ Recursive รันในเทสผ่าน แต่พอเจอข้อมูลซ้อนลึก 15,000 ชั้น แอปเด้ง `Maximum call stack size exceeded` — ให้เลือกแปลงเป็น Iterative Stack หรือจำกัดความลึก
- **มุมมองยุค Agentic AI:** AI ชอบส่ง Reference ของ Array เข้า Backtracking แล้วลืมคัดลอกสำเนาใหม่ตอนบันทึกคำตอบ (`result.push(path)` แทนที่จะคัดลอกเป็นชุดใหม่) ทำให้คำตอบสุดท้ายกลายเป็น Array ว่างเหมือนกันหมดทุกช่อง
- **Rubric Checkpoints:**
  1. ระบุ 2 ส่วนบังคับของ Recursion ได้ (Base Case + Recursive Step ที่ขยับเข้าใกล้ Base Case)
  2. อธิบายวงจร `Choose → Explore → Unchoose` และเหตุผลที่ต้องคัดลอกชุดคำตอบใหม่ก่อนบันทึก
  3. เชื่อมโยงจำนวนกิ่ง/ความลึกของต้นไม้ทางเลือกกับ Time & Stack Space Complexity ได้
  4. อธิบายการทำ Pruning และการแปลง Recursion เป็น Iterative เมื่อเสี่ยง Stack Overflow

---

## 6. `p03-bfs-dfs-topological-sort` — BFS, DFS และ Topological Sort: หาทางสั้นสุดและเรียงลำดับงาน
- **Short Title:** `BFS, DFS & Topo Sort` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** B
- **English Title:** Graph Traversal: BFS, DFS & Topological Sort
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เมื่อไหร่ใช้ BFS เมื่อไหร่ใช้ DFS?"* → คำตอบผิวๆ ตอบสลับกัน ไม่รู้ว่าทำไม BFS ถึงการันตีทางสั้นสุดเฉพาะกราฟที่ไม่มีน้ำหนัก (Unweighted) และไม่รู้ว่า Topological Sort ใช้คุม Build Pipeline / Package Manager / Skill Map ยังไง
- **ภาพในหัวที่ต้องได้:** **BFS (Queue)** แผ่คลื่นออกทีละวงระยะทางจึงเจอเป้าหมายใกล้สุดก่อนเสมอใน Unweighted Graph (ถ้าเส้นเชื่อมมีน้ำหนักต้องใช้ Dijkstra + Priority Queue/Heap) ส่วน **DFS (Stack/Recursion)** มุดสุดซอยก่อนถอย เหมาะกับจับ Cycle หรือสำรวจครบทุกทาง และ **Topological Sort (Kahn's Algorithm)** เรียงงานที่มี Prerequisite โดยหยิบโหนดที่ไม่มีตัวขวาง (`In-Degree = 0`) ออกทีละตัว — ถ้าหยิบไม่ครบแปลว่ามี **Cycle (พึ่งพากันเป็นงูกินหาง)**
- **Skill Map:** Prerequisites: `p02-stacks-queues-ring-buffer`, `p02-graphs-representation`, `p03-recursion-backtracking` · Related: `p02-heaps-priority-queues`, `p11-cicd-and-release-strategies`
- **ไอเดีย Bespoke Lab:** **Maze & Build Pipeline Dependency Explorer** — โหมด 1: เขาวงกตเทียบ BFS (คลื่นสีฟ้า + Queue) กับ DFS (เส้นมุด + Stack) โหมด 2: **Topological Sort (Kahn's)** แสดงเลข `In-Degree` ของงานใน Pipeline กดสเต็ปทีละตัว พร้อมปุ่มแกล้งเติมลูกศรย้อนกลับดูมันจับ Cycle ทันที
- **ไอเดีย Branching Scenario:** ระบบตั้งค่า Workflow ให้ Step A รอ Step C และ Step C รอ Step A — ให้เลือกใช้อัลกอริทึมตรวจ Cycle ก่อนเริ่มรันเพื่อกันระบบค้าง
- **มุมมองยุค Agentic AI:** เวลาสร้าง Graph Traversal ด้วย AI ถ้าลืมใส่ `visited` Set หรือลืมตรวจ Cycle ใน DAG โค้ดจะวนลูปไม่รู้จบตอนเจอข้อมูลจริง
- **Rubric Checkpoints:**
  1. แยกโครงสร้างเบื้องหลังและลำดับการเดินของ BFS (Queue ทีละชั้น) กับ DFS (Stack/Recursion มุดลึก) ได้
  2. อธิบายได้ว่าทำไม BFS การันตี Shortest Path เฉพาะ Unweighted Graph (และถ้ามี Weight ต้องขยับไป Dijkstra + Heap)
  3. จำเหตุผลที่ต้องมี `visited` Set ใน Graph (ต่างจาก Tree ที่ไม่มีวงรอบ) ได้แม่น
  4. อธิบาย Topological Sort และการใช้จับ Circular Dependency ในระบบจริงได้

---

## 7. `p03-dp-and-greedy-intuition` — DP กับ Greedy: เมื่อไหร่ต้องจำคำตอบย่อย เมื่อไหร่ลุยเลยได้
- **Short Title:** `DP vs Greedy` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** A
- **English Title:** Dynamic Programming (Memoization/Tabulation) vs Greedy Intuition
- **กับดักตอนสัมภาษณ์:** ได้ยินคำว่า Dynamic Programming (DP) แล้วช็อก → คำตอบผิวๆ พยายามท่องตาราง `dp[i][j]` ทั้งที่ไม่เข้าใจว่า DP จริงๆ คือ **"Recursion ที่ไม่ยอมคิดโจทย์ย่อยเดิมซ้ำสอง"** และแยกไม่ออกว่าเมื่อไหร่ Greedy รอด vs พัง
- **ภาพในหัวที่ต้องได้:** ลองนึกโจทย์ทอนเหรียญ: ถ้าเหรียญคือ `[1, 5, 10]` การหยิบเหรียญใหญ่สุดก่อน (**Greedy**) ชนะเสมอ แต่ถ้าเหรียญคือ `[1, 3, 4]` แล้วจะทอน `6` — Greedy หยิบ `4 + 1 + 1` (3 เหรียญ) แต่คำตอบที่ดีกว่าคือ `3 + 3` (2 เหรียญ)! เมื่อ Greedy พังและปัญหาย่อยเดิมถูกคิดซ้ำหลายรอบ (Overlapping Subproblems) แค่จดคำตอบใส่ตารางไว้ (**Memoization / Top-Down**) หรือสร้างจากล่างขึ้นบน (**Tabulation / Bottom-Up**) ก็ลดเวลา Coin Change จาก `O(k^amount)` ลงมาเหลือ **`O(amount × k)`** (ซึ่งทางทฤษฎีเรียกว่า *Pseudo-Polynomial* เพราะโตตามค่าของ `amount`)
- **Skill Map:** Prerequisites: `p03-recursion-backtracking` · Related: `p03-monotonic-stack`
- **ไอเดีย Bespoke Lab:** **Coin Change Counter-Example & Memoization Tree** — ส่วนแรก: สลับชุดเหรียญ `[1,5,10]` vs `[1,3,4]` เห็นกับตาจังหวะ Greedy แพ้ DP ส่วนที่สอง: ต้นไม้ Recursion ที่ระบายสีแดงตรงโหนดคิดซ้ำ พอเปิดสวิตช์ **"Enable Memoization Cache"** กิ่งซ้ำถูกตัดเขียวทิ้งทันที พร้อมโหมด Tabulation เติมตาราง `dp[0..amount]` ทีละช่อง
- **ไอเดีย Branching Scenario:** เทียบโจทย์จัดตารางห้องประชุม (Interval Scheduling) กับโจทย์จัดกระเป๋า (0/1 Knapsack) — ให้แยกแยะว่าโจทย์ไหน Greedy รอด โจทย์ไหนต้องใช้ DP ด้วยการลองสร้าง Counter-Example
- **มุมมองยุค Agentic AI:** โค้ด DP ที่ AI เจนให้มักอ่านยากมาก ถ้าเราจับ **"ความหมายของ State (`dp[i]` แทนอะไร)"** และ **"Transition (คำนวณจากสถานะก่อนหน้ายังไง)"** ไม่ออก เราจะแก้หรือดีบักโค้ดนั้นไม่ได้เลย
- **Rubric Checkpoints:**
  1. แยก Greedy (เลือกดีสุดเฉพาะหน้าไม่ย้อนกลับ) กับ DP (ลองและจำผลปัญหาย่อยซ้ำ) ด้วย Counter-Example จริงได้
  2. อธิบาย 2 คุณสมบัติของ DP ได้ (Overlapping Subproblems + Optimal Substructure)
  3. เทียบ Top-Down Memoization กับ Bottom-Up Tabulation (และบอกความซับซ้อน Coin Change `O(amount × k)` ได้ถูกต้อง)
  4. รู้จักทดสอบสมมติฐาน Greedy ด้วยการพยายามหา Counter-Example เล็กๆ ก่อนลงมือเขียนโค้ด
