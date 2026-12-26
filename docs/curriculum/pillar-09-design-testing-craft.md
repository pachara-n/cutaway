# Pillar 09 — Software Design, Testing & Engineering Craft (`design-testing-craft`)

> **ทำไมเสานี้สำคัญ:** ในยุคที่ AI เขียนโค้ดได้นาทีละร้อยบรรทัด สิ่งที่แยกวิศวกรที่เก่งออกจากคนที่แค่แปะโค้ดให้รันผ่าน คือ **การออกแบบขอบเขตโค้ดและ State Machine ให้ไม่เละในเดือนที่ 6**, **การเขียนโค้ดให้ทนความพังของโลกจริง**, **การเขียนเทสที่จับบั๊กได้จริง** และ **การอธิบาย Technical Flow ให้ทีมฟังแล้วเก็ต**

**จำนวนบท:** 8 บท (`v1 Core` 4 บท · `v2 Expansion` 4 บท) · **Layer:** Production Systems · **สีประจำเสา:** Trade-off Amber (`warn`)

---

## 1. `p09-modularity-coupling-cohesion` — Coupling กับ Cohesion: แยกโค้ดยังไงให้แก้ง่ายไม่พันกัน
- **Short Title:** `Coupling & Cohesion` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** A
- **English Title:** Modularity, Coupling, Cohesion & Avoiding Premature Abstraction
- **กับดักตอนสัมภาษณ์:** โดนถาม *"โค้ดที่ดีวัดจากอะไร? Coupling กับ Cohesion ต่างกันยังไง?"* → คำตอบผิวๆ ท่องแต่ตัวย่อ SOLID หรือคิดว่าแยกโค้ดเป็นไฟล์เล็กๆ 20 ไฟล์คือ Clean Code ทั้งที่พอจะแก้ 1 ฟีเจอร์ต้องตามไปเปิดแก้ทั้ง 15 ไฟล์!
- **ภาพในหัวที่ต้องได้:** เป้าหมายของการออกแบบโค้ดมีข้อเดียวคือ **ลดต้นทุนการเปลี่ยนแปลงในอนาคต** คุมด้วย 2 คันโยก:
  - **High Cohesion:** โค้ดที่เปลี่ยนด้วยเหตุผลเดียวกันให้อยู่ใกล้กันเป็นกลุ่มก้อน
  - **Low Coupling:** โค้ดคนละเรื่องอย่าผูกติดกันแน่น แก้ไส้ในโมดูล A โดยโมดูล B ไม่ต้องรู้และไม่พังตาม (คุยกันผ่าน Interface แคบๆ)
  - **กับดัก Wrong Abstraction / DRY เกินเหตุ:** โค้ดที่หน้าตาเหมือนกันตอนนี้แต่มีเหตุผลทางธุรกิจคนละเรื่อง อย่ารีบยุบรวมเป็นฟังก์ชันเดียวแล้วเติม `if (isSpecialCase)` 10 ชั้น — ยอมให้ซ้ำกันนิดหน่อยก่อน (Rule of Three) ยังดีกว่า Abstraction ที่ผิด!
- **Skill Map:** Prerequisites: `[]` · Related: `p12-context-and-spec-engineering`
- **ไอเดีย Bespoke Lab:** **Change Blast-Radius Graph** — กราฟโมดูล 2 แบบสำหรับระบบเดียวกัน (*Tightly Coupled* vs *Modular High-Cohesion*) คลิกโจทย์การแก้ 3 แบบ (*"เปลี่ยนสูตรภาษี"*, *"เปลี่ยนค่าย SMS"*, *"เพิ่มส่วนลดสมาชิก"*) ดูจำนวนไฟล์ที่เด้งไฟแดงว่าต้องโดนรื้อแก้กี่ไฟล์!
- **ไอเดีย Branching Scenario:** ฟีเจอร์ส่วนลดลูกค้าทั่วไปกับลูกค้าองค์กรหน้าตาคล้ายกัน 80% แต่ฝั่งองค์กรจะเพิ่มกฎแปลกๆ ทุกเดือน — ให้เลือกระหว่างยุบรวมแล้วใส่ Flag เยอะๆ vs แยกโมดูลชัดเจน
- **มุมมองยุค Agentic AI:** AI ชอบสร้าง Abstraction เกินจำเป็น (Factory ซ้อน Helper) หรือไม่ก็ยัดทุกอย่างลงไฟล์เดียว 800 บรรทัด — การคุม Boundary ให้ High Cohesion / Low Coupling ยังช่วยให้ AI อ่านบริบทได้แม่นขึ้นด้วย
- **Rubric Checkpoints:**
  1. นิยาม High Cohesion กับ Low Coupling ด้วยภาษาง่ายๆ และเชื่อมโยงกับความง่ายในการแก้โค้ดได้
  2. อธิบายอาการ "Shotgun Surgery" (แก้เรื่องเดียวต้องตามแก้ 10 ไฟล์) ได้
  3. อธิบายอันตรายของ Wrong Abstraction / DRY เกินเหตุ (Rule of Three) ได้
  4. มอง SOLID ในฐานะแนวทางช่วยลด Coupling ไม่ใช่กฎศาสนาที่ต้องฝืนทำทุกบรรทัด

