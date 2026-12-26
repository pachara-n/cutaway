# Pillar 05 — Frontend & Browser Engineering Internals (`frontend-browser`)

> **ทำไมเสานี้สำคัญ:** เบราว์เซอร์ไม่ใช่แค่หน้าต่างแสดง HTML แต่เป็น Runtime ที่ซับซ้อนเกือบเท่า OS ย่อมๆ การรู้ว่าเบราว์เซอร์วาดพิกเซลยังไง จัดคิวงานบน Main Thread ยังไง แยก State ยังไง และแคชไฟล์ยังไง จะช่วยให้คุณแก้หน้าเว็บกระตุก โหลดช้า และบั๊กข้อมูลตีกันได้แบบรู้จริงโดยไม่ติดกับเฟรมเวิร์กใด

**จำนวนบท:** 6 บท (`v1 Core` 3 บท · `v2 Expansion` 3 บท) · **Layer:** Web & Storage Core · **สีประจำเสา:** Flow Blue (`flow`)

---

## 1. `p05-browser-rendering-pipeline` — Browser Rendering Pipeline: กว่าจะได้พิกเซล (Reflow/Paint)
- **Short Title:** `Rendering Pipeline` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Browser Rendering Pipeline: DOM, CSSOM, Layout, Paint & Composite
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำไมการขยับด้วย `transform` ถึงลื่นกว่าเปลี่ยนค่า `top`/`left` หรือ `width`?"* → คำตอบผิวๆ ท่องแค่ *"transform ใช้ GPU"* แต่ไล่ขั้นตอน Pipeline (`Style → Layout → Paint → Composite`) ไม่ได้
- **ภาพในหัวที่ต้องได้:** เบราว์เซอร์เปลี่ยนโค้ดเป็นภาพผ่าน 5 ขั้น: แกะ **DOM + CSSOM** → รวมเป็น **Render Tree** → คำนวณขนาด/ตำแหน่งทุกกล่อง (**Layout / Reflow**) → ระบายสีและตัวอักษร (**Paint**) → ซ้อนชั้นภาพบน GPU (**Composite**) ถ้าเปลี่ยน `width` หรือ `top` ต้องรัน **Reflow + Paint ใหม่ทุกเฟรม** (จอ 60Hz มีงบแค่ ~16.6ms ต่อเฟรม และจอสมัยใหม่ 120Hz เหลือแค่ **8.3ms**!) แต่ถ้าใช้ `transform` / `opacity` จะข้ามไปจบที่ **Composite** บน GPU โดยตรง
- **Skill Map:** Prerequisites: `p04-request-lifecycle-e2e` · Related: `p05-browser-caching-web-vitals`, `p05-web-accessibility-semantics`
- **ไอเดีย Bespoke Lab:** **60Hz / 120Hz Pipeline Cutaway** — การ์ดขยับ 2 ตัวคู่กัน (`left/width` vs `transform`) พร้อมไฟ 5 สถานี (`DOM → Style → Layout → Paint → Composite`) กระพริบสดทุกเฟรม + สวิตช์สลับงบเฟรม `60Hz (16.6ms)` vs `120Hz (8.3ms)` + ปุ่มแกล้งทำ **Layout Thrashing** (อ่าน `offsetHeight` สลับแก้ `style` ในลูป)
- **ไอเดีย Branching Scenario:** Sidebar บนมือถือกระตุกเหลือ 18fps — ให้ไล่ดูจุดพังใน Pipeline และแก้จากการขยับ `width` เป็น `transform: translateX`
- **มุมมองยุค Agentic AI:** AI ชอบเขียนแอนิเมชันด้วยการเปลี่ยน `height`, `margin-top` หรือ `top` ตรงๆ ซึ่งรันดูดีบนเครื่องแรงแต่กระตุกหนักบนมือถือหรือหน้าที่มี DOM เยอะ
- **Rubric Checkpoints:**
  1. ไล่ลำดับ Rendering Pipeline ได้ครบ (`DOM + CSSOM → Render Tree → Layout → Paint → Composite`)
  2. แยกต้นทุนของ Reflow (Layout), Repaint และ Composite-only ได้
  3. อธิบาย Frame Budget (~16.6ms ที่ 60Hz และ ~8.3ms ที่ 120Hz) และผลที่เกิดเมื่อเกินงบได้
  4. รู้จักอาการ Layout Thrashing (Forced Synchronous Layout) และวิธีเลี่ยง

