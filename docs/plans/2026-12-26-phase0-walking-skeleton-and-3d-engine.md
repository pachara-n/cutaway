# Cutaway Phase 0 — Walking Skeleton, Concept 1 Workbench & Procedural 3D Kit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** สร้าง Walking Skeleton ของ **Cutaway** บน Astro v5 พร้อมหน้าตา Concept 1 Dark Architectural Workbench (รวม Split Hardware Tag Badge คมชัด), ระบบ Local Persistence แบบ Safe-Parse, Content Layer `v1 Core` 50 บท + `verify-graph.ts` และ Procedural 3D Cutaway Engine (Vanilla Three.js โค้ดล้วน 0 ไฟล์รูป) ที่พร้อมรับการปั้นบทเรียนจริงใน Phase 1 ทันที

**Architecture:** แยก App Shell (Header, Theme, Cram Mode, Streak, Mastery Picker) เป็น Astro + Vanilla `<script>` subscribe Nanostores (< 15 KB Initial JS, ไร้ React Hydration Mismatch) และแยกเวที 3D WebGL ออกเป็น Vanilla `three` ใน `src/lib/cutaway3d/` ที่ครอบด้วย React `<CutawayCanvas>` (`client:visible`) พร้อม `renderer.dispose()` สะอาดทุกครั้งที่เปลี่ยนหน้าผ่าน `<ClientRouter />`

**Tech Stack:** Astro v5 (`src/content.config.ts`, `glob()`, `<ClientRouter />`, `render()`), React 19, TypeScript Strict, Tailwind CSS v4, Motion (`motion/react`), Nanostores, Vanilla `three` (`@types/three`), Zod, `@fontsource/ibm-plex-sans-thai`, `@fontsource/ibm-plex-sans-thai-looped`, `@fontsource/jetbrains-mono`, Vitest

**Spec:**
- [docs/00-INDEX.md](../00-INDEX.md)
- [docs/02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md](../02-THAI-EDITORIAL-VOICE-AND-WRITING-GUIDE.md)
- [docs/04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md](../04-LESSON-ANATOMY-AND-LEARNING-MECHANICS.md)
- [docs/06-DESIGN-AND-MOTION-SYSTEM.md](../06-DESIGN-AND-MOTION-SYSTEM.md)
- [docs/07-TECHNICAL-ARCHITECTURE-AND-ADRS.md](../07-TECHNICAL-ARCHITECTURE-AND-ADRS.md)
- [docs/08-DATA-SCHEMAS-AND-LOCAL-PERSISTENCE.md](../08-DATA-SCHEMAS-AND-LOCAL-PERSISTENCE.md)
- [docs/10-QUALITY-ACCESSIBILITY-AND-TESTING-STRATEGY.md](../10-QUALITY-ACCESSIBILITY-AND-TESTING-STRATEGY.md)

## Global Constraints

- **Project Root:** `C:\Users\Pachara Nokroy\Desktop\learning\mastery\cutaway` (Windows PowerShell 5.1 — ใช้ `;` แทน `&&` และตรวจ `$LASTEXITCODE`)
- **Astro v5 Strict:** ไฟล์ config อยู่ที่ `src/content.config.ts` เท่านั้น; ห้ามใส่ฟิลด์ `slug` ใน Zod schema ของ MDX collection; ใช้ `generateId` ตัดโฟลเดอร์ย่อย; ใช้ `<ClientRouter />` และ `render(entry)`
- **Zero `client:load` React Islands:** Header, Theme, Cram Toggle, Streak และ Mastery Picker ต้องเป็น Astro + Vanilla `<script>` subscribe Nanostores เท่านั้น
- **Concept 1 Visual Rules:** Dark-First Workbench (`#0C0F14` canvas, `#131822` surface, `#F97316` signal orange), ใช้ **Split Hardware Tag Badge** (`06` บนหัวป้ายสีส้มสัญญาณ `#F97316` ตัวอักษร `#0B0F17` คู่ป้ายชื่อ `#181F2C` ตัวอักษร `#F3F6FC` + จุด LED 6px) แทนป้ายสีน้ำตาลหม่น, ห้าม Gradient Text, ห้าม Side-Stripe Border (`border-left > 1px`), ห้าม Glassmorphism ฟุ่มเฟือย
- **WebGL Hygiene:** โค้ดล้วน 0 ไฟล์รูปใน `src/lib/cutaway3d/`; จำกัด `dpr <= 2`; หยุด `rAF` เมื่อซ่อนแท็บหรือเปิด `data-cram="true"`; เรียก `dispose()` ครบเมื่อ unmount; มี 2D Fallback เมื่อเบราว์เซอร์ไม่รองรับ WebGL
- **Thai Editorial Rules (`docs/02`):** `titleTh ≤ 60` ตัวอักษร, `shortTitleTh ≤ 24` ตัวอักษร, ป้ายสถานะตรง Glossary (`ยังไม่เริ่ม / กำลังเรียน / ซ้อมแล้ว / คล่องแล้ว`, `Planned`), เป็นกลางทางเพศ, ห้ามคำแปลทื่อ/คำต้องห้าม
- **TypeScript Strict:** `strict: true`, `noUncheckedIndexedAccess: true`

---

## File Structure Map (Phase 0)

| File | Responsibility |
|---|---|
| `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts` | ตั้งค่า Astro v5 + React + MDX + Tailwind v4 + Three.js + Vitest |
| `src/styles/global.css` | Design Tokens (Concept 1 Dark + Optional Light), Fonts, Split Hardware Tag, Tactile Switch, CSS Cram Mode |
| `src/components/layout/HeadBootstrap.astro` | Inline `<head>` script + `astro:after-swap` ตั้ง `data-theme`, `data-cram`, `data-reduced-motion` กัน FOUC/CLS |
| `src/stores/storageAdapter.ts`, `progress.ts`, `streak.ts`, `preferences.ts` | Safe `Zod.safeParse` + In-Memory Fallback persistence & Local Calendar Streak derivation |
| `src/content.config.ts` | Astro v5 Content Layer (`pillars`, `lessons` discriminatedUnion, `scenarios`) |
| `src/content/pillars/p01.yaml` .. `p12.yaml` | ข้อมูล 12 เสาหลัก |
| `src/content/lessons/p01/*.mdx` .. `p12/*.mdx` | Metadata โครงร่าง `v1 Core` ทั้ง 50 บท (`publishStatus: 'planned'`) |
| `src/data/tracks.ts` | Single Source of Truth ของ Guided Learning Tracks 5 สาย |
| `scripts/verify-graph.ts` | ตรวจ DAG (0 cycles), `v1 Core` self-containment, length guard (`≤60 / ≤24`), scenario safety & MDX lab imports |
| `src/layouts/BaseLayout.astro`, `src/components/layout/Header.astro`, `src/components/ui/HardwareTag.astro` | โครงหน้าหลัก, Vanilla Nanostores Header, Split Hardware Tag Badge |
| `src/pages/index.astro`, `src/pages/curriculum/index.astro`, `src/pages/curriculum/[pillar].astro`, `src/pages/learn/[slug].astro` | Walking Skeleton 4 หน้าใช้งานจริง (รวมหน้า Preview บท `planned` และโครง Concept 1 Studio + Cram Sheet) |
| `src/lib/cutaway3d/blueprintStage.ts`, `glassNode.ts`, `opticalPipe.ts`, `hardwareParts.ts`, `labels3d.ts`, `CutawayCanvas.tsx` | Procedural 3D Cutaway Kit (Vanilla Three.js โค้ดล้วน 0 ไฟล์รูป + 2D Fallback + Disposal) |

---

### Task 1: Scaffold Astro v5 + Tailwind v4 + TypeScript Strict + Three.js + Vitest

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `.gitignore`
- Test: `tests/smoke-setup.test.ts`

**Interfaces:**
- Consumes: None (Project bootstrap)
- Produces: npm scripts `dev`, `build`, `preview`, `test`, `typecheck`, `check`

- [ ] **Step 1: Initialize `package.json` and install dependencies**

Create `package.json`:
```json
{
  "name": "cutaway",
  "type": "module",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "typecheck": "astro check && tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "verify:graph": "tsx scripts/verify-graph.ts",
    "check": "npm run typecheck && npm run verify:graph && npm run test"
  },
  "dependencies": {
    "@astrojs/mdx": "^4.0.0",
    "@astrojs/react": "^4.0.0",
    "@fontsource/ibm-plex-sans-thai": "^5.1.0",
    "@fontsource/ibm-plex-sans-thai-looped": "^5.1.0",
    "@fontsource/jetbrains-mono": "^5.1.0",
    "@tailwindcss/vite": "^4.0.0",
    "astro": "^5.5.0",
    "motion": "^12.0.0",
    "nanostores": "^0.11.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "three": "^0.174.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@astrojs/check": "^0.9.4",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/three": "^0.174.0",
    "js-yaml": "^4.1.0",
    "@types/js-yaml": "^4.0.9",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vitest": "^3.0.0"
  }
}
```

Run in `C:\Users\Pachara Nokroy\Desktop\learning\mastery\cutaway`:
```powershell
npm install
```
Expected: `node_modules` installed, `package-lock.json` generated, exit code `0`.

- [ ] **Step 2: Create `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`**

`astro.config.mjs`:
```js
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'vendor-three';
            if (id.includes('node_modules/motion')) return 'vendor-motion';
            return undefined;
          },
        },
      },
    },
  },
});
```

`tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": [".astro/types.d.ts", "src/**/*", "scripts/**/*", "tests/**/*"],
  "exclude": ["dist", "node_modules"]
}
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
  },
});
```

`.gitignore`:
```text
node_modules/
dist/
.astro/
.env
.env.*
!.env.example
```

- [ ] **Step 3: Write smoke test and run Vitest**

Create `tests/smoke-setup.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';

describe('Phase 0 toolchain smoke', () => {
  it('resolves Three.js procedural math cleanly in node Vitest', () => {
    const v = new THREE.Vector3(1, 2, 3);
    expect(v.lengthSq()).toBe(14);
  });
});
```

Run: `npm run test`
Expected: `1 passed (1)`.

- [ ] **Step 4: Initialize git repo and commit Task 1**

```powershell
git init; git add package.json package-lock.json astro.config.mjs tsconfig.json vitest.config.ts .gitignore tests/smoke-setup.test.ts README.md docs/; git commit -m "chore: scaffold Astro v5, Tailwind v4, Three.js and Vitest"
```

---

### Task 2: Concept 1 Design Tokens, Fonts, Split Hardware Tag & Zero-FOUC Bootstrap