---

## 2. `p09-state-machines-domain-modeling` — Finite State Machines: ออกแบบ Model กันสถานะที่เป็นไปไม่ได้
- **Short Title:** `State Machines` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** A
- **English Title:** Domain Modeling: Finite State Machines & Making Illegal States Unrepresentable
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ออกแบบสถานะของใบสั่งซื้อหรือการจ่ายเงินยังไงไม่ให้เกิดบั๊กแปลกๆ อย่าง 'ยกเลิกแล้วแต่จัดส่งสำเร็จ'?"* → คำตอบผิวๆ มักใส่ Boolean 4 ตัว (`isPending`, `isPaid`, `isShipped`, `isCancelled`) ซึ่งสร้างความเป็นไปได้ `2⁴ = 16` สถานะ ทั้งที่สถานะที่ถูกต้องตามกฎธุรกิจมีแค่ 5 สถานะ!
- **ภาพในหัวที่ต้องได้:** แนวคิด **Make Illegal States Unrepresentable** คือการใช้ **Finite State Machine (FSM) + Discriminated Union + Composition over Inheritance** แทนกอง Boolean Flags:
  - มีสถานะชัดเจน (`draft → pending_payment → paid → shipped → delivered` หรือ `cancelled / refunded`) พร้อมตาราง **Allowed Transitions** (ห้ามกระโดดจาก `cancelled` ไป `shipped` เด็ดขาด!)
  - ผูกข้อมูลเฉพาะสถานะไว้กับสถานะนั้น (เช่น `trackingCode` มีได้เฉพาะตอน `shipped`, `refundedAt` มีได้เฉพาะตอน `refunded`) — ลบ `if (isPaid && !isCancelled && trackingCode != null)` ออกจากโค้ดทั้งระบบได้เลย!
- **Skill Map:** Prerequisites: `p09-modularity-coupling-cohesion` · Related: `p07-api-design-idempotency`, `p12-deterministic-guardrails`
- **ไอเดีย Bespoke Lab:** **Boolean Flag Explosion vs State Machine Graph** — ฝั่งซ้ายเป็นชุดสวิตช์ 4 Boolean (`isPaid`, `isShipped`, `isCancelled`, `isRefunded`) ที่ผู้ใช้กดเปิดพร้อมกันจนเกิด 11 สถานะประหลาดสีแดง (*"ยังไม่จ่าย + ยกเลิกแล้ว + คืนเงินแล้ว!"*); ฝั่งขวาเป็น **Interactive State Machine Diagram** ที่กดยิง Event (`PAY`, `SHIP`, `CANCEL`, `REFUND`) แล้วเห็น Transition ที่ถูกต้องวิ่งสีเขียว ส่วน Event ที่ผิดกฎ (เช่นกด `SHIP` ตอน `cancelled`) ถูกดีดตกตั้งแต่ขอบประตู!
- **ไอเดีย Branching Scenario:** ลูกค้ากดปุ่มยกเลิกออเดอร์เสี้ยววินาทีเดียวกับที่ Webhook จ่ายเงินวิ่งเข้ามา ทำให้ใบสั่งซื้อติดสถานะทั้ง `isPaid = true` และ `isCancelled = true` — ให้แปลงเป็น FSM + Atomic State Transition (`WHERE id = ? AND status = 'pending_payment'`)
- **มุมมองยุค Agentic AI:** AI แทบจะเพิ่มฟิลด์ Boolean ใหม่ทุกครั้งที่เราขอฟีเจอร์เพิ่ม (`isLoading`, `isError`, `isSuccess`, `isRetrying`) จนเกิด Impossible States เต็มโปรเจกต์ การสั่งให้ AI ใช้ FSM / Discriminated Union ตั้งแต่ Spec ช่วยลดบั๊กได้มหาศาล
- **Rubric Checkpoints:**
  1. อธิบายปัญหา Boolean Flag Explosion (`2^n` สถานะที่เปิดช่องให้เกิด Impossible States) ได้
  2. ออกแบบ **Finite State Machine** (States + Events + Allowed Transitions) และใช้ Discriminated Union ผูกข้อมูลเฉพาะสถานะได้
  3. บังคับ State Transition ให้ Atomic ทั้งในโค้ดและใน DB (`WHERE status = expected_state`) ได้
  4. อธิบายเหตุผลที่นิยม **Composition over Inheritance** เวลาโมเดลพฤติกรรมที่เปลี่ยนบ่อย