---

## 2. `p05-browser-event-loop-microtasks` — Browser Event Loop: Microtask, rAF, Macrotask และเว็บค้าง
- **Short Title:** `Browser Event Loop` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** C
- **English Title:** Browser Event Loop: Call Stack, Microtasks, rAF, Macrotasks & Node Comparison
- **กับดักตอนสัมภาษณ์:** เจอโจทย์ลำดับการพิมพ์ของ `Promise.then`, `requestAnimationFrame` และ `setTimeout(..., 0)` → คำตอบผิวๆ มักเดาผิดเพราะไม่รู้จัก **Microtask Queue**, ไม่รู้ว่า **`requestAnimationFrame (rAF)`** รันตอนไหน และไม่รู้ว่า Event Loop ของ Browser ต่างจาก Node.js (`libuv`) ยังไง
- **ภาพในหัวที่ต้องได้:** Main Thread ของเบราว์เซอร์รันทั้ง JS และวาดหน้าจอในเลนเดียวกัน กติกาคือ: รัน **Call Stack** จนว่าง → กวาด **Microtask Queue (`Promise.then`, `queueMicrotask`) ให้เกลี้ยงทุกตัว** (รวมตัวที่เกิดใหม่ระหว่างกวาด!) → เมื่อถึงจังหวะวาดเฟรม เบราว์เซอร์จะรัน **`requestAnimationFrame (rAF)`** (และกวาด Microtask ที่เกิดใน rAF!) แล้วค่อย **Layout + Paint** → จากนั้นจึงหยิบ **Macrotask (`setTimeout`, Click)** ตัวถัดไปทีละตัว *(เทียบสั้นกับ **Node.js/libuv**: ไม่มี Render/rAF แต่แบ่งเป็น Phases เช่น Timers → Poll → Check (`setImmediate`) และมี `process.nextTick` ที่แซงหน้า Promise Microtask ด้วย!)*
- **Skill Map:** Prerequisites: `p01-event-loop-vs-thread-pool`, `p05-browser-rendering-pipeline` · Related: `p08-flaky-and-heisenbugs`
- **ไอเดีย Bespoke Lab:** **Interactive Event Loop Machine (Browser + Node Mode)** — วาง 5 กล่อง (`Call Stack`, `Web APIs`, `Microtask Queue`, `rAF / Render Gate`, `Macrotask Queue`) มีโจทย์หลายชุด (รวมเคส `Promise` + `rAF` + `setTimeout` และเคส Long Task ที่ทำให้ไฟ Render ขึ้นแดง) พร้อมแท็บเปรียบเทียบ **Node.js `nextTick` vs `Promise` vs `setImmediate`**
- **ไอเดีย Branching Scenario:** กดเปิด Loading Spinner แล้วรันประมวลผล CSV 50,000 แถวในฟังก์ชันเดียวกัน แต่ผู้ใช้ไม่เคยเห็น Spinner ขึ้นเลย หน้าเว็บค้าง 3 วิแล้วโผล่ผลลัพธ์ทีเดียว — ให้วิเคราะห์ว่าทำไม Render Gate ไม่ได้โอกาสทำงาน และเลือกแก้ด้วย Web Worker / Chunking
- **มุมมองยุค Agentic AI:** AI มักแปะ `setTimeout(..., 0)` เป็น "ยาผีบอก" แก้บั๊กลำดับ State/DOM โดยไม่เข้าใจคิว Microtask และ rAF จนเกิด Flaky UI ตามมา
- **Rubric Checkpoints:**
  1. ไล่ลำดับ Call Stack → Microtask Queue (กวาดหมด) → `rAF` & Render → Macrotask (ทีละตัว) ได้เป๊ะ
  2. อธิบายได้ว่าทำไม `setTimeout(fn, 0)` ไม่ได้รันทันทีที่ 0ms และทำไม Long Task ทำให้ทั้งคลิกไม่ติดและแอนิเมชันค้าง (กระทบ INP)
  3. แยกความต่างสำคัญระหว่าง Browser Event Loop (`rAF`/Render) กับ Node.js (`libuv` phases, `nextTick` แซง Promise, `setImmediate`) ได้
  4. เสนอทางออกสำหรับงานหนักฝั่งเบราว์เซอร์ได้ (Web Workers, แบ่ง Chunk)

