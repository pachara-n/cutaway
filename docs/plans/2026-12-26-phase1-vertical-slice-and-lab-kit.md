# Cutaway Phase 1 — Vertical Slice (3 Flagship Lessons) & Shared Lab Kit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ปั้นบทเรียนนำร่อง **3 บทจริงครบ 3 Lab Archetypes** (`p06-indexing-deep-dive` 3D, `p04-request-lifecycle-e2e` 3D, `p01-concurrency-race-conditions` Precision 2D) ให้ถึงมาตรฐาน Craft Bar 7 ข้อ + ภาษาไทยธรรมชาติตาม `docs/02`, สกัด **Shared Lab Kit 8 คอมโพเนนต์** ตาม Rule of Three, และรัน Playwright Smoke Test ยืนยัน 0 Hydration Errors / 0 WebGL Context Leaks ก่อน Deploy

**Architecture:** ทุกบทแยก Pure Simulation Engine (`logic.ts` + `logic.test.ts`) ออกจาก 3D/2D View (`*Stage.tsx`) และเปิดในหน้า **Concept 1 Split-Screen 7-Step Studio** (ซ้าย 34% Step Deck + Tactile Controls · ขวา 66% Three.js 3D หรือ Precision 2D Stage) พร้อม Branching Scenario `.yaml` และ 1-click Cram Sheet Mode

**Tech Stack:** Astro v5, React 19 (`client:visible`), TypeScript Strict, Vanilla `three` (`src/lib/cutaway3d/`), Motion (`motion/react`), Nanostores, Vitest, Playwright

**Spec:**
- Phase 0 prerequisite plan: [2026-12-26-phase0-walking-skeleton-and-3d-engine.md](./2026-12-26-phase0-walking-skeleton-and-3d-engine.md)
- [docs/02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md](../02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md)
- [docs/04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md](../04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md)
- [docs/06-DESIGN-AND-MOTION-SYSTEM.md](../06-DESIGN-AND-MOTION-SYSTEM.md)
- [docs/09-BESPOKE-LAB-CRAFT-AND-SHARED-KIT.md](../09-BESPOKE-LAB-CRAFT-AND-SHARED-KIT.md)
- [docs/10-QUALITY-ACCESSIBILITY-AND-TESTING-STRATEGY.md](../10-QUALITY-ACCESSIBILITY-AND-TESTING-STRATEGY.md)
- [docs/curriculum/pillar-06-databases-storage.md](../curriculum/pillar-06-databases-storage.md) · [pillar-04-networking-web.md](../curriculum/pillar-04-networking-web.md) · [pillar-01-os-runtime.md](../curriculum/pillar-01-os-runtime.md)

## Global Constraints

- **Prerequisites:** Phase 0 (`npm run check; npm run build`) must pass green before starting Task 1.
- **Technical Accuracy Non-Negotiables:**
  - `p06-indexing-deep-dive`: Must model B+Tree (Tree Hops + Linked Leaf Scan), Clustered (InnoDB) vs Heap (Postgres) note, honest **ESR vs ERS crossover** (narrow range → ERS wins; wide range + `LIMIT` → ESR wins), Covering Index 0 Heap Fetches, and honest `INSERT` Write Penalty.
  - `p04-request-lifecycle-e2e`: Must model 7 stations (`DNS → TCP → TLS 1.3 ECDHE → Edge/Proxy → App → DB → Render`) + 4 Fault Injectors (`DNS Fail`, `Expired Cert`, `502 Bad Gateway`, `DB Slow / 504`).
  - `p01-concurrency-race-conditions`: Must model interactive `Read → Check → Write` interleaving on `balance = 1,000` with two concurrent `800` withdrawals proving Double-Spend (`balance = 200` with `1,600` paid out!) and proving `Atomic CAS / Lock` prevents it under EVERY schedule.
- **Thai Editorial Gate (`docs/02`):** Read-aloud natural Thai, gender-neutral `Interview Phrasing (TH)`, 0 banned translationese (`ใต้ฝา/ใต้ฝากระโปรง`, `ทำการ/ดำเนินการ`, `บ่อ Connection`, `ล้อมคอก`, `ครับ/ค่ะ`).
- **Keyboard Guard (`docs/09`):** `Space` / `←` / `→` / `R` shortcuts MUST ignore events whose `e.target` is `<button>`, `<input>`, `<select>`, `<textarea>`, or `[contenteditable]`.
- **Direct MDX Imports:** Each published `.mdx` imports its studio component directly with `client:visible` (no runtime `registry.ts`).

---

## File Structure Map (Phase 1)

| File | Responsibility |
|---|---|
| `src/labs/p06-indexing-deep-dive/logic.ts` + `logic.test.ts` | Pure B+Tree + ESR vs ERS + Covering + Write Penalty simulation model & unit tests |
| `src/labs/p06-indexing-deep-dive/IndexingStudio.tsx` | Concept 1 Split-Screen Studio + Three.js 3D Glass B+Tree & Cutaway Disk Platter + 2D Fallback |
| `src/content/scenarios/p06-indexing-deep-dive.yaml` | 3-turn Branching Decision Tree (`resolved` + `dead_end` paths) |
| `src/content/lessons/p06/p06-indexing-deep-dive.mdx` | Published lesson #1 (full Frontmatter + 7 `studioSteps` + Cram Sheet + direct Studio import) |
| `src/labs/p04-request-lifecycle-e2e/logic.ts` + `logic.test.ts` | Pure 7-station packet journey + 4 Fault Injectors model & unit tests |
| `src/labs/p04-request-lifecycle-e2e/RequestLifecycleStudio.tsx` | Concept 1 Split-Screen Studio + Three.js 3D 7-Station Hardware Modules & Optical Cables |
| `src/content/scenarios/p04-request-lifecycle-e2e.yaml` | 3-turn Network Error Diagnosis Branching Tree |
| `src/content/lessons/p04/p04-request-lifecycle-e2e.mdx` | Published lesson #2 |
| `src/labs/p01-concurrency-race-conditions/logic.ts` + `logic.test.ts` | Pure `Read/Check/Write` schedule interleaver + Atomic CAS model & unit tests |
| `src/labs/p01-concurrency-race-conditions/RaceConditionStudio.tsx` | Concept 1 Split-Screen Studio + Precision 2D Hardware Execution Timeline Stage |
| `src/content/scenarios/p01-concurrency-race-conditions.yaml` | 3-turn Ticket Overselling Branching Tree |
| `src/content/lessons/p01/p01-concurrency-race-conditions.mdx` | Published lesson #3 |
| `src/components/lab-kit/*.tsx` (8 components) | Rule-of-Three extracted Shared Lab Kit (`LabFrame`, `StepController`, `ControlBar`, `BranchingSimulator`, `RubricChecklist`, `AnswerComparison`, `InterviewPhrasingCard`, `CodeSnippet`) |
| `tests/e2e/phase1-smoke.spec.ts` | Playwright smoke tests (Zero Hydration Error, Cram Mode across ClientRouter, WebGL 5× Disposal, Persistence) |