---

## 3. `p09-resilience-timeouts-retries` — Resilience: Timeouts, Backoff + Jitter และ Circuit Breaker
- **Short Title:** `Timeouts & Retries` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Building Resilient Systems: Timeouts, Exponential Backoff with Jitter & Circuit Breakers
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้า API ภายนอกที่เราเรียกอยู่เริ่มช้าหรือล่ม จะตั้ง Retry ยังไงไม่ให้ระบบเราล่มตามไปด้วย?"* → คำตอบผิวๆ ตอบ *"try/catch แล้ววน Retry 3 ครั้งทันที"* ซึ่งเป็นตัวสร้าง **Retry Storm** ยิงซ้ำเติมจนปลายทางตายสนิทและทำ Connection ระบบเราค้างหมด!
- **ภาพในหัวที่ต้องได้:** เกราะ 4 ชั้นเวลาคุยกับบริการภายนอก:
  1. **Always Set Timeouts:** ห้ามรอตลอดกาล ไม่ตั้ง Timeout = แค่ปลายทางค้าง 1 เจ้า ระบบเราก็โดนยึด Connection จนล่มตาม
  2. **Retry เฉพาะ Transient Error & Idempotent Call:** ห้าม Retry `400`/`401`/`403`/`404` และระวัง Retry งานที่ไม่ Idempotent
  3. **Exponential Backoff + Jitter:** รอเพิ่มทีละเท่าตัว (`1s → 2s → 4s`) **บวกสุ่มเวลา (Jitter)** กันผู้ใช้หมื่นคนพร้อมใจกันยิงซ้ำวินาทีเดียวกัน
  4. **Circuit Breaker:** ถ้าปลายทางพังติดๆ กันเกินเกณฑ์ ให้ **ตัดวงจร (`Open`)** ตอบ Fallback ทันทีโดยไม่รอ Timeout แล้วค่อยแง้มส่งทดสอบ (`Half-Open`) พอปลายทางฟื้นค่อยปิดกลับ (`Closed`)
- **Skill Map:** Prerequisites: `p07-api-design-idempotency`, `p08-three-pillars-observability` · Related: `p07-system-design-notification-feed`
- **ไอเดีย Bespoke Lab:** **Retry Storm & Circuit Breaker Simulator** — 100 Clients ยิงผ่าน Service เราไปหา Payment API ที่จู่ๆ ช้าเป็น 15 วิ ลอง 3 โหมด: (1) *No Timeout + Immediate Retry* (กราฟ Retry Storm พุ่ง 400% จนระบบเราตายตาม) (2) *Timeout + Exponential Backoff + Jitter* (ทราฟฟิกกระจายสวย) (3) *Circuit Breaker* (เห็น `Closed → Open → Half-Open → Closed` เซฟระบบเราไว้!)
- **ไอเดีย Branching Scenario:** API ขนส่งตอบ `503` บ่อย ระบบเราตั้ง Retry ทันที 5 รอบไม่มี Backoff — ให้วิเคราะห์เหตุผลที่ทำให้ล่มหนักกว่าเดิมและตั้งเกราะทั้ง 4 ชั้นให้เหมาะ
- **มุมมองยุค Agentic AI:** HTTP Client ที่ AI เจนให้เกือบทั้งหมด **ไม่ใส่ Timeout** และถ้าสั่งเพิ่ม Retry มันมักลืมใส่ Jitter และลืมกรอง Error `4xx` ที่ไม่ควร Retry
- **Rubric Checkpoints:**
  1. อธิบายอันตรายของการไม่ตั้ง Timeout (Cascading Failure / Resource Exhaustion) ได้
  2. แยก Error ที่ควร Retry (`503`/Timeout บน Idempotent Call) กับที่ไม่ควร Retry (`4xx`) ได้
  3. อธิบาย Exponential Backoff และเหตุผลที่ต้องบวก **Jitter** กัน Retry Storm / Thundering Herd
  4. อธิบาย 3 สถานะของ **Circuit Breaker** (`Closed`, `Open`, `Half-Open`) และ Fallback ได้