---

## 3. `p05-rendering-modes-hydration` — CSR, SSR, SSG และ Hydration: เลือกท่าเรนเดอร์ให้เหมาะกับงาน
- **Short Title:** `CSR, SSR & Hydration` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Web Rendering Modes: CSR, SSR, SSG, Hydration & Islands
- **กับดักตอนสัมภาษณ์:** โดนถาม *"SSR กับ CSR ต่างกันยังไง และ Hydration คืออะไร?"* → คำตอบผิวๆ ตอบแค่ *"SSR ดีต่อ SEO"* แต่อธิบายไม่ได้ว่าทำไมหน้า SSR ถึง **มองเห็นแล้วแต่กดปุ่มยังไม่ติดชั่วครู่** (Hydration Gap) และทำไมเว็บอย่าง Cutaway ถึงเลือก SSG + Islands
- **ภาพในหัวที่ต้องได้:**
  - **CSR:** ส่งกล่องเปล่า + JS ก้อนใหญ่ เบราว์เซอร์ประกอบหน้าเอง (เห็นช้ากว่าแต่สลับหน้าต่อไว)
  - **SSG:** ประกอบ HTML เสร็จไว้ตั้งแต่ตอน Build ส่งจาก CDN ในเสี้ยววินาที เหมาะกับเนื้อหาที่ไม่เปลี่ยนเฉพาะบุคคลทุกวินาที
  - **SSR:** ประกอบ HTML สดที่เซิร์ฟเวอร์ตามคำขอ เห็นเนื้อหาไวและดีต่อ SEO แต่เซิร์ฟเวอร์ทำงานหนักขึ้น
  - **Hydration:** ขั้นตอนที่เบราว์เซอร์โหลด JS มา "เสียบ Event Listener" เข้ากับ HTML ที่เห็นอยู่แล้ว (และ **Islands Architecture** คือการ Hydrate เฉพาะจุดที่ต้องโต้ตอบ ไม่ต้องปลุกทั้งหน้า!)