---

### Task 1: Lesson #1 (`p06-indexing-deep-dive`) — Pure B+Tree ESR vs ERS Engine (TDD)

**Files:**
- Create: `src/labs/p06-indexing-deep-dive/logic.ts`
- Test: `src/labs/p06-indexing-deep-dive/logic.test.ts`

**Interfaces:**
- Consumes: None (Pure TypeScript)
- Produces:
  - `export type IndexStrategy = 'none' | 'esr' | 'ers' | 'covering'`
  - `export interface IndexQueryInput { tableRows: number; userSelectivityPct: number; rangeWidthPct: number; limit: number; strategy: IndexStrategy; indexCountForWrites: number }`
  - `export interface IndexQueryMetrics { planName: string; treeHops: number; leafRowsScanned: number; heapFetches: number; sortRowsInMemory: number; estimatedLatencyMs: number; writePenaltyMultiplier: number; activeBlockIndices: number[]; esrRows: number; ersRows: number; winner: 'esr' | 'ers' }`
  - `export function simulateIndexQuery(input: IndexQueryInput): IndexQueryMetrics`

- [ ] **Step 1: Write failing tests proving honest ESR vs ERS crossover, Covering 0 fetches, and Write Penalty**

```ts
import { describe, expect, it } from 'vitest';
import { simulateIndexQuery } from './logic';

describe('p06 B+Tree ESR vs ERS simulation model', () => {
  it('scans entire table when strategy is none', () => {
    const res = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'none', indexCountForWrites: 0,
    });
    expect(res.treeHops).toBe(0);
    expect(res.leafRowsScanned).toBe(100_000);
    expect(res.heapFetches).toBe(100_000);
  });

  it('makes ESR beat ERS when range is wide (60%) with LIMIT 20', () => {
    const esr = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'esr', indexCountForWrites: 1,
    });
    const ers = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'ers', indexCountForWrites: 1,
    });
    expect(esr.leafRowsScanned).toBeLessThan(ers.leafRowsScanned);
    expect(esr.sortRowsInMemory).toBe(0);
    expect(ers.sortRowsInMemory).toBeGreaterThan(0);
    expect(esr.winner).toBe('esr');
  });

  it('makes ERS beat ESR when range is very narrow (2%) — honest trade-off!', () => {
    const esr = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 2, limit: 20, strategy: 'esr', indexCountForWrites: 1,
    });
    const ers = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 2, limit: 20, strategy: 'ers', indexCountForWrites: 1,
    });
    expect(ers.leafRowsScanned).toBeLessThan(esr.leafRowsScanned);
    expect(ers.winner).toBe('ers');
  });

  it('eliminates heap fetches on covering index while increasing write penalty', () => {
    const cov = simulateIndexQuery({
      tableRows: 100_000, userSelectivityPct: 4, rangeWidthPct: 60, limit: 20, strategy: 'covering', indexCountForWrites: 4,
    });
    expect(cov.heapFetches).toBe(0);
    expect(cov.writePenaltyMultiplier).toBeGreaterThan(2.0);
  });
});
```

- [ ] **Step 2: Run test to verify FAIL**

Run: `npx vitest run src/labs/p06-indexing-deep-dive/logic.test.ts`
Expected: FAIL (`Cannot find module './logic'`).

- [ ] **Step 3: Implement `src/labs/p06-indexing-deep-dive/logic.ts`**

```ts
export type IndexStrategy = 'none' | 'esr' | 'ers' | 'covering';

export interface IndexQueryInput {
  tableRows: number;
  userSelectivityPct: number;
  rangeWidthPct: number;
  limit: number;
  strategy: IndexStrategy;
  indexCountForWrites: number;
}

export interface IndexQueryMetrics {
  planName: string;
  treeHops: number;
  leafRowsScanned: number;
  heapFetches: number;
  sortRowsInMemory: number;
  estimatedLatencyMs: number;
  writePenaltyMultiplier: number;
  activeBlockIndices: number[];
  esrRows: number;
  ersRows: number;
  winner: 'esr' | 'ers';
}

export function simulateIndexQuery(input: IndexQueryInput): IndexQueryMetrics {
  const rows = Math.max(100, input.tableRows);
  const rangeRatio = Math.max(0.01, Math.min(1, input.rangeWidthPct / 100));
  const userRows = Math.max(input.limit, Math.round(rows * (input.userSelectivityPct / 100)));
  const treeHops = rows <= 5_000 ? 2 : rows <= 200_000 ? 3 : 4;

  const esrRows = Math.min(userRows, Math.ceil(input.limit / rangeRatio));
  const ersRows = Math.max(input.limit, Math.round(userRows * rangeRatio));
  const winner: 'esr' | 'ers' = esrRows <= ersRows ? 'esr' : 'ers';

  const baseWritePenalty = 1 + Math.max(0, input.indexCountForWrites) * 0.35;

  if (input.strategy === 'none') {
    return {
      planName: 'FULL TABLE SCAN',
      treeHops: 0,
      leafRowsScanned: rows,
      heapFetches: rows,
      sortRowsInMemory: ersRows,
      estimatedLatencyMs: +(rows * 0.0042).toFixed(1),
      writePenaltyMultiplier: 1.0,
      activeBlockIndices: Array.from({ length: 16 }, (_, i) => i),
      esrRows,
      ersRows,
      winner,
    };
  }

  if (input.strategy === 'esr') {
    return {
      planName: 'B+TREE INDEX SCAN (ESR)',
      treeHops,
      leafRowsScanned: esrRows,
      heapFetches: input.limit,
      sortRowsInMemory: 0,
      estimatedLatencyMs: +(0.9 + treeHops * 0.25 + esrRows * 0.006).toFixed(1),
      writePenaltyMultiplier: +baseWritePenalty.toFixed(1),
      activeBlockIndices: esrRows <= ersRows ? [9, 10] : [7, 8, 9, 10, 11],
      esrRows,
      ersRows,
      winner,
    };
  }

  if (input.strategy === 'ers') {
    return {
      planName: 'B+TREE INDEX SCAN (ERS)',
      treeHops,
      leafRowsScanned: ersRows,
      heapFetches: ersRows,
      sortRowsInMemory: ersRows,
      estimatedLatencyMs: +(0.9 + treeHops * 0.25 + ersRows * 0.011).toFixed(1),
      writePenaltyMultiplier: +baseWritePenalty.toFixed(1),
      activeBlockIndices: ersRows < esrRows ? [9, 10] : [6, 7, 8, 9, 10, 11, 12],
      esrRows,
      ersRows,
      winner,
    };
  }

  // covering
  return {
    planName: 'INDEX-ONLY SCAN (COVERING)',
    treeHops,
    leafRowsScanned: esrRows,
    heapFetches: 0,
    sortRowsInMemory: 0,
    estimatedLatencyMs: +(0.5 + treeHops * 0.2 + esrRows * 0.003).toFixed(1),
    writePenaltyMultiplier: +(baseWritePenalty + 0.55).toFixed(1),
    activeBlockIndices: [],
    esrRows,
    ersRows,
    winner,
  };
}
```