---

## 4. `p09-testing-strategy-pyramid` — กลยุทธ์การเทส (Unit / Integration / E2E): เลือกให้คุ้มเวลา
- **Short Title:** `Testing Strategy` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** A
- **English Title:** Testing Strategy: Unit, Integration, E2E, Contract Tests & Mutation Analysis
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Unit Test กับ Integration Test ต่างกันยังไง แล้วต้องเทสให้ได้ 100% Coverage ไหม?"* → คำตอบผิวๆ ไล่แค่ชื่อ 3 ระดับหรือเชื่อว่า 100% Line Coverage แปลว่าไร้บั๊ก (ทั้งที่เขียนเทสให้บรรทัดรันผ่านโดยไม่ตรวจผลลัพธ์จริงก็ได้!)
- **ภาพในหัวที่ต้องได้:** การเทสคือการซื้อ **ความมั่นใจตอนแก้โค้ดและ Deploy** โดยชั่งระหว่าง **ความเร็ว, ความนิ่ง และความใกล้เคียงโลกจริง**:
  - **Unit Tests:** รันระดับมิลลิวินาที เทส Pure Logic ซับซ้อนและ Edge Cases (สูตรคำนวณ, FSM, Parser)
  - **Integration Tests (คุ้มค่ามากในเว็บแอป):** เทสจุดเชื่อมต่อจริง (API + Database จริงใน Test Container) จับบั๊ก SQL, Schema, Auth ที่ Unit Test จับไม่เจอ
  - **E2E Tests:** กดผ่านเบราว์เซอร์จริง เก็บเฉพาะ **Critical Flows** 3–5 เส้นหลัก (สมัคร→ล็อกอิน→จ่ายเงิน) เพราะช้าและเปราะง่าย
  - **กฎทอง:** เทส **"พฤติกรรม (Behavior)"** ไม่ใช่ **"ไส้ใน (Implementation Details)"** และพิสูจน์คุณภาพเทสด้วยแนวคิด **Mutation Testing** (ถ้าแอบเปลี่ยน `>=` เป็น `>` ในโค้ดจริงแล้วเทสยังผ่านเขียว แปลว่าเทสชุดนั้นอ่อน!)
- **Skill Map:** Prerequisites: `p09-modularity-coupling-cohesion` · Related: `p08-flaky-and-heisenbugs`, `p12-deterministic-guardrails`
- **ไอเดีย Bespoke Lab:** **Live Mutation Catcher & CI Cost Model** — แสดงแอปจำลอง 3 ชั้น (`Pure Logic`, `API+SQL Layer`, `Browser UI`) ให้ผู้ใช้จัดชุดเทส (เลือกเปิดเทสจริงแต่ละข้อ พร้อมคำนวณเวลา CI และอัตรา Flaky จากสมการจริง) แล้วกด **"ฉีด Mutation จริง 6 ชนิด"** (`>= เป็น >` ในสูตรราคา, พิมพ์ชื่อคอลัมน์ SQL ผิด, ลืมเช็ก IDOR, CSS ปุ่มโดนบัง, รีแฟกเตอร์เปลี่ยนชื่อ helper ภายใน) — ดูทันทีว่าชุดเทสจับ Mutation ได้กี่ตัวและพังหลอกๆ ตอนรีแฟกเตอร์กี่ตัว! *(กลไกเหตุผลจริง ไม่ใช่เกมเดาใจ)*
- **ไอเดีย Branching Scenario:** ทีมมีเวลาจำกัดก่อนเปิดฟีเจอร์จ่ายเงินใหม่แต่ Manager อยากได้ 100% Unit Test Coverage — ให้จัดลำดับความสำคัญว่าจะใช้ Unit, Integration และ E2E ตรงไหนให้กันบั๊กจริงได้คุ้มสุด
- **มุมมองยุค Agentic AI:** ชุด Integration Test และ Behavior Test คือ **"ตาและมือ"** ที่สำคัญที่สุดที่ทำให้ AI Agent แก้โค้ดและตรวจตัวเองได้โดยไม่แอบทำฟีเจอร์เก่าพัง
- **Rubric Checkpoints:**
  1. เทียบจุดแข็ง-จุดอ่อนของ Unit, Integration, E2E และ Contract Test ได้ (ความเร็ว vs ความมั่นใจ vs ความ Flaky)
  2. อธิบายได้ว่าทำไม 100% Line Coverage ไม่การันตีว่าไร้บั๊ก (และอธิบายไอเดีย Mutation Testing ได้)
  3. อธิบายหลัก "Test Behavior, Not Implementation Details" ได้ชัด
  4. เขียน Regression Test ทุกครั้งหลังแก้บั๊กบน Production เพื่อกันบั๊กเดิมกลับมา