- **Skill Map:** Prerequisites: `p05-browser-rendering-pipeline`, `p04-http-evolution` · Related: `p05-browser-caching-web-vitals`
- **ไอเดีย Bespoke Lab:** **4-Mode Timeline Race (CSR vs SSR vs SSG vs Islands)** — จำลองเปิดหน้าบทความเดียวกันบนเน็ต 4G ช้าๆ แสดง 4 แถบเวลาเทียบกันพร้อมหมุด `TTFB`, `FCP (เห็นข้อความ)` และ `TTI (กดปุ่มได้จริง)` เห็นชัดช่วง "เห็นแต่กดไม่ได้" ของ SSR และเห็น Islands ลดขนาด JS ที่ต้อง Hydrate ลงฮวบ
- **ไอเดีย Branching Scenario:** ทีมต้องเลือกโหมดเรนเดอร์ให้ 3 หน้าในระบบเดียวกัน: หน้า Docs/Blog, หน้าสินค้าที่ราคาเปลี่ยนบ่อยและต้องติด SEO, และหน้า Admin หลังล็อกอิน — ให้เลือกให้ตรง Trade-off ของแต่ละหน้า
- **มุมมองยุค Agentic AI:** AI สร้าง Hydration Mismatch Bug บ่อยมาก (เช่น อ่าน `window`, `localStorage` หรือ `new Date()` ตอนเรนเดอร์ฝั่ง Server ทำให้ HTML สองฝั่งไม่ตรงกัน — แบบที่เราป้องกันไว้ใน Cutaway!)
- **Rubric Checkpoints:**
  1. เทียบ CSR, SSR และ SSG ในมิติ TTFB, FCP, TTI, SEO และภาระเซิร์ฟเวอร์ได้
  2. อธิบายความหมายของ Hydration และสาเหตุของ Hydration Mismatch ได้
  3. อธิบายแนวคิด Partial Hydration / Islands Architecture ได้ชัดเจน
  4. เลือกโหมดเรนเดอร์ตามลักษณะของแต่ละหน้าเว็บ ไม่ใช้โหมดเดียวเหมาทั้งระบบ

---

## 4. `p05-client-vs-server-state` — Client State กับ Server State: แยกให้ขาดก่อนข้อมูลตีกัน
- **Short Title:** `Client vs Server State` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** C
- **English Title:** Client State vs Server State, Out-of-Order Races & Optimistic UI
- **กับดักตอนสัมภาษณ์:** โดนถาม *"แยกประเภท State ฝั่ง Frontend ยังไง และจัดการเคสยิง API สองรอบกลับมาไม่เรียงลำดับยังไง?"* → คำตอบผิวๆ โยนทุกอย่างเข้า Global Store ก้อนเดียวแล้วเจอปัญหาข้อมูลเก่าค้าง หรือพิมพ์ค้นหาไวๆ แล้วคำตอบของคำเก่าวิ่งมาทับคำใหม่
- **ภาพในหัวที่ต้องได้:** **Client State** คือสถานะบนจอที่เราเป็นเจ้าของคนเดียว (Modal เปิดไหม, ธีม, คำที่กำลังพิมพ์) ส่วน **Server State** (รายการสินค้า, ยอดเงิน) เป็นแค่ **"สำเนาแคชชั่วคราว"** ของข้อมูลจริงบนเซิร์ฟเวอร์ ซึ่งเก่าได้ทุกเมื่อ ต้องจัดการ Loading/Error, Cache Invalidation, Request Cancellation (กัน Out-of-Order Race Condition) และ Optimistic Update พร้อม Rollback เมื่อ API พัง
- **Skill Map:** Prerequisites: `p05-rendering-modes-hydration` · Related: `p08-flaky-and-heisenbugs`
- **ไอเดีย Bespoke Lab:** **Search Race Condition & Optimistic Rollback Lab** — ช่อง Search ที่พิมพ์ `"a"` (API ช้า 900ms) แล้วพิมพ์ต่อ `"ab"` (API ไว 200ms) สลับเปิด-ปิด `AbortController` เห็นคำตอบเก่าของ `"a"` วิ่งกลับมาทับ `"ab"` ต่อหน้าต่อตา พร้อมปุ่ม **Optimistic Like** ที่มีปุ่มแกล้ง Server Error 500 เพื่อดูการ Rollback กลับ
- **ไอเดีย Branching Scenario:** แก้ชื่อสินค้าเสร็จแล้วกดกลับหน้ารายการ แต่หน้าจอยังโชว์ชื่อเก่าจนกว่าจะกด F5 — ให้วิเคราะห์ปัญหา Cache Invalidation และแหล่งเก็บหลักฝั่ง Client
- **มุมมองยุค Agentic AI:** AI ชอบดึง API ด้วย `useEffect + fetch` แบบไม่มี `AbortController` และชอบก๊อปปี้ Server State ไปเก็บซ้ำใน Local State จนข้อมูลสองฝั่งตีกัน
- **Rubric Checkpoints:**
  1. แยก Client State, URL State และ Server State (Remote Cache) ออกจากกันได้
  2. อธิบายปัญหา Out-of-Order Response Race Condition และวิธีแก้ (`AbortController` / Sequence Guard)
  3. อธิบายแนวคิด Stale-While-Revalidate และ Cache Invalidation ฝั่ง Frontend ได้
  4. อธิบาย Optimistic UI พร้อมขั้นตอน Rollback เมื่อคำขอล้มเหลวได้