- [ ] **Step 4: Run test to verify PASS & commit**

Run: `npx vitest run src/labs/p06-indexing-deep-dive/logic.test.ts`
Expected: `4 passed`.

```powershell
git add src/labs/p06-indexing-deep-dive/logic.ts src/labs/p06-indexing-deep-dive/logic.test.ts; git commit -m "feat(p06): add tested B+Tree ESR vs ERS simulation logic"
```

---

### Task 2: Lesson #1 (`p06-indexing-deep-dive`) — 3D Three.js Studio, Branching Scenario & Full Thai MDX

**Files:**
- Create: `src/labs/p06-indexing-deep-dive/IndexingStudio.tsx`
- Create: `src/content/scenarios/p06-indexing-deep-dive.yaml`
- Modify: `src/content/lessons/p06/p06-indexing-deep-dive.mdx`

**Interfaces:**
- Consumes: `simulateIndexQuery`, `CutawayCanvas`, `createGlassNode`, `createOpticalPipe`, `createCutawayDiskPlatter`, `src/stores/progress.ts`
- Produces: `<IndexingStudio client:visible steps={...} scenario={...} rubrics={...} comparison={...} phrasing={...} />`

- [ ] **Step 1: Build `IndexingStudio.tsx` matching Concept 1 (with Keyboard Guard + 3D Scene Builder + 2D SVG Fallback)**

Define the shared keyboard guard helper inside `IndexingStudio.tsx` (later extracted into `StepController.tsx` in Task 5):
```ts
function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
}
```

`IndexingStudio.tsx` structure:
- Props (`IndexingStudioProps`): `slug: string`, `steps: StudioStep[]`, `scenario: BranchingScenario`, `rubrics: RubricItem[]`, `comparison: { juniorTh: string; solidMidTh: string }`, `phrasing: { th: string; en: string }`, `aiPitfall: { titleTh: string; explanationTh: string; reviewChecklistTh: string[] }`.
- Layout: Desktop `grid grid-cols-1 lg:grid-cols-[360px_1fr] min-h-[calc(100vh-56px)]` (left 34% Step Deck + Tactile Hardware Switches, right 66% persistent `<CutawayCanvas>`).
- Left controls bound directly to `simulateIndexQuery(input)`:
  - Strategy Tactile Switches: `No Index` (`none`), `ESR` (`esr`), `ERS` (`ers`), `Covering` (`covering`).
  - Sliders: `Range Width` (`2%`–`80%`) and `ขนาดตาราง` (`1,000`–`100,000`).
  - Signal Orange primary button `Run Query ↗` triggering pulse animation along the active `OpticalPipe` path + `+ จำลอง INSERT` toggle highlighting write-penalty multiplier.
  - Step 5 mounts inline Branching Simulator (`choosing → outcome_revealed` + Undo Turn + `markScenarioCompleted(slug)` only on `resolved`).
  - Step 6 mounts Stepwise Rubric checkboxes (`toggleRubricCheck`), `Junior vs Solid Mid` toggle, and gender-neutral `Interview Phrasing (TH/EN)`.
  - Step 7 mounts Mastery status picker (`setLessonStatus`) + next-lesson link.
- Right `<CutawayCanvas>` scene (`useCallback` + ref-synced reactive state so Three.js scene mounts ONCE and updates materials/highlights cleanly without recreating WebGL context!):
  - Root `GlassNode` at `(0, 2.2, 0)` → 2 Internal `GlassNode`s at `(-1.6, 1.0, 0)` & `(1.6, 1.0, 0)` → 4 Linked Leaf `GlassNode`s at `y = -0.2` (with horizontal leaf-link `OpticalPipe`s!) → Golden-Amber vertical `OpticalPipe`s dropping down into `createCutawayDiskPlatter()` at `(0, -1.7, 0)`.
  - On every `metrics` update: highlights target leaf in emerald (`#10B981`), activates/deactivates disk drop pipes (`metrics.heapFetches > 0`), calls `platter.highlightBlocks(metrics.activeBlockIndices, strategy === 'none' ? 0xf43f5e : 0x10b981)`, and updates bottom-left Telemetry HUD (`Hops`, `Leaf Rows`, `Heap Fetches`, `Latency ms`, `Write Cost`).
  - Includes a crisp 2D SVG `<IndexingFallbackSvg metrics={metrics} />` passed to `<CutawayCanvas fallback={...} />`.

- [ ] **Step 2: Author `src/content/scenarios/p06-indexing-deep-dive.yaml`**

