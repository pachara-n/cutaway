# 09 — มาตรฐานการปั้น Bespoke Lab และ Shared Lab Kit (Bespoke Lab Craft & Shared Kit)

เรายึดมั่นแนวทาง **Bespoke Hand-Crafted Labs แทบทุกบท** (แนว Bartosz Ciechanowski / Sam Rose / Josh W. Comeau) โดยแบ่งสร้างเป็น **`v1 Core` (50 บท)** ก่อนต่อยอดสู่ **`v2 Expansion` (40 บท)** เพื่อให้ทุกบทมี Simulation ที่มีเอกลักษณ์จริง ไม่ซ้ำซาก และไม่เร่งทำแบบลวกๆ

---

## 1. แนวคิด "Split-Screen Studio + Procedural 3D Cutaway Kit — Extract via Rule of Three"

- **Procedural 3D Cutaway Kit (`src/lib/cutaway3d/` — โค้ดล้วน 0 ไฟล์รูป):** สร้างตั้งแต่ Phase 0 เพื่อเป็นชิ้นส่วนพื้นฐานของ Concept 1 (`CutawayCanvas`, `BlueprintStage`, `GlassNode`, `OpticalPipe`, `DiskPlatter`, `ServerBlade`, `FloatingLabel3D`) ให้ทุกบท 3D มีแสง, วัสดุแก้ว และคุณภาพระดับเดียวกันโดยไม่เสียเวลาเขียน boilerplate Three.js ซ้ำทุกบท
- **อย่าออกแบบ Shared Lab Kit (2D Controls) ในสุญญากาศตอน Phase 0:** ใน Phase 1 เราจะปั้น **3 บทนำร่องจริงให้เสร็จก่อน** (`p06-indexing-deep-dive` 3D, `p04-request-lifecycle-e2e` 3D, `p01-concurrency-race-conditions` Precision 2D) แล้วค่อยสกัดแผงสเต็ปและคอนโทรลที่ใช้ร่วมกันจริงออกมาเป็น **Shared Lab Kit 8 คอมโพเนนต์** ใน `src/components/lab-kit/`
- **Bespoke Lab Soul (`src/labs/<slug>/`):** แยก Pure TypeScript Model (`logic.ts` + `logic.test.ts`) ออกจาก 3D/2D View (`*Stage.tsx`) ทุกบท โดยเวทีฝั่งขวา (66%) จะรับ `stagePreset` จาก Step ปัจจุบันทางฝั่งซ้าย (34%) เพื่อเลื่อนมุมกล้องและเปิดผ่ากลไกทีละขั้น!
- **เกณฑ์เลือก `webgl-3d` vs `precision-2d`:** บทที่เป็นกลไกเชิงโครงสร้าง/ชั้นระบบ (B+Tree, Request Lifecycle, Docker Layers, Caching, Load Balancing) ใช้ **`webgl-3d` (Three.js)** ส่วนบทที่เป็นแกนเวลาหรือบรรทัดโค้ด (Concurrency Timeline, Code Diff Audit, Stack Trace) ใช้ **`precision-2d`** ภายใต้กรอบ Dark Workbench แบบ Concept 1 เดียวกันเพื่อให้ข้อมูลคมชัดที่สุด!

---

## 2. สเปกของ Shared Lab Kit (8 คอมโพเนนต์มาตรฐาน — ชื่อตรงกันทุกเอกสาร)

1. **`LabFrame`** — กรอบมาตรฐานของทุก Bespoke Lab: Header Bar (ชื่อ Lab + ปุ่ม Reset + คีย์ลัด `?`), แถบ Guided Experiment Prompt, พื้นที่ Stage (`--bg-elevated`), แถบ Live Telemetry (`tabular-nums`) และ Narrator Caption (`≤ 90 ตัวอักษร`)
   - *Keyboard Guard สำคัญ:* คีย์ลัด `Space` (เล่น/หยุด), `←/→` (สเต็ป), `R` (รีเซ็ต) ทำงานเฉพาะเมื่อ Focus อยู่ในกรอบ Lab **และข้ามทันทีเมื่อ `e.target` เป็น `<button>`, `<input>`, `<select>`, `<textarea>` หรือ `[contenteditable]`** เพื่อไม่ให้กด `Space` บนปุ่ม `Reset` แล้วเผลอไปชนกัน!
