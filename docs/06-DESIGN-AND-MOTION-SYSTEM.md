# 06 — ระบบออกแบบภาพ, 3D PBR Materials และแอนิเมชัน (Design, WebGL & Motion System)

ทิศทางงานภาพที่ล็อกไว้ของ **Cutaway** คือ **Concept 1: Illuminated Mechanical Cutaway Workbench** (แรงบันดาลใจจาก *Teenage Engineering Hardware × Dorling Kindersley Cutaway × Apple Interactive Exhibit*) — **Dark-First Architectural Workbench** ที่ตัดขาดจากภาพจำเว็บ Wiki สีเทาจืดๆ โดยเน้นคอนทราสต์คมจัด, สวิตช์กดมีน้ำหนัก (Tactile Hardware Controls) และเวที **WebGL Three.js โค้ดล้วน 100%**

---

## 1. หลักคิดด้านภาพ (Visual Philosophy)

1. **Stage-First, Zero Wiki Monotony:** หน้าบทเรียนเป็น Split-Screen (ซ้าย 34% Step Deck · ขวา 66% Illuminated Cutaway Stage) ไม่มีบทความยาวเป็นพืด และไม่หุ้มทุกอย่างด้วยการ์ดสีเทาหน้าตาเหมือนกันหมด
2. **High-Contrast Precision Chrome (ห้าม Badge สีหม่นจืด!):** ทุกป้ายนำทาง, ปุ่มสวิตช์ และตัวเลข Telemetry ต้องคมชัดระดับเครื่องมือวิศวกรรม — หลีกเลี่ยงสีน้ำตาลหม่นคอนทราสต์ต่ำ (`muddy amber-on-brown`) โดยใช้ **Split Hardware Tag** แทน
3. **Color Means Something:** สี Accent ทุกสีสื่อความหมายทางวิศวกรรมคงที่ทั้ง 90 บท (ทั้งใน UI และในแสง 3D Three.js!)
4. **No AI Slop:** ห้ามใช้ Gradient Text, ห้ามใช้ Side-Stripe Border (`border-left > 1px`), ห้ามใช้ Glassmorphism ฟุ่มเฟือย, ห้ามใช้กรอบโค้งเว่อร์ (`border-radius > 16px` บนการ์ด) และห้ามใช้แสงม่วง-ฟ้าแบบเว็บ SaaS ทั่วไป

---

## 2. ระบบสี (Dark-First Workbench Palette + Optional Light Cram Sheet)

ค่าเริ่มต้นทั้งเว็บคือ **Dark Architectural Workbench** (และมี Light Mode คมสะอาด `#F5F6F8` เป็นตัวเลือกเสริมสำหรับคนอยากอ่าน Cram Sheet กลางแจ้ง)

### 2.1 พื้นผิวและข้อความ (Dark Workbench Tokens — Default)

| Token | Dark Workbench (Default) | Light Mode (Optional) | การใช้งาน |
|---|---|---|---|
| `--bg-canvas` | `#0C0F14` (ถ่านเข้มลึก ไม่อมน้ำเงินมืดทึบ) | `#F5F6F8` (ขาวสะอาด ไม่ใช่ครีม/เบจ) | พื้นหลังหลักของหน้าเว็บและ Stage |
| `--bg-surface` | `#131822` | `#FFFFFF` | แผง Step Deck ซ้าย, Drawer, Top Bar |
| `--bg-elevated` | `#1A2130` | `#ECEFF4` | ปุ่มสวิตช์ที่ยังไม่เลือก, HUD Chip, ช่องโค้ด |
| `--border-subtle` | `#242E40` | `#DCE1EA` | เส้นแบ่งแผง, กรอบปุ่ม |
| `--border-strong` | `#394863` | `#B8C3D6` | เส้น Focus, Active Hover, ขอบไฮไลต์ |
| `--ink-primary` | `#F3F6FC` | `#11141B` | หัวข้อ, ตัวอักษรหลัก, ชื่อบทบน Badge |
| `--ink-secondary` | `#99A6BE` | `#4C566A` | คำอธิบายรอง, Metadata, Label |
| `--ink-muted` | `#66748E` | `#748096` | โหนด `planned`, Grid Tick Marks |