```yaml
lessonSlug: p06-indexing-deep-dive
mode: production-incident
titleTh: คิวรีประวัติออเดอร์หน่วง 3.8 วินาทีบน Production
briefingTh: ตาราง orders โตแตะ 800,000 แถว หน้าประวัติคำสั่งซื้อดึง WHERE user_id = ? AND status IN ('paid','shipped') ORDER BY created_at DESC LIMIT 20 แล้ว CPU ฐานข้อมูลพุ่ง 92%
startNodeId: n1
nodes:
  - id: n1
    contextTh: ทีมงานส่งกราฟ CPU พุ่งมาให้ดู คุณจะเริ่มขยับขั้นตอนแรกยังไง
    evidenceSnippet: "SELECT id, total, status, created_at FROM orders WHERE user_id = 42 AND status IN ('paid','shipped') ORDER BY created_at DESC LIMIT 20;"
    options:
      - id: n1_explain
        labelTh: รัน EXPLAIN ANALYZE เพื่อดู Execution Plan และจำนวนแถวที่สแกนจริงก่อน
        outcomeQuality: optimal
        consequenceTh: เห็นชัดเลยว่า Planner ทำ Index Scan บน (user_id, status) แล้วต้องดึง 18,400 แถวมาทำ External Merge Sort ก่อนตัดเหลือ 20 แถว
        telemetryDelta:
          - metric: Root Cause Visibility
            value: "100%"
            tone: hit
        nextNodeId: n2
      - id: n1_blind_idx
        labelTh: รีบสร้าง Single-Column Index แยกทีละคอลัมน์บน created_at และ status ทันที
        outcomeQuality: pitfall
        consequenceTh: ฐานข้อมูลแทบไม่ใช้ Index แยกพร้อมกัน แถมตอน INSERT ออเดอร์ใหม่ช้าลงเพราะต้องอัปเดต B+Tree เพิ่มอีก 2 ต้น
        telemetryDelta:
          - metric: Write Latency
            value: "+45%"
            tone: fault
        nextNodeId: null
        endingType: dead_end
  - id: n2
    contextTh: เมื่อรู้แล้วว่าคอขวดคือการ Sort 18,400 แถวต่อ User คุณจะออกแบบ Composite Index ลำดับไหน
    evidenceSnippet: "Rows Removed by Filter: 0 | Sort Method: external merge Disk: 4120kB | Execution Time: 3820ms"
    options:
      - id: n2_esr
        labelTh: สร้าง Composite Index (user_id, created_at DESC, status) — ยึด ESR เพราะ Range กว้างแต่เอาแค่ LIMIT 20
        outcomeQuality: optimal
        consequenceTh: Planner เดินตามลำดับ created_at จากใหม่สุดแล้วหยุดทันทีเมื่อครบ 20 แถวที่ตรง status เวลาคิวรีลดจาก 3,820ms เหลือ 1.8ms
        telemetryDelta:
          - metric: Query Latency
            value: "1.8 ms"
            tone: hit
        nextNodeId: n3
      - id: n2_ers
        labelTh: สร้าง Composite Index (user_id, status, created_at DESC) โดยไม่เช็กสัดส่วนข้อมูล
        outcomeQuality: suboptimal
        consequenceTh: เร็วขึ้นระดับหนึ่ง แต่เมื่อ status ใช้ IN หลายค่าและช่วงข้อมูลกว้าง ฐานข้อมูลยังต้อง Merge เรียงลำดับข้ามหลายช่วงอยู่ดี
        telemetryDelta:
          - metric: Query Latency
            value: "64 ms"
            tone: warn
        nextNodeId: n3
  - id: n3
    contextTh: คิวรีหน้าประวัติเร็วขึ้นแล้ว แต่ Dashboard สรุปยอดดึงแค่ total และ created_at อีก 400 req/s จน Disk I/O ยังสูง คุณจะปิดงานยังไงให้สมดุลทั้งอ่านและเขียน
    options:
      - id: n3_include
        labelTh: เพิ่มคอลัมน์ total แบบ INCLUDE (Covering Index) บน Index เดิมแล้วเช็กต้นทุน INSERT ก่อน Deploy
        outcomeQuality: optimal
        consequenceTh: เกิด Index-Only Scan ที่ Heap Fetches = 0 ลด Disk I/O ลง 88% โดยไม่สร้าง Index ซ้ำซ้อน
        telemetryDelta:
          - metric: Heap Fetches
            value: "0"
            tone: hit
        nextNodeId: null
        endingType: resolved
      - id: n3_all_cols
        labelTh: ยัดทุกคอลัมน์ในตารางลงใน Index ทั้งหมดเพื่อให้ Covering ทุกคิวรี
        outcomeQuality: pitfall
        consequenceTh: ขนาด Index พองเท่าตารางจริงจนหลุดจาก RAM Buffer Pool และทำให้ทุก UPDATE/INSERT ช้าลงหนัก
        telemetryDelta:
          - metric: Index Size
            value: "3.4x"
            tone: fault
        nextNodeId: null
        endingType: dead_end
debrief:
  optimalPathSummaryTh: เริ่มจากวัดจริงด้วย EXPLAIN ANALYZE → ออกแบบลำดับคอลัมน์ให้ตรงสัดส่วน Range vs LIMIT (ESR vs ERS) → ลด Heap Fetch ด้วย Covering Index อย่างพอดีโดยชั่งน้ำหนักกับต้นทุนการเขียนเสมอ
  keyLessonTh: Index ไม่มีสูตรตายตัวข้อเดียว การเรียงคอลัมน์ต้องดูทั้ง Selectivity ของ Range, เงื่อนไข ORDER BY + LIMIT และภาระตอน Write ควบคู่กัน
```

- [ ] **Step 3: Upgrade `src/content/lessons/p06/p06-indexing-deep-dive.mdx` to `publishStatus: 'published'`**

Frontmatter includes full `publishedLessonSchema` fields (`interviewTrap`, `cramSummaryBullets`, `aiEraPitfall`, `rubricCheckpoints` 5 items, `answerComparison`, gender-neutral `interviewPhrasing` TH/EN, 7 `studioSteps`, `scenarioId: p06-indexing-deep-dive`) and MDX body imports and mounts `<IndexingStudio client:visible ... />` directly passing frontmatter + loaded scenario data.

- [ ] **Step 4: Verify with `npm run check; npm run build` & commit**

```powershell
npm run check; npm run build
git add src/labs/p06-indexing-deep-dive/ src/content/scenarios/p06-indexing-deep-dive.yaml src/content/lessons/p06/p06-indexing-deep-dive.mdx; git commit -m "feat(p06): publish Database Indexing 3D Cutaway lesson"
```

---

### Task 3: Lesson #2 (`p04-request-lifecycle-e2e`) — 7-Station Pure Logic, 3D Hardware Cutaway & Full MDX

**Files:**
- Create: `src/labs/p04-request-lifecycle-e2e/logic.ts`
- Test: `src/labs/p04-request-lifecycle-e2e/logic.test.ts`
- Create: `src/labs/p04-request-lifecycle-e2e/RequestLifecycleStudio.tsx`
- Create: `src/content/scenarios/p04-request-lifecycle-e2e.yaml`
- Modify: `src/content/lessons/p04/p04-request-lifecycle-e2e.mdx`

**Interfaces:**
- Consumes: `src/lib/cutaway3d/*` (`CutawayCanvas`, `createGlassNode`, `createOpticalPipe`, `createServerBlade`), `src/stores/progress.ts`
- Produces:
  - `export type FaultMode = 'healthy' | 'dns_fail' | 'tls_expired' | 'bad_gateway_502' | 'db_timeout_504'`
  - `export function simulateRequestJourney(fault: FaultMode): { stations: StationTrace[]; failedAtIndex: number | null; totalLatencyMs: number; browserErrorCode: string }`

- [ ] **Step 1: Write failing tests in `src/labs/p04-request-lifecycle-e2e/logic.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { simulateRequestJourney } from './logic';

describe('p04 7-station request lifecycle model', () => {
  it('completes all 7 stations cleanly when healthy', () => {
    const res = simulateRequestJourney('healthy');
    expect(res.stations).toHaveLength(7);
    expect(res.failedAtIndex).toBeNull();
    expect(res.browserErrorCode).toBe('200 OK');
  });

  it('halts at station 0 (DNS) on dns_fail before TCP/TLS', () => {
    const res = simulateRequestJourney('dns_fail');
    expect(res.failedAtIndex).toBe(0);
    expect(res.browserErrorCode).toBe('ERR_NAME_NOT_RESOLVED');
    expect(res.stations[1]?.status).toBe('skipped');
  });

  it('surfaces 502 Bad Gateway at Edge/Proxy and 504 Timeout at DB', () => {
    expect(simulateRequestJourney('bad_gateway_502').browserErrorCode).toBe('502 Bad Gateway');
    expect(simulateRequestJourney('db_timeout_504').browserErrorCode).toBe('504 Gateway Timeout');
  });
});
```

