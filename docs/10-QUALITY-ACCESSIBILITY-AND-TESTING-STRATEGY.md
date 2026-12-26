# 10 — กลยุทธ์คุมคุณภาพ, Accessibility (a11y) และการเทส (Quality, Accessibility & Testing Strategy)

โปรเจกต์ระยะยาวที่โตจาก 3 บทนำร่องไปจนถึง 50 บท `v1 Core` และ 90 บทฉบับเต็ม จะพังเงียบๆ ได้ง่ายมากถ้าไม่มีรั้วตรวจอัตโนมัติ เอกสารนี้วางมาตรฐานตรวจคุณภาพที่เบา รันไว และจับบั๊กจริงได้ตั้งแต่ก่อน Commit

---

## 1. 4 ชั้นของการตรวจคุณภาพ (Quality Safety Net)

### ชั้นที่ 1: Build-Time Content, Schema & Graph Validation (`npm run check`)
- **TypeScript Strict Mode:** `strict: true`, `noUncheckedIndexedAccess: true`
- **Astro v5 Content Collections + Zod (`discriminatedUnion`):** ตรวจทุกไฟล์ใน `src/content/` — บท `published` ที่ขาดฟิลด์สำคัญหรือใส่ Rubric น้อยกว่า 4 ข้อจะ Build ไม่ผ่านทันที ส่วนบท `planned` ตรวจเฉพาะ Metadata โครงร่างโดยไม่ต้องยัด `"TODO"`
- **Graph & Integrity Script (`scripts/verify-graph.ts`):**
  1. ตรวจว่าทุก `slug` ใน `prerequisites`, `relatedLessons` และ `src/data/tracks.ts` มีตัวตนจริง
  2. ตรวจว่ากราฟ `prerequisites` ไม่มีวงรอบ (**0 Cycles**)
  3. ตรวจว่า **`v1 Core` ปิดสมบูรณ์ 100%** (ห้ามมีบท `v1` พึ่งพา Prerequisite ใน `v2`)
  4. ตรวจว่าบท `published` มีไฟล์ Scenario `.yaml` จริง, ไม่มี Cycle ใน Decision Tree, มีอย่างน้อย 1 เส้นทางจบแบบ `resolved` และใน `.mdx` มีการ import Lab จาก `../../labs/` จริง
  5. ตรวจเพดานความยาวชื่อบท (`titleTh ≤ 60` และ `shortTitleTh ≤ 24` ตัวอักษร)

### ชั้นที่ 2: Unit Tests สำหรับ Pure Logic (`Vitest`)
เน้นเทสเฉพาะแกนคำนวณที่พังแล้วกระทบหนัก (ไม่เสียเวลาเขียน Snapshot UI ที่เปราะ):
1. **Bespoke Lab Models (`src/labs/*/logic.ts`):**
   - `p06-indexing-deep-dive`: ตรวจ Tree Hops + Leaf Scan ของ ESR vs ERS ทั้งเคส Range แคบ (ERS ชนะ) และ Range กว้าง + `LIMIT` (ESR ชนะ) รวมถึง Write Penalty
   - `p01-concurrency-race-conditions`: ตรวจจังหวะสลับ `Read → Check → Write` ที่ทำให้เกิด Double-Spend และตรวจว่าเปิด Atomic แล้วกันได้ทุกตารางเวลา
   - `p04-request-lifecycle-e2e`: ตรวจสถานะ 7 สถานีและ Error Output ของ Fault Injector ทั้ง 4 ตัว
2. **Branching Simulator Engine:** ตรวจ 2-step turn (`choosing → outcome_revealed`), Undo Turn, แยก `dead_end` ออกจาก `resolved`
3. **Storage, Streak & Thai Search (`src/stores/`, `src/lib/`):**
   - Safe `Zod.safeParse` เมื่อเจอ JSON พังหรือ `localStorage` ถูกบล็อก
   - Local Calendar Streak (ตรวจเคส 00:30 น. เวลาไทย UTC+7, ข้ามเดือน/ข้ามปี และตรวจว่าหยุดไป 2 วันแล้ว `currentStreak` ตกเป็น `0` สดๆ ไม่ค้างเลขเก่า)
   - Smart Merge ของ Export/Import JSON
   - `thaiSearch.ts` (`Intl.Segmenter('th')`): ตรวจค้นคำไทยติดกันไม่มีเว้นวรรค เช่น `"ไล่บั๊ก"`, `"ฐานข้อมูล"`, `"แยกชั้น"` ว่าเจอครบทุกบทที่เกี่ยวข้อง