**Files:**
- Create: `src/styles/global.css`
- Create: `src/components/layout/HeadBootstrap.astro`
- Create: `src/components/ui/HardwareTag.astro`
- Create: `src/lib/motion.ts`

**Interfaces:**
- Consumes: `@fontsource/*`, Tailwind CSS v4
- Produces:
  - CSS variables (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--border-subtle`, `--border-strong`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--brand-signal`, `--eng-flow`, `--eng-hit`, `--eng-warn`, `--eng-fault`, `--eng-ai`)
  - `<HardwareTag pillarNumber="06" label="Database Indexing" accentRole="hit" />`
  - `EASE_OUT_QUART`, `SPRING_SNAPPY`, `SPRING_PANEL` in `src/lib/motion.ts`

- [ ] **Step 1: Write `src/styles/global.css` with Concept 1 Dark-First Workbench palette, Split Hardware Tag & CSS Cram Mode**

```css
@import "tailwindcss";
@import "@fontsource/ibm-plex-sans-thai/600.css";
@import "@fontsource/ibm-plex-sans-thai/700.css";
@import "@fontsource/ibm-plex-sans-thai-looped/400.css";
@import "@fontsource/ibm-plex-sans-thai-looped/500.css";
@import "@fontsource/jetbrains-mono/400.css";
@import "@fontsource/jetbrains-mono/600.css";

:root,
html[data-theme="dark"] {
  --bg-canvas: #0c0f14;
  --bg-surface: #131822;
  --bg-elevated: #1a2130;
  --border-subtle: #242e40;
  --border-strong: #394863;
  --ink-primary: #f3f6fc;
  --ink-secondary: #99a6be;
  --ink-muted: #66748e;

  --brand-signal: #f97316;
  --brand-signal-hover: #fb923c;
  --brand-ink: #0b0f17;

  --eng-flow: #38bdf8;
  --eng-hit: #10b981;
  --eng-warn: #f59e0b;
  --eng-fault: #f43f5e;
  --eng-ai: #a78bfa;

  --grid-line: rgba(148, 163, 184, 0.08);
  color-scheme: dark;
}

html[data-theme="light"] {
  --bg-canvas: #f5f6f8;
  --bg-surface: #ffffff;
  --bg-elevated: #eceff4;
  --border-subtle: #dce1ea;
  --border-strong: #b8c3d6;
  --ink-primary: #11141b;
  --ink-secondary: #4c566a;
  --ink-muted: #748096;

  --brand-signal: #ea580c;
  --brand-signal-hover: #f97316;
  --brand-ink: #ffffff;

  --eng-flow: #0284c7;
  --eng-hit: #059669;
  --eng-warn: #d97706;
  --eng-fault: #e11d48;
  --eng-ai: #7c3aed;

  --grid-line: rgba(15, 23, 42, 0.06);
  color-scheme: light;
}

@layer base {
  html,
  body {
    background-color: var(--bg-canvas);
    color: var(--ink-primary);
    font-family: "IBM Plex Sans Thai Looped", system-ui, -apple-system, sans-serif;
    line-height: 1.8;
  }

  h1,
  h2,
  h3,
  h4 {
    font-family: "IBM Plex Sans Thai", system-ui, -apple-system, sans-serif;
    text-wrap: balance;
  }

  code,
  pre,
  .font-mono {
    font-family: "JetBrains Mono", ui-monospace, monospace;
    font-variant-numeric: tabular-nums;
  }
}

/* Blueprint drafting grid for right-hand Cutaway stage */
.workbench-grid {
  background-color: #0c0f14;
  background-image:
    linear-gradient(to right, rgba(148, 163, 184, 0.07) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(148, 163, 184, 0.07) 1px, transparent 1px);
  background-size: 32px 32px;
}

/* Tactile Hardware Switch (no fuzzy ghost-card drop shadows) */
.tactile-switch {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.45);
  transition: transform 0.12s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.15s ease, background-color 0.15s ease;
}
.tactile-switch:hover {
  border-color: var(--border-strong);
}
.tactile-switch:active {
  transform: translateY(2px);
  box-shadow: none;
}

/* CSS-Driven Cram Mode (zero JS layout animation, zero CLS) */
html[data-cram="true"] [data-view="studio"] {
  display: none !important;
}
html[data-cram="false"] [data-view="cram"],
html:not([data-cram]) [data-view="cram"] {
  display: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .tactile-switch {
    transition: none;
  }
}
```

- [ ] **Step 2: Create `src/components/layout/HeadBootstrap.astro`**

```astro
---
// Runs inline before first paint AND re-applies on Astro <ClientRouter /> swap
---
<script is:inline>
  (function () {
    function applyPrefs() {
      var theme = 'dark';
      var cram = false;
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try {
        var raw = localStorage.getItem('cutaway:v1:prefs');
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && (parsed.theme === 'dark' || parsed.theme === 'light')) theme = parsed.theme;
          if (parsed && parsed.stickyCramMode === true) cram = true;
          if (parsed && typeof parsed.reducedMotion === 'boolean') reduced = parsed.reducedMotion;
        }
      } catch (_) {}
      var root = document.documentElement;
      root.setAttribute('data-theme', theme);
      root.setAttribute('data-cram', cram ? 'true' : 'false');
      root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
    }
    applyPrefs();
    document.addEventListener('astro:after-swap', applyPrefs);
  })();
</script>
```

- [ ] **Step 3: Create `src/components/ui/HardwareTag.astro` (Split Hardware Tag Badge — fixing muddy pill)**

```astro
---
interface Props {
  pillarNumber: string; // e.g. "06"
  label: string;        // e.g. "Indexing & B+Tree"
  accentRole?: 'flow' | 'hit' | 'warn' | 'fault' | 'ai';
}
const { pillarNumber, label, accentRole = 'hit' } = Astro.props;
const dotVar = `var(--eng-${accentRole})`;
---
<span
  class="inline-flex items-stretch overflow-hidden rounded-[6px] border text-xs leading-none select-none"
  style="border-color: var(--border-strong); box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);"
>
  <span
    class="px-2 py-1.5 font-mono font-bold tracking-tight flex items-center"
    style="background: var(--brand-signal); color: var(--brand-ink);"
  >
    {pillarNumber}
  </span>
  <span
    class="px-2.5 py-1.5 font-medium flex items-center gap-1.5"
    style="background: #181f2c; color: #f3f6fc;"
  >
    <span class="w-1.5 h-1.5 rounded-full shrink-0" style={`background: ${dotVar};`} aria-hidden="true"></span>
    <span class="truncate max-w-[180px] sm:max-w-[240px]">{label}</span>
  </span>
</span>
```

- [ ] **Step 4: Create `src/lib/motion.ts`**

```ts
export const EASE_OUT_QUART: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const SPRING_PANEL = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
  mass: 0.95,
};
```

- [ ] **Step 5: Commit Task 2**

```powershell
git add src/styles/global.css src/components/layout/HeadBootstrap.astro src/components/ui/HardwareTag.astro src/lib/motion.ts; git commit -m "feat: add Concept 1 design tokens, Split Hardware Tag and zero-FOUC bootstrap"
```

---

### Task 3: Safe Local Persistence, Nanostores & Local Calendar Streak (TDD)

**Files:**
- Create: `src/stores/storageAdapter.ts`
- Create: `src/stores/progress.ts`
- Create: `src/stores/streak.ts`
- Create: `src/stores/preferences.ts`
- Test: `tests/stores/persistence.test.ts`

**Interfaces:**
- Consumes: `nanostores`, `zod`
- Produces:
  - `createSafeStorage(backing?: StorageLike)`
  - `$progress`, `setLessonStatus(slug, status)`, `toggleRubricCheck(slug, rubricId)`, `markScenarioCompleted(slug)`, `touchLessonVisit(slug)`
  - `$streak`, `recordDailyActivity(now?: Date)`, `deriveStreakStats(activeDates: string[], now?: Date): { currentStreak: number; longestStreak: number }`, `toLocalDateKey(date: Date): string`
  - `$prefs`, `setTheme(theme)`, `setCramMode(enabled, persistSticky?)`, `setReducedMotion(enabled)`

- [ ] **Step 1: Write failing unit tests in `tests/stores/persistence.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createSafeStorage } from '@/stores/storageAdapter';
import { deriveStreakStats, toLocalDateKey } from '@/stores/streak';
import { $progress, markScenarioCompleted, setLessonStatus, toggleRubricCheck } from '@/stores/progress';

describe('storageAdapter', () => {
  it('falls back safely when JSON is corrupted', () => {
    const mem = new Map<string, string>([['k', '{broken json']]);
    const adapter = createSafeStorage({
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => { mem.set(k, v); },
      removeItem: (k) => { mem.delete(k); },
    });
    const schema = z.object({ count: z.number() });
    expect(adapter.read('k', schema, { count: 0 })).toEqual({ count: 0 });
  });

  it('survives throwing storage (Safari private mode / blocked iframe)', () => {
    const adapter = createSafeStorage({
      getItem: () => { throw new Error('SecurityError'); },
      setItem: () => { throw new Error('QuotaExceededError'); },
      removeItem: () => { throw new Error('SecurityError'); },
    });
    const schema = z.object({ ok: z.boolean() });
    adapter.write('k', { ok: true });
    expect(adapter.read('k', schema, { ok: false })).toEqual({ ok: true });
    expect(adapter.isMemoryFallback()).toBe(true);
  });
});

describe('local calendar streak derivation', () => {
  it('uses local calendar components instead of UTC ISO slice', () => {
    const d = new Date(2026, 11, 26, 0, 30, 0); // 2026-12-26 00:30 local
    expect(toLocalDateKey(d)).toBe('2026-12-26');
  });

  it('derives currentStreak = 0 when user missed 2+ days (no stale counter)', () => {
    const today = new Date(2026, 11, 26, 10, 0, 0);
    const stats = deriveStreakStats(['2026-12-20', '2026-12-21', '2026-12-22'], today);
    expect(stats.currentStreak).toBe(0);
    expect(stats.longestStreak).toBe(3);
  });

  it('counts consecutive days ending yesterday or today', () => {
    const today = new Date(2026, 11, 26, 10, 0, 0);
    const stats = deriveStreakStats(['2026-12-23', '2026-12-24', '2026-12-25'], today);
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
  });
});

describe('progress store transitions', () => {
  it('promotes not_started -> learning on rubric check, then practiced on scenario completion without downgrading mastered', () => {
    const slug = 'p06-indexing-deep-dive';
    toggleRubricCheck(slug, 'r1');
    expect($progress.get().lessons[slug]?.status).toBe('learning');
    expect($progress.get().lessons[slug]?.checkedRubricIds).toEqual(['r1']);

    markScenarioCompleted(slug);
    expect($progress.get().lessons[slug]?.status).toBe('practiced');
    expect($progress.get().lessons[slug]?.scenarioCompleted).toBe(true);

    setLessonStatus(slug, 'mastered');
    markScenarioCompleted(slug);
    expect($progress.get().lessons[slug]?.status).toBe('mastered');
  });
});
```

