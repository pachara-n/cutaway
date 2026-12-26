# 08 — สเปก Schema ข้อมูลและการจัดเก็บในเครื่อง (Data Schemas & Local Persistence)

เอกสารนี้กำหนดโครงสร้างข้อมูลทั้งหมดของ Cutaway บน **Astro v5 Content Layer API** และ **Local Persistence** ให้ครบและกันพังตั้งแต่ Build-Time จนถึง Runtime

---

## 1. Content Collections Schemas (`src/content.config.ts` — Astro v5)

> **ข้อบังคับ Astro v5:**
> 1. ไฟล์ config อยู่ที่ **`src/content.config.ts`** (ไม่ใช่ `src/content/config.ts`)
> 2. **ห้ามประกาศฟิลด์ `slug` ใน Zod Schema** (เป็น reserved key ของ Astro) — ให้ใช้ `entry.id` ที่สร้างผ่าน `generateId` ให้ตัดชื่อโฟลเดอร์ย่อย `p01/` ออกเหลือแค่ชื่อไฟล์ (เช่น `p06-indexing-deep-dive`)
> 3. `lessonSchema` ต้องเป็น **`z.discriminatedUnion('publishStatus', [...])`** เพื่อแยกบทโครงร่าง (`planned`) ออกจากบทจริง (`published`) ไม่ต้องใส่ข้อความหลอก `"TODO"` ให้ผ่าน Build!

### 1.1 Pillar Collection (`src/content/pillars/*.yaml`)
```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pillarSchema = z.object({
  id: z.enum([
    'p01', 'p02', 'p03', 'p04', 'p05', 'p06',
    'p07', 'p08', 'p09', 'p10', 'p11', 'p12',
  ]),
  slug: z.string(),               // เช่น 'databases-storage' (data collection ใช้ได้)
  order: z.number().int().min(1).max(12),
  layer: z.enum(['foundations', 'web-storage', 'production', 'delivery-ai']),
  titleTh: z.string().max(60),
  titleEn: z.string(),
  taglineTh: z.string(),
  accentRole: z.enum(['flow', 'hit', 'warn', 'fault', 'ai']),
});
// หมายเหตุ: ไม่มี mapAnchor/mapOffset ใน YAML — คำนวณพิกัดกลางที่ src/lib/graphLayout.ts
```

### 1.2 Lesson Collection (`src/content/lessons/**/*.mdx`)
```ts
const trackIdEnum = z.enum([
  'web-e2e', 'db-backend', 'prod-debugging', 'interview-core', 'ai-native',
]);

const baseLessonFields = {
  pillarId: z.enum([
    'p01', 'p02', 'p03', 'p04', 'p05', 'p06',
    'p07', 'p08', 'p09', 'p10', 'p11', 'p12',
  ]),
  orderInPillar: z.number().int().min(1),
  tier: z.enum(['v1', 'v2']),         // v1 Core (50 บท) vs v2 Expansion (40 บท)
  phase: z.number().int().min(1).max(6), // Phase 1–4 = v1, Phase 5–6 = v2

  titleTh: z.string().max(60),        // คุมความยาวตาม docs/02
  shortTitleTh: z.string().max(24),   // สำหรับโหนด Skill Map & Sticky Bar
  titleEn: z.string(),
  summaryTh: z.string(),
  keywords: z.array(z.string()).min(3),
  labArchetypes: z.array(z.enum(['A', 'B', 'C'])).min(1),
  stageEngine: z.enum(['webgl-3d', 'precision-2d']).default('webgl-3d'),

  // ความเชื่อมโยงทางเดียวบน Skill Map (unlocks ถูก derive อัตโนมัติตอน Build)
  prerequisites: z.array(z.string()).default([]),
  relatedLessons: z.array(z.string()).default([]),
  tracks: z.array(trackIdEnum).default([]),
};

const plannedLessonSchema = z.object({
  ...baseLessonFields,
  publishStatus: z.literal('planned'),
});

const publishedLessonSchema = z.object({
  ...baseLessonFields,
  publishStatus: z.literal('published'),
  estimatedMinutes: z.number().int().min(5).max(45),

  interviewTrap: z.object({
    questionTh: z.string().min(10),
    shallowAnswerTh: z.string().min(10),
    whyItFailsTh: z.string().min(10),
  }),
  cramSummaryBullets: z.array(z.string().min(10)).min(3).max(6),
  aiEraPitfall: z.object({
    titleTh: z.string().min(5),
    explanationTh: z.string().min(15),
    reviewChecklistTh: z.array(z.string().min(5)).min(2),
  }),
  rubricCheckpoints: z.array(z.object({
    id: z.string().min(1),
    labelTh: z.string().min(5),
    detailTh: z.string().min(10),
  })).min(4).max(6),
  answerComparison: z.object({
    juniorTh: z.string().min(15),
    solidMidTh: z.string().min(25),
  }),
  interviewPhrasing: z.object({
    th: z.string().min(20),
    en: z.string().min(20),
  }),
  studioSteps: z.array(z.object({
    id: z.string().min(1),
    eyebrowTh: z.string().min(3),
    headingTh: z.string().min(5),
    bodyTh: z.string().min(15),
    predictPromptTh: z.string().optional(),
    stagePreset: z.string().min(1), // ชื่อ preset มุมกล้อง/สถานะที่ส่งให้เวทีขวาขยับตามสเต็ป
  })).min(5).max(8),
  scenarioId: z.string().min(1),      // ชี้ไปยังไฟล์ src/content/scenarios/<id>.yaml
});

export const lessons = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: './src/content/lessons',
    generateId: ({ entry }) => entry.split('/').pop()!.replace(/\.mdx$/, ''),
  }),
  schema: z.discriminatedUnion('publishStatus', [
    plannedLessonSchema,
    publishedLessonSchema,
  ]),
});
```