---

## 5. `p09-clean-boundaries-di` — Clean Boundaries & Dependency Injection ให้โค้ดเทสได้จริง
- **Short Title:** `Clean Boundaries & DI` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** A
- **English Title:** Clean Boundaries, Functional Core & Dependency Injection
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Dependency Injection (DI) คืออะไร ทำไมไม่สร้าง `new PaymentClient()` ข้างในฟังก์ชันไปเลย?"* → คำตอบผิวๆ คิดว่า DI คือฟีเจอร์ของเฟรมเวิร์กใหญ่ๆ ไม่รู้ว่าจริงๆ มันคือ **แค่การส่งของที่ต้องใช้เข้ามาทาง Parameter**!
- **ภาพในหัวที่ต้องได้:** แนวคิด **Functional Core, Imperative Shell** คือแยก **ลอจิกธุรกิจล้วนๆ (Pure Logic)** ออกจาก **โลกภายนอกที่เอาแน่เอานอนไม่ได้ (DB, HTTP, Clock, File System)** แล้วส่งตัวแทนโลกภายนอกเข้าผ่าน Parameter/Interface (**Dependency Injection**): ตอนรัน Production เสียบ `RealStripeClient + RealClock` ตอนรัน Unit Test เสียบ `FakePaymentClient + FixedClock` ได้เลยโดยไม่ต้องยิงเน็ตจริง!
- **Skill Map:** Prerequisites: `p09-modularity-coupling-cohesion` · Related: `p09-testing-strategy-pyramid`
- **ไอเดีย Bespoke Lab:** **Plug-and-Play Boundary Workbench** — โค้ดคำนวณและตัดเงิน 2 เวอร์ชัน: ฝั่งซ้าย Hardcode `new Db() + Date.now() + fetchStripe()` (พอกด Run Unit Test ไฟแดงขึ้นว่า *ต่อเน็ตไม่ได้และเวลาเปลี่ยนทุกวิ!*) ฝั่งขวาใช้ Pure Core + DI Slots ลากปลั๊กสลับระหว่าง `Production Adapters` กับ `In-Memory Fakes` เห็นเทสผ่านเขียวใน 2ms!
- **ไอเดีย Branching Scenario:** ฟังก์ชันส่วนลด Happy Hour ผูกติด `new Date()` และ DB ตรงๆ จนเขียนเทสไม่ได้ถ้าไม่รอ 5 โมงเย็นจริง — ให้รีแฟกเตอร์แยก Pure Calculation ออกและส่ง Clock/Repo เข้าทาง Parameter
- **มุมมองยุค Agentic AI:** โค้ดที่แยก Pure Logic + DI ชัดเจน ทำให้สั่ง AI เขียน Unit Test ที่แม่นและรันไวได้ง่ายกว่าโค้ดที่ทุกอย่างมัดรวมกันมาก
- **Rubric Checkpoints:**
  1. อธิบาย Dependency Injection ด้วยภาษาง่ายๆ (รับสิ่งที่พึ่งพาจากภายนอกแทนการสร้างผูกตายข้างใน) โดยไม่อ้างเฟรมเวิร์ก
  2. อธิบายแนวคิดแยก **Pure Business Logic** ออกจาก **Side Effects / I/O** (Functional Core, Imperative Shell)
  3. บอกประโยชน์จริง 2 อย่างได้: เทสได้ไว-นิ่ง และสลับผู้ให้บริการ/DB โดยไม่รื้อลอจิกหลัก
  4. รู้ขอบเขตว่าหุ้ม Interface เฉพาะตรง **Boundary** (DB, External API, Clock, Queue) ไม่ต้องหุ้มทุกคลาสในโปรเจกต์