- [ ] **Step 2: Run test to verify FAIL → implement `src/labs/p04-request-lifecycle-e2e/logic.ts` → re-run PASS**

Run first: `npx vitest run src/labs/p04-request-lifecycle-e2e/logic.test.ts` (Expected: FAIL).

Create `src/labs/p04-request-lifecycle-e2e/logic.ts`:
```ts
export type FaultMode = 'healthy' | 'dns_fail' | 'tls_expired' | 'bad_gateway_502' | 'db_timeout_504';

export interface StationTrace {
  id: string;
  label: string;
  latencyMs: number;
  status: 'ok' | 'fault' | 'skipped';
  detailTh: string;
}

const BASE_STATIONS: Array<{ id: string; label: string; latencyMs: number; okDetailTh: string }> = [
  { id: 'dns', label: 'DNS Resolver', latencyMs: 18, okDetailTh: 'แปลงโดเมนเป็น IP Address ผ่าน Recursive Resolver / Cache' },
  { id: 'tcp', label: 'TCP 3-Way', latencyMs: 24, okDetailTh: 'จับมือ SYN → SYN-ACK → ACK เปิดท่อส่งข้อมูลที่เชื่อถือได้' },
  { id: 'tls', label: 'TLS 1.3 ECDHE', latencyMs: 26, okDetailTh: 'ตรวจ Certificate และแลกกุญแจชั่วคราวแบบ Perfect Forward Secrecy ใน 1-RTT' },
  { id: 'edge', label: 'Edge / Reverse Proxy', latencyMs: 9, okDetailTh: 'รับ HTTPS ตรวจ Route/Cache แล้วส่งต่อเข้า Upstream App Server' },
  { id: 'app', label: 'App Server', latencyMs: 32, okDetailTh: 'ตรวจสิทธิ์, รัน Business Logic และเตรียมคำสั่งคิวรีฐานข้อมูล' },
  { id: 'db', label: 'Database', latencyMs: 14, okDetailTh: 'ค้นข้อมูลผ่าน B+Tree Index แล้วส่งชุดผลลัพธ์กลับให้ App Server' },
  { id: 'render', label: 'Browser Render', latencyMs: 28, okDetailTh: 'รับ HTML/JSON แปลงเป็น DOM/CSSOM แล้ววาดเฟรมขึ้นหน้าจอ' },
];

const FAULT_MAP: Record<Exclude<FaultMode, 'healthy'>, { at: number; code: string; detailTh: string; extraMs: number }> = {
  dns_fail: { at: 0, code: 'ERR_NAME_NOT_RESOLVED', detailTh: 'หา A/AAAA Record ไม่เจอ จึงไม่รู้ IP ปลายทางและหยุดก่อนเปิด TCP', extraMs: 40 },
  tls_expired: { at: 2, code: 'ERR_CERT_DATE_INVALID', detailTh: 'ใบรับรองหมดอายุ Browser ปฏิเสธการเข้ารหัสทันทีเพื่อกันการดักฟัง', extraMs: 15 },
  bad_gateway_502: { at: 3, code: '502 Bad Gateway', detailTh: 'Edge Proxy เชื่อมต่อไป App Server ไม่ได้ (Process ตายหรือ Port ปิด)', extraMs: 35 },
  db_timeout_504: { at: 5, code: '504 Gateway Timeout', detailTh: 'Database ค้างเกิน Timeout ทำให้ Proxy ตัดการเชื่อมต่อแล้วคืน 504', extraMs: 5000 },
};

export function simulateRequestJourney(fault: FaultMode): {
  stations: StationTrace[];
  failedAtIndex: number | null;
  totalLatencyMs: number;
  browserErrorCode: string;
} {
  const faultInfo = fault === 'healthy' ? null : FAULT_MAP[fault];
  let totalLatencyMs = 0;

  const stations: StationTrace[] = BASE_STATIONS.map((st, idx) => {
    if (!faultInfo || idx < faultInfo.at) {
      totalLatencyMs += st.latencyMs;
      return { id: st.id, label: st.label, latencyMs: st.latencyMs, status: 'ok', detailTh: st.okDetailTh };
    }
    if (idx === faultInfo.at) {
      const ms = st.latencyMs + faultInfo.extraMs;
      totalLatencyMs += ms;
      return { id: st.id, label: st.label, latencyMs: ms, status: 'fault', detailTh: faultInfo.detailTh };
    }
    return { id: st.id, label: st.label, latencyMs: 0, status: 'skipped', detailTh: 'ยังไม่ถูกเรียก เพราะ Request หยุดก่อนหน้านี้แล้ว' };
  });

  return {
    stations,
    failedAtIndex: faultInfo ? faultInfo.at : null,
    totalLatencyMs,
    browserErrorCode: faultInfo ? faultInfo.code : '200 OK',
  };
}
```

Run again: `npx vitest run src/labs/p04-request-lifecycle-e2e/logic.test.ts` (Expected: `3 passed`).

- [ ] **Step 3: Build `RequestLifecycleStudio.tsx` using Procedural 3D Cutaway Kit**
  - Uses `<CutawayCanvas>` with 7 `createServerBlade()` modules laid out along X = `-4.5` to `+4.5` connected by 6 `createOpticalPipe()` cables (with flowing light packet pulsing from station `0` up to `failedAtIndex ?? 6`).
  - Left 34% Step Deck includes Fault Injector Tactile Switches (`Healthy 200`, `DNS Fail`, `TLS Expired`, `502 Bad Gateway`, `504 DB Timeout`) and calls `stage.setCameraPreset(...)` to glide smoothly onto the active or faulted hardware module!
  - Includes crisp 2D SVG 7-station diagram fallback for `<CutawayCanvas fallback={...} />`.
- [ ] **Step 4: Author `src/content/scenarios/p04-request-lifecycle-e2e.yaml` and publish `p04-request-lifecycle-e2e.mdx`**
- [ ] **Step 5: Run `npm run check; npm run build` & commit**

```powershell
npm run check; npm run build
git add src/labs/p04-request-lifecycle-e2e/ src/content/scenarios/p04-request-lifecycle-e2e.yaml src/content/lessons/p04/p04-request-lifecycle-e2e.mdx; git commit -m "feat(p04): publish End-to-End Request Lifecycle 3D Cutaway lesson"
```

---

### Task 4: Lesson #3 (`p01-concurrency-race-conditions`) — Pure Timeline Interleaver, Precision 2D Workbench & Full MDX