### ชั้นที่ 3: Interaction & Hydration Smoke Tests (`Playwright`)
รันตรวจ Flow หลักก่อนปล่อยทุก Phase:
- **Zero Console / Hydration Errors:** เปิดหน้า `/`, `/curriculum`, `/learn/[slug]` พร้อมข้อมูล `localStorage` ที่มีอยู่แล้ว (Theme Dark, Cram On, Streak > 0) ต้อง **ไม่มี React Hydration Mismatch หรือ Console Error แม้แต่ตัวเดียว**
- **Cram Mode Across `<ClientRouter />`:** เปิด `stickyCramMode` → กดเปลี่ยนไปบทถัดไป → ตรวจว่า `html[data-cram="true"]` ทำงานทันทีโดยไม่กระพริบ `.cram-prose` และกดขยาย `<LabBreakout>` ชั่วคราวเล่นได้ปกติ
- **WebGL Context Disposal & Fallback:** ทดสอบสลับไปมาระหว่าง 2 บท 3D ผ่าน `<ClientRouter />` 5 รอบติดกันต้องไม่เกิด `WARNING: Too many active WebGL contexts` และเมื่อจำลองสภาพไม่มี WebGL ต้องขึ้น 2D Fallback โดยไม่แครช
- **Bespoke Lab + Branching + Persistence:** กดปรับค่าใน Step Deck, เล่น Branching จนจบสาย `resolved`, รีเฟรชหน้า → สถานะ `ซ้อมแล้ว` และ Rubric ที่ติ๊กไว้ยังอยู่ครบ
- **Backup Round-Trip (Phase 2+):** Export JSON → Reset → Import กลับ → ข้อมูลและ Streak กลับมาครบ 100%

### ชั้นที่ 4: Editorial & Technical Accuracy Review (ตรวจด้วยคนก่อนปล่อยทุกบท)
- ตรวจตาม 5 ข้อใน [`02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md`](./02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md) (Read-Aloud Test, Anti-Calque, Gender-Neutral Phrasing, Glossary)
- ตรวจ Fact-check กลไกวิศวกรรมและ Trade-off โดยเฉพาะจุดที่พฤติกรรมจริงต่างจากตำราเก่า (เช่น MVCC ใน Postgres/MySQL, B+Tree, TLS 1.3, CORS Simple Request)

---

## 2. มาตรฐาน Accessibility (a11y)

- **Keyboard Navigation ครบและไม่ชนกัน:**
  - `Cmd+K` / `Ctrl+K` เปิด-ปิด Search (Phase 2+), ใช้ `↑/↓` และ `Enter` เลือกบท
  - ใน Bespoke Lab: `←/→` สเต็ป, `Space` เล่น/หยุด, `R` รีเซ็ต — **ต้องข้ามการทำงานเมื่อ Focus อยู่ที่ `<button>`, `<input>`, `<select>` หรือ `<textarea>`**
  - บน Skill Map (Phase 2+): โหนดทุกตัวเป็น `<button>` แท้ โฟกัสด้วย `Tab` ได้พร้อม `aria-label` บอกชื่อบทและสถานะ
- **Color Independence (ไม่พึ่งสีอย่างเดียว):** ทุกจุดที่ใช้สี Semantic ต้องมีไอคอน ข้อความ หรือลักษณะเส้นกำกับคู่เสมอ (เส้นทึบ vs เส้นประ, ป้าย Hit/Fault มีคำกำกับ)
- **Reduced Motion:** เคารพ `prefers-reduced-motion: reduce` และ `<html data-reduced-motion="true">` ตั้งแต่เฟรมแรก
- **Contrast Ratio:** ข้อความปกติ ≥ 4.5:1, ข้อความใหญ่/เส้นขอบสำคัญ ≥ 3:1 ทั้ง Light และ Dark Mode

---

## 3. นิยามของคำว่า "เสร็จ 1 บท" (Lesson Definition of Done)

บทเรียน 1 บทจะถูกเปลี่ยนจาก `planned` → `published` ได้เมื่อผ่านครบทุกข้อ:
- [ ] เนื้อหาครบทั้ง 6 Stages + Cram Summary + Honest Trade-off + AI-Era Pitfall
- [ ] ผ่าน Editorial Read-Aloud Test (ภาษาไทยธรรมชาติ ไร้คำแปลทื่อ เป็นกลางทางเพศ ชื่อบท ≤ 60 ตัวอักษร)
- [ ] มี Bespoke Lab อย่างน้อย 1 ตัวที่ผ่าน Craft Bar ครบ 7 ข้อ (ไม่ทำ Simulation ปลอม) + มี Unit Test ของ `logic.ts`
- [ ] มี Branching Scenario `.yaml` 3–4 ชั้น ที่มีทั้งทางถูก ทางรอง และทางพลาดที่แสดงผลกระทบจริง
- [ ] มี Rubric 4–6 ข้อ, กล่องเทียบ `Junior vs Solid Mid` และ `Interview Phrasing (TH/EN)`
- [ ] ตรวจแสดงผลทั้ง Light/Dark Mode, Cram Mode, Desktop และ Mobile แล้วไม่พัง
- [ ] รัน `npm run check` (TypeScript + Zod + `verify-graph.ts` + Vitest) ผ่านเขียว 100%