- [ ] **Step 2: Run test to verify FAIL**

Run: `npm run test`
Expected: FAIL because `@/stores/storageAdapter` and `@/stores/streak` do not exist.

- [ ] **Step 3: Implement `storageAdapter.ts`, `streak.ts`, `progress.ts`, `preferences.ts`**

`src/stores/storageAdapter.ts`:
```ts
import type { z } from 'zod';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createSafeStorage(backing?: StorageLike) {
  const memory = new Map<string, string>();
  let fallback = false;

  function resolveBacking(): StorageLike | null {
    if (backing) return backing;
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage;
    } catch {
      fallback = true;
      return null;
    }
  }

  return {
    isMemoryFallback: () => fallback,
    read<T>(key: string, schema: z.ZodType<T>, defaultValue: T): T {
      let raw: string | null = null;
      const store = resolveBacking();
      if (store && !fallback) {
        try {
          raw = store.getItem(key);
        } catch {
          fallback = true;
          raw = memory.get(key) ?? null;
        }
      } else {
        raw = memory.get(key) ?? null;
      }
      if (!raw) return defaultValue;
      try {
        const parsed = schema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : defaultValue;
      } catch {
        return defaultValue;
      }
    },
    write<T>(key: string, value: T): void {
      const serialized = JSON.stringify(value);
      memory.set(key, serialized);
      const store = resolveBacking();
      if (store && !fallback) {
        try {
          store.setItem(key, serialized);
        } catch {
          fallback = true;
        }
      }
    },
    remove(key: string): void {
      memory.delete(key);
      const store = resolveBacking();
      if (store && !fallback) {
        try {
          store.removeItem(key);
        } catch {
          fallback = true;
        }
      }
    },
  };
}

export const defaultStorage = createSafeStorage();
```

`src/stores/streak.ts`:
```ts
import { atom } from 'nanostores';
import { z } from 'zod';
import { defaultStorage } from './storageAdapter';

const STREAK_KEY = 'cutaway:v1:streak';
const MAX_DAYS_RETAINED = 400;

export const streakStoreSchema = z.object({
  schemaVersion: z.literal(1),
  activeDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
});

export type CutawayStreakStore = z.infer<typeof streakStoreSchema>;

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function stepPrevDay(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y!, (m! - 1), d!);
  dt.setDate(dt.getDate() - 1);
  return toLocalDateKey(dt);
}

export function deriveStreakStats(
  activeDates: string[],
  now: Date = new Date()
): { currentStreak: number; longestStreak: number } {
  const uniqueSorted = Array.from(new Set(activeDates)).sort();
  if (uniqueSorted.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const set = new Set(uniqueSorted);
  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueSorted.length; i++) {
    const prev = uniqueSorted[i - 1]!;
    const cur = uniqueSorted[i]!;
    if (stepPrevDay(cur) === prev) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const todayKey = toLocalDateKey(now);
  const yesterdayKey = stepPrevDay(todayKey);
  let cursor = set.has(todayKey) ? todayKey : set.has(yesterdayKey) ? yesterdayKey : null;
  let current = 0;
  while (cursor && set.has(cursor)) {
    current++;
    cursor = stepPrevDay(cursor);
  }
  return { currentStreak: current, longestStreak: longest };
}

const DEFAULT_STREAK: CutawayStreakStore = { schemaVersion: 1, activeDates: [] };
export const $streak = atom<CutawayStreakStore>(
  defaultStorage.read(STREAK_KEY, streakStoreSchema, DEFAULT_STREAK)
);

export function recordDailyActivity(now: Date = new Date()): void {
  const key = toLocalDateKey(now);
  const cur = $streak.get();
  if (cur.activeDates.includes(key)) return;
  const nextDates = [...cur.activeDates, key].sort().slice(-MAX_DAYS_RETAINED);
  const next: CutawayStreakStore = { schemaVersion: 1, activeDates: nextDates };
  $streak.set(next);
  defaultStorage.write(STREAK_KEY, next);
}
```

`src/stores/progress.ts`:
```ts
import { atom } from 'nanostores';
import { z } from 'zod';
import { defaultStorage } from './storageAdapter';
import { recordDailyActivity } from './streak';

const PROGRESS_KEY = 'cutaway:v1:progress';

export const masteryStatusSchema = z.enum(['not_started', 'learning', 'practiced', 'mastered']);
export type MasteryStatus = z.infer<typeof masteryStatusSchema>;

export const lessonProgressRecordSchema = z.object({
  status: masteryStatusSchema,
  checkedRubricIds: z.array(z.string()),
  scenarioCompleted: z.boolean(),
  lastVisitedAt: z.string(),
  updatedAt: z.string(),
  reviewMeta: z.object({
    nextReviewAt: z.string().optional(),
    intervalDays: z.number().optional(),
  }).optional(),
});

export const progressStoreSchema = z.object({
  schemaVersion: z.literal(1),
  lastActiveSlug: z.string().nullable(),
  lessons: z.record(z.string(), lessonProgressRecordSchema),
});

export type LessonProgressRecord = z.infer<typeof lessonProgressRecordSchema>;
export type CutawayProgressStore = z.infer<typeof progressStoreSchema>;

const DEFAULT_PROGRESS: CutawayProgressStore = {
  schemaVersion: 1,
  lastActiveSlug: null,
  lessons: {},
};

export const $progress = atom<CutawayProgressStore>(
  defaultStorage.read(PROGRESS_KEY, progressStoreSchema, DEFAULT_PROGRESS)
);

function persist(next: CutawayProgressStore) {
  $progress.set(next);
  defaultStorage.write(PROGRESS_KEY, next);
}

function getOrInit(store: CutawayProgressStore, slug: string): LessonProgressRecord {
  const now = new Date().toISOString();
  return store.lessons[slug] ?? {
    status: 'not_started',
    checkedRubricIds: [],
    scenarioCompleted: false,
    lastVisitedAt: now,
    updatedAt: now,
  };
}

export function touchLessonVisit(slug: string): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const now = new Date().toISOString();
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: { ...cur.lessons, [slug]: { ...rec, lastVisitedAt: now } },
  });
}

export function setLessonStatus(slug: string, status: MasteryStatus): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const now = new Date().toISOString();
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: { ...cur.lessons, [slug]: { ...rec, status, updatedAt: now } },
  });
  if (status === 'practiced' || status === 'mastered') {
    recordDailyActivity();
  }
}

export function toggleRubricCheck(slug: string, rubricId: string): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const exists = rec.checkedRubricIds.includes(rubricId);
  const checkedRubricIds = exists
    ? rec.checkedRubricIds.filter((id) => id !== rubricId)
    : [...rec.checkedRubricIds, rubricId];
  const nextStatus: MasteryStatus = rec.status === 'not_started' ? 'learning' : rec.status;
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: {
      ...cur.lessons,
      [slug]: { ...rec, status: nextStatus, checkedRubricIds, updatedAt: new Date().toISOString() },
    },
  });
}

export function markScenarioCompleted(slug: string): void {
  const cur = $progress.get();
  const rec = getOrInit(cur, slug);
  const nextStatus: MasteryStatus = rec.status === 'mastered' ? 'mastered' : 'practiced';
  persist({
    ...cur,
    lastActiveSlug: slug,
    lessons: {
      ...cur.lessons,
      [slug]: { ...rec, status: nextStatus, scenarioCompleted: true, updatedAt: new Date().toISOString() },
    },
  });
  recordDailyActivity();
}
```

`src/stores/preferences.ts`:
```ts
import { atom } from 'nanostores';
import { z } from 'zod';
import { defaultStorage } from './storageAdapter';

const PREFS_KEY = 'cutaway:v1:prefs';

export const prefsSchema = z.object({
  theme: z.enum(['dark', 'light']),
  reducedMotion: z.boolean(),
  stickyCramMode: z.boolean(),
});

export type CutawayPrefs = z.infer<typeof prefsSchema>;

const DEFAULT_PREFS: CutawayPrefs = {
  theme: 'dark',
  reducedMotion: false,
  stickyCramMode: false,
};

export const $prefs = atom<CutawayPrefs>(
  defaultStorage.read(PREFS_KEY, prefsSchema, DEFAULT_PREFS)
);
export const $cramMode = atom<boolean>($prefs.get().stickyCramMode);

export function setTheme(theme: 'dark' | 'light'): void {
  const next = { ...$prefs.get(), theme };
  $prefs.set(next);
  defaultStorage.write(PREFS_KEY, next);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

export function setCramMode(enabled: boolean, persistSticky?: boolean): void {
  $cramMode.set(enabled);
  if (typeof persistSticky === 'boolean') {
    const next = { ...$prefs.get(), stickyCramMode: persistSticky };
    $prefs.set(next);
    defaultStorage.write(PREFS_KEY, next);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-cram', enabled ? 'true' : 'false');
  }
}

export function setReducedMotion(enabled: boolean): void {
  const next = { ...$prefs.get(), reducedMotion: enabled };
  $prefs.set(next);
  defaultStorage.write(PREFS_KEY, next);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-reduced-motion', enabled ? 'true' : 'false');
  }
}
```

- [ ] **Step 4: Run tests to verify PASS**

Run: `npm run test`
Expected: PASS (all storage + streak tests green).

- [ ] **Step 5: Commit Task 3**

```powershell
git add src/stores/ tests/stores/persistence.test.ts; git commit -m "feat: add safe local persistence, Nanostores and local calendar streak"
```

---

### Task 4: Astro v5 Content Layer, 12 Pillars, 50 `v1 Core` Planned Stubs & `verify-graph.ts`

**Files:**
- Create: `src/content.config.ts`
- Create: `src/data/tracks.ts`
- Create: `src/content/pillars/p01.yaml` .. `p12.yaml`
- Create: `src/content/lessons/p01/*.mdx` .. `p12/*.mdx` (50 `v1 Core` planned stubs — strictly validated against `plannedLessonSchema`!)
- Create: `scripts/verify-graph.ts`
- Test: `tests/graph/verify-graph.test.ts`

