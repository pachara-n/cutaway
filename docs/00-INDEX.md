# 00 — สารบัญกลางเอกสาร Blueprint ของ Cutaway

> **ปรับทิศทางเมื่อ 2026-12-29:** Cutaway เป็นเว็บอ่านแล้ว เอกสาร 01 ถึง 11 และ `curriculum/` เป็นแผนเดิม เก็บไว้อ้างอิง ของที่ใช้จริงคือ [12-stage-authoring.md](./12-stage-authoring.md) และ [แผนปรับโฉม](./plans/2026-12-29-reference-teardown-and-redesign.md)

**ชื่อโปรเจกต์:** `Cutaway` (*Software Engineering, Cut Open.*)  
**ที่ตั้งโปรเจกต์:** `C:\Users\Pachara Nokroy\Desktop\learning\mastery\cutaway`  
**สถานะเอกสาร:** Blueprint ฉบับปรับปรุงหลังรอบ Scrutinize ทั้ง 3 มิติ (ภาษาไทย · สถาปัตยกรรม · ความแม่นยำหลักสูตร)  
**ขนาดหลักสูตรทั้งหมด:** 12 เสาหลัก · **90 บทเรียน** (`v1 Core` **50 บท** + `v2 Expansion` **40 บท**) · 100% Universal CS & SE Fundamentals ยุค Agentic AI

---

## วิธีใช้ชุดเอกสารนี้

โปรเจกต์นี้วางแผนให้ค่อยๆ ปั้นระยะยาวเพื่อให้คุณภาพแต่ละบทอยู่ระดับสากล ชุดเอกสาร 25 ฉบับนี้ทำหน้าที่เป็น **Single Source of Truth** แยกตามบทบาทชัดเจน จะหยุดพักแล้วกลับมาทำต่อวันไหนก็เปิดดูได้ทันทีโดยไม่ต้องรื้อความจำใหม่

- **ทบทวนเป้าหมายและกฎภาษาไทยธรรมชาติ:** อ่าน `01` → `02`
- **ออกแบบหน้าจอ, Cram Mode, Skill Map และระบบสี/Motion:** อ่าน `03` → `06`
- **วางโครงโค้ด Astro v5, Zod Schema, Lab Kit และแนวทางเทส:** อ่าน `07` → `10`
- **เช็กแผนแบ่ง Phase และสถานะครบทั้ง 90 บท:** เปิด `11`
- **ลงมือเขียนเนื้อหาและปั้น Bespoke Lab ของแต่ละบท:** เปิด `curriculum/pillar-XX-*.md` ของเสานั้น

---

## ชุดที่ 1: เอกสารแกนหลักของโปรเจกต์ (12 ฉบับ)