---

## 5. `p05-browser-caching-web-vitals` — Browser Caching (Cache-Control, ETag) และ Core Web Vitals
- **Short Title:** `Browser Cache & CWV` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** B
- **English Title:** HTTP Browser Caching & Core Web Vitals (LCP, INP, CLS)
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Deploy ไฟล์ JS ใหม่แล้วจะทำยังไงให้ผู้ใช้ไม่ติดไฟล์เก่าใน Browser Cache?"* → คำตอบผิวๆ ตอบว่า *"ให้ลูกค้ากด Ctrl+F5"* และเข้าใจผิดว่า `no-cache` แปลว่า "ห้ามแคช"
- **ภาพในหัวที่ต้องได้:**
  - **Caching 2 สเต็ป:** ไฟล์ที่มี Content Hash ในชื่อ (`app.8f3a1c.js`) ตั้ง `Cache-Control: public, max-age=31536000, immutable` แคชยาว 1 ปีได้เลยเพราะชื่อไฟล์เปลี่ยนทุกครั้งที่แก้โค้ด ส่วน `index.html` ตั้ง `no-cache` (เก็บไว้ได้แต่ต้องเช็กกับเซิร์ฟเวอร์ก่อนใช้ทุกครั้งด้วย `ETag` → ถ้าไม่เปลี่ยนตอบแค่ `304 Not Modified`!)
  - **Core Web Vitals 3 ตัว:** **LCP** (ของชิ้นหลักโผล่ไวแค่ไหน), **INP** (กดแล้วหน้าจอตอบสนองไวแค่ไหน), **CLS** (ของบนจอกระโดดหนีนิ้วไหม)
- **Skill Map:** Prerequisites: `p04-http-evolution`, `p05-browser-rendering-pipeline` · Related: `p07-caching-strategies-pitfalls`, `p11-reverse-proxy-cdn-edge`
- **ไอเดีย Bespoke Lab:** **Cache Header Simulator & CLS Jumper** — โหมด 1: ปรับ Header (`no-store` / `no-cache + ETag` / `max-age + immutable`) แล้วกด "โหลดซ้ำ" กับ "Deploy เวอร์ชันใหม่" ดูผล `disk cache` vs `304` vs ติดไฟล์เก่า โหมด 2: จำลองโหลดรูป/แบนเนอร์แบบไม่จองพื้นที่ เห็นปุ่ม "จ่ายเงิน" กระโดดหนีนิ้วไปกดโดน "ยกเลิก" พร้อมตัวเลข CLS พุ่งสีแดง
- **ไอเดีย Branching Scenario:** หลัง Deploy แก้บั๊กหน้าเว็บ ลูกค้าหลายรายยังเจอหน้าเก่าอยู่ — ให้ตรวจ Header ของ `index.html` และวางระบบ Content Hashing ที่ถูกต้อง
- **มุมมองยุค Agentic AI:** AI มักสร้าง `<img>` โดยไม่ระบุ `width/height` หรือ `aspect-ratio` และบางทีเผลอใส่ `loading="lazy"` ให้รูป Hero ด้านบนจนทำ LCP พัง
- **Rubric Checkpoints:**
  1. แยก `no-store` (ห้ามเก็บเลย) กับ `no-cache` (เก็บได้แต่ต้องเช็กด้วย ETag ก่อนใช้) ได้
  2. อธิบายกลยุทธ์ Content Hash + `immutable` คู่กับ `index.html` ที่ Revalidate เสมอได้
  3. นิยาม LCP, INP และ CLS พร้อมวิธีแก้ตรงจุดของแต่ละตัวได้
  4. อธิบายการทำงานของ `ETag` / `If-None-Match` → `304 Not Modified` ได้