**Interfaces:**
- Consumes: `astro:content`, `astro/loaders`, `zod`, `docs/11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md`, `docs/curriculum/00-CURRICULUM-OVERVIEW.md`
- Produces:
  - Collections `pillars`, `lessons`, `scenarios`
  - `validateLessonGraph(lessons, scenarios)` pure function tested by Vitest AND called by `scripts/verify-graph.ts`

- [ ] **Step 1: Write `src/content.config.ts` (Astro v5 Content Layer + `discriminatedUnion` + `generateId`)**

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pillarIdEnum = z.enum([
  'p01', 'p02', 'p03', 'p04', 'p05', 'p06',
  'p07', 'p08', 'p09', 'p10', 'p11', 'p12',
]);

const trackIdEnum = z.enum([
  'web-e2e', 'db-backend', 'prod-debugging', 'interview-core', 'ai-native',
]);

const pillars = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/pillars',
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ''),
  }),
  schema: z.object({
    id: pillarIdEnum,
    slug: z.string().min(1),
    order: z.number().int().min(1).max(12),
    layer: z.enum(['foundations', 'web-storage', 'production', 'delivery-ai']),
    titleTh: z.string().max(60),
    titleEn: z.string().min(1),
    taglineTh: z.string().min(10),
    accentRole: z.enum(['flow', 'hit', 'warn', 'fault', 'ai']),
  }),
});

const baseLessonFields = {
  pillarId: pillarIdEnum,
  orderInPillar: z.number().int().min(1),
  tier: z.enum(['v1', 'v2']),
  phase: z.number().int().min(1).max(6),
  titleTh: z.string().min(5).max(60),
  shortTitleTh: z.string().min(2).max(24),
  titleEn: z.string().min(3),
  summaryTh: z.string().min(10),
  keywords: z.array(z.string().min(1)).min(3),
  labArchetypes: z.array(z.enum(['A', 'B', 'C'])).min(1),
  stageEngine: z.enum(['webgl-3d', 'precision-2d']).default('webgl-3d'),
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
    stagePreset: z.string().min(1),
  })).min(5).max(8),
  scenarioId: z.string().min(1),
});

const lessons = defineCollection({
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

const scenarioOptionSchema = z
  .object({
    id: z.string().min(1),
    labelTh: z.string().min(5),
    outcomeQuality: z.enum(['optimal', 'suboptimal', 'pitfall']),
    consequenceTh: z.string().min(10),
    telemetryDelta: z.array(z.object({
      metric: z.string(),
      value: z.string(),
      tone: z.enum(['flow', 'hit', 'warn', 'fault']),
    })).optional(),
    nextNodeId: z.string().nullable(),
    endingType: z.enum(['resolved', 'dead_end']).optional(),
  })
  .refine(
    (opt) => opt.nextNodeId !== null || opt.endingType !== undefined,
    { message: 'Terminal scenario option (nextNodeId: null) must specify endingType' }
  );

const scenarios = defineCollection({
  loader: glob({
    pattern: '*.yaml',
    base: './src/content/scenarios',
    generateId: ({ entry }) => entry.replace(/\.yaml$/, ''),
  }),
  schema: z.object({
    lessonSlug: z.string().min(1),
    mode: z.enum(['production-incident', 'interview-followup']),
    titleTh: z.string().min(5),
    briefingTh: z.string().min(15),
    startNodeId: z.string().min(1),
    nodes: z.array(z.object({
      id: z.string().min(1),
      contextTh: z.string().min(10),
      evidenceSnippet: z.string().optional(),
      options: z.array(scenarioOptionSchema).min(2).max(4),
    })).min(3),
    debrief: z.object({
      optimalPathSummaryTh: z.string().min(20),
      keyLessonTh: z.string().min(15),
    }),
  }),
});

export const collections = { pillars, lessons, scenarios };
```

- [ ] **Step 2: Write failing unit tests for `validateLessonGraph` in `tests/graph/verify-graph.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import {
  validateLessonGraph,
  type GraphLessonNode,
  type GraphScenario,
} from '../../scripts/verify-graph';

describe('validateLessonGraph', () => {
  it('detects prerequisite cycles', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'a', tier: 'v1', publishStatus: 'planned', titleTh: 'A', shortTitleTh: 'A', prerequisites: ['b'], relatedLessons: [] },
      { id: 'b', tier: 'v1', publishStatus: 'planned', titleTh: 'B', shortTitleTh: 'B', prerequisites: ['a'], relatedLessons: [] },
    ];
    const errors = validateLessonGraph(nodes, new Map(), new Map(), []);
    expect(errors.some((e) => e.includes('Cycle'))).toBe(true);
  });

  it('rejects v1 lesson depending on v2 prerequisite', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'a', tier: 'v1', publishStatus: 'planned', titleTh: 'A', shortTitleTh: 'A', prerequisites: ['b'], relatedLessons: [] },
      { id: 'b', tier: 'v2', publishStatus: 'planned', titleTh: 'B', shortTitleTh: 'B', prerequisites: [], relatedLessons: [] },
    ];
    const errors = validateLessonGraph(nodes, new Map(), new Map(), []);
    expect(errors.some((e) => e.includes('v1 -> v2'))).toBe(true);
  });

  it('enforces titleTh <= 60 and shortTitleTh <= 24', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'a', tier: 'v1', publishStatus: 'planned', titleTh: 'ก'.repeat(61), shortTitleTh: 'ข'.repeat(25), prerequisites: [], relatedLessons: [] },
    ];
    const errors = validateLessonGraph(nodes, new Map(), new Map(), []);
    expect(errors.length).toBeGreaterThanOrEqual(2);
  });

  it('catches scenario cycle, missing resolved ending, and missing lab import on published lessons', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'p06-demo', tier: 'v1', publishStatus: 'published', scenarioId: 'p06-demo', titleTh: 'Demo', shortTitleTh: 'Demo', prerequisites: [], relatedLessons: [] },
    ];
    const scenarios = new Map<string, GraphScenario>([
      ['p06-demo', {
        startNodeId: 'n1',
        nodes: [
          { id: 'n1', options: [{ id: 'o1', nextNodeId: 'n2' }] },
          { id: 'n2', options: [{ id: 'o2', nextNodeId: 'n1' }] },
        ],
      }],
    ]);
    const errors = validateLessonGraph(nodes, scenarios, new Map([['p06-demo', '# plain markdown only']]), []);
    expect(errors.some((e) => e.includes('Scenario cycle'))).toBe(true);
    expect(errors.some((e) => e.includes('resolved'))).toBe(true);
    expect(errors.some((e) => e.includes('labs/'))).toBe(true);
  });
});
```

- [ ] **Step 3: Implement `scripts/verify-graph.ts` and `src/data/tracks.ts`**

Create `src/data/tracks.ts` (exact 5 tracks from `docs/curriculum/00-CURRICULUM-OVERVIEW.md`, splitting `v1Slugs` for strict Phase 0 validation and `v2Slugs` for Phase 5–6):
```ts
export type TrackId = 'web-e2e' | 'db-backend' | 'prod-debugging' | 'interview-core' | 'ai-native';

export interface LearningTrack {
  id: TrackId;
  titleTh: string;
  taglineTh: string;
  v1Slugs: string[];
  v2Slugs: string[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'web-e2e',
    titleTh: 'ไล่ระบบเว็บทั้งเส้น',
    taglineTh: 'ตั้งแต่กด URL ใน Browser ยัน Database และตอบกลับหน้าจอ',
    v1Slugs: [
      'p04-request-lifecycle-e2e', 'p04-tcp-vs-udp', 'p10-hashing-encryption-encoding',
      'p04-tls-https-handshake', 'p04-http-evolution', 'p04-cors-cookies-sessions-tokens',
      'p05-browser-rendering-pipeline', 'p05-browser-event-loop-microtasks', 'p05-rendering-modes-hydration',
      'p06-indexing-deep-dive', 'p07-api-design-idempotency', 'p07-authn-authz-oauth-jwt',
      'p07-caching-strategies-pitfalls', 'p07-load-balancing-scaling', 'p08-systematic-bug-triage',
    ],
    v2Slugs: [],
  },
  {
    id: 'db-backend',
    titleTh: 'ฐานข้อมูล & หลังบ้านแน่น',
    taglineTh: 'เจาะ B+Tree, EXPLAIN, Isolation, Pooling, Cache และคิว',
    v1Slugs: [
      'p02-hash-tables-collisions', 'p02-trees-bst-btree-trie', 'p06-db-paradigms-storage',
      'p06-sql-semantics-joins-windows', 'p06-indexing-deep-dive', 'p06-query-plans-explain',
      'p06-acid-isolation-levels', 'p06-n-plus-one-and-pooling', 'p07-caching-strategies-pitfalls',
      'p07-message-queues-async-workers',
    ],
    v2Slugs: [
      'p06-locks-deadlocks-concurrency', 'p06-zero-downtime-migrations', 'p06-replication-lag-consistency',
      'p07-rate-limiting-algorithms', 'p07-system-design-url-shortener', 'p07-system-design-notification-feed',
    ],
  },
  {
    id: 'prod-debugging',
    titleTh: 'สายไล่บั๊ก Production',
    taglineTh: 'สืบปัญหาเป็นระบบจากอาการ, Trace, Log, Metrics จนถึง Postmortem',
    v1Slugs: [
      'p01-concurrency-race-conditions', 'p06-n-plus-one-and-pooling', 'p08-systematic-bug-triage',
      'p08-reading-stack-traces-waterfalls', 'p08-three-pillars-observability', 'p08-incident-response-mitigation',
      'p09-resilience-timeouts-retries', 'p11-linux-processes-signals-ports',
    ],
    v2Slugs: [
      'p01-garbage-collection', 'p08-memory-leaks-cpu-slow-queries', 'p08-flaky-and-heisenbugs',
      'p08-rca-and-blameless-postmortem', 'p11-pipes-logs-shell-diagnostics',
    ],
  },
  {
    id: 'interview-core',
    titleTh: 'เตรียมสัมภาษณ์ Junior → Mid',
    taglineTh: '20 บทแก่นที่เจอบ่อยที่สุดในห้องสัมภาษณ์เทคนิค',
    v1Slugs: [
      'p01-data-representation-utf8-floats', 'p01-process-vs-thread', 'p01-concurrency-race-conditions',
      'p01-event-loop-vs-thread-pool', 'p02-big-o-intuition', 'p02-hash-tables-collisions',
      'p03-two-pointers', 'p03-sliding-window', 'p04-request-lifecycle-e2e', 'p04-tls-https-handshake',
      'p04-cors-cookies-sessions-tokens', 'p05-browser-event-loop-microtasks', 'p06-sql-semantics-joins-windows',
      'p06-indexing-deep-dive', 'p06-acid-isolation-levels', 'p07-authn-authz-oauth-jwt',
      'p07-caching-strategies-pitfalls', 'p08-systematic-bug-triage', 'p10-injection-sql-nosql-command',
      'p12-auditing-ai-generated-code',
    ],
    v2Slugs: [],
  },
  {
    id: 'ai-native',
    titleTh: 'วิศวกรยุค Agentic AI',
    taglineTh: 'คุม AI ให้ทำงานแม่น ตรวจโค้ดเป็น และวาง Guardrails กันพัง',
    v1Slugs: [
      'p08-systematic-bug-triage', 'p09-modularity-coupling-cohesion', 'p09-state-machines-domain-modeling',
      'p09-testing-strategy-pyramid', 'p10-injection-sql-nosql-command', 'p10-broken-access-control-idor',
      'p12-how-llms-tokens-context-work', 'p12-agent-loop-tool-calling-mcp',
      'p12-auditing-ai-generated-code', 'p12-deterministic-guardrails',
    ],
    v2Slugs: [
      'p12-context-and-spec-engineering', 'p12-evals-and-nondeterministic-testing',
      'p12-human-in-the-loop-and-career-moat',
    ],
  },
];
```

Create `scripts/verify-graph.ts`:
```ts
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { LEARNING_TRACKS, type LearningTrack } from '../src/data/tracks';

