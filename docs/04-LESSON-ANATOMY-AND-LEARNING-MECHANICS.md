# 04 — โครงสร้างหน้าบทเรียนแบบ Split-Screen Studio และกลไกการเรียนรู้ (Lesson Anatomy & Learning Mechanics)

เพื่อฉีกหนีความรู้สึก **"เว็บ Wiki ที่มีตัวหนังสือเป็นพืดยาว"** หน้าบทเรียน `/learn/[slug]` ของ Cutaway ใช้โครงสร้าง **Concept 1: Split-Screen Illuminated Cutaway Studio** เป็นค่าเริ่มต้น (และกดสลับเป็น **`Cram Mode`** 1 หน้ากระชับได้ทันทีเวลาทวนด่วนก่อนเข้าห้องสัมภาษณ์)

---

## 1. โหมดเรียนปกติ: 7-Step Split-Screen Interactive Studio (Default)

บนเดสก์ท็อป (`≥ 1024px`) หน้าบทเรียนแบ่งพื้นที่เต็ม Viewport (100% Stage-First — ไม่มีบทความเลื่อนยาวเป็นพืด):

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [Cutaway]  [06│Database Indexing]    ● ● ● ○ ○ ○ ○  Step 3/7   [Cram Mode] │ ← 56px Top Bar
├──────────────────────────────┬─────────────────────────────────────────────┤
│                              │                                             │
│   LEFT STUDIO DECK (34%)     │      RIGHT CUTAWAY STAGE (66%)              │
│   ──────────────────────     │      ──────────────────────────             │
│   • การ์ดสั้นทีละสเต็ป        │      • เวที 3D WebGL (Three.js โค้ดล้วน)    │
│     (2–4 ประโยคต่อ Step)     │        หรือ Precision 2D Workbench Stage    │
│   • Micro-Question ชวนคิด    │      • หมุนกล้อง/ซูม/เปลี่ยนเฟรมตาม Step    │
│   • Tactile Switches/Sliders │      • ป้ายชี้ Floating Labels คมชัด        │
│   • ปุ่ม Run / Inject Fault  │      • Live HUD Telemetry มุมซ้ายล่าง       │
│                              │                                             │
│   [← ย้อนกลับ]   [ถัดไป →]   │      TRACE > บรรยายเหตุการณ์สั้น 1 บรรทัด     │
└──────────────────────────────┴─────────────────────────────────────────────┘
```

*(บนหน้าจอมือถือ/แท็บเล็ต `< 1024px`: สลับเป็นแนวตั้ง — เวที Cutaway อยู่ด้านบนแบบย่อสัดส่วน 16:10 และการ์ด Step Deck + คอนโทรลอยู่ด้านล่างกดเลื่อนได้สะดวก)*

### ลำดับมาตรฐาน 7 สเต็ปใน 1 บทเรียน (`Step 1` → `Step 7`)

| Step | ชื่อช่วง | สิ่งที่เกิดฝั่งซ้าย (Step Deck) | สิ่งที่เกิดฝั่งขวา (Live Cutaway Stage) |
|---|---|---|---|
| **Step 1** | **The Interview Trap** | คำถามสัมภาษณ์จริง + คำตอบผิวๆ ที่มักหลุดปาก + จุดที่คนสัมภาษณ์จะติดใจ | ภาพ 3D/2D Overview ของระบบในโหมดตั้งต้น (เช่น Full Scan แดงทั้งจาน) ชวนให้เห็นปัญหาก่อน |
| **Step 2** | **Core Mechanism** | อธิบายกลไกข้างในสั้นๆ 2–3 ประโยค + ปุ่มกดสเต็ปดูการทำงาน | ผ่าเปลือกนอกให้เห็นโครงสร้างหลักขยับทีละขั้น (เช่น 3 Hops บน B+Tree แก้ว) |
| **Step 3** | **Manipulate & Compare** | Guided Prompt + Tactile Switches & Sliders ปรับตัวแปรเอง | เวทีตอบสนองสดตามค่าที่ปรับ (เช่น ลาก Range 4%→84% เห็น ESR vs ERS สลับผู้ชนะ + กด `Run Query`) |
| **Step 4** | **Edge Cases, Trade-offs & AI Pitfall** | กดปุ่มแกล้งระบบ (เช่น `+ จำลอง INSERT`) + กล่อง **AI-Era Pitfall** | โชว์ด้านมืด/ต้นทุนที่ต้องแลกบนเวทีจริง (เช่น Write Penalty + RAM พุ่ง หรือเคสที่ Index พัง) |
| **Step 5** | **Branching Scenario Simulator** | โจทย์หน้างาน / Follow-up 3 เทิร์น (`choosing → outcome_revealed` + ย้อนลองทางอื่นได้) | เวทีสะท้อนผลจากการตัดสินใจสดๆ (เช่น Error Rate / Latency HUD ขยับตามทางที่เลือก!) |
| **Step 6** | **Stepwise Rubric & Phrasing** | ลองพูด/เรียบเรียงจบ Flow เอง แล้วกดเปิดเช็ก Rubric ทีละข้อ + เทียบ `Junior vs Solid Mid` + `Phrasing TH/EN` | แสดง Mental Model Summary Card + แผนภาพสรุปภาพรวมทั้ง Flow |
| **Step 7** | **Mastery & Next Node** | กดเลือกสถานะความมั่นใจ (`ยังไม่เริ่ม / กำลังเรียน / ซ้อมแล้ว / คล่องแล้ว`) + Daily Streak | แสดงเส้นเชื่อมไปบทถัดไปที่ปลดล็อก (`Unlocks`) และปุ่มกลับไปดูบน `/curriculum` หรือ `/map` |

---

## 2. กลไก `Interview Cram Mode` (สวิตช์สลับเป็นหน้าทวนด่วน 1 หน้า)

ปุ่มสวิตช์ `Cram Mode` อยู่บน Top Bar มุมขวาบนตลอดเวลา คุมด้วย **`<html data-cram="true">` + CSS ล้วน** (ตั้งค่าตั้งแต่ inline `<head>` script + `astro:after-swap` เพื่อไม่ให้หน้ากระพริบเวลาเปลี่ยนบท):
- เมื่อ **`data-cram="false"` (Studio Mode — ค่าเริ่มต้น):** แสดง **Split-Screen 7-Step Studio** พร้อมเวที Three.js 3D / 2D Stage เต็มตา
- เมื่อ **`data-cram="true"` (Cram Sheet Mode):** ซ่อน Split-Screen Stage (หยุด `requestAnimationFrame` ของ WebGL อัตโนมัติเพื่อประหยัดแบต!) แล้วเปิด **Cram Revision Sheet 1 หน้ากระชับ** (Static HTML จาก Frontmatter + MDX) รวมเฉพาะของที่ต้องใช้สอบใน 2 นาที:
  1. **Mental Model 30-Second Summary** (3–6 ข้อกระชับ)
  2. **ตาราง Trade-offs & AI-Era Pitfall**
  3. **Branching Scenario Quick Drill**
  4. **Stepwise Rubric Checklist + Junior vs Mid + Interview Phrasing (TH/EN)**
  - พร้อมปุ่มเล็ก **"สลับกลับไปเล่น 3D Cutaway"** ได้ใน 1 คลิก

---

## 3. ระบบสถานะบทเรียนและแรงจูงใจ (Mastery Status & Daily Streak)

### 3.1 สถานะของแต่ละบทเรียน (4 Levels — ชื่อป้ายตรงกับ `docs/02`)
| คีย์สถานะ | ป้ายภาษาไทย | วิธีเปลี่ยนสถานะ | สีสื่อความหมาย |
|---|---|---|---|
| `not_started` | **ยังไม่เริ่ม** | ค่าเริ่มต้น | เทาอ่อน (`--ink-muted`) |
| `learning` | **กำลังเรียน** | เปลี่ยนอัตโนมัติเมื่อกดเดินหน้าไปถึง Step 2 หรือกดโต้ตอบกับ Lab ครั้งแรก | น้ำเงิน (`--eng-flow`) |
| `practiced` | **ซ้อมแล้ว** | เปลี่ยนอัตโนมัติเมื่อเล่นจบ Branching Sim ผ่านสาย `resolved` (`optimal`/`suboptimal`) หรือผู้ใช้กดเลือกเอง | เหลืองอำพัน (`--eng-warn`) |
| `mastered` | **คล่องแล้ว** | **ผู้ใช้กดยืนยันเองเท่านั้น** ตอนมั่นใจว่าอธิบายจบ Flow ปากเปล่าได้แล้ว | เขียวมรกต (`--eng-hit`) |

### 3.2 Daily Streak (คำนวณสดจาก `activeDates` ไม่มีเลขค้าง)
- บันทึก Local Calendar Date (`YYYY-MM-DD` จาก `getFullYear/getMonth/getDate` — ห้ามใช้ UTC `toISOString()`) ลง `activeDates` เมื่อเล่นจบ Branching Sim, อัปเดตสถานะเป็น `ซ้อมแล้ว`/`คล่องแล้ว`, หรือซ้อมใน `/drill`
- คำนวณ `currentStreak` และ `longestStreak` สดทุกครั้งที่อ่าน (หากหยุดเล่นไป 2 วันจะโชว์ `0` ทันทีไม่ค้างเลขเก่า)

---

## 4. ฟีเจอร์ที่จอดไว้สำหรับเฟสต่อยอด (Parked for v2.5+)
- อัลกอริทึม Spaced Repetition (SM-2)
- โหมดจับเวลาฝึกพูดออกเสียง (60–90 วิ) + อัดฟังเสียงตัวเองชั่วคราวในเบราว์เซอร์
- โหมด `Mock Interview Gauntlet` (สุ่ม 5 เคสข้ามเสาแบบจับเวลา)