| ลำดับ | ไฟล์เอกสาร | หน้าที่หลัก |
|---|---|---|
| 00 | [00-INDEX.md](./00-INDEX.md) | สารบัญกลางและคู่มือเปิดใช้งานชุดเอกสาร (ไฟล์นี้) |
| 01 | [01-PRODUCT-VISION-AND-PERSONA.md](./01-PRODUCT-VISION-AND-PERSONA.md) | วิสัยทัศน์, การวิเคราะห์ปัญหา Junior SE ยุค Agentic AI, กลุ่มเป้าหมาย และ Non-Goals |
| 02 | [02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md](./02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md) | คู่มือภาษาไทยแบบรุ่นพี่เล่าให้ฟัง (ห้ามแปลทื่อ/คำประดิษฐ์), ตาราง UI Microcopy และคำสะกดมาตรฐาน |
| 03 | [03-INFORMATION-ARCHITECTURE-AND-UX-FLOWS.md](./03-INFORMATION-ARCHITECTURE-AND-UX-FLOWS.md) | ผังหน้าเว็บทั้งหมด, เส้นทางผู้ใช้, Search ภาษาไทย (`Cmd+K`) และสถานะบทเรียน |
| 04 | [04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md](./04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md) | โครงสร้าง 1 บทเรียน 6 ขั้น, กลไก `Interview Cram Mode` (CSS-driven), Branching Tree, Rubric และ Streak |
| 05 | [05-SKILL-MAP-AND-DEPENDENCY-GRAPH-SPEC.md](./05-SKILL-MAP-AND-DEPENDENCY-GRAPH-SPEC.md) | สเปก Interactive Skill Map (คำนวณพิกัดกลาง `graphLayout.ts`), เส้นเชื่อม และ Guided Tracks |
| 06 | [06-DESIGN-AND-MOTION-SYSTEM.md](./06-DESIGN-AND-MOTION-SYSTEM.md) | ระบบสี Light/Dark, Semantic Palette, คู่ฟอนต์ไทย/อังกฤษ/โค้ด (พร้อม Subsetting) และ Spring Motion |
| 07 | [07-TECHNICAL-ARCHITECTURE-AND-ADRS.md](./07-TECHNICAL-ARCHITECTURE-AND-ADRS.md) | สถาปัตยกรรม Astro v5 + React Islands (`client:visible`) + Vanilla Nanostores และบันทึก ADR |
| 08 | [08-DATA-SCHEMAS-AND-LOCAL-PERSISTENCE.md](./08-DATA-SCHEMAS-AND-LOCAL-PERSISTENCE.md) | Zod `discriminatedUnion` (`planned` vs `published`), `localStorage` แบบ Safe-Parse และ Export/Import JSON |
| 09 | [09-BESPOKE-LAB-CRAFT-AND-SHARED-KIT.md](./09-BESPOKE-LAB-CRAFT-AND-SHARED-KIT.md) | สเปก Shared Lab Kit (สกัดจากของจริงใน Phase 1), มาตรฐานปั้น Bespoke Lab และ 3 Lab Archetypes |
| 10 | [10-QUALITY-ACCESSIBILITY-AND-TESTING-STRATEGY.md](./10-QUALITY-ACCESSIBILITY-AND-TESTING-STRATEGY.md) | กลยุทธ์คุมคุณภาพ, Accessibility (a11y), Graph Check และนิยามของคำว่าเสร็จ 1 บท |
| 11 | [11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md](./11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md) | แผน Walking Skeleton → Phase 1–6 (50 `v1 Core` + 40 `v2 Expansion`) และตารางติดตามครบ 90 บท |

---

## ชุดที่ 2: พิมพ์เขียวหลักสูตรรายเสา (13 ฉบับ ใน `docs/curriculum/`)

| ลำดับ | ไฟล์เอกสาร | เสาหลัก | v1 Core | v2 Expansion | รวม |
|---|---|---|---:|---:|---:|
| 00 | [00-CURRICULUM-OVERVIEW.md](./curriculum/00-CURRICULUM-OVERVIEW.md) | ภาพรวมหลักสูตร 12 เสา, เส้นเชื่อมข้ามเสา และ Guided Tracks | 50 | 40 | 90 |
| 01 | [pillar-01-os-runtime.md](./curriculum/pillar-01-os-runtime.md) | Pillar 1: OS, Memory & Runtime Internals | 5 | 3 | 8 |
| 02 | [pillar-02-data-structures.md](./curriculum/pillar-02-data-structures.md) | Pillar 2: Practical Data Structures & Complexity | 4 | 4 | 8 |
| 03 | [pillar-03-algorithm-patterns.md](./curriculum/pillar-03-algorithm-patterns.md) | Pillar 3: Algorithm Patterns Visualized | 3 | 4 | 7 |
| 04 | [pillar-04-networking-web.md](./curriculum/pillar-04-networking-web.md) | Pillar 4: Networking & The Web End-to-End | 5 | 2 | 7 |
| 05 | [pillar-05-frontend-browser.md](./curriculum/pillar-05-frontend-browser.md) | Pillar 5: Frontend & Browser Engineering Internals | 3 | 3 | 6 |
| 06 | [pillar-06-databases-storage.md](./curriculum/pillar-06-databases-storage.md) | Pillar 6: Databases & Storage Engine Internals | 6 | 5 | 11 |
| 07 | [pillar-07-backend-scaling.md](./curriculum/pillar-07-backend-scaling.md) | Pillar 7: Backend Architecture, Caching & Scaling | 5 | 3 | 8 |
| 08 | [pillar-08-debugging-observability.md](./curriculum/pillar-08-debugging-observability.md) | Pillar 8: Debugging, Observability & Production Mindset | 4 | 3 | 7 |
| 09 | [pillar-09-design-testing-craft.md](./curriculum/pillar-09-design-testing-craft.md) | Pillar 9: Software Design, Testing & Engineering Craft | 4 | 4 | 8 |
| 10 | [pillar-10-security.md](./curriculum/pillar-10-security.md) | Pillar 10: Security Fundamentals | 4 | 2 | 6 |
| 11 | [pillar-11-linux-containers-delivery.md](./curriculum/pillar-11-linux-containers-delivery.md) | Pillar 11: Linux, Containers & Delivery | 3 | 4 | 7 |
| 12 | [pillar-12-agentic-ai-era.md](./curriculum/pillar-12-agentic-ai-era.md) | Pillar 12: Software Engineering in the Agentic AI Era | 4 | 3 | 7 |