export interface GraphLessonNode {
  id: string;
  tier: 'v1' | 'v2';
  publishStatus: 'planned' | 'published';
  scenarioId?: string;
  titleTh: string;
  shortTitleTh: string;
  prerequisites: string[];
  relatedLessons: string[];
}

export interface GraphScenario {
  startNodeId: string;
  nodes: Array<{
    id: string;
    options: Array<{
      id: string;
      nextNodeId: string | null;
      endingType?: 'resolved' | 'dead_end';
    }>;
  }>;
}

export function validateLessonGraph(
  lessons: GraphLessonNode[],
  scenarios: Map<string, GraphScenario>,
  mdxBodies: Map<string, string>,
  tracks: LearningTrack[] = LEARNING_TRACKS
): string[] {
  const errors: string[] = [];
  const byId = new Map<string, GraphLessonNode>();

  for (const lesson of lessons) {
    if (byId.has(lesson.id)) errors.push(`Duplicate lesson id: ${lesson.id}`);
    byId.set(lesson.id, lesson);
    if (lesson.titleTh.length > 60) {
      errors.push(`${lesson.id}: titleTh exceeds 60 chars (${lesson.titleTh.length})`);
    }
    if (lesson.shortTitleTh.length > 24) {
      errors.push(`${lesson.id}: shortTitleTh exceeds 24 chars (${lesson.shortTitleTh.length})`);
    }
  }

  for (const lesson of lessons) {
    for (const pre of lesson.prerequisites) {
      const target = byId.get(pre);
      if (!target) {
        errors.push(`${lesson.id}: prerequisite '${pre}' does not exist`);
      } else if (lesson.tier === 'v1' && target.tier === 'v2') {
        errors.push(`${lesson.id}: v1 -> v2 prerequisite leak (${pre})`);
      }
    }
    for (const rel of lesson.relatedLessons) {
      if (!byId.has(rel)) {
        errors.push(`${lesson.id}: relatedLesson '${rel}' does not exist`);
      }
    }
  }

  // Strict DAG cycle detection (DFS 3-color)
  const color = new Map<string, 0 | 1 | 2>();
  function dfs(id: string): void {
    color.set(id, 1);
    const node = byId.get(id);
    if (node) {
      for (const pre of node.prerequisites) {
        if (!byId.has(pre)) continue;
        const c = color.get(pre) ?? 0;
        if (c === 1) errors.push(`Cycle detected involving ${id} -> ${pre}`);
        else if (c === 0) dfs(pre);
      }
    }
    color.set(id, 2);
  }
  for (const lesson of lessons) {
    if ((color.get(lesson.id) ?? 0) === 0) dfs(lesson.id);
  }

  // Track v1Slugs existence check (and v2Slugs once any v2 lesson exists)
  const hasV2 = lessons.some((l) => l.tier === 'v2');
  for (const track of tracks) {
    for (const slug of track.v1Slugs) {
      if (!byId.has(slug)) errors.push(`Track ${track.id}: missing v1 slug '${slug}'`);
    }
    if (hasV2) {
      for (const slug of track.v2Slugs) {
        if (!byId.has(slug)) errors.push(`Track ${track.id}: missing v2 slug '${slug}'`);
      }
    }
  }

  // Published lessons completeness + scenario DAG & resolved reachability
  for (const lesson of lessons) {
    if (lesson.publishStatus !== 'published') continue;
    const body = mdxBodies.get(lesson.id) ?? '';
    if (!/from\s+['"][^'"]*labs\//.test(body)) {
      errors.push(`${lesson.id}: published MDX must import a studio component from labs/`);
    }
    if (!lesson.scenarioId || !scenarios.has(lesson.scenarioId)) {
      errors.push(`${lesson.id}: published lesson missing scenario '${lesson.scenarioId ?? ''}'`);
      continue;
    }
    const sc = scenarios.get(lesson.scenarioId)!;
    const scMap = new Map(sc.nodes.map((n) => [n.id, n]));
    if (!scMap.has(sc.startNodeId)) {
      errors.push(`${lesson.id}: scenario startNodeId '${sc.startNodeId}' not found`);
      continue;
    }
    let hasResolved = false;
    const scColor = new Map<string, 0 | 1 | 2>();
    function walkScenario(nodeId: string): void {
      scColor.set(nodeId, 1);
      const n = scMap.get(nodeId);
      if (!n) return;
      for (const opt of n.options) {
        if (opt.nextNodeId === null) {
          if (!opt.endingType) errors.push(`${lesson.id}: scenario option ${opt.id} missing endingType`);
          if (opt.endingType === 'resolved') hasResolved = true;
          continue;
        }
        if (!scMap.has(opt.nextNodeId)) {
          errors.push(`${lesson.id}: scenario option ${opt.id} points to missing node '${opt.nextNodeId}'`);
          continue;
        }
        const c = scColor.get(opt.nextNodeId) ?? 0;
        if (c === 1) errors.push(`${lesson.id}: Scenario cycle ${nodeId} -> ${opt.nextNodeId}`);
        else if (c === 0) walkScenario(opt.nextNodeId);
      }
      scColor.set(nodeId, 2);
    }
    walkScenario(sc.startNodeId);
    if (!hasResolved) {
      errors.push(`${lesson.id}: scenario has no reachable 'resolved' ending`);
    }
  }

  return errors;
}

function walkFiles(dir: string, ext: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('Missing YAML frontmatter block');
  return {
    data: (yaml.load(match[1]!) as Record<string, unknown>) ?? {},
    body: match[2] ?? '',
  };
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  const root = process.cwd();
  const lessonFiles = walkFiles(join(root, 'src/content/lessons'), '.mdx');
  const scenarioFiles = walkFiles(join(root, 'src/content/scenarios'), '.yaml');

  const lessons: GraphLessonNode[] = [];
  const mdxBodies = new Map<string, string>();
  for (const file of lessonFiles) {
    const id = basename(file, '.mdx');
    const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'));
    lessons.push({
      id,
      tier: (data.tier as 'v1' | 'v2') ?? 'v1',
      publishStatus: (data.publishStatus as 'planned' | 'published') ?? 'planned',
      scenarioId: data.scenarioId as string | undefined,
      titleTh: String(data.titleTh ?? ''),
      shortTitleTh: String(data.shortTitleTh ?? ''),
      prerequisites: Array.isArray(data.prerequisites) ? (data.prerequisites as string[]) : [],
      relatedLessons: Array.isArray(data.relatedLessons) ? (data.relatedLessons as string[]) : [],
    });
    mdxBodies.set(id, body);
  }

  const scenarios = new Map<string, GraphScenario>();
  for (const file of scenarioFiles) {
    const id = basename(file, '.yaml');
    const sc = yaml.load(readFileSync(file, 'utf8')) as GraphScenario;
    scenarios.set(id, sc);
  }

  const errs = validateLessonGraph(lessons, scenarios, mdxBodies, LEARNING_TRACKS);
  if (errs.length > 0) {
    console.error(`verify-graph FAILED (${errs.length} errors):`);
    for (const e of errs) console.error(`  - ${e}`);
    process.exit(1);
  }
  const v1Count = lessons.filter((l) => l.tier === 'v1').length;
  const pubCount = lessons.filter((l) => l.publishStatus === 'published').length;
  console.log(`verify-graph OK: ${lessons.length} lessons (${v1Count} v1 Core, ${pubCount} published), 0 cycles, 0 v1->v2 leaks.`);
}
```

- [ ] **Step 4: Populate `src/content/pillars/p01.yaml` .. `p12.yaml` and the 50 `v1 Core` planned `.mdx` stubs**

Use the exact metadata from `docs/11-MASTER-ROADMAP-AND-PROGRESS-TRACKER.md` and `docs/curriculum/pillar-01..12.md`.
- Note on `relatedLessons` in Phase 0: include only `v1` slugs that exist in `src/content/lessons/` (add `v2` related slugs when `v2` stubs are added in Phase 5–6).
- Exact pillar YAML format (`src/content/pillars/p06.yaml` example):
```yaml
id: p06
slug: databases-storage
order: 6
layer: web-storage
titleTh: ฐานข้อมูลและกลไกเก็บข้อมูล
titleEn: Databases & Storage Engine Internals
taglineTh: ผ่าโครงสร้าง B+Tree, Query Planner, MVCC และ Connection Pool ให้เห็นภาพจริง
accentRole: hit
```
- Exact planned `.mdx` stub format (`src/content/lessons/p06/p06-indexing-deep-dive.mdx` example):
```mdx
---
pillarId: p06
orderInPillar: 3
tier: v1
phase: 1
publishStatus: planned
titleTh: ผ่าไส้ใน Index & B+Tree และกฎ ESR
shortTitleTh: Index & B+Tree
titleEn: Indexing Internals, B+Tree & ESR Rule
summaryTh: ทำไมสร้าง Index ผิดลำดับถึงยังช้า และเมื่อไหร่ ESR หรือ ERS ชนะ พร้อมต้นทุนตอนเขียนข้อมูล
keywords: [index, btree, b+tree, esr, covering, mongodb, postgres, ฐานข้อมูล]
labArchetypes: [A, B]
stageEngine: webgl-3d
prerequisites: [p02-trees-bst-btree-trie, p06-db-paradigms-storage]
relatedLessons: [p06-query-plans-explain, p06-sql-semantics-joins-windows]
tracks: [web-e2e, db-backend, interview-core]
---
```

- [ ] **Step 5: Run `npm run test` and `npm run verify:graph`**

Run: `npm run test; npm run verify:graph`
Expected: Both exit `0` with `50 v1 Core lessons validated, 0 cycles, 0 v1->v2 leaks`.

- [ ] **Step 6: Commit Task 4**

```powershell
git add src/content.config.ts src/content/ src/data/tracks.ts scripts/verify-graph.ts tests/graph/verify-graph.test.ts; git commit -m "feat: add Astro v5 content layer, 12 pillars, 50 v1 stubs and graph validator"
```

---

### Task 5: Procedural 3D Cutaway Kit (Vanilla Three.js — 0 Images) + Disposal & Fallback

**Files:**
- Create: `src/lib/cutaway3d/labels3d.ts`
- Create: `src/lib/cutaway3d/blueprintStage.ts`
- Create: `src/lib/cutaway3d/glassNode.ts`
- Create: `src/lib/cutaway3d/opticalPipe.ts`
- Create: `src/lib/cutaway3d/hardwareParts.ts`
- Create: `src/lib/cutaway3d/CutawayCanvas.tsx`
- Test: `tests/cutaway3d/projection-and-lifecycle.test.ts`

**Interfaces:**
- Consumes: `three`, `three/examples/jsm/controls/OrbitControls.js`, `react`
- Produces:
  - `projectWorldToScreen(pos: THREE.Vector3, camera: THREE.Camera, width: number, height: number): { x: number; y: number; visible: boolean }`
  - `createBlueprintStage(canvas: HTMLCanvasElement, options?: { reducedMotion?: boolean }): BlueprintStageHandle` (with `scene`, `camera`, `controls`, `setCameraPreset(pos: [number, number, number], target: [number, number, number])`, `onTick(fn: (elapsed: number, dt: number) => void)`, `pause()`, `resume()`, `dispose()`)
  - `createGlassNode(opts: { width: number; height: number; depth: number; state?: HardwareState }): GlassNodeHandle` (with `group`, `setState(state: HardwareState)`, `dispose()`)
  - `createOpticalPipe(points: THREE.Vector3[], colorHex: number): OpticalPipeHandle` (with `group`, `updatePulse(t: number)`, `setHighlight(active: boolean)`, `dispose()`)
  - `createCutawayDiskPlatter(opts?: { radius?: number; blockCount?: number }): DiskPlatterHandle` (with `group`, `highlightBlocks(indices: number[], colorHex: number)`, `setSpin(speed: number)`, `dispose()`)
  - `createServerBlade(opts?: { width?: number; height?: number; depth?: number; state?: HardwareState }): ServerBladeHandle` (with `group`, `setState(state: HardwareState)`, `dispose()`)
  - `<CutawayCanvas buildScene={(stage) => { update?: () => void; dispose: () => void }} labels={CanvasLabel3D[]} fallback={ReactNode} className?: string />`

- [ ] **Step 1: Write failing unit tests in `tests/cutaway3d/projection-and-lifecycle.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { projectWorldToScreen } from '@/lib/cutaway3d/labels3d';
import { createGlassNode } from '@/lib/cutaway3d/glassNode';
import { createOpticalPipe } from '@/lib/cutaway3d/opticalPipe';
import { createCutawayDiskPlatter, createServerBlade } from '@/lib/cutaway3d/hardwareParts';

describe('cutaway3d pure helpers', () => {
  it('projects origin at center of viewport', () => {
    const cam = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 100);
    cam.position.set(0, 0, 10);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const pt = projectWorldToScreen(new THREE.Vector3(0, 0, 0), cam, 800, 450);
    expect(pt.visible).toBe(true);
    expect(Math.round(pt.x)).toBe(400);
    expect(Math.round(pt.y)).toBe(225);
  });

  it('creates and disposes GlassNode, OpticalPipe, DiskPlatter, and ServerBlade without WebGL context', () => {
    const node = createGlassNode({ width: 1.4, height: 0.45, depth: 1.0, state: 'hit' });
    expect(node.group.children.length).toBeGreaterThanOrEqual(2);
    node.setState('fault');
    expect(() => node.dispose()).not.toThrow();

    const pipe = createOpticalPipe([new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 0, 0)], 0xf59e0b);
    pipe.updatePulse(0.5);
    expect(() => pipe.dispose()).not.toThrow();

    const platter = createCutawayDiskPlatter({ radius: 1.6, blockCount: 16 });
    platter.highlightBlocks([9, 10], 0x10b981);
    expect(() => platter.dispose()).not.toThrow();

    const blade = createServerBlade({ state: 'active' });
    blade.setState('fault');
    expect(() => blade.dispose()).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify FAIL**

Run: `npm run test`
Expected: FAIL because `src/lib/cutaway3d/*` does not exist yet.

- [ ] **Step 3: Implement `labels3d.ts`, `glassNode.ts`, `opticalPipe.ts`, `hardwareParts.ts`, `blueprintStage.ts`, `CutawayCanvas.tsx`**

`src/lib/cutaway3d/labels3d.ts`:
```ts
import * as THREE from 'three';

export interface CanvasLabel3D {
  id: string;
  text: string;
  subtext?: string;
  position: [number, number, number];
  tone?: 'neutral' | 'flow' | 'hit' | 'warn' | 'fault';
}

export function projectWorldToScreen(
  pos: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { x: number; y: number; visible: boolean } {
  const projected = pos.clone().project(camera);
  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
    visible: projected.z >= -1 && projected.z <= 1,
  };
}
```

`src/lib/cutaway3d/glassNode.ts`:
```ts
import * as THREE from 'three';

export type HardwareState = 'idle' | 'active' | 'hit' | 'fault';

const STATE_COLOR: Record<HardwareState, number> = {
  idle: 0x475569,
  active: 0xf59e0b,
  hit: 0x10b981,
  fault: 0xf43f5e,
};

export interface GlassNodeHandle {
  group: THREE.Group;
  setState: (state: HardwareState) => void;
  dispose: () => void;
}

export function createGlassNode(opts: {
  width: number;
  height: number;
  depth: number;
  state?: HardwareState;
}): GlassNodeHandle {
  const group = new THREE.Group();
  const state = opts.state ?? 'idle';

  const boxGeo = new THREE.BoxGeometry(opts.width, opts.height, opts.depth);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x182234,
    emissive: STATE_COLOR[state],
    emissiveIntensity: state === 'idle' ? 0.04 : 0.22,
    roughness: 0.16,
    metalness: 0.1,
    transmission: 0.45,
    transparent: true,
    opacity: 0.88,
    clearcoat: 0.8,
  });
  const mesh = new THREE.Mesh(boxGeo, glassMat);

  const edgeGeo = new THREE.EdgesGeometry(boxGeo);
  const edgeMat = new THREE.LineBasicMaterial({ color: STATE_COLOR[state] });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);

  group.add(mesh, edges);

  return {
    group,
    setState(next) {
      const hex = STATE_COLOR[next];
      glassMat.emissive.setHex(hex);
      glassMat.emissiveIntensity = next === 'idle' ? 0.04 : 0.28;
      edgeMat.color.setHex(hex);
    },
    dispose() {
      boxGeo.dispose();
      glassMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
    },
  };
}
```

`src/lib/cutaway3d/opticalPipe.ts`:
```ts
import * as THREE from 'three';

export interface OpticalPipeHandle {
  group: THREE.Group;
  updatePulse: (t: number) => void;
  setHighlight: (active: boolean) => void;
  dispose: () => void;
}

export function createOpticalPipe(points: THREE.Vector3[], colorHex: number): OpticalPipeHandle {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.2,
    transparent: true,
    opacity: 0.78,
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);

  const pulseGeo = new THREE.SphereGeometry(0.075, 12, 12);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed });
  const pulse = new THREE.Mesh(pulseGeo, pulseMat);
  pulse.position.copy(curve.getPointAt(0));

  group.add(tube, pulse);

  return {
    group,
    updatePulse(t) {
      const clamped = ((t % 1) + 1) % 1;
      pulse.position.copy(curve.getPointAt(clamped));
    },
    setHighlight(active) {
      tubeMat.emissiveIntensity = active ? 0.85 : 0.12;
      tubeMat.opacity = active ? 0.92 : 0.25;
      pulse.visible = active;
    },
    dispose() {
      tubeGeo.dispose();
      tubeMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
    },
  };
}
```

`src/lib/cutaway3d/hardwareParts.ts`:
```ts
import * as THREE from 'three';
import type { HardwareState } from './glassNode';

export interface DiskPlatterHandle {
  group: THREE.Group;
  highlightBlocks: (indices: number[], colorHex: number) => void;
  setSpin: (speed: number) => void;
  dispose: () => void;
}

export function createCutawayDiskPlatter(opts?: {
  radius?: number;
  blockCount?: number;
}): DiskPlatterHandle {
  const radius = opts?.radius ?? 1.65;
  const blockCount = opts?.blockCount ?? 16;
  const group = new THREE.Group();

  // Main brushed platter (270-degree cutaway leaving front quadrant open)
  const platterGeo = new THREE.CylinderGeometry(radius, radius, 0.22, 48, 1, false, Math.PI * 0.25, Math.PI * 1.5);
  const platterMat = new THREE.MeshStandardMaterial({
    color: 0x263143,
    metalness: 0.72,
    roughness: 0.32,
  });
  const platter = new THREE.Mesh(platterGeo, platterMat);

  const hubGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 24);
  const hubMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 });
  const hub = new THREE.Mesh(hubGeo, hubMat);
  group.add(platter, hub);

  const blockGeos: THREE.BoxGeometry[] = [];
  const blockMats: THREE.MeshStandardMaterial[] = [];
  const blocks: THREE.Mesh[] = [];
  const blockRadius = radius * 0.72;

  for (let i = 0; i < blockCount; i++) {
    const angle = (i / blockCount) * Math.PI * 2;
    const bGeo = new THREE.BoxGeometry(0.22, 0.14, 0.16);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x0f172a,
      emissiveIntensity: 0.15,
      roughness: 0.35,
      metalness: 0.3,
    });
    const mesh = new THREE.Mesh(bGeo, bMat);
    mesh.position.set(Math.cos(angle) * blockRadius, 0.16, Math.sin(angle) * blockRadius);
    mesh.rotation.y = -angle;
    group.add(mesh);
    blockGeos.push(bGeo);
    blockMats.push(bMat);
    blocks.push(mesh);
  }

  let spin = 0;

  return {
    group,
    highlightBlocks(indices, colorHex) {
      const active = new Set(indices);
      blocks.forEach((b, idx) => {
        const mat = blockMats[idx]!;
        if (active.has(idx)) {
          mat.color.setHex(colorHex);
          mat.emissive.setHex(colorHex);
          mat.emissiveIntensity = 0.75;
          b.position.y = 0.22;
        } else {
          mat.color.setHex(0x334155);
          mat.emissive.setHex(0x0f172a);
          mat.emissiveIntensity = 0.1;
          b.position.y = 0.16;
        }
      });
    },
    setSpin(speed) {
      spin = speed;
      group.rotation.y += spin;
    },
    dispose() {
      platterGeo.dispose();
      platterMat.dispose();
      hubGeo.dispose();
      hubMat.dispose();
      blockGeos.forEach((g) => g.dispose());
      blockMats.forEach((m) => m.dispose());
    },
  };
}

export interface ServerBladeHandle {
  group: THREE.Group;
  setState: (state: HardwareState) => void;
  dispose: () => void;
}

const LED_COLOR: Record<HardwareState, number> = {
  idle: 0x475569,
  active: 0x38bdf8,
  hit: 0x10b981,
  fault: 0xf43f5e,
};

export function createServerBlade(opts?: {
  width?: number;
  height?: number;
  depth?: number;
  state?: HardwareState;
}): ServerBladeHandle {
  const w = opts?.width ?? 1.05;
  const h = opts?.height ?? 0.65;
  const d = opts?.depth ?? 0.85;
  const state = opts?.state ?? 'idle';

  const group = new THREE.Group();
  const chassisGeo = new THREE.BoxGeometry(w, h, d);
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1a2232,
    metalness: 0.65,
    roughness: 0.35,
  });
  const chassis = new THREE.Mesh(chassisGeo, chassisMat);

  const edgeGeo = new THREE.EdgesGeometry(chassisGeo);
  const edgeMat = new THREE.LineBasicMaterial({ color: LED_COLOR[state] });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);

  const ledGeo = new THREE.BoxGeometry(w * 0.65, 0.06, 0.04);
  const ledMat = new THREE.MeshBasicMaterial({ color: LED_COLOR[state] });
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0, h * 0.22, d * 0.5 + 0.01);

  group.add(chassis, edges, led);

  return {
    group,
    setState(next) {
      const hex = LED_COLOR[next];
      edgeMat.color.setHex(hex);
      ledMat.color.setHex(hex);
    },
    dispose() {
      chassisGeo.dispose();
      chassisMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      ledGeo.dispose();
      ledMat.dispose();
    },
  };
}
```

`src/lib/cutaway3d/blueprintStage.ts`:
```ts
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface BlueprintStageHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  setCameraPreset: (pos: [number, number, number], target: [number, number, number]) => void;
  onTick: (fn: (elapsed: number, dt: number) => void) => void;
  pause: () => void;
  resume: () => void;
  dispose: () => void;
}

export function createBlueprintStage(
  canvas: HTMLCanvasElement,
  options?: { reducedMotion?: boolean }
): BlueprintStageHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(5.4, 4.2, 6.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 14;
  controls.minPolarAngle = 0.45;
  controls.maxPolarAngle = Math.PI / 2.15;

  // 3-point illuminated dark-workbench lighting
  const hemi = new THREE.HemisphereLight(0xb8d0ff, 0x141924, 1.15);
  const key = new THREE.DirectionalLight(0xfff3e0, 1.8);
  key.position.set(6, 10, 5);
  const rim = new THREE.PointLight(0x38bdf8, 1.2, 22);
  rim.position.set(-5, 3, -5);
  scene.add(hemi, key, rim);

  const tickListeners: Array<(elapsed: number, dt: number) => void> = [];
  let targetCamPos = camera.position.clone();
  let targetLookAt = new THREE.Vector3(0, 0, 0);
  let camLerping = false;
  let paused = false;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function renderFrame(now: number) {
    if (paused) return;
    rafId = requestAnimationFrame(renderFrame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    if (camLerping) {
      if (options?.reducedMotion) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetLookAt);
        camLerping = false;
      } else {
        camera.position.lerp(targetCamPos, 0.09);
        controls.target.lerp(targetLookAt, 0.09);
        if (camera.position.distanceTo(targetCamPos) < 0.03) camLerping = false;
      }
    }
    controls.update();
    for (const fn of tickListeners) fn(elapsed, dt);
    renderer.render(scene, camera);
  }

  function startLoop() {
    if (paused) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(renderFrame);
  }

  function syncPauseState() {
    const cramOn = document.documentElement.getAttribute('data-cram') === 'true';
    if (document.hidden || cramOn) {
      paused = true;
      cancelAnimationFrame(rafId);
    } else if (paused) {
      paused = false;
      startLoop();
    }
  }

  const ro = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    renderer.setSize(r.width, r.height, false);
    renderer.render(scene, camera);
  });
  ro.observe(canvas);

  const mo = new MutationObserver(syncPauseState);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cram'] });
  document.addEventListener('visibilitychange', syncPauseState);

  syncPauseState();
  if (!paused) startLoop();

  return {
    scene,
    camera,
    controls,
    setCameraPreset(pos, target) {
      targetCamPos = new THREE.Vector3(...pos);
      targetLookAt = new THREE.Vector3(...target);
      camLerping = true;
    },
    onTick(fn) {
      tickListeners.push(fn);
    },
    pause() {
      paused = true;
      cancelAnimationFrame(rafId);
    },
    resume() {
      if (!paused) return;
      paused = false;
      startLoop();
    },
    dispose() {
      paused = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', syncPauseState);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
```

`src/lib/cutaway3d/CutawayCanvas.tsx`:
```tsx
import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { createBlueprintStage, type BlueprintStageHandle } from './blueprintStage';
import { projectWorldToScreen, type CanvasLabel3D } from './labels3d';

export interface CutawayCanvasProps {
  buildScene: (stage: BlueprintStageHandle) => { dispose: () => void };
  labels?: CanvasLabel3D[];
  fallback: ReactNode;
  className?: string;
}

export function CutawayCanvas({ buildScene, labels = [], fallback, className = '' }: CutawayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const labelsRef = useRef<CanvasLabel3D[]>(labels);
  labelsRef.current = labels;

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let stage: BlueprintStageHandle | null = null;
    let custom: { dispose: () => void } | null = null;

    try {
      const reducedMotion = document.documentElement.getAttribute('data-reduced-motion') === 'true';
      stage = createBlueprintStage(canvas, { reducedMotion });
      custom = buildScene(stage);

      stage.onTick(() => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w <= 0 || h <= 0) return;
        for (const item of labelsRef.current) {
          const el = labelElsRef.current.get(item.id);
          if (!el) continue;
          const pt = projectWorldToScreen(new THREE.Vector3(...item.position), stage!.camera, w, h);
          el.style.opacity = pt.visible ? '1' : '0';
          el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -100%)`;
        }
      });
    } catch {
      setWebglFailed(true);
    }

    return () => {
      custom?.dispose();
      stage?.dispose();
    };
  }, [buildScene]);

  if (webglFailed) {
    return <div className={`relative w-full h-full ${className}`} data-webgl-fallback="true">{fallback}</div>;
  }

  return (
    <div className={`relative w-full h-full overflow-hidden workbench-grid ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {labels.map((item) => (
          <div
            key={item.id}
            ref={(el) => {
              if (el) labelElsRef.current.set(item.id, el);
              else labelElsRef.current.delete(item.id);
            }}
            className="absolute top-0 left-0 px-2 py-0.5 rounded border text-[11px] font-mono whitespace-nowrap"
            style={{
              background: 'rgba(12, 15, 20, 0.88)',
              borderColor: item.tone === 'hit' ? 'var(--eng-hit)' : item.tone === 'fault' ? 'var(--eng-fault)' : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <span>{item.text}</span>
            {item.subtext && <span className="ml-1.5 opacity-70">{item.subtext}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify PASS**

Run: `npm run test`
Expected: PASS.

- [ ] **Step 5: Commit Task 5**

```powershell
git add src/lib/cutaway3d/ tests/cutaway3d/projection-and-lifecycle.test.ts; git commit -m "feat: add procedural Three.js Cutaway 3D kit with disposal and fallback"
```

---

### Task 6: Walking Skeleton Pages & Vanilla Nanostores Shell (`/`, `/curriculum`, `/curriculum/[pillar]`, `/learn/[slug]`)

**Files:**
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/layout/Header.astro`
- Create: `src/pages/index.astro`
- Create: `src/pages/curriculum/index.astro`
- Create: `src/pages/curriculum/[pillar].astro`
- Create: `src/pages/learn/[slug].astro`

**Interfaces:**
- Consumes: `src/content.config.ts`, `src/stores/*`, `src/components/layout/HeadBootstrap.astro`, `src/components/ui/HardwareTag.astro`, `src/data/tracks.ts`
- Produces: Complete static site routes built with zero React `client:load` islands on App Shell, supporting both `planned` Blueprint Preview pages and `published` Concept 1 Split-Screen Studio + Cram Mode pages

- [ ] **Step 1: Build `BaseLayout.astro` & `Header.astro` (Astro + Vanilla `<script>` subscribing to Nanostores)**

`src/layouts/BaseLayout.astro`:
```astro
---
import { ClientRouter } from 'astro:transitions';
import HeadBootstrap from '../components/layout/HeadBootstrap.astro';
import Header from '../components/layout/Header.astro';
import '../styles/global.css';

interface Props {
  title: string;
  description?: string;
  hideGlobalHeader?: boolean;
}
const { title, description = 'Cutaway — Software Engineering, Cut Open.', hideGlobalHeader = false } = Astro.props;
---
<!doctype html>
<html lang="th" data-theme="dark" data-cram="false">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content={description} />
    <title>{title} · Cutaway</title>
    <HeadBootstrap />
    <ClientRouter />
  </head>
  <body class="min-h-screen antialiased">
    {!hideGlobalHeader && <Header />}
    <slot />
  </body>
</html>
```

`src/components/layout/Header.astro`:
```astro
---
---
<header
  class="sticky top-0 z-40 h-14 border-b flex items-center justify-between px-4 sm:px-6"
  style="background: var(--bg-surface); border-color: var(--border-subtle);"
>
  <div class="flex items-center gap-6">
    <a href="/" class="flex items-center gap-2 font-mono font-bold tracking-wider text-sm">
      <span class="w-2.5 h-2.5 rounded-[3px] inline-block" style="background: var(--brand-signal);"></span>
      <span>CUTAWAY</span>
    </a>
    <nav class="flex items-center gap-4 text-sm" style="color: var(--ink-secondary);">
      <a href="/curriculum" class="hover:text-white transition-colors">หลักสูตร (v1 Core)</a>
    </nav>
  </div>

  <div class="flex items-center gap-2.5">
    <span
      data-streak-badge
      class="font-mono text-xs px-2.5 py-1 rounded border"
      style="background: var(--bg-elevated); border-color: var(--border-subtle); color: var(--ink-secondary);"
    >
      Streak: 0d
    </span>
    <button
      type="button"
      data-theme-toggle
      class="tactile-switch px-2.5 py-1 rounded text-xs font-mono cursor-pointer"
      style="color: var(--ink-primary);"
      aria-label="สลับโหมดสี"
    >
      Dark / Light
    </button>
  </div>
</header>

<script>
  import { $streak, deriveStreakStats } from '../../stores/streak';
  import { $prefs, setTheme } from '../../stores/preferences';

  function bindHeader() {
    const streakEl = document.querySelector<HTMLElement>('[data-streak-badge]');
    const themeBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');

    const renderStreak = () => {
      if (!streakEl) return;
      const { currentStreak } = deriveStreakStats($streak.get().activeDates);
      streakEl.textContent = `Streak: ${currentStreak}d`;
    };
    renderStreak();
    const unsub = $streak.subscribe(renderStreak);

    const onThemeClick = () => {
      const next = $prefs.get().theme === 'dark' ? 'light' : 'dark';
      setTheme(next);
    };
    themeBtn?.addEventListener('click', onThemeClick);

    document.addEventListener(
      'astro:before-swap',
      () => {
        unsub();
        themeBtn?.removeEventListener('click', onThemeClick);
      },
      { once: true }
    );
  }
  document.addEventListener('astro:page-load', bindHeader);
</script>
```

- [ ] **Step 2: Build `/index.astro` (Home & Personal Hub)**

`src/pages/index.astro`:
- Queries `getCollection('pillars')` sorted by `order` and `getCollection('lessons')`.
- Renders Concept 1 Dark Workbench Hero (`"ผ่าไส้ในระบบให้เห็นจริง — ไม่ใช่อ่านตำราแห้งๆ"`), a Vanilla `<script>` **"เรียนต่อจากจุดล่าสุด"** card reading `$progress.get().lastActiveSlug`, quick-launch links to the 3 Phase 1 flagship lessons (`p06-indexing-deep-dive`, `p04-request-lifecycle-e2e`, `p01-concurrency-race-conditions`), and a 12-Pillar overview grid using `<HardwareTag />`.

- [ ] **Step 3: Build `/curriculum/index.astro` & `/curriculum/[pillar].astro`**

- `src/pages/curriculum/index.astro`: Renders all 12 Pillars (`v1 Core` 50 บท), each lesson card carrying `data-slug`, `data-tracks={lesson.data.tracks.join(',')}` and a status pill updated live from `$progress` via Vanilla `<script>` (`ยังไม่เริ่ม / กำลังเรียน / ซ้อมแล้ว / คล่องแล้ว`), plus `Planned` badge when `publishStatus === 'planned'`. Includes live Vanilla Track filter chips (`ทั้งหมด`, `web-e2e`, `db-backend`, `prod-debugging`, `interview-core`, `ai-native`) and Status filter.
- `src/pages/curriculum/[pillar].astro`: `getStaticPaths()` returning one static route per pillar (`params: { pillar: p.data.slug }`), displaying pillar `taglineTh`, `<HardwareTag />`, and ordered lesson cards.

- [ ] **Step 4: Build `/learn/[slug].astro` (Blueprint Preview vs Concept 1 Studio + Cram Sheet)**

```astro
---
import { getCollection, render } from 'astro:content';
import BaseLayout from '../../layouts/BaseLayout.astro';
import HardwareTag from '../../components/ui/HardwareTag.astro';

export async function getStaticPaths() {
  const lessons = await getCollection('lessons');
  const pillars = await getCollection('pillars');
  const pillarMap = new Map(pillars.map((p) => [p.id, p.data]));
  return lessons.map((entry) => ({
    params: { slug: entry.id },
    props: { entry, pillar: pillarMap.get(entry.data.pillarId)! },
  }));
}

const { entry, pillar } = Astro.props;
const { Content } = await render(entry);
const pillarNum = String(pillar.order).padStart(2, '0');
---
<BaseLayout title={entry.data.titleTh} hideGlobalHeader={entry.data.publishStatus === 'published'}>
  {entry.data.publishStatus === 'planned' ? (
    <main class="max-w-3xl mx-auto px-6 py-12 space-y-6">
      <div class="flex items-center gap-3">
        <HardwareTag pillarNumber={pillarNum} label={pillar.titleEn} accentRole={pillar.accentRole} />
        <span class="font-mono text-xs px-2 py-1 rounded border" style="border-color: var(--border-strong); color: var(--ink-secondary);">
          Planned · Phase {entry.data.phase}
        </span>
      </div>
      <h1 class="text-2xl sm:text-3xl font-bold">{entry.data.titleTh}</h1>
      <p style="color: var(--ink-secondary);">{entry.data.summaryTh}</p>
      {entry.data.prerequisites.length > 0 && (
        <section class="p-4 rounded-lg border space-y-2" style="background: var(--bg-surface); border-color: var(--border-subtle);">
          <h2 class="text-sm font-semibold">บทพื้นฐานที่ควรเรียนก่อน</h2>
          <div class="flex flex-wrap gap-2">
            {entry.data.prerequisites.map((pre) => (
              <a href={`/learn/${pre}`} class="font-mono text-xs px-2.5 py-1 rounded border hover:border-orange-500" style="border-color: var(--border-strong);">
                {pre}
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  ) : (
    <div class="min-h-screen flex flex-col">
      <!-- Concept 1 Compact Top Bar (56px) -->
      <header class="h-14 border-b px-4 flex items-center justify-between gap-3 shrink-0" style="background: var(--bg-surface); border-color: var(--border-subtle);">
        <div class="flex items-center gap-3 min-w-0">
          <a href="/curriculum" class="font-mono text-xs px-2 py-1 rounded border hover:border-orange-500" style="border-color: var(--border-subtle); color: var(--ink-secondary);">
            ← Curriculum
          </a>
          <HardwareTag pillarNumber={pillarNum} label={entry.data.shortTitleTh} accentRole={pillar.accentRole} />
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            data-cram-toggle
            class="tactile-switch px-3 py-1.5 rounded text-xs font-mono cursor-pointer"
            style="color: var(--ink-primary);"
            aria-pressed="false"
          >
            Cram Mode
          </button>
        </div>
      </header>

      <!-- Full Interactive Studio View -->
      <div data-view="studio" class="flex-1 min-h-0">
        <Content />
      </div>

      <!-- 1-Page CSS-Driven Interview Cram Sheet -->
      <article data-view="cram" class="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div class="flex items-center justify-between gap-4">
          <h1 class="text-2xl font-bold">{entry.data.titleTh}</h1>
          <button type="button" data-cram-breakout class="tactile-switch px-3 py-1.5 rounded text-xs font-mono cursor-pointer">
            เปิด Lab ชั่วคราว ↗
          </button>
        </div>
        <section class="p-4 rounded-lg border space-y-2" style="background: var(--bg-surface); border-color: var(--border-subtle);">
          <h2 class="text-sm font-semibold">สรุป 30 วินาทีก่อนเข้าห้องสัมภาษณ์</h2>
          <ul class="list-disc pl-5 space-y-1 text-sm" style="color: var(--ink-secondary);">
            {entry.data.cramSummaryBullets.map((b) => <li>{b}</li>)}
          </ul>
        </section>
        <section class="p-4 rounded-lg border space-y-2" style="background: var(--bg-surface); border-color: var(--border-subtle);">
          <h2 class="text-sm font-semibold">AI-Era Pitfall: {entry.data.aiEraPitfall.titleTh}</h2>
          <p class="text-sm" style="color: var(--ink-secondary);">{entry.data.aiEraPitfall.explanationTh}</p>
        </section>
        <section class="p-4 rounded-lg border space-y-3" style="background: var(--bg-surface); border-color: var(--border-subtle);">
          <h2 class="text-sm font-semibold">Interview Phrasing (TH / EN)</h2>
          <p class="text-sm">{entry.data.interviewPhrasing.th}</p>
          <p class="text-xs font-mono" style="color: var(--ink-secondary);">{entry.data.interviewPhrasing.en}</p>
        </section>
      </article>
    </div>
  )}
</BaseLayout>

<script>
  import { $cramMode, setCramMode } from '../../stores/preferences';
  import { touchLessonVisit } from '../../stores/progress';

  function bindLessonShell() {
    const slug = window.location.pathname.replace(/^\/learn\//, '').replace(/\/$/, '');
    if (slug) touchLessonVisit(slug);

    const cramBtn = document.querySelector<HTMLButtonElement>('[data-cram-toggle]');
    const breakoutBtn = document.querySelector<HTMLButtonElement>('[data-cram-breakout]');
    const syncBtn = () => {
      if (!cramBtn) return;
      const active = $cramMode.get();
      cramBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      cramBtn.textContent = active ? 'Cram Mode: ON' : 'Cram Mode';
    };
    syncBtn();
    const unsub = $cramMode.subscribe(syncBtn);

    const onToggle = () => setCramMode(!$cramMode.get(), true);
    const onBreakout = () => setCramMode(false, false);
    cramBtn?.addEventListener('click', onToggle);
    breakoutBtn?.addEventListener('click', onBreakout);

    document.addEventListener(
      'astro:before-swap',
      () => {
        unsub();
        cramBtn?.removeEventListener('click', onToggle);
        breakoutBtn?.removeEventListener('click', onBreakout);
      },
      { once: true }
    );
  }
  document.addEventListener('astro:page-load', bindLessonShell);
</script>
```
- [ ] **Step 5: Run full check & build**

Run: `npm run check; npm run build`
Expected: Exit code `0`, `dist/` generated cleanly with 50 lesson routes + 12 pillar routes + home + curriculum, zero TypeScript/Zod/Graph errors!

- [ ] **Step 6: Verify bundle budget & commit Task 6**

Run: `Get-ChildItem -Path dist/_astro -Filter '*.js' | Select-Object Name, @{N='KB';E={[math]::Round($_.Length/1KB,1)}}`
Expected: Initial shell JS well under `15 KB` gzipped (no React bundle on `/curriculum` or `planned` pages!).

```powershell
git add src/layouts/ src/components/layout/Header.astro src/pages/; git commit -m "feat: add Concept 1 walking skeleton pages and Vanilla Nanostores shell"
```
