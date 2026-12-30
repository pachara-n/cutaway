<div align="center">

<img src="public/favicon.svg" width="64" height="64" alt="Cutaway" />

# Cutaway

**เรียนพื้นฐานวิศวกรรมซอฟต์แวร์จากภาพ 2.5D ทีละขั้น เป็นภาษาไทย**

<img src="docs/images/badges.svg" width="421" height="26" alt="" />

[จุดเด่น](#จุดเด่น) · [เนื้อหา](#เนื้อหา) · [เริ่มต้นใช้งาน](#เริ่มต้นใช้งาน) · [โครงสร้างโปรเจกต์](#โครงสร้างโปรเจกต์)

<br />

<img src="docs/images/home.png" alt="หน้าแรกของ Cutaway แสดงแอปหนึ่งตัวที่ผ่าเป็นห้าชั้น ตั้งแต่หน้าจอลงไปถึงตัวเครื่อง" width="880" />

</div>

หลายเรื่องในงานเขียนโค้ดเข้าใจยากเพราะมองไม่เห็นภาพ เช่น Index ช่วยให้ค้นเร็วขึ้นอย่างไร หรือทำไม Request ที่เข้ามาพร้อมกันถึงทำให้ยอดเงินเพี้ยน **Cutaway** จึงจำลองกลไกเบื้องหลังออกมาเป็นภาพ 2.5D แล้วเล่าทีละขั้น เหมาะกับคนที่เคยทำแอปเล็กๆ มาแล้วและอยากเข้าใจการทำงานข้างในให้ชัดขึ้น

## จุดเด่น

- **Learn (`61 บท · 769 ขั้น`)** — เริ่มจากสถานการณ์จริง กดถัดไปแล้วภาพ 2.5D คำอธิบาย และตัวเลขจะเปลี่ยนไปพร้อมกัน หรือจะให้เล่นต่อเองก็ได้ มีป้ายแยกเรื่อง `พื้นฐาน` กับ `ต่อยอด` พร้อมลิงก์อ่านต่อท้ายบท
- **Practice (`52 ชุด`)** — โจทย์สั้น 4 รูปแบบ (`แก้ให้หาย`, `หาจุดผิด`, `ไล่ทีละขั้น`, `ถามตอบ`) ตอบแล้วเห็นผลในภาพทันที พร้อมคำอธิบายเหตุผลเมื่อตอบผิด
- **ห้องลอง 3D (`8 ห้อง`)** — ปรับค่าเองแล้วดูว่าระบบตอบสนองอย่างไร เช่น จ่ายเงินแล้วเน็ตหลุด หรือสองคนแย่งที่นั่งสุดท้าย เข้าได้จากหน้า Practice
- **Cheatsheet (`13 หน้า`)** — สรุปหมวดละหนึ่งหน้าพร้อมตารางเทียบกรณีใช้งาน เปิดทวนเร็วๆ หรือพิมพ์ลงกระดาษได้
- **Plan** — เลือกฟีเจอร์ที่จะทำ แล้วดูว่าต้องตอบคำถามอะไรก่อนเริ่ม ไล่จากหน้าจอลงไปถึงตัวเครื่อง
- **Fix** — เริ่มจากอาการที่เจอ ตอบคำถามทีละข้อเพื่อไล่หาสาเหตุ
- **Words** — รวมคำศัพท์พร้อมลิงก์ไปบทที่สอน
- **Static & Local-first** — ไม่มี backend ความคืบหน้าทั้งหมดเก็บใน `localStorage` พร้อมโหมดมืด/สว่าง และค้นหาเร็วด้วย <kbd>Ctrl</kbd>+<kbd>K</kbd> ใช้ได้ทั้งบนคอมพิวเตอร์และมือถือ

<div align="center">
<img src="docs/images/lesson.png" alt="หน้าบทเรียน Index ของ Cutaway แสดงภาพ 2.5D คู่กับคำอธิบายทีละขั้น" width="880" />
</div>

## เนื้อหา

ครอบคลุม 61 บทเรียนใน 13 หมวด เรียงจากสิ่งที่เจอในงานเว็บก่อน คือ Client–Server, เครือข่าย, เบราว์เซอร์, ฐานข้อมูล และหลังบ้าน ต่อด้วยการดีบัก การออกแบบและเทสต์ ความปลอดภัย โครงสร้างข้อมูลและอัลกอริทึม แล้วจึงลงไปถึงระบบปฏิบัติการ, Linux/Container/CI และ AI ในงานพัฒนาซอฟต์แวร์ เนื้อหาเน้นว่าทำไมถึงเป็นแบบนั้นและแลกกับอะไร มากกว่าการจำคำสั่ง

<details>
<summary>ดูรายชื่อเนื้อหาทั้ง 13 หมวด (61 บท)</summary>

| # | หมวด | ตัวอย่างหัวข้อ | บท |
|---:|---|---|---:|
| 1 | ปูพื้นก่อนเริ่ม | Client, Server, API, การขึ้นเครื่องจริง และการคิดก่อนเขียนฟีเจอร์ | 3 |
| 2 | ข้อมูลเดินทางบนเว็บอย่างไร | HTTP, TCP, TLS, CORS และ Cookie | 5 |
| 3 | ในเบราว์เซอร์เกิดอะไรขึ้น | Rendering Pipeline, Event Loop, State, Accessibility, Hydration | 5 |
| 4 | เก็บและค้นข้อมูลในฐานข้อมูล | การแยกตาราง, Index, EXPLAIN, Transaction, สำรองข้อมูล | 7 |
| 5 | เบื้องหลังระบบที่มีคนใช้เยอะ | ออกแบบ API, สิทธิ์, Cache, Queue, Load Balancer | 6 |
| 6 | หาสาเหตุเมื่อระบบมีปัญหา | Stack Trace, Log, การไล่หาบั๊ก | 4 |
| 7 | เขียนโค้ดที่แก้ต่อได้ | การแบ่งโมดูล, Test, Git, Timeout และ Retry | 5 |
| 8 | กันช่องโหว่ที่เจอบ่อย | Injection, XSS, CSRF, IDOR | 4 |
| 9 | เลือกที่เก็บข้อมูลให้ถูก | Big-O, Array, Stack, Queue, Hash Table, Tree | 5 |
| 10 | แก้โจทย์โดยไม่วนลูปซ้อน | Two Pointers, Sliding Window, Binary Search, Recursion | 4 |
| 11 | เครื่องรันโค้ดของเราอย่างไร | Stack กับ Heap, Thread, Race Condition | 5 |
| 12 | พาโค้ดขึ้นเครื่องจริง | Linux, Container, CI/CD, ค่าที่ตั้งและความลับ | 4 |
| 13 | AI ในงานพัฒนาซอฟต์แวร์ | LLM, Agent, การตรวจโค้ดจาก AI | 4 |

</details>

## เริ่มต้นใช้งาน

ต้องมี **Node.js 22** ขึ้นไป

```bash
git clone https://github.com/pachara-n/cutaway.git
cd cutaway
npm install
npm run dev
```

เปิด <http://localhost:4321> ในเบราว์เซอร์

**คีย์ลัดในหน้าบทเรียน:** <kbd>←</kbd> <kbd>→</kbd> เปลี่ยนขั้น · <kbd>Space</kbd> หยุด/เล่นต่อ · <kbd>R</kbd> เล่นซ้ำ · <kbd>F</kbd> ขยายเต็มจอ · <kbd>Ctrl</kbd>+<kbd>K</kbd> ค้นหา

| คำสั่ง | หน้าที่ |
|---|---|
| `npm run dev` | เปิดเซิร์ฟเวอร์พัฒนาที่ `http://localhost:4321` |
| `npm run check` | ตรวจ types, ความถูกต้องของเนื้อหา และ unit tests |
| `npm run build` | สร้างไฟล์ static ลงใน `dist/` (ตั้ง `SITE_URL` ได้ตอน build) |
| `npm run preview` | ทดลองเปิดไฟล์ที่ build แล้ว |
| `npm run test:e2e` | รัน Playwright E2E tests (ต้อง build ก่อน และครั้งแรกให้รัน `npx playwright install chromium`) |

## โครงสร้างโปรเจกต์

สร้างด้วย **Astro 5**, **React 19**, **TypeScript** และ **Tailwind CSS 4** โดยภาพในบทเรียนเป็น SVG 2.5D ที่วาดจากโค้ด ส่วนภาพ 3D ในหน้าแรกและห้องลองใช้ CSS โดยไม่พึ่งไลบรารี 3D

| โฟลเดอร์ | หน้าที่ |
|---|---|
| [`src/content/lessons`](src/content/lessons) | ข้อความและลำดับขั้นของแต่ละบทเรียน (YAML) |
| [`src/stories`](src/stories) | นิยามภาพประกอบและสถานะของแต่ละบท |
| [`src/stage`](src/stage) | Engine วาดภาพ 2.5D SVG |
| [`src/practice`](src/practice) | ชุดโจทย์ฝึก 4 รูปแบบ |
| [`src/cheatsheets`](src/cheatsheets) | หน้าสรุปประจำหมวด |
| [`src/lab`](src/lab) | แบบจำลองและสถานการณ์ในหน้า `/lab`, `/lab/seats`, `/lab/indexes`, `/lab/frozen`, `/lab/growth`, `/lab/payment`, `/lab/retry` และ `/lab/page-load` |
| [`src/data/plan.ts`](src/data/plan.ts) | ฟีเจอร์และคำถามในหน้า `/plan` |
| [`src/data/symptoms.ts`](src/data/symptoms.ts) | คำถามและสาเหตุในหน้า `/fix` |
| [`src/data/words.ts`](src/data/words.ts) | คำศัพท์ในหน้า `/words` |
| [`src/data/searchAliases.ts`](src/data/searchAliases.ts) | คำที่คนมักพิมพ์ค้นหา แต่ไม่อยู่ในชื่อหรือคำสำคัญของบท |
| [`tests`](tests) | Unit tests (Vitest) และ E2E tests (Playwright) |

<details>
<summary>เครื่องมือสำหรับผู้เขียนบทและผู้ร่วมพัฒนา</summary>

ดูแนวทางการเขียนบทและวาดภาพได้ที่ [docs/12-stage-authoring.md](docs/12-stage-authoring.md)

```bash
npm run verify:content -- p02                               # ตรวจเนื้อหาเฉพาะหมวด
npx tsx scripts/shoot.tsx p02-big-o-intuition out.png light  # เรนเดอร์ทุกขั้นของบทเป็นภาพเดียว
npx tsx scripts/og.tsx [slug ...]                            # สร้างรูป Open Graph ใหม่ ทำทุกครั้งที่เปลี่ยนชื่อบทหรือภาพปก
npx tsx scripts/lab-shots.ts http://localhost:4321           # ถ่ายภาพห้องลองใหม่ ต้องเปิด dev server ก่อน
```

</details>