### 2.2 สีแบรนด์และสีสื่อความหมายทางเทคนิค (Semantic Engineering Palette)

| Semantic Role | Hex Token | ความหมายที่ใช้เหมือนกันทั้ง UI 2D และแสง 3D |
|---|---|---|
| **Brand Signal (`--brand-signal`)** | `#F97316` (Hover `#FB923C`) | ปุ่ม Action หลัก (`Run Query`), สวิตช์ Active, หัวป้ายเลขเสาบน Split Hardware Tag |
| **Flow / Optical (`--eng-flow`)** | `#38BDF8` | Request / Packet ที่กำลังวิ่ง, เส้นนำแสง Active, สถานะ `กำลังเรียน` |
| **Hit / Target (`--eng-hit`)** | `#10B981` (Glow `#34D399`) | Target Leaf Node ที่ค้นเจอ, Cache Hit, Optimal Path, สถานะ `คล่องแล้ว` |
| **Latency / Trade-off (`--eng-warn`)** | `#F59E0B` | ท่อแสงข้อมูล Traversal (Golden Amber), Write Cost, Lock Wait, สถานะ `ซ้อมแล้ว` |
| **Fault / Scan (`--eng-fault`)** | `#F43F5E` | Full Table Scan, Deadlock, Race Condition, HTTP 5xx, Pitfall Path |
| **AI / Agent Layer (`--eng-ai`)** | `#A78BFA` | กล่อง `AI-Era Pitfall`, Token / KV Cache, Coding Agent Loop |

---

## 3. สเปกของ "Split Hardware Tag" Badge (แก้ปัญหาป้ายจืดคอนทราสต์ต่ำ)

ห้ามใช้ป้ายสีน้ำตาลหม่นตัวอักษรเหลืองเข้ม (เช่น `bg-[#2b2214] text-[#a8742a]`) เพราะอ่านยากและดูจืดเมื่อวางบนพื้นเข้ม — ให้ใช้โครงสร้าง **Split Hardware Tag** แทนทุกจุดบน Top Bar และการ์ดบทเรียน:

```text
┌────┬─────────────────────────┐
│ 06 │ ● Database Indexing     │
└────┴─────────────────────────┘
 ▲     ▲ ▲
 │     │ └─ ข้อความขาวคม #F3F6FC บนพื้น #181F2C + ขอบ 1px #334155 + inset top highlight
 │     └─── จุด LED เล็ก 6px สีตาม Semantic ของเสา (เช่น เขียว #10B981 สำหรับ Databases)
 └───────── แคปซ้ายพื้นสีส้มสัญญาณ #F97316 ตัวเลข monospace สีเข้ม #0B0F17 หนา 700 (คอนทราสต์ > 8:1!)
```

- **Border Radius:** `6px` คมแบบป้ายเครื่องมือ (ไม่ใช่เม็ดยาโค้งมนเบลอๆ)
- **Tactile Hardware Switches (ปุ่มเลือกโหมดฝั่งซ้าย):** พื้น `#1A2130` ขอบ 1px `#2D394E` มีขอบเงาด้านล่างแข็ง `0 2px 0 #07090D` กดแล้วยุบลง `translateY(2px)`; เมื่อ **Active** สว่างคมด้วยพื้น `#F97316` ตัวอักษร `#0B0F17` หนา 700 (หรือขอบสว่าง `#F97316` + จุด LED ติดไฟ) — คอนทราสต์ทะลุ WCAG AAA!

---

## 4. ระบบ 3D PBR Material & Lighting Tokens (สำหรับ Three.js โค้ดล้วน)