---

## 6. `p09-test-doubles-mocking` — Mock, Stub, Fake และ Spy: ใช้ให้เป็นไม่ให้เทสผ่านหลอกๆ
- **Short Title:** `Test Doubles & Mocks` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** C
- **English Title:** Test Doubles: Stubs, Fakes, Spies, Mocks & The Over-Mocking Trap
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Mock กับ Stub ต่างกันยังไง และข้อเสียของการ Mock เยอะเกินไปคืออะไร?"* → คำตอบผิวๆ เรียกทุกอย่างว่า Mock และ Mock DB/Service หมดทุกชั้น จนเทสผ่านเขียว 100% แต่ขึ้น Production พังทันที!
- **ภาพในหัวที่ต้องได้:**
  - **Stub:** ตัวตอบคำถามสำเร็จรูป (เช่น บังคับ Weather API คืน `"ฝนตก"`)
  - **Fake:** ของจำลองที่ทำงานได้จริงแบบย่อส่วน (เช่น In-Memory Repo ที่เก็บ/ค้น/ลบได้จริง) — **มักให้เทสที่ทนทานและสมจริงกว่า Mock!**
  - **Spy:** แอบจดว่าฟังก์ชันถูกเรียกไปกี่ครั้ง ด้วยค่าอะไร
  - **Mock:** บังคับล่วงหน้าว่าต้องถูกเรียกแบบเป๊ะๆ ไม่งั้นเทสพัง — ใช้เฉพาะขอบเขตภายนอกที่เราคุมไม่ได้ (Payment Gateway, Email) อย่า Mock โค้ดภายในหรือ Mock DB จนไม่เคยรัน Query จริงเลย
- **Skill Map:** Prerequisites: `p09-clean-boundaries-di`, `p09-testing-strategy-pyramid` · Related: `p12-deterministic-guardrails`
- **ไอเดีย Bespoke Lab:** **The False-Green Mock Detector** — โค้ด API ที่มีบั๊กซ่อนใน SQL (`WHERE user_id` พิมพ์ผิดเป็น `WHERE userid`) เทียบ 2 ชุดเทส: *Over-Mocked Unit Test* (Mock DB คืนสำเร็จ → เขียวหลอกๆ ทั้งที่ SQL พัง!) กับ *Fake/Real-DB Integration Test* (จับ Error แดงทันที!)
- **ไอเดีย Branching Scenario:** เปลี่ยนชื่อฟังก์ชัน Helper ภายในโดยพฤติกรรม API เหมือนเดิมเป๊ะ แต่ Unit Test แดงไป 35 ข้อเพราะเขียน `toHaveBeenCalledTimes(1)` ผูกกับไส้ใน — ให้ปรับมาเทสที่ผลลัพธ์ (State Verification) แทน
- **มุมมองยุค Agentic AI:** **Over-Mocking เป็นนิสัยประจำตัวของ Coding Agent!** เวลาสั่งให้ AI เขียนเทสให้ผ่าน มันชอบ Mock ทับทุกอย่างจนได้เทสที่ผ่านตลอดกาลแต่กันบั๊กจริงไม่ได้เลย
- **Rubric Checkpoints:**
  1. แยกบทบาทของ Stub, Fake, Spy และ Mock ได้เข้าใจง่าย
  2. อธิบายกับดัก **Over-Mocking** (เทสผ่านหลอกๆ + เทสเปราะพังทุกครั้งที่รีแฟกเตอร์)
  3. รู้หลักเลือกจุดใช้ Test Double (เฉพาะ External Boundary อย่าง Payment/Email/Clock)
  4. เลือก State Verification (ตรวจผลลัพธ์จริง) ก่อน Interaction Verification (ตรวจจำนวนครั้งที่เรียก)

---

