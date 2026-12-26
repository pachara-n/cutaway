# 03 — โครงสร้างข้อมูลและเส้นทางการใช้งาน (Information Architecture & UX Flows)

---

## 1. ผังหน้าเว็บทั้งหมดและการทยอยเปิดใช้งาน (Site Map & Phased Rollout)

Cutaway ออกแบบผังหน้าให้เรียบง่าย เข้าถึงการเรียนหรือการทวนได้ภายใน 1–2 คลิก โดยสร้างแบบ **Walking Skeleton** (ไม่เสียเวลาสร้างหน้าว่างเปล่าตั้งแต่ Phase 0):

```text
── เปิดใช้งานตั้งแต่ Phase 0–1 (Walking Skeleton & Vertical Slice) ──
/                         → Home & Personal Hub (Continue Learning, Streak, ทางลัดเข้าบทที่พร้อมเรียน)
/curriculum               → Guided Curriculum List (สารบัญ 12 เสา · โฟกัส v1 Core 50 บท พร้อมตัวกรองสถานะ)
/curriculum/[pillar]      → Pillar Landing (ภาพรวมเสานั้น, บท v1 Core และ v2 Expansion)
/learn/[slug]             → Split-Screen Cutaway Studio (ซ้าย 34% Step Deck + ขวา 66% 3D Three.js Stage + สลับ Cram Sheet)

── เปิดใช้งานใน Phase 2 (เมื่อมีบท published ≥ 15 บท) ──
/map                      → Interactive Skill Map (แผนที่โหนดความรู้ 12 เสา พร้อม Zoom/Pan/Filter)
/drill                    → Daily Recall & Random Interview Drill (สุ่มคำถามสัมภาษณ์จากบทที่เรียนแล้ว)
/settings                 → Local Data & Preferences (Export/Import JSON, Smart Merge, Motion/Theme)
```

---

## 2. แถบนำทางด้านบน (Persistent Global Navigation)

สร้างด้วย **Astro + Vanilla `<script>` สั้นๆ subscribe Nanostores** (ไม่ใช่ React `client:load` เพื่อไม่ให้ติด Hydration Error และคุม JS เริ่มต้นต่ำกว่า 8 KB):
- **ซ้าย:** โลโก้ `Cutaway` (คลิกกลับ `/`)
- **กลาง:**
  - *Phase 0–1:* `Curriculum` · *(ตัวแสดง Streak เล็กๆ เช่น 🔥 4d)*
  - *Phase 2+:* เพิ่ม `Skill Map` · `Daily Drill`
- **ขวา:**
  - ปุ่มค้นหา **`Cmd+K` / `Ctrl+K`** *(เปิดใช้งาน Phase 2+ ด้วยตัวค้นหาภาษาไทย `Intl.Segmenter`)*
  - ปุ่มสลับ **Light / Dark Theme**
  - ปุ่มไอคอน **Settings / Backup** *(Phase 2+)*

> **ในหน้า `/learn/[slug]`:** Top Bar ของ Concept 1 Studio รวมครบในแถบเดียว (`56px`): ซ้ายคือโลโก้ `Cutaway` + **Split Hardware Tag Badge** (`06` สีส้มสัญญาณคมชัด + ชื่อบทขาวสว่าง), กลางคือ **Step Progress Dots (`Step 3 of 7`)**, ขวาคือปุ่มสลับ **`Cram Mode`** และสถานะบทเรียน — ไม่มีหน้าบทความยาวแบบ Wiki!

---

## 3. รายละเอียดแต่ละหน้าหลัก

### 3.1 หน้าแรก (`/`) — Home & Personal Hub
- **สำหรับคนเข้าครั้งแรก (Zero Progress):**
  - Hero สั้นคมชูแนวคิด *"ผ่ากลไกข้างในของซอฟต์แวร์ให้เห็นกับตา"* + ปุ่มกดเข้าลองบทนำร่อง 3 บทแรกได้ทันทีใน 1 คลิก
  - แสดงภาพรวม 12 เสาหลักและเส้นทางแนะนำ (Guided Tracks)