เพื่อให้ฉาก 3D ทุกบทใน `src/lib/cutaway3d/` มีหน้าตาเป็นครอบครัวเดียวกันเหมือน Concept 1:
- **พื้นหลังเวที:** โปร่งใสทับ Blueprint Dot/Line Grid CSS (`#0C0F14` + เส้นกริด `rgba(148,163,184,0.08)` + กากบาทเล็งมุมกรอบ `+` แบบ drafting bench)
- **Lighting 3 จุดมาตรฐาน (`BlueprintStage`):**
  - Ambient/Hemisphere Light อ่อนๆ (`#b8d0ff` / `#141924`, intensity `0.6`)
  - Key Directional Light อุ่นๆ จากซ้ายบน (`#fff3e0`, intensity `1.8`)
  - Rim Point Light สีเย็นจากขวาหลัง (`#38bdf8`, intensity `1.2`) เพื่อตัดขอบแก้วให้คม!
- **Glass Node Material (`GlassNode`):** `MeshPhysicalMaterial` (`color: #1e293b`, `roughness: 0.15`, `metalness: 0.1`, `transmission: 0.55`, `thickness: 0.6`, `clearcoat: 0.8`) + ขอบ `EdgesGeometry` เรืองแสง (ปกติ `#475569` · Active `#F59E0B` · Target Hit `#10B981` + PointLight สีเขียวอ่อนส่องกระทบจานดิสก์ด้านล่าง!)
- **Optical Pipe Material (`OpticalPipe`):** `TubeGeometry` สี `#F59E0B` emissive นุ่มๆ + `SphereGeometry` พัลส์แสงวิ่งตาม curve ด้วย `curve.getPointAt(t)`
- **Metallic Cutaway Hardware (`DiskPlatter` / `ServerBlade`):** `MeshStandardMaterial` (`color: #27303f`, `metalness: 0.78`, `roughness: 0.32` + Procedural Brushed Texture สร้างด้วย Canvas ในโค้ด 0 ไฟล์รูป!)
- **Camera:** มุม Isometric Perspective (`fov: 34`) พร้อม `OrbitControls` จำกัดมุมก้ม-เงย (`polarAngle`) ไม่ให้หมุนมุดใต้พื้น และเปลี่ยนมุมกล้องนุ่มๆ (`lerp`) ตาม Step ปัจจุบัน

---

## 5. ฟอนต์สำหรับไทย + อังกฤษ + โค้ด (Typography & Subsetting)

- **หัวข้อ (Headings — TH + EN):** `IBM Plex Sans Thai` (`600, 700`)
- **เนื้อหาอ่าน (Body & Step Deck — TH + EN):** `IBM Plex Sans Thai Looped` (`400, 500`, `line-height: 1.8` บนพื้นเข้มเพื่อไม่ให้ตัวหนังสือบางเกินไป)
- **ตัวเลข HUD, ป้าย 3D, โค้ด, Badge เลขเสา:** `JetBrains Mono` (`400, 600`, `font-variant-numeric: tabular-nums`)
- **Self-host WOFF2** via `@fontsource/*` แยก subset `thai`/`latin` + `font-display: swap` (~95–125 KB gzipped แคชยาว 1 ปีด้วย `immutable`)

---

## 6. ระบบ Motion & Reduced Motion

- **ภายใน React UI (`src/lib/motion.ts`):** ใช้ `ease-out-quart / quint` (`[0.22, 1, 0.36, 1]`) และ Spring ที่ไม่เด้งเกินงาม (`stiffness: 380, damping: 32`) — ไม่ใส่ bounce/elastic
- **ภายใน Three.js (`CutawayCanvas`):** ใช้ exponential damping (`lerp(cur, target, 1 - Math.exp(-8 * dt))`) เพื่อให้ความลื่นเท่ากันทั้งจอ 60Hz และ 120Hz
- **Reduced Motion (`prefers-reduced-motion` หรือ `<html data-reduced-motion="true">`):** ปิดการหมุน/ลอยอัตโนมัติ, กระโดดมุมกล้องไปตำแหน่งปลายทางทันที (Snap) และแสดงเส้นทางแสงนิ่งชัดเจนโดยไม่กระพริบ
