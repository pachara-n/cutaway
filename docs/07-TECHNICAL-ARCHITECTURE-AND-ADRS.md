# 07 — สถาปัตยกรรมทางเทคนิคและบันทึกการตัดสินใจ (Technical Architecture & ADRs)

---

## 1. ภาพรวม Tech Stack (Astro v5 Modern Architecture)

| ชั้นระบบ | เทคโนโลยี | บทบาทหน้าที่ |
|---|---|---|
| **Static Site Engine** | **Astro v5** (Content Layer API + `<ClientRouter />`) | สร้าง HTML ล้วนสำหรับทุกบทเรียน, Type-safe Collections (`src/content.config.ts`) และ Smooth Page Transitions |
| **App Shell Interactivity** | **Astro Components + Vanilla `<script>` + Nanostores** | Header, Theme, Cram Toggle, Streak, Mastery Status — **ไม่ใช้ React `client:load`** (JS เริ่มต้น < 8 KB, ไร้ Hydration Error 100%) |
| **3D WebGL Cutaway Engine** | **Vanilla `three` (Procedural 3D Kit + React Wrapper)** | สร้างฉาก 3 มิติโค้ดล้วน (โหนดแก้ว, ท่อแสง, จานดิสก์, แร็กเซิร์ฟเวอร์) 0 ไฟล์รูป พร้อม `dispose()` สะอาดทุกครั้งที่เปลี่ยนหน้า |
| **Interactive Studio & Map** | **React 19 + TypeScript (`client:visible` / `client:idle`)** | Split-Screen Step Deck, Branching Simulator, Rubric Card, Skill Map |
| **Content & Validation** | **MDX + Zod (`discriminatedUnion`)** | เขียนบทความ Editorial ผสม Lab Import ตรงๆ พร้อมแยก Schema ระหว่าง `planned` กับ `published` |
| **Shared Client State** | **Nanostores + Custom Safe `storageAdapter.ts`** | แชร์ Progress, Streak, Preferences ข้าม Vanilla Scripts และ React Islands พร้อม `Zod.safeParse` + In-Memory Fallback |
| **Styling & Motion** | **Tailwind CSS v4 + Motion (`motion/react`)** | Design Tokens, Light/Dark, CSS Cram Mode (`html[data-cram]`) และ Spring Physics ใน Labs |
| **Thai Search (Phase 2)** | **Custom Matcher (~60 บรรทัด + `Intl.Segmenter('th')`)** | ค้นภาษาไทยไม่มีเว้นวรรคได้แม่นยำ 100% บน Index 102 รายการ (~8 KB JSON) โดยไม่พึ่ง Fuse.js/MiniSearch |
| **Testing & Quality** | **Vitest + Playwright (Smoke) + TypeScript Strict** | เทส Pure Lab `logic.ts`, Storage/Streak, Branching Engine, Graph DAG และ Interaction จริง |
| **Deployment** | **Cloudflare Pages หรือ Vercel (Static)** | โฮสต์ฟรี 100%, โหลดไวทั่วโลกผ่าน Edge CDN |

---

## 2. โครงสร้างโฟลเดอร์โปรเจกต์ (Target Directory Layout)