## 7. `p09-git-internals-workflows` — ผ่าไส้ใน Git: Commit Graph, Merge vs Rebase และ git bisect
- **Short Title:** `Git Internals` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** A
- **English Title:** Git Under the Hood: Commit DAG, Merge vs Rebase, Reflog & `git bisect`
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Merge กับ Rebase ต่างกันยังไง? ทำไมห้าม Rebase กิ่งที่แชร์กับคนอื่น?"* → คำตอบผิวๆ จำแค่คำสั่ง `git pull/push` พอเจอ Conflict หนักหรือเผลอ Reset ผิดก็แพนิก และไม่รู้ว่าในระดับ Object Model Git เก็บ Commit เป็น **DAG ของ Snapshots**
- **ภาพในหัวที่ต้องได้:**
  - **Object Model:** ระดับแนวคิดแต่ละ Commit ชี้ไปยัง Snapshot ของโปรเจกต์ทั้งก้อน (โดยบนดิสก์ Git บีบอัดประหยัดพื้นที่ด้วย Packfile Delta Compression และใช้ Hash ระบุตัวตน — SHA-1 40 หลักหรือ SHA-256 64 หลัก) **Branch** เป็นแค่ป้าย Pointer ชี้ไปยัง Commit หนึ่งบน DAG และ `HEAD` บอกว่าตอนนี้เรายืนอยู่ตรงไหน
  - **Merge:** ผูกสองกิ่งด้วย Merge Commit ใหม่ เก็บประวัติจริงตามเวลาครบ
  - **Rebase:** ยก Commit ไป **สร้าง Commit ใหม่ (Hash เปลี่ยน!)** ต่อท้ายกิ่งหลักเพื่อให้ประวัติเส้นตรงสวย → จึง **ห้าม Rebase กิ่งที่ Push แชร์ให้คนอื่นดึงไปทำต่อแล้ว** (และใช้ `--force-with-lease` แทน `--force` เสมอ!)
  - **`git bisect`:** ใช้ Binary Search ล่า Commit ตัวร้ายใน `O(log n)` (เงื่อนไข: บั๊กต้องเป็นแบบ Monotonic — ถ้าเป็น Flaky Bug ผลจะเพี้ยน!) และ **`git reflog`** คือตัวช่วยกู้ชีพเวลาเผลอ Reset พลาด!
- **Skill Map:** Prerequisites: `p03-binary-search-and-answer` · Related: `p11-cicd-and-release-strategies`
- **ไอเดีย Bespoke Lab:** **Interactive Commit Graph & Bisect Hunter** — กราฟ Commit Nodes + ป้าย `main`, `feature`, `HEAD` กดลอง `Merge` vs `Rebase` (เห็น Hash เปลี่ยนสีใหม่ตอน Rebase และเห็นสาเหตุที่ชนกับเพื่อน!) + มินิเกม **`git bisect`** ล่า Commit ตัวร้ายใน 16 Commits ภายใน 4 คลิก + ปุ่มกู้ชีพด้วย `git reflog`
- **ไอเดีย Branching Scenario:** เผลอรัน `git reset --hard HEAD~3` หายไป 3 Commits หรือ Rebase กิ่งที่เพื่อนดึงไปแล้วจน Push ไม่ผ่าน — ให้ใช้ `git reflog` กู้คืนและอธิบาย `--force-with-lease`
- **มุมมองยุค Agentic AI:** เวลาปล่อย AI Agent แก้หลายไฟล์ การทำ Atomic Commits เล็กๆ และการเข้าใจ `git diff`, `git worktree` และ `git bisect` คือตาข่ายนิรภัยที่ดีที่สุด
- **Rubric Checkpoints:**
  1. อธิบายได้ว่า Commit คือ Snapshot บน DAG (บีบอัดด้วย Packfile บนดิสก์) และ Branch คือแค่ Pointer
  2. เทียบ Merge กับ Rebase และบอกกฎทอง "ห้าม Rebase Shared Branch" พร้อม `--force-with-lease` ได้
  3. อธิบาย `git bisect` (Binary Search หา Bad Commit + ข้อจำกัดกับ Flaky Bug) และ `git reflog` (กู้ Commit ที่หลุด Reference) ได้
  4. ใช้ประวัติ Commit ที่อ่านง่ายและ Atomic เพื่อช่วยให้การ Review และ Rollback ปลอดภัยขึ้น

---