2. **`StepController`** — ปุ่ม `Step Back (←)`, `Play / Pause (Space)`, `Step Next (→)`, `Reset (R)`, ตัวปรับความเร็ว `0.5x / 1x / 2x` และแถบ Step Scrubber
3. **`ControlBar`** — ชุดตัวควบคุมมาตรฐาน: Segmented Toggle (สลับโหมดเทียบ), Tactile Slider (ปรับตัวแปรต่อเนื่อง) และ Fault Injector Button (ปุ่มขอบสีแดง `--eng-fault` กดแกล้งระบบให้พัง)
4. **`BranchingSimulator`** — ตัวรัน Decision Tree กลางที่อ่านจาก `src/content/scenarios/*.yaml`:
   - ทำงาน 2 จังหวะต่อเทิร์น (`choosing → outcome_revealed`) พร้อม Breadcrumb แนวนอน (คำนวณเลขเทิร์นสดจาก `trail.length + 1`)
   - ปุ่ม **"ย้อน 1 ขั้นลองทางอื่น"** เพื่อชวนให้กดลองทางผิดดูผลพังจริง
   - แยก `endingType: 'resolved'` (ปลดล็อก Debrief + อัปเดตเป็น `ซ้อมแล้ว`) ออกจาก `endingType: 'dead_end'` (ชนทางตันเร็วเกินไป → ชวนย้อนกลับไปแก้ให้ผ่านจริงก่อน)
5. **`RubricChecklist`** — รายการ Checkpoints 4–6 ข้อที่พับรายละเอียดไว้ก่อน มีปุ่ม `เปิดเช็กทีละข้อ` + ช่องติ๊กเซฟลง `localStorage`
6. **`AnswerComparison`** — กล่องวางเทียบสองฝั่ง (`คำตอบผิวๆ ที่มักพลาด` vs `คำตอบที่ไล่ครบ Flow`) พร้อมไฮไลต์จุดที่เติมเข้ามา
7. **`InterviewPhrasingCard`** — แท็บสลับ `ภาษาไทย (เป็นกลางทางเพศ)` / `English (Practical Phrasing)` พร้อมปุ่ม Copy
8. **`CodeSnippet`** — แสดง Pseudocode / Raw HTTP / SQL / Shell (คอมเมนต์ไทยสั้นๆ เฉพาะอธิบาย "ทำไม") พร้อมไฮไลต์บรรทัดตาม Step ปัจจุบันของ Lab

---

## 3. มาตรฐานคุณภาพของ Bespoke Lab 1 ชิ้น (The 7-Point Craft Bar)

ก่อนถือว่า Bespoke Lab ของบทใดผ่านมาตรฐาน ต้องเช็กให้ครบทั้ง **7 ข้อ**:

1. **Manipulable (จับปรับได้อย่างน้อย 1 ตัวแปร):** ห้ามทำแค่ Animation เล่นวนเหมือน GIF ผู้ใช้ต้องเปลี่ยน input, สลับโหมด หรือกดแกล้งให้พังแล้วเห็นผลต่างจริง
2. **Causally Legible (เห็นเหตุและผลใน 3 วินาที):** ขยับตัวแปรแล้วเห็นการเปลี่ยนแปลงทันทีผ่านสี Semantic, ตัวเลข Telemetry และ Narrator Caption 1 บรรทัด
3. **Truthful Mechanics (กลไกต้องตรงความจริงทางวิศวกรรม):** ห้ามบิดเบือนกลไก เช่น B+Tree ต้องสะท้อน Tree Hops + Leaf Scan จริง, ESR vs ERS ต้องโชว์จุดที่แต่ละฝั่งชนะจริง, Guardrails ต้องโชว์เคส Business Logic Bug ที่ Linter/Type จับไม่ได้
4. **Zero Scripted Theater (ห้ามทำ Simulation ปลอมแบบติ๊กกล่องแล้วโชว์ผลฮาร์ดโค้ด):** แม้ในบทแนว Process/Judgment (เช่น RCA, Testing Strategy, Context/Spec, Shell Diagnostics) ต้องสร้างเป็น **กลไกเชิงเหตุผลจริง** เช่น Causal Fault Tree, Mutation Catcher, Ambiguity Constraint Checker หรือ Preset Command-Chip Pipeline ที่กรอง Log จริง!
5. **Pure Logic Separation (`logic.ts`):** แยก State Machine / Simulation Engine ออกจาก JSX/Motion เพื่อให้เขียน Unit Test ตรวจ Edge Cases ได้ทุกบท
6. **Keyboard & Reduced-Motion Ready:** สเต็ปด้วย `←/→` ได้ (พร้อม Interactive Element Guard) และยังสื่อความหมายครบ 100% เมื่อเปิด Reduced Motion
7. **Honest Edge Case & Trade-off:** ต้องมีอย่างน้อย 1 จุดที่โชว์ด้านมืดหรือต้นทุนที่ต้องแลก (เช่น ปุ่ม `INSERT 1,000 แถว` ใน Index Lab เพื่อโชว์ Write Penalty!)

---

## 4. 3 กลุ่มรูปแบบ Visualization หลัก และชุดบทนำร่อง Phase 1

ทุก Bespoke Lab ใน 90 บทจะตกอยู่ใน 3 Archetypes นี้ และ **Phase 1 Vertical Slice (3 บท)** ถูกคัดเลือกให้ครอบคลุมครบทั้ง A + B + C โดยไม่มี Prerequisite ค้าง:

| Archetype | ลักษณะการจำลอง | บทนำร่อง Phase 1 | ตัวอย่างบทอื่นในกลุ่มนี้ |
|---|---|---|---|
| **A. Data Structure & State Mechanics** | จัดการโหนด, ตัวชี้, ช่องหน่วยความจำ, ตาราง, คิว และเทียบต้นทุนการอ่าน-เขียน | **`p06-indexing-deep-dive`** *(B+Tree, ESR vs ERS, Covering & Write Penalty — พร้อม Mini-Recap B+Tree ยืนเดี่ยวได้)* | `p01-data-representation-utf8-floats`, `p02-hash-tables-collisions`, `p03-sliding-window`, `p06-sql-semantics-joins-windows` |
| **B. End-to-End Flow & Fault Isolation** | แพ็กเก็ต/Request วิ่งผ่านหลาย Layer พร้อมปุ่ม Inject Fault, Waterfall และเครื่องมือไล่แยกชั้น | **`p04-request-lifecycle-e2e`** *(Root 0-prereq — 7 สถานีตั้งแต่ URL ถึงพิกเซล + 4 Fault Injectors)* | `p08-systematic-bug-triage`, `p07-caching-strategies-pitfalls`, `p04-tls-https-handshake`, `p11-reverse-proxy-cdn-edge` |
| **C. Execution Timeline & Code Auditing** | จับจังหวะ Concurrency บนแกนเวลา, Call Stack / Event Loop หรือผ่า Diff โค้ดจับจุดพัง | **`p01-concurrency-race-conditions`** *(Double-Spend Timeline Stepper ลากจังหวะ Read-Check-Write + สวิตช์ Atomic)* | `p05-browser-event-loop-microtasks`, `p06-acid-isolation-levels`, `p12-auditing-ai-generated-code`, `p12-agent-loop-tool-calling-mcp` |