- **สำหรับคนที่เริ่มเรียนแล้ว (Returning Learner):**
  - การ์ด **เรียนต่อจากจุดล่าสุด (Continue Learning)** ดึงจาก `lastActiveSlug` ใน `localStorage`
  - แถบสรุปความคืบหน้าของ `v1 Core` (`X / 50 บท คล่องแล้ว`), **Daily Streak**, และปุ่มไป `/drill` (เมื่อเปิดใน Phase 2)

### 3.2 หน้า Guided Curriculum List (`/curriculum`)
- เป็นหน้าหลักตั้งแต่วันแรกของ Phase 0–1 เพื่อให้เห็นทั้งหลักสูตรและเข้าเรียนบทที่พร้อมแล้วได้ทันที
- **ตัวสลับมุมมอง:**
  - `12 เสาหลัก (v1 Core 50 บท)` — ค่าเริ่มต้น เพื่อให้เห็นชุดแก่นหลักที่กำลังทยอยเต็มเร็วๆ ไม่รกไปด้วยโหนดว่าง (+ สวิตช์เล็ก **"แสดง v2 Expansion ด้วย (ครบ 90 บท)"**)
  - `เส้นทางแนะนำ (Guided Tracks)` — กรองดูเฉพาะสายที่ต้องการ เช่น *Web End-to-End*, *Database & Backend*, *Production Debugging*, *Interview Core*, *AI-Native*
- **ตัวกรองสถานะผู้ใช้ (ยึดตาม Glossary ใน `docs/02`):** `ยังไม่เริ่ม` · `กำลังเรียน` · `ซ้อมแล้ว` · `คล่องแล้ว`
- **ป้ายสถานะการสร้าง:** บทที่ยังไม่สร้างติดป้าย **`Planned`** คำเดียวเหมือนกันทุกหน้า (ไม่ปน `Ready to Build / Coming Soon`)

### 3.3 หน้า Interactive Skill Map (`/map` — Phase 2+)
- เต็มพื้นที่ Viewport พร้อม Control ลอยมุมจอ แสดง `v1 Core` 50 โหนดเป็นค่าเริ่มต้น (+ สวิตช์เปิดดูครบ 90 โหนด)
- ดูรายละเอียดทั้งหมดในเอกสาร [`05-SKILL-MAP-AND-DEPENDENCY-GRAPH-SPEC.md`](./05-SKILL-MAP-AND-DEPENDENCY-GRAPH-SPEC.md)

### 3.4 หน้าบทเรียน (`/learn/[slug]`)
- ดูรายละเอียดโครงสร้าง 6 ขั้นและ CSS-Driven `Interview Cram Mode` ในเอกสาร [`04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md`](./04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md)

### 3.5 หน้า Daily Recall & Random Interview Drill (`/drill` — Phase 2+)
- ซ้อมวันละ 3–5 นาที โดยดึงข้อมูลจาก Frontmatter (`interviewTrap`, `rubricCheckpoints`, `interviewPhrasing`) ของบทที่ `publishStatus === 'published'` เท่านั้น (ไม่มีวันสุ่มโดนบท `planned`)
- **ตัวกรอง:** `จากบทที่เคยเรียนแล้ว` (ค่าเริ่มต้น — ถ้ายังไม่มี จะดึงจากบท `published` ทั้งหมดแทน) · `เลือกเฉพาะเสา` · `เฉพาะบทที่ยังไม่คล่องแล้ว`
- **ลำดับการซ้อม:** อ่านคำถาม → คิด/ลองพูดเอง → คลี่ดู Rubric ทีละข้อ → เทียบ `Interview Phrasing (TH/EN)` หรือกดเปิดบทในโหมดทวนด่วน → ไปข้อถัดไป (บันทึกวันใช้งานเข้า Daily Streak อัตโนมัติ)