**Files:**
- Create: `src/labs/p01-concurrency-race-conditions/logic.ts`
- Test: `src/labs/p01-concurrency-race-conditions/logic.test.ts`
- Create: `src/labs/p01-concurrency-race-conditions/RaceConditionStudio.tsx`
- Create: `src/content/scenarios/p01-concurrency-race-conditions.yaml`
- Modify: `src/content/lessons/p01/p01-concurrency-race-conditions.mdx`

**Interfaces:**
- Consumes: `src/stores/progress.ts`, `src/lib/motion.ts`
- Produces:
  - `export interface ScheduleInput { initialBalance: number; withdrawAmount: number; reqBOffsetSlots: number; atomicGuard: boolean }`
  - `export function simulateDoubleSpend(input: ScheduleInput): { finalBalance: number; totalPaidOut: number; reqAApproved: boolean; reqBApproved: boolean; doubleSpendOccurred: boolean; timeline: TimelineSlot[] }`

- [ ] **Step 1: Write failing tests in `src/labs/p01-concurrency-race-conditions/logic.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { simulateDoubleSpend } from './logic';

describe('p01 double-spend concurrency model', () => {
  it('reproduces double-spend when Req B reads before Req A writes (offset 1, no atomic)', () => {
    const res = simulateDoubleSpend({
      initialBalance: 1000, withdrawAmount: 800, reqBOffsetSlots: 1, atomicGuard: false,
    });
    expect(res.reqAApproved).toBe(true);
    expect(res.reqBApproved).toBe(true);
    expect(res.totalPaidOut).toBe(1600);
    expect(res.doubleSpendOccurred).toBe(true);
  });

  it('prevents double-spend under EVERY offset when atomicGuard is enabled', () => {
    for (let offset = 0; offset <= 3; offset++) {
      const res = simulateDoubleSpend({
        initialBalance: 1000, withdrawAmount: 800, reqBOffsetSlots: offset, atomicGuard: true,
      });
      expect(res.doubleSpendOccurred).toBe(false);
      expect(res.totalPaidOut).toBe(800);
      expect(res.finalBalance).toBe(200);
    }
  });
});
```

- [ ] **Step 2: Run test to verify FAIL → implement `src/labs/p01-concurrency-race-conditions/logic.ts` → re-run PASS**

Run first: `npx vitest run src/labs/p01-concurrency-race-conditions/logic.test.ts` (Expected: FAIL).

Create `src/labs/p01-concurrency-race-conditions/logic.ts`:
```ts
export interface ScheduleInput {
  initialBalance: number;
  withdrawAmount: number;
  reqBOffsetSlots: number; // 0..3 tick delay of Req B relative to Req A
  atomicGuard: boolean;
}

export interface TimelineSlot {
  tick: number;
  actor: 'A' | 'B';
  op: 'READ' | 'CHECK' | 'WRITE' | 'WAIT_LOCK' | 'REJECT';
  seenBalance: number;
  dbBalanceAfter: number;
}

export function simulateDoubleSpend(input: ScheduleInput): {
  finalBalance: number;
  totalPaidOut: number;
  reqAApproved: boolean;
  reqBApproved: boolean;
  doubleSpendOccurred: boolean;
  timeline: TimelineSlot[];
} {
  let dbBalance = input.initialBalance;
  const offset = Math.max(0, Math.min(3, Math.round(input.reqBOffsetSlots)));
  const timeline: TimelineSlot[] = [];

  if (input.atomicGuard) {
    // Atomic CAS / Row Lock serializes Req B after Req A commits
    const reqAApproved = dbBalance >= input.withdrawAmount;
    timeline.push({ tick: 0, actor: 'A', op: 'READ', seenBalance: dbBalance, dbBalanceAfter: dbBalance });
    timeline.push({ tick: 1, actor: 'A', op: 'CHECK', seenBalance: dbBalance, dbBalanceAfter: dbBalance });
    if (reqAApproved) dbBalance -= input.withdrawAmount;
    timeline.push({ tick: 2, actor: 'A', op: reqAApproved ? 'WRITE' : 'REJECT', seenBalance: input.initialBalance, dbBalanceAfter: dbBalance });

    for (let t = offset; t < 3; t++) {
      timeline.push({ tick: t, actor: 'B', op: 'WAIT_LOCK', seenBalance: dbBalance, dbBalanceAfter: dbBalance });
    }
    const bStart = Math.max(3, offset);
    const bSeen = dbBalance;
    const reqBApproved = bSeen >= input.withdrawAmount;
    timeline.push({ tick: bStart, actor: 'B', op: 'READ', seenBalance: bSeen, dbBalanceAfter: dbBalance });
    timeline.push({ tick: bStart + 1, actor: 'B', op: 'CHECK', seenBalance: bSeen, dbBalanceAfter: dbBalance });
    if (reqBApproved) dbBalance -= input.withdrawAmount;
    timeline.push({ tick: bStart + 2, actor: 'B', op: reqBApproved ? 'WRITE' : 'REJECT', seenBalance: bSeen, dbBalanceAfter: dbBalance });

    const totalPaidOut = (reqAApproved ? input.withdrawAmount : 0) + (reqBApproved ? input.withdrawAmount : 0);
    return {
      finalBalance: dbBalance,
      totalPaidOut,
      reqAApproved,
      reqBApproved,
      doubleSpendOccurred: totalPaidOut > input.initialBalance,
      timeline,
    };
  }

  // Non-atomic Read -> Check -> Write interleaving
  const ops: Array<{ tick: number; actor: 'A' | 'B'; step: 0 | 1 | 2 }> = [
    { tick: 0, actor: 'A', step: 0 },
    { tick: 1, actor: 'A', step: 1 },
    { tick: 2, actor: 'A', step: 2 },
    { tick: offset, actor: 'B', step: 0 },
    { tick: offset + 1, actor: 'B', step: 1 },
    { tick: offset + 2, actor: 'B', step: 2 },
  ].sort((x, y) => x.tick - y.tick || (x.actor === 'A' ? -1 : 1));

  const seen: Record<'A' | 'B', number> = { A: dbBalance, B: dbBalance };
  const approved: Record<'A' | 'B', boolean> = { A: false, B: false };

  for (const item of ops) {
    if (item.step === 0) {
      seen[item.actor] = dbBalance;
      timeline.push({ tick: item.tick, actor: item.actor, op: 'READ', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
    } else if (item.step === 1) {
      approved[item.actor] = seen[item.actor] >= input.withdrawAmount;
      timeline.push({ tick: item.tick, actor: item.actor, op: 'CHECK', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
    } else {
      if (approved[item.actor]) {
        dbBalance = seen[item.actor] - input.withdrawAmount;
        timeline.push({ tick: item.tick, actor: item.actor, op: 'WRITE', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
      } else {
        timeline.push({ tick: item.tick, actor: item.actor, op: 'REJECT', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
      }
    }
  }

  const totalPaidOut = (approved.A ? input.withdrawAmount : 0) + (approved.B ? input.withdrawAmount : 0);
  return {
    finalBalance: dbBalance,
    totalPaidOut,
    reqAApproved: approved.A,
    reqBApproved: approved.B,
    doubleSpendOccurred: totalPaidOut > input.initialBalance,
    timeline,
  };
}
```