### 1.3 Branching Scenario Collection (`src/content/scenarios/*.yaml` เท่านั้น)
```ts
const scenarioOptionSchema = z.object({
  id: z.string().min(1),
  labelTh: z.string().min(5),
  outcomeQuality: z.enum(['optimal', 'suboptimal', 'pitfall']),
  consequenceTh: z.string().min(10),
  telemetryDelta: z.array(z.object({
    metric: z.string(),
    value: z.string(),
    tone: z.enum(['flow', 'hit', 'warn', 'fault']),
  })).optional(),
  nextNodeId: z.string().nullable(), // null = จบทางเดินนี้
  endingType: z.enum(['resolved', 'dead_end']).optional(),
  // บังคับระบุเมื่อ nextNodeId === null:
  // 'resolved' (optimal/suboptimal) → ปลดล็อก Debrief + นับเป็น 'ซ้อมแล้ว'
  // 'dead_end' (pitfall เร็วเกินไป) → แสดงผลพัง + ชวนย้อน 1 ขั้นลองทางใหม่
});

const scenarioNodeSchema = z.object({
  id: z.string().min(1),
  contextTh: z.string().min(10),     // ไม่มี static turnNumber — คำนวณจาก trail.length + 1
  evidenceSnippet: z.string().optional(),
  options: z.array(scenarioOptionSchema).min(2).max(4),
});

const branchingScenarioSchema = z.object({
  lessonSlug: z.string().min(1),
  mode: z.enum(['production-incident', 'interview-followup']),
  titleTh: z.string().min(5),
  briefingTh: z.string().min(15),
  startNodeId: z.string().min(1),
  nodes: z.array(scenarioNodeSchema).min(3),
  debrief: z.object({
    optimalPathSummaryTh: z.string().min(20),
    keyLessonTh: z.string().min(15),
  }),
});
```

---

## 2. Build-Time Integrity Check (`scripts/verify-graph.ts`)

รันอัตโนมัติใน `npm run check` ทุกครั้งก่อน Build:
1. **Valid References:** ทุก `slug` ใน `prerequisites`, `relatedLessons` และ `src/data/tracks.ts` มีอยู่จริงในคอลเลกชัน `lessons`
2. **Strict DAG:** กราฟ `prerequisites` ทั้ง 90 บทต้องมี **0 Cycles**
3. **v1 Core Self-Containment:** **ห้ามมีบท `tier: 'v1'` ตัวไหนพึ่งพา Prerequisite ที่อยู่ `tier: 'v2'`** (กันทางตันในแผนที่ v1!)
4. **Published Completeness:** ทุกบท `publishStatus === 'published'` ต้องมี `scenarioId` ที่ชี้ไปยัง `.yaml` จริง และในไฟล์ `.mdx` ต้องมี import คอมโพเนนต์จาก `../../labs/` จริงอย่างน้อย 1 ตัว
5. **Scenario Graph Safety:** ทุก Branching Scenario ต้องไม่มี Cycle ใน `nextNodeId`, ทุก `nextNodeId` มีโหนดอยู่จริง, ทุก option ที่ `nextNodeId === null` ต้องระบุ `endingType`, และต้องมีอย่างน้อย 1 เส้นทางที่เดินไปถึง `endingType === 'resolved'`
6. **Editorial Length Guard:** ตรวจ `titleTh.length ≤ 60` และ `shortTitleTh.length ≤ 24` ทุกบท