---

## 6. `p05-web-accessibility-semantics` — Accessibility & Semantic HTML: ทำไมไม่ควรทำปุ่มจาก `<div>`
- **Short Title:** `Accessibility (a11y)` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** C
- **English Title:** Web Accessibility (a11y), Semantic HTML & Keyboard Flows
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำไมเราควรใช้ `<button>` แทน `<div onClick>`?"* → คำตอบผิวๆ ตอบแค่ *"เพื่อความถูกต้องตามมาตรฐาน"* แต่แจกแจงไม่ได้ว่า `<button>` แถมพฤติกรรมอะไรให้ฟรีๆ บ้าง
- **ภาพในหัวที่ต้องได้:** เบราว์เซอร์สร้าง **Accessibility Tree** คู่ขนานกับ DOM เพื่อให้คีย์บอร์ดและ Screen Reader ใช้งานเว็บได้ แท็ก `<button>` แถมความสามารถมาให้ฟรี 5 อย่าง: กด `Tab` โฟกัสได้, กด `Enter`/`Space` ทำงานได้, บอกบทบาทว่าเป็นปุ่ม, รองรับสถานะ `disabled` และไม่พังบน Assistive Tech ส่วน ARIA เป็นทางเลือกสุดท้ายเมื่อไม่มีแท็ก Semantic รองรับเท่านั้น
- **Skill Map:** Prerequisites: `p05-browser-rendering-pipeline` · Related: `[]`
- **ไอเดีย Bespoke Lab:** **DOM vs Accessibility Tree Inspector** — การ์ด UI เดียวกัน 2 ฝั่ง (`<div>` ล้วน vs Semantic `<nav>/<button>/<label>`) ให้ลองกด `Tab` ไล่โฟกัสและเปิดโหมด **"Screen Reader X-Ray"** เห็นชัดว่าฝั่ง `<div>` กด Tab ข้ามปุ่มไปหมดและโปรแกรมอ่านจอเงียบกริบ!
- **ไอเดีย Branching Scenario:** กดเปิด Modal ยืนยันลบข้อมูลแล้วกด `Tab` โฟกัสหลุดออกไปกดปุ่มด้านหลังแถมกด `Esc` ปิดไม่ได้ — ให้แก้ Focus Trap, คืน Focus ตอนปิด และ ARIA attributes ที่จำเป็น
- **มุมมองยุค Agentic AI:** AI ชอบสร้าง Custom Dropdown/Card ที่กดได้ด้วย `<div onClick>` และชอบใส่ `outline: none` ลบวงแหวนโฟกัสออกจนคนใช้คีย์บอร์ดมองไม่เห็นว่าโฟกัสอยู่ตรงไหน
- **Rubric Checkpoints:**
  1. แจกแจงความต่างของ `<button>` กับ `<div onClick>` ในมุม Keyboard, Focus, Semantics และ Accessibility Tree ได้
  2. อธิบายกฎข้อแรกของ ARIA (ใช้ Native Semantic HTML ก่อนเสมอ ไม่ใช้ ARIA แปะแก้แท็กผิด)
  3. รู้พื้นฐานที่ต้องมีจริง: Label ของ Form, Focus Visible, Modal Focus Trap + `Esc`, และ Color Contrast (ไม่พึ่งสีอย่างเดียว)
  4. เข้าใจว่า a11y ช่วยให้เว็บดีขึ้นสำหรับทุกคน (Power User ที่ใช้คีย์บอร์ด, มือถือกลางแดด, SEO)