---

## ชุดที่ 3: แผนลงมือพัฒนาทีละ Task (Implementation Plans ใน `docs/plans/`)

| เฟส | ไฟล์แผนงาน | ขอบเขตที่ส่งมอบ |
|---|---|---|
| Phase 0 | [2026-12-26-phase0-walking-skeleton-and-3d-engine.md](./plans/2026-12-26-phase0-walking-skeleton-and-3d-engine.md) | Walking Skeleton บน Astro v5, Concept 1 Dark Workbench + Split Hardware Tag, Local Persistence, 50 `v1 Core` Stubs + `verify-graph.ts`, Procedural Three.js 3D Kit (0 ไฟล์รูป) |
| Phase 1 | [2026-12-26-phase1-vertical-slice-and-lab-kit.md](./plans/2026-12-26-phase1-vertical-slice-and-lab-kit.md) | ปั้น 3 บทนำร่องจริง (`p06-indexing-deep-dive` 3D, `p04-request-lifecycle-e2e` 3D, `p01-concurrency-race-conditions` Precision 2D), สกัด 8 Shared Lab Kit (Rule of Three) และ Playwright Smoke Gate |

---

## การตัดสินใจหลักที่ล็อกไว้แล้ว (Locked Decisions Summary)

1. **Product Name:** `Cutaway` (*Software Engineering, Cut Open.*)
2. **Target Persona:** Junior Software Engineer (< 2 ปี) ที่อยากปูพื้นฐานทุกเรื่องให้แน่นจนอธิบายจบ Flow ได้ และแชร์ให้เพื่อนสายงานใช้ร่วมกันได้
3. **Curriculum Scope:** **12 เสา · 90 บท** ไม่ผูกติด Stack — แบ่งส่งเป็น **`v1 Core` 50 บท** (DAG ปิดสมบูรณ์ครบทั้ง 12 เสา ไม่มี Prerequisite ชี้ไปทางตัน) และ **`v2 Expansion` 40 บท**
4. **Language:** ภาษาไทยธรรมชาติแบบรุ่นพี่เล่าให้ฟัง (เป็นกลางทางเพศ ไม่มีคำแปลสำนวนอังกฤษทื่อๆ) + ศัพท์เทคนิคอังกฤษตามธรรมชาติ + `Interview Phrasing (TH/EN)`
5. **Interactivity & UI (Concept 1 Locked):** **Split-Screen Mechanical Cutaway Studio** — ไม่มีบทความเลื่อนยาวแบบ Wiki ด้านซ้าย 34% การ์ดเล่าสั้นทีละสเต็ป + ปุ่มควบคุม ด้านขวา 66% เวที **WebGL / Three.js โค้ดล้วน 100%** (Procedural 3D Cutaway Kit) และใช้ Precision 2D Workbench Stage เฉพาะบทแนว Timeline/Code Diff พร้อมสกัด Shared Lab Kit จากของจริงหลังจบ 3 บทแรก
6. **Build Strategy:** **Walking Skeleton** — Phase 0 วางโครง Astro v5 + Concept 1 Dark Workbench + Procedural 3D Kit → Phase 1 ปั้น 3 บทนำร่องครบ 3 Archetypes (`p06-indexing-deep-dive`, `p04-request-lifecycle-e2e`, `p01-concurrency-race-conditions`) → Phase 2 ปูฐานรากถึง 15 บทแล้วค่อยเปิด Skill Map, Daily Drill และ Thai `Cmd+K`
7. **Tech Stack:** Static-First + Local-First ด้วย Astro v5 (Content Layer + `<ClientRouter />`) + Vanilla `three` (Lazy WebGL 3D) + Vanilla Nanostores สำหรับ App Shell (< 15 KB Initial JS) + React & Motion เฉพาะ `client:visible` บน Studio Deck / Labs / Skill Map + Tailwind CSS v4 + Zod