---

## 3. โครงสร้าง Local Persistence (`localStorage` + Safe Fallback)

เก็บข้อมูลผ่าน `src/stores/storageAdapter.ts` ที่ครอบ `localStorage` ด้วย **`Zod.safeParse` + In-Memory Fallback** (หากเปิดใน Private Mode / Iframe ที่บล็อก `localStorage` หรือ JSON ในเครื่องเสีย แอปจะไม่พังทั้งหน้า แต่แจ้งแถบเตือนเล็กๆ และทำงานต่อใน Memory ได้!)

### Storage Keys
- `cutaway:v1:progress` — ความคืบหน้ารายบทเรียน
- `cutaway:v1:streak` — ประวัติวันที่ใช้งาน (`activeDates`)
- `cutaway:v1:prefs` — Theme, Reduced Motion, Sticky Cram Mode

### โครงสร้าง `cutaway:v1:progress`
```ts
type MasteryStatus = 'not_started' | 'learning' | 'practiced' | 'mastered';

interface LessonProgressRecord {
  status: MasteryStatus;
  checkedRubricIds: string[];
  scenarioCompleted: boolean;      // true เฉพาะเมื่อจบ endingType === 'resolved'
  lastVisitedAt: string;           // ISO timestamp
  updatedAt: string;
  reviewMeta?: {                   // สำรองให้ v2.5+ (SM-2)
    nextReviewAt?: string;
    intervalDays?: number;
  };
}

interface CutawayProgressStore {
  schemaVersion: 1;
  lastActiveSlug: string | null;
  lessons: Record<string, LessonProgressRecord>;
}
```

### โครงสร้าง `cutaway:v1:streak` (Derive สด ไม่มีเลขค้าง!)
```ts
interface CutawayStreakStore {
  schemaVersion: 1;
  activeDates: string[]; // 'YYYY-MM-DD' ตาม Local Calendar (เก็บย้อนหลังสูงสุด 400 วัน ≈ 5 KB)
}
```
- **ฟังก์ชันคำนวณวัน (`toLocalDateKey(date)`):** ใช้ `getFullYear()`, `getMonth() + 1`, `getDate()` เท่านั้น (**ห้ามใช้ `toISOString().slice(0, 10)` เด็ดขาด** เพราะเวลาไทย 00:00–06:59 น. จะหล่นไปเป็นเมื่อวานใน UTC!)
- **Derive `currentStreak` และ `longestStreak` สดทุกครั้งที่อ่าน:** เทียบวันปฏิทินด้วย Civil Calendar Stepping (`date.setDate(date.getDate() - 1)`) ไม่ใช้ `ms / 86400000` (กันเพี้ยนตอนเปลี่ยนเวลา)

---

## 4. รูปแบบไฟล์ Export / Import JSON (`cutaway-backup-YYYY-MM-DD.json`)

```json
{
  "app": "cutaway",
  "schemaVersion": 1,
  "exportedAt": "2026-12-26T09:00:00.000Z",
  "progress": { "...": "..." },
  "streak": { "schemaVersion": 1, "activeDates": ["2026-12-25", "2026-12-26"] },
  "prefs": { "theme": "dark", "reducedMotion": false, "stickyCramMode": false }
}
```

### กฎความปลอดภัยและ Smart Merge ตอน Import (Phase 2)
1. ตรวจไฟล์ทั้งก้อนด้วย Zod Schema — ถ้าไม่ผ่านจะแจ้งข้อผิดพลาดชัดเจนโดยไม่แตะข้อมูลเดิม
2. แสดง Preview เทียบจำนวนบท `คล่องแล้ว` / `ซ้อมแล้ว` และวัน Streak ก่อนกดยืนยัน
3. รองรับ 2 โหมดชัดเจน:
   - **เขียนทับทั้งหมด (Replace):** แทนที่ `progress`, `streak` และ `prefs` ด้วยไฟล์ที่นำเข้า
   - **ผสานอัจฉริยะ (Smart Merge):**
     - `lessons[slug].status`: เก็บระดับที่สูงกว่า (`mastered > practiced > learning > not_started`)
     - `checkedRubricIds`: รวมด้วย Set Union (ไม่ทำติ๊กเดิมหาย)
     - `scenarioCompleted`: ใช้ `local || imported`
     - `streak.activeDates`: รวมด้วย Set Union แล้วเรียงวัน (คำนวณ Streak ใหม่สดๆ ทันที)
     - `prefs`: คงค่าบนเครื่องปัจจุบันไว้ (เว้นแต่ผู้ใช้ติ๊กให้ดึงค่า Theme/Motion จากไฟล์ด้วย)