## 8. `p09-code-review-tech-communication` — Code Review และศิลปะการเล่า Technical Flow ให้คนฟังเก็ต
- **Short Title:** `Code Review & Flow` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** C
- **English Title:** Code Review Priorities & Structured Technical Communication
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เวลารีวิว PR คุณดูอะไรบ้าง?"* หรือเวลาต้องเล่าโปรเจกต์ในห้องสัมภาษณ์ → คำตอบผิวๆ พูดถึงแค่การจัดหน้า/ตั้งชื่อตัวแปร หรือเล่าโปรเจกต์สะเปะสะปะเริ่มจากรายละเอียดปลีกย่อยจนคนฟังจับต้นชนปลายไม่ถูก
- **ภาพในหัวที่ต้องได้:** *(แยกบทบาทชัดจาก `p12-auditing-ai-generated-code` ที่เน้นจับ 6 กับดักโค้ด AI — บทนี้เน้นลำดับความสำคัญการรีวิว PR และโครงสร้างการเล่าปากเปล่า!)*
  - **ลำดับการรีวิว PR (ใหญ่ไปเล็ก):** (1) Correctness, Edge Cases & Data/Security Impact → (2) Architecture & Boundaries → (3) Tests & Observability → (4) Readability (เรื่อง Style/Format ยกให้ Linter อัตโนมัติ!) และแยกคอมเมนต์ชัดระหว่าง **Blocker** กับ **Nitpick**
  - **สูตรเล่า Technical Flow 4 ชั้น (ใช้ได้ทั้งใน PR, Design Doc และห้องสัมภาษณ์):**
    1. **Context & Goal** (แก้ปัญหาอะไรใน 1 ประโยค)
    2. **End-to-End Flow** (ไล่เส้นทางหลักจากต้นจนจบทีละสถานี)
    3. **Trade-offs** (ทำไมเลือกท่านี้แทนอีกท่า)
    4. **Failure Modes & Verification** (ถ้าพังตรงนี้เกิดอะไรขึ้น และพิสูจน์/มอนิเตอร์ยังไง)
- **Skill Map:** Prerequisites: `p09-modularity-coupling-cohesion`, `p08-systematic-bug-triage` · Related: `p12-human-in-the-loop-and-career-moat`
- **ไอเดีย Bespoke Lab:** **4-Layer Articulation Builder & PR Triage Sorter** — โหมด 1: จัดเรียงการ์ดคำตอบสัมภาษณ์จาก "เล่าสะเปะสะปะ" ให้เข้าสูตร Top-Down 4 ชั้นแล้วเห็นคะแนนความชัดเจนที่ผู้ฟังจับประเด็นได้ใน 60 วิ โหมด 2: แยกคอมเมนต์ PR 12 ข้อลงถัง `Blocker / Non-Blocking Suggestion / Leave to Linter` พร้อมเทียบวิธีเขียนคอมเมนต์ที่สุภาพและตรงประเด็น
- **ไอเดีย Branching Scenario:** เพื่อนส่ง PR ยาว 1,200 บรรทัดมาขอรีวิวด่วนๆ บอกว่า *"เทสผ่านหมดแล้ว รีบ Merge หน่อย"* — ให้เลือกวิธีรับมืออย่างมืออาชีพ (เช็กจุดเสี่ยงสูงก่อน, เสนอแตก PR ถ้าใหญ่เกิน, แยก Blocker ออกจาก Nitpick)
- **มุมมองยุค Agentic AI:** ยุคนี้ทุกคนผลิต PR ใหญ่และเร็วขึ้นมาก ทักษะ **การรีวิวอย่างมีน้ำหนัก** และ **การอธิบายเหตุผลของระบบให้คนอื่นฟังรู้เรื่อง** กลายเป็นจุดแข็งที่สำคัญกว่าความเร็วในการพิมพ์โค้ดแล้ว
- **Rubric Checkpoints:**
  1. จัดลำดับการรีวิว PR ได้ (Correctness/Security/Data Impact → Architecture → Tests → Readability; Style ยกให้ Linter)
  2. แยก Blocker ออกจาก Nitpick และเขียนคอมเมนต์ที่โฟกัสที่โค้ดไม่ใช่ตัวบุคคลได้
  3. ใช้สูตรเล่า Technical Flow 4 ชั้น (**Context → Flow → Trade-off → Failure/Verify**) ตอบสัมภาษณ์ได้คล่อง
  4. อธิบายได้ว่า PR ที่ดีควรเล็ก โฟกัสเรื่องเดียว และมีคำอธิบาย "Why" + วิธีทดสอบแนบมาด้วย
