# 05 — สเปกแผนที่ความรู้แบบโต้ตอบ (Interactive Skill Map & Dependency Graph Spec)

**Interactive Skill Map (`/map`)** เปิดใช้งานใน **Phase 2** (เมื่อมีบทเรียน `published` ≥ 15 บท เพื่อให้แผนที่มีเนื้อหาจริงพร้อมกดเล่น ไม่ใช่กล่องสีเทาโล่งๆ) ทำหน้าที่เปลี่ยนความรู้ทั้ง 12 เสาให้กลายเป็นแผนที่เห็นความเชื่อมโยงทั้งระบบ

---

## 1. โมเดลข้อมูลของกราฟ (Single-Source Graph Model)

เพื่อไม่ให้เส้นเชื่อมสองฝั่งขัดกันเอง (เช่น A ชี้ไป B แต่ B ลืมใส่ A) เราเก็บความสัมพันธ์ทางเดียวใน Frontmatter ของแต่ละบท แล้วให้ Build Pipeline คำนวณขากลับอัตโนมัติ:

- **Nodes:** สร้างจาก Collection `lessons` โดยค่าเริ่มต้นหน้า `/map` แสดง **`v1 Core` (50 โหนด)** เพื่อให้แผนที่แน่น สวย และไม่มี Prerequisite ชี้ไปทางตัน (มีสวิตช์ **"แสดง v2 Expansion ด้วย (ครบ 90 โหนด)"** มุมบน)
  - ข้อความบนการ์ดโหนดใช้ **`shortTitleTh` (≤ 24 ตัวอักษร)** เพื่อไม่ให้ตัวหนังสือล้นหรือหัก 4 บรรทัด
- **Edges (2 ชนิดชัดเจน):**
  1. **`prerequisites` (เส้นทึบมีหัวลูกศร `→`):** บทที่ควรเข้าใจก่อน — เก็บไว้ที่บทปลายทางเท่านั้น แล้วสคริปต์ `graphLayout.ts` / `verify-graph.ts` จะ derive ขากลับ `unlocks` ให้อัตโนมัติ (รับประกันสมมาตร 100% และเป็น DAG ไร้ Cycle!)
  2. **`relatedLessons` (เส้นประ `┄`):** เชื่อมโยงเชิงบริบทข้ามเสา (Non-blocking) แสดงเฉพาะเมื่อ Hover หรือคลิกเลือกโหนดนั้น

---

## 2. การคำนวณพิกัดกลางและการคุมเส้นเชื่อมไม่ให้รก (Centralized Layout & Edge Hygiene)

เพื่อแก้ปัญหาการฮาร์ดโค้ดพิกัด `(x, y)` กระจายในไฟล์เนื้อหาเกือบร้อยไฟล์ และแก้ปัญหาเส้น Cross-Pillar พันกันทับตัวอักษร:

1. **Zero Hardcoded Pixels in Frontmatter:** ไม่มีฟิลด์ `mapAnchor` หรือ `mapOffset` ใน YAML/MDX — ทุกพิกัดคำนวณแบบ Deterministic จาก `(pillar.layer, pillar.order, lesson.orderInPillar)` ไว้จุดเดียวใน **`src/lib/graphLayout.ts`**! แก้ขนาดการ์ดหรือระยะห่างเสาทีเดียว ขยับสวยทั้งแผนที่ทันที
2. **4 ชั้นเชิงสถาปัตยกรรม (Architectural Layers):**
   ```text
   LAYER 1: FOUNDATIONS       [P01: OS & Runtime] · [P02: Data Structures] · [P03: Algorithms]
                                          │
   LAYER 2: WEB & STORAGE     [P04: Networking] · [P05: Frontend/Browser] · [P06: Databases]
                                          │
   LAYER 3: PRODUCTION        [P07: Backend/Scale] · [P08: Debugging] · [P09: Craft/Test] · [P10: Security]
                                          │
   LAYER 4: DELIVERY & AI     [P11: Linux, Containers & Delivery] · [P12: Agentic AI Era]
   ```
3. **Progressive Edge Disclosure (กันเส้น 60+ เส้นพันกันรกจอ):**
   - **สถานะปกติ (Idle):** แสดงชัดเจนเฉพาะ **เส้นภายในเสาเดียวกัน (Intra-Pillar Prerequisites)** ส่วนเส้นข้ามเสา (Cross-Pillar Prerequisites) แสดงแบบบางมาก (Opacity 8–12%) หรือซ่อนไว้
   - **เมื่อ Hover / คลิกเลือกโหนด / เปิด Track Filter:** เส้น Prerequisite ขาเข้าและขาออกทั้งหมดของโหนดนั้น (รวม Cross-Pillar และเส้นประ `relatedLessons`) จะสว่างเด่นขึ้นทันที ส่วนโหนดที่ไม่เกี่ยวข้องหรี่ลงเหลือ Opacity 20% ทำให้เห็น Dependency Chain ชัดเจนโดยไม่ทับตัวหนังสือ!