```text
cutaway/
├── docs/                            # เอกสาร Blueprint 25 ฉบับ (Source of Truth)
│   ├── 00-INDEX.md ... 11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md
│   └── curriculum/
│       ├── 00-CURRICULUM-OVERVIEW.md
│       └── pillar-01-os-runtime.md ... pillar-12-agentic-ai-era.md
├── public/                          # Favicon, OG images
├── scripts/
│   └── verify-graph.ts              # Build-time DAG, v1-closure, scenario cycles & MDX lab import check
├── src/
│   ├── content.config.ts            # Astro v5 Content Layer API + glob() + generateId + Zod schemas
│   ├── content/
│   │   ├── pillars/                 # 12 ไฟล์ YAML เมตาดาต้าของแต่ละเสา
│   │   ├── lessons/                 # ไฟล์ MDX แยกโฟลเดอร์ย่อย p01/ ... p12/ (entry.id = filename slug)
│   │   └── scenarios/               # ข้อมูล Branching Decision Trees (*.yaml เท่านั้น)
│   ├── data/
│   │   └── tracks.ts                # Single Source of Truth ของ Guided Learning Tracks 5 สาย
│   ├── components/
│   │   ├── layout/                  # Header.astro, StickyLessonBar.astro, ThemeToggle.astro, HeadBootstrap.astro
│   │   ├── lesson/                  # InterviewTrap.astro, LabBreakout.astro, AiPitfallBox.astro, MasteryPicker.astro
│   │   ├── navigation/              # CommandPalette.tsx (Phase 2 — Lazy Thai Search)
│   │   ├── skill-map/               # SkillMapCanvas.tsx, NodeInspectorDrawer.tsx (Phase 2)
│   │   └── lab-kit/                 # 8 Shared Lab Kit components (สกัดจาก Phase 1 3 บทจริง!)
│   │       ├── LabFrame.tsx
│   │       ├── StepController.tsx
│   │       ├── ControlBar.tsx
│   │       ├── BranchingSimulator.tsx
│   │       ├── RubricChecklist.tsx
│   │       ├── AnswerComparison.tsx
│   │       ├── InterviewPhrasingCard.tsx
│   │       └── CodeSnippet.tsx
│   ├── labs/                        # Bespoke Hand-Crafted Labs แยกตาม slug (MDX import ตรงๆ ไม่มี registry.ts!)
│   │   ├── p01-concurrency-race-conditions/  # logic.ts + logic.test.ts + RaceTimelineLab.tsx
│   │   ├── p04-request-lifecycle-e2e/        # logic.ts + logic.test.ts + RequestJourneyLab.tsx
│   │   └── p06-indexing-deep-dive/           # logic.ts + logic.test.ts + BPlusTreeLab.tsx
│   ├── stores/                      # storageAdapter.ts, progress.ts, streak.ts, preferences.ts
│   ├── lib/                         # motion.ts, graphLayout.ts, exportImport.ts, thaiSearch.ts
│   │   └── cutaway3d/               # Procedural 3D Cutaway Kit (Vanilla Three.js โค้ดล้วน 0 ไฟล์รูป)
│   │       ├── CutawayCanvas.tsx    # React wrapper + ResizeObserver + rAF pause + WebGL dispose() + fallback
│   │       ├── blueprintStage.ts    # 3-point lighting, isometric camera rig, OrbitControls, damping loop
│   │       ├── glassNode.ts         # MeshPhysicalMaterial translucent glass nodes + glowing edges
│   │       ├── opticalPipe.ts       # CatmullRomCurve3 + TubeGeometry + animated light pulse beads
│   │       ├── hardwareParts.ts     # Procedural DiskPlatter (brushed canvas texture), ServerBlade, ContainerCube
│   │       └── labels3d.ts          # 3D-to-2D projection สำหรับป้าย HTML overlay ไทย/อังกฤษคมกริบ
│   ├── styles/                      # global.css + Design Tokens + Cram Mode CSS rules
│   └── pages/                       # index, curriculum, curriculum/[pillar], learn/[slug] (+ map, drill, settings ใน Phase 2)
├── tests/                           # Vitest unit tests + Playwright smoke tests
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

---

## 3. กลยุทธ์ Hydration, Zero-FOUC & Performance Budget

### 3.1 การแยก Shell ออกจาก React Islands (แก้ Hydration Mismatch 100%)
1. **Inline `<head>` Bootstrap (`HeadBootstrap.astro`) + `astro:after-swap`:** รันสคริปต์สั้นๆ ก่อนเบราว์เซอร์วาดเฟรมแรก (และรันซ้ำทุกครั้งที่ `<ClientRouter />` สลับหน้า) เพื่อแปะ attribute 3 ตัวบน `<html>` ทันที:
   - `data-theme="light|dark"`
   - `data-cram="true|false"` (เมื่อเปิด `stickyCramMode`)
   - `data-reduced-motion="true|false"`
2. **App Shell (Header, Streak Badge, Cram Toggle, Mastery Picker):** เขียนเป็น **Astro Components + Vanilla `<script>`** ที่ subscribe Nanostores และอัปเดต DOM ตรงๆ — ไม่มี React SSR/Client Hydration Mismatch และใช้ JS รวมแค่ **< 8 KB gzipped**!
3. **Bespoke Labs & Branching Simulator:** ทุกบท `.mdx` import React Lab ของตัวเองตรงๆ แล้วแปะ **`client:visible`** — เนื้อหาอ่านและกรอบ HTML ส่งมาเป็น Static HTML 0 KB JS แล้วค่อยโหลด React + Motion เฉพาะตอนผู้ใช้เลื่อนมาใกล้ถึงเวที Lab
4. **Command Palette (`Cmd+K` ใน Phase 2):** โหลดไฟล์ JSON Index (~8 KB) + `thaiSearch.ts` แบบ Lazy เฉพาะครั้งแรกที่ผู้ใช้กด `Cmd+K` หรือคลิกปุ่มค้นหา

### 3.2 Performance & WebGL Budgets (ตรวจสอบจริงหลัง Build)
- **Initial JS (Shell + Nanostores + ClientRouter ก่อนโหลด Studio/3D):** `< 15 KB` gzipped
- **Shared React + Motion Vendor Chunk (โหลดแบบ Lazy บนหน้าบทเรียน):** `< 65 KB` gzipped
- **Shared Three.js Core Chunk (โหลดแบบ Lazy เฉพาะบท `stageEngine: 'webgl-3d'`, แคชครั้งเดียวใช้ได้ทุกบท):** `< 180 KB` gzipped
- **Per-Lab Logic + Scene Chunk:** `< 25 KB` gzipped ต่อ 1 บทเรียน
- **WebGL Runtime Hygiene:** จำกัด `devicePixelRatio <= 2`, หยุด `requestAnimationFrame` ทันทีเมื่อแท็บถูกซ่อน (`visibilitychange`) หรือเปิด `Cram Mode`, และเรียก `renderer.dispose()` + `geometry/material.dispose()` ทุกครั้งที่ unmount หรือสลับหน้าผ่าน `<ClientRouter />` (กัน WebGL context leak 100%)
- **WebGL Graceful Fallback:** หากเบราว์เซอร์ไม่รองรับ WebGL (เช่น headless test หรือ GPU ถูกปิด) `<CutawayCanvas>` ต้องสลับแสดงแผนภาพ 2D SVG Fallback + Telemetry ครบโดยไม่แครช!

---

## 4. บันทึกการตัดสินใจเชิงสถาปัตยกรรม (Architecture Decision Records — ADRs)

### ADR-001: ใช้ Astro v5 Content Layer API + Direct MDX Lab Imports แทน Next.js หรือ Runtime Registry
- **บริบท:** เว็บเป็น Static-First ที่มีบทความ Editorial ผสม Bespoke Labs มากถึง 90 บท
- **การตัดสินใจ:** ใช้ `src/content.config.ts` + `glob({ generateId })` + `render(entry)` + `<ClientRouter />` และให้ไฟล์ `.mdx` import Lab Component ของตัวเองตรงๆ พร้อม `client:visible` (ตัด `src/labs/registry.ts` ทิ้งเพื่อไม่ให้เกิด Dual Source of Truth และไม่ดึง dynamic import map ของ 90 บทเข้า client bundle)
- **สิ่งที่ต้องแลก (Trade-off):** ต้องคอยดูเรื่อง re-binding event ของ Vanilla script ผ่าน `astro:page-load` เมื่อใช้ `<ClientRouter />`

### ADR-002: ใช้ Astro + Vanilla Nanostores สำหรับ App Shell และเก็บ React ไว้เฉพาะ `client:visible`
- **บริบท:** หากใช้ React `client:load` กับ Header/Theme/Streak ที่อ่าน `localStorage` จะเกิด React Hydration Mismatch (#418/#425) ทุกหน้า และดึง React (~45–50 KB) มาโหลดตั้งแต่เฟรมแรกโดยไม่จำเป็น
- **การตัดสินใจ:** App Shell ทั้งหมดใช้ Astro + Vanilla `<script>` subscribe Nanostores (~3 KB) และใช้ `<html data-cram="true">` + CSS ล้วนคุม Interview Cram Mode ส่วน React + Motion ใช้เฉพาะใน `client:visible` ของ Labs, BranchingSim และ Skill Map

### ADR-003: แยก Pure Simulation Logic (`logic.ts`) ออกจาก View และสกัด Shared Lab Kit ตาม Rule of Three
- **บริบท:** การออกแบบ Shared Lab Kit ล่วงหน้าในสุญญากาศตอน Phase 0 มักสร้าง API ที่ไม่พอดีกับ Lab จริงจนต้องรื้อทิ้ง
- **การตัดสินใจ:** ทุก Bespoke Lab แยกไฟล์ `logic.ts` (Pure TS + Vitest) ออกจาก `*.tsx` และเราจะสร้าง **3 บทนำร่องใน Phase 1 ให้เห็นของจริงครบ 3 Archetypes ก่อน** แล้วค่อยสกัดคอมโพเนนต์ซ้ำออกมาเป็น Shared Lab Kit ใน `src/components/lab-kit/`

### ADR-004: Static-First & Local-First (แยก `storageAdapter.ts` เผื่ออนาคต)
- **บริบท:** ต้องการทุ่มแรง 100% ไปที่คุณภาพเนื้อหาและ Bespoke Labs โดยไม่ต้องดูแล Backend/Auth
- **การตัดสินใจ:** เก็บข้อมูลทั้งหมดใน `localStorage` ผ่าน `storageAdapter.ts` (มี `Zod.safeParse` + In-Memory Fallback กันพังใน Private Mode) พร้อม Export/Import JSON ใน Phase 2 หากอนาคตต้องการ Cloud Sync ค่อยสลับ Adapter ทีหลังโดยไม่กระทบโค้ดบทเรียน

### ADR-005: ใช้ Custom Thai Search Matcher (`Intl.Segmenter`) แทน Fuse.js / MiniSearch
- **บริบท:** ภาษาไทยไม่มีเว้นวรรคระหว่างคำ ทำให้ default whitespace tokenizer ของ MiniSearch ค้นคำย่อยไม่เจอ และ Bitap limit 32 ตัวอักษรของ Fuse.js ตัดคำท้าย `summaryTh` ทิ้ง
- **การตัดสินใจ:** เพราะข้อมูลทั้งระบบมีแค่ 102 รายการ (12 เสา + 90 บท ≈ 8 KB gzipped) จึงเขียน Matcher เอง ~60 บรรทัดใช้ normalized substring + `Intl.Segmenter('th', { granularity: 'word' })` ตัดคำแบบ AND พร้อมดันบท `published` ขึ้นบนสุด เร็ว < 1ms และขนาด < 1.5 KB

### ADR-006: Walking Skeleton + แบ่งหลักสูตรเป็น `v1 Core` (50 บท) และ `v2 Expansion` (40 บท)
- **บริบท:** การสร้าง Skill Map 90 โหนดที่ 96% เป็นกล่องว่าง `Planned` ตั้งแต่ Phase 0 เสียเวลาและทำให้เว็บช่วงแรกดูร้าง
- **การตัดสินใจ:** Phase 0 ทำ Walking Skeleton + Procedural 3D Cutaway Kit → Phase 1 ปั้น 3 บทนำร่องให้จบและปล่อยขึ้นเว็บจริง → Phase 2 ปูฐานรากถึง 15 บทแล้วค่อยเปิด `/map`, `/drill`, `Cmd+K` และ `/settings` โดยแสดง **`v1 Core` 50 บท** (DAG ปิดสมบูรณ์ครบทั้ง 12 เสา) เป็นค่าเริ่มต้น

### ADR-007: ใช้ Vanilla Three.js + Procedural 3D Cutaway Kit แทนภาพประกอบนิ่งหรือ `@react-three/fiber`
- **บริบท:** ผู้ใช้เลือกหน้าตาแบบ Concept 1 (Split-Screen Mechanical Cutaway Studio) และต้องการให้สร้างด้วยโค้ด WebGL/Three.js ล้วนโดยไม่ใช้ไฟล์ภาพประกอบ
- **การตัดสินใจ:** ใช้ `three` (Vanilla) ครอบด้วย React `<CutawayCanvas>` บางๆ + คลังชิ้นส่วนโค้ดล้วน `src/lib/cutaway3d/` (`GlassNode`, `OpticalPipe`, `DiskPlatter`, `ServerBlade`) เพื่อ: (1) ไม่มีปัญหาความเข้ากันได้ของ React 19 กับ R3F, (2) คุม WebGL context disposal บน Astro `<ClientRouter />` ได้เป๊ะ 100%, (3) ประหยัดขนาด bundle กว่า R3F+drei ราว 60–70 KB, และ (4) คงความสม่ำเสมอของภาพ 3D ข้าม 50–90 บทได้จริง โดยเปิดทางให้บทแนวแกนเวลา/Diff ใช้ Precision 2D Stage ในกรอบ Dark Workbench เดียวกันได้