### 3.6 หน้า Local Data & Preferences (`/settings` — Phase 2+)
- **Export Progress (`cutaway-backup-YYYY-MM-DD.json`):** ดาวน์โหลดไฟล์ JSON แบ็กอัปความคืบหน้าทั้งหมด
- **Import Progress:** ตรวจไฟล์ด้วย Zod ก่อนนำเข้า แสดง Preview เปรียบเทียบข้อมูลเก่า-ใหม่ พร้อมเลือก **เขียนทับทั้งหมด (Replace)** หรือ **ผสานอัจฉริยะ (Smart Merge)**
- **Preferences:** Theme, Reduced Motion (override OS ได้), และสวิตช์เปิด `Cram Mode` ค้างไว้ข้ามหน้า (`stickyCramMode`)
- **Reset Local Data:** ปุ่มล้างข้อมูลพร้อมกล่องยืนยันสองชั้น

---

## 4. เส้นทางผู้ใช้หลัก (Core User Journeys)

### Journey A: เรียนบทใหม่ให้เข้าใจทะลุ (30–45 นาที)
`Home / Curriculum / Skill Map` → คลิกเข้าบทเรียน → อ่าน **The Interview Trap** → กดเล่น **Bespoke Lab** → อ่าน **Trade-offs & AI-Era Pitfall** → ลุย **Branching Scenario** → ซ้อมเล่าและเช็ก **Stepwise Rubric** → อัปเดตสถานะเป็น `ซ้อมแล้ว` หรือ `คล่องแล้ว` → Daily Streak อัปเดต → กดไปบทที่เชื่อมโยงต่อ

### Journey B: ทวนด่วนคืนก่อนสัมภาษณ์ (15 นาที)
`Cmd+K` พิมพ์คำไทยหรืออังกฤษ (เช่น `ไล่บั๊ก`, `Isolation`, `CORS`) → เข้าหน้าบทเรียน → กดเปิด **`โหมดทวนด่วน (Cram Mode)`** → กวาดตาดู Mental Model Summary + Trade-off + ซ้อมพูดตาม Rubric & Phrasing ใน 2 นาที → กด `Cmd+K` ไปบทถัดไปทันที (หน้าถัดไปจะเปิดโหมดทวนด่วนค้างไว้ให้เลยโดยไม่กระพริบถ้าเปิด `stickyCramMode`)

### Journey C: เพื่อนได้รับลิงก์มาเปิดดูครั้งแรก
เพื่อนกดลิงก์ตรงเข้า `/learn/p06-indexing-deep-dive` → อ่านและกดเล่น B+Tree Lab ได้ทันทีโดยไม่ต้องสมัครสมาชิก → ประทับใจอยากดูเรื่องอื่นต่อ → กดปุ่ม `Curriculum` หรือ `Skill Map` ด้านบนเพื่อสำรวจบทอื่นต่อ

---

## 5. การจัดการบทเรียนที่ยังไม่ได้สร้าง (`publishStatus: 'planned'`)

- ในระยะเริ่มต้น เว็บจะโฟกัสแสดง **`v1 Core` (50 บท)** เป็นหลัก และซ่อน `v2 Expansion` (40 บท) ไว้หลังสวิตช์ตัวกรอง เพื่อไม่ให้หน้าเว็บดูร้างเต็มไปด้วยป้าย `Planned`
- หากคลิกบทที่ยังเป็น `planned` จะเปิดหน้า **Lesson Blueprint Preview** สั้นๆ (สร้างจาก Metadata ของบท `planned`) แสดงชื่อบท, คำอธิบายสั้น, เส้นเชื่อม Prerequisite และบอกว่าอยู่ใน Phase ไหน (ไม่ขึ้น 404 และไม่ให้หลุดเข้า `/drill` เด็ดขาด)
- ใน `Cmd+K` เรียงบท `published` ขึ้นบนสุดเสมอ ส่วนบท `planned` แสดงไว้ล่างสุดพร้อมป้าย `Planned`