Run again: `npx vitest run src/labs/p01-concurrency-race-conditions/logic.test.ts` (Expected: `2 passed`).

- [ ] **Step 3: Build `RaceConditionStudio.tsx` (Concept 1 Split-Screen + Precision 2D Timeline Stage)**
  - Uses the exact same Concept 1 Dark Architectural Workbench frame (`workbench-grid`, tactile switches, Signal Orange action buttons), right 66% stage displays an interactive dual-track timeline (`Request A` & `Request B`) powered by `simulateDoubleSpend` where users drag `Req B`'s timing offset (`0`–`3` ticks) to watch `Read → Check → Write` collide and trigger crimson Double-Spend alert (`Paid 1,600 / Final DB Balance 200`), then flip **`Atomic CAS / Lock`** to watch `WAIT_LOCK` serialize Req B cleanly and emit `REJECT`!
- [ ] **Step 4: Author `src/content/scenarios/p01-concurrency-race-conditions.yaml` and publish `p01-concurrency-race-conditions.mdx`** (`stageEngine: 'precision-2d'`)
- [ ] **Step 5: Run `npm run check; npm run build` & commit**

```powershell
npm run check; npm run build
git add src/labs/p01-concurrency-race-conditions/ src/content/scenarios/p01-concurrency-race-conditions.yaml src/content/lessons/p01/p01-concurrency-race-conditions.mdx; git commit -m "feat(p01): publish Concurrency & Race Conditions Precision 2D lesson"
```

---

### Task 5: Rule-of-Three Extraction of Shared Lab Kit (8 Components)

**Files:**
- Create: `src/components/lab-kit/branchingEngine.ts`
- Create: `src/components/lab-kit/LabFrame.tsx`
- Create: `src/components/lab-kit/StepController.tsx`
- Create: `src/components/lab-kit/ControlBar.tsx`
- Create: `src/components/lab-kit/BranchingSimulator.tsx`
- Create: `src/components/lab-kit/RubricChecklist.tsx`
- Create: `src/components/lab-kit/AnswerComparison.tsx`
- Create: `src/components/lab-kit/InterviewPhrasingCard.tsx`
- Create: `src/components/lab-kit/CodeSnippet.tsx`
- Modify: `src/labs/p06-indexing-deep-dive/IndexingStudio.tsx`, `src/labs/p04-request-lifecycle-e2e/RequestLifecycleStudio.tsx`, `src/labs/p01-concurrency-race-conditions/RaceConditionStudio.tsx`
- Test: `tests/lab-kit/branching-engine.test.ts`

**Interfaces:**
- Consumes: `src/stores/progress.ts`, `src/lib/motion.ts`
- Produces:
  - `createInitialBranchingState(startNodeId: string): BranchingState` & `stepBranchingState(state: BranchingState, action: BranchingAction, nodesById: Map<string, ScenarioNode>): BranchingState`
  - `LabFrame({ leftDeck, rightStage, hud? })`
  - `StepController({ steps, activeIndex, onChange, enableKeyboardShortcuts? })` (with built-in `isInteractiveTarget` guard)
  - `ControlBar({ children })`
  - `BranchingSimulator({ slug, scenario })`
  - `RubricChecklist({ slug, items })`
  - `AnswerComparison({ juniorTh, solidMidTh })`
  - `InterviewPhrasingCard({ th, en })`
  - `CodeSnippet({ code, language?, caption? })`

- [ ] **Step 1: Write failing unit tests in `tests/lab-kit/branching-engine.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import {
  createInitialBranchingState,
  stepBranchingState,
  type ScenarioNodeLite,
} from '@/components/lab-kit/branchingEngine';

const nodes = new Map<string, ScenarioNodeLite>([
  ['n1', {
    id: 'n1',
    options: [
      { id: 'ok', nextNodeId: 'n2' },
      { id: 'bad', nextNodeId: null, endingType: 'dead_end' },
    ],
  }],
  ['n2', {
    id: 'n2',
    options: [{ id: 'finish', nextNodeId: null, endingType: 'resolved' }],
  }],
]);

describe('branchingEngine 2-step turn & undo', () => {
  it('moves choosing -> outcome_revealed -> next node and supports Undo Turn cleanly', () => {
    let st = createInitialBranchingState('n1');
    expect(st.phase).toBe('choosing');
    expect(st.turnNumber).toBe(1);

    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'ok' }, nodes);
    expect(st.phase).toBe('outcome_revealed');
    expect(st.resolved).toBe(false);

    st = stepBranchingState(st, { type: 'CONTINUE' }, nodes);
    expect(st.currentNodeId).toBe('n2');
    expect(st.phase).toBe('choosing');
    expect(st.turnNumber).toBe(2);

    st = stepBranchingState(st, { type: 'UNDO' }, nodes);
    expect(st.currentNodeId).toBe('n1');
    expect(st.turnNumber).toBe(1);
    expect(st.phase).toBe('choosing');
  });

  it('does NOT mark resolved on dead_end, and marks resolved ONLY on resolved ending', () => {
    let st = createInitialBranchingState('n1');
    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'bad' }, nodes);
    expect(st.deadEnd).toBe(true);
    expect(st.resolved).toBe(false);

    st = stepBranchingState(st, { type: 'UNDO' }, nodes);
    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'ok' }, nodes);
    st = stepBranchingState(st, { type: 'CONTINUE' }, nodes);
    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'finish' }, nodes);
    expect(st.resolved).toBe(true);
    expect(st.deadEnd).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify FAIL → implement `branchingEngine.ts` + extract all 8 Shared Lab Kit components → refactor the 3 Phase 1 studios**

`src/components/lab-kit/branchingEngine.ts`:
```ts
export interface ScenarioOptionLite {
  id: string;
  nextNodeId: string | null;
  endingType?: 'resolved' | 'dead_end';
}

export interface ScenarioNodeLite {
  id: string;
  options: ScenarioOptionLite[];
}

export interface BranchingState {
  currentNodeId: string;
  phase: 'choosing' | 'outcome_revealed';
  selectedOptionId: string | null;
  trail: Array<{ nodeId: string; optionId: string }>;
  turnNumber: number;
  resolved: boolean;
  deadEnd: boolean;
}