---

## 3. การโต้ตอบบนแผนที่ (Interactions & Controls)

### 3.1 การควบคุมแผนที่
- **Pan & Zoom:** ลากเมาส์เพื่อเลื่อน, เลื่อนลูกกลิ้ง (หรือ Pinch) เพื่อซูม พร้อมปุ่ม `+ / - / Fit to Screen` มุมขวาล่าง
- **Quick Pillar Jump Bar:** คลิกชื่อเสา (เช่น `P06 Databases`) กล้องแพนและซูมไปโฟกัสเสานั้นอย่างนุ่มนวล
- **Filter Controls:**
  - สลับชุด **`v1 Core (50 บท)`** vs **`ทั้งหมด (90 บท)`**
  - กรองตาม **Guided Track** (5 สาย — ดึงรายการบทจาก Single Source of Truth ใน `docs/curriculum/00-CURRICULUM-OVERVIEW.md` / `src/data/tracks.ts`)
  - กรองตามสถานะการสร้าง (`แสดงทั้งหมด` vs `เฉพาะบทที่พร้อมเรียน`)
  - กรองตามสถานะของฉัน (`ยังไม่เริ่ม` · `กำลังเรียน` · `ซ้อมแล้ว` · `คล่องแล้ว`)

### 3.2 Side Inspector Drawer (เมื่อคลิกโหนด)
- เปิด Drawer ด้านขวา (ไม่เด้งเปลี่ยนหน้าทันที เพื่อให้สำรวจแผนที่ก่อน)
- แสดง: `titleTh`, `titleEn`, คำถามสัมภาษณ์เปิดบท (`interviewTrap.questionTh`), รายการ `Prerequisites` พร้อมติ๊กสีเขียวถ้าเรียนแล้ว, ประเภท Lab (`Archetype A/B/C`), สถานะปัจจุบัน และปุ่มหลัก **"เข้าเรียนบทนี้"** (หรือ **"ดู Blueprint แผนการสร้าง"** สำหรับบท `planned`)

### 3.3 ประสบการณ์บนหน้าจอมือถือ (Mobile Fallback)
- บนหน้าจอ `< 768px` หน้า `/map` สลับค่าเริ่มต้นเป็น **Layer-by-Layer Interactive Pillar Cards** ที่แตะคลี่ดูโหนดและเส้น Prerequisite ได้สะดวก (พร้อมปุ่มกดเปิด Full Canvas Mode เผื่ออยากลองซูมดู)

---

## 4. เส้นทางแนะนำ 5 สาย (Guided Learning Tracks)

รายละเอียดรายชื่อ `slug` อย่างเป็นทางการของทั้ง 5 สายถูกเก็บไว้จุดเดียวใน **[`docs/curriculum/00-CURRICULUM-OVERVIEW.md`](./curriculum/00-CURRICULUM-OVERVIEW.md)** (และในโค้ดที่ `src/data/tracks.ts`) เพื่อไม่ให้เขียนซ้ำสองที่แล้วไม่ตรงกัน:

1. **`web-e2e`** — ปูภาพรวมเว็บทั้งเส้น (ตั้งแต่ URL → DNS/TCP/TLS/HTTP → Browser → API/Auth → DB/Cache → Reverse Proxy)
2. **`db-backend`** — แน่นฝั่งหลังบ้านและฐานข้อมูล (Data Structures → SQL/B+Tree/EXPLAIN/MVCC/Replication → Caching/Queue/Scaling)
3. **`prod-debugging`** — เก่งหน้างาน แก้บั๊กเป็นระบบ (Memory/Concurrency → Triage/Waterfall/Observability/Incident/RCA → Resilience & Linux)
4. **`interview-core`** — คัดเน้นๆ ที่ออกสัมภาษณ์ Junior→Mid บ่อยสุดจากทั้ง 12 เสา (ทุกบทอยู่ใน `v1 Core`)
5. **`ai-native`** — วิศวกรยุค Agentic AI (เสา 12 ทั้งชุด + แก่น Design/Testing/Debugging/Security ที่จำเป็นต่อการคุม AI)

---

## 5. แนวทางเทคโนโลยีสำหรับสร้าง Skill Map (Phase 2)

- ใช้ **Custom Pan/Zoom SVG + HTML Node Overlay** (React Island โหลดแบบ `client:visible` เฉพาะหน้า `/map`, น้ำหนักเบา < 12 KB gzipped)
- โหนดทุกตัวเป็น `<button>` แท้ โฟกัสได้ด้วยคีย์บอร์ด (`Tab` / `Enter`) พร้อม `aria-label` ระบุชื่อบทและสถานะปัจจุบัน
- ไม่ลง Library กราฟขนาดใหญ่เกินจำเป็น เพื่อให้แต่งหน้าตาโหนดด้วย Tailwind CSS และ Design Tokens ของ Cutaway ได้เนียน 100%