export type BranchingAction =
  | { type: 'PICK_OPTION'; optionId: string }
  | { type: 'CONTINUE' }
  | { type: 'UNDO' }
  | { type: 'RESET'; startNodeId: string };

export function createInitialBranchingState(startNodeId: string): BranchingState {
  return {
    currentNodeId: startNodeId,
    phase: 'choosing',
    selectedOptionId: null,
    trail: [],
    turnNumber: 1,
    resolved: false,
    deadEnd: false,
  };
}

export function stepBranchingState(
  state: BranchingState,
  action: BranchingAction,
  nodesById: Map<string, ScenarioNodeLite>
): BranchingState {
  if (action.type === 'RESET') return createInitialBranchingState(action.startNodeId);

  if (action.type === 'PICK_OPTION') {
    const node = nodesById.get(state.currentNodeId);
    const opt = node?.options.find((o) => o.id === action.optionId);
    if (!opt) return state;
    return {
      ...state,
      phase: 'outcome_revealed',
      selectedOptionId: opt.id,
      resolved: opt.nextNodeId === null && opt.endingType === 'resolved',
      deadEnd: opt.nextNodeId === null && opt.endingType === 'dead_end',
    };
  }

  if (action.type === 'CONTINUE') {
    const node = nodesById.get(state.currentNodeId);
    const opt = node?.options.find((o) => o.id === state.selectedOptionId);
    if (!opt || opt.nextNodeId === null) return state;
    const nextTrail = [...state.trail, { nodeId: state.currentNodeId, optionId: opt.id }];
    return {
      currentNodeId: opt.nextNodeId,
      phase: 'choosing',
      selectedOptionId: null,
      trail: nextTrail,
      turnNumber: nextTrail.length + 1,
      resolved: false,
      deadEnd: false,
    };
  }

  if (action.type === 'UNDO') {
    if (state.phase === 'outcome_revealed') {
      return { ...state, phase: 'choosing', selectedOptionId: null, resolved: false, deadEnd: false };
    }
    const prev = state.trail[state.trail.length - 1];
    if (!prev) return state;
    const nextTrail = state.trail.slice(0, -1);
    return {
      currentNodeId: prev.nodeId,
      phase: 'choosing',
      selectedOptionId: null,
      trail: nextTrail,
      turnNumber: nextTrail.length + 1,
      resolved: false,
      deadEnd: false,
    };
  }

  return state;
}
```

Extract the 8 UI components (`LabFrame`, `StepController`, `ControlBar`, `BranchingSimulator`, `RubricChecklist`, `AnswerComparison`, `InterviewPhrasingCard`, `CodeSnippet`) from the 3 real Phase 1 studios, then refactor `IndexingStudio.tsx`, `RequestLifecycleStudio.tsx`, and `RaceConditionStudio.tsx` to import from `@/components/lab-kit/*`.

- [ ] **Step 3: Run `npm run check; npm run build` & commit**

```powershell
npm run check; npm run build
git add src/components/lab-kit/ src/labs/ tests/lab-kit/; git commit -m "refactor: extract 8 Shared Lab Kit components via Rule of Three"
```

---

### Task 6: Playwright End-to-End Smoke Verification & Phase 1 Release Gate

**Files:**
- Modify: `package.json` (add `@playwright/test` devDependency & `test:e2e` script)
- Create: `playwright.config.ts`
- Create: `tests/e2e/phase1-smoke.spec.ts`

**Interfaces:**
- Consumes: Built static site (`astro preview` on `http://localhost:4321`)
- Produces: Automated browser verification gate for Phase 1 Definition of Done

- [ ] **Step 1: Install Playwright, create `playwright.config.ts` and `tests/e2e/phase1-smoke.spec.ts`**

Run:
```powershell
npm install -D @playwright/test; npx playwright install chromium
```
Add `"test:e2e": "playwright test"` to `package.json`.

`playwright.config.ts`:
```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://127.0.0.1:4321',
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: !process.env.CI,
  },
});
```

`tests/e2e/phase1-smoke.spec.ts`:
```ts
import { test, expect } from '@playwright/test';

test('Zero console/hydration errors across seeded home, curriculum, and all 3 flagship lessons', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.addInitScript(() => {
    localStorage.setItem('cutaway:v1:prefs', JSON.stringify({ theme: 'dark', reducedMotion: false, stickyCramMode: false }));
    localStorage.setItem('cutaway:v1:streak', JSON.stringify({ schemaVersion: 1, activeDates: ['2026-12-26'] }));
  });

  for (const path of ['/', '/curriculum', '/learn/p06-indexing-deep-dive', '/learn/p04-request-lifecycle-e2e', '/learn/p01-concurrency-race-conditions']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(errors).toEqual([]);
});

test('Cram Mode toggles cleanly and persists across ClientRouter navigation', async ({ page }) => {
  await page.goto('/learn/p06-indexing-deep-dive', { waitUntil: 'networkidle' });
  await page.locator('[data-cram-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-cram', 'true');
  await expect(page.locator('[data-view="cram"]')).toBeVisible();
  await expect(page.locator('[data-view="studio"]')).toBeHidden();

  await page.goto('/learn/p04-request-lifecycle-e2e', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-cram', 'true');
  await expect(page.locator('[data-view="cram"]')).toBeVisible();
});

test('WebGL context disposes cleanly across 5 back-and-forth 3D transitions', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (msg) => {
    if (msg.text().includes('Too many active WebGL contexts')) warnings.push(msg.text());
  });
  for (let i = 0; i < 5; i++) {
    await page.goto('/learn/p06-indexing-deep-dive', { waitUntil: 'networkidle' });
    await page.goto('/learn/p04-request-lifecycle-e2e', { waitUntil: 'networkidle' });
  }
  expect(warnings).toEqual([]);
});

test('Branching Scenario and Rubric checkboxes persist across reload', async ({ page }) => {
  await page.goto('/learn/p06-indexing-deep-dive', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Step 6|Rubric/i }).first().click();
  const checkboxes = page.locator('input[type="checkbox"]');
  await checkboxes.nth(0).check();
  await checkboxes.nth(1).check();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Step 6|Rubric/i }).first().click();
  await expect(page.locator('input[type="checkbox"]').nth(0)).toBeChecked();
  await expect(page.locator('input[type="checkbox"]').nth(1)).toBeChecked();
});
```
- [ ] **Step 2: Run full Phase 1 verification suite**

Run: `npm run check; npm run build; npm run test:e2e`
Expected: ALL unit tests, graph checks, Astro build, and Playwright E2E checks pass 100% green!

- [ ] **Step 3: Update `docs/11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md` marking the 3 Phase 1 lessons `✅ Published` & commit**

```powershell
git add package.json package-lock.json playwright.config.ts tests/e2e/ docs/11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md; git commit -m "test: add Playwright Phase 1 smoke suite and mark vertical slice published"
```
