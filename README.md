# Cutaway Studio — *Software Engineering, Visualized.*

แพลตฟอร์มเรียนรู้วิศวกรรมซอฟต์แวร์ภาษาไทยแบบ **Guided Story 2.5D** สำหรับ Junior Software Engineer — อ่านง่าย จับภาพได้ทีละขั้นตอน ไม่มีปุ่มรก ไม่พึ่ง Backend

---

## จุดเด่นของโครงปัจจุบัน

- **โครงหลักสูตร 52 บทเรียน:** เริ่มจาก **`00. Foundations` (3 บทปูพื้น)** ตามด้วย **12 เสาหลัก** (`OS & Memory`, `Data Structures`, `Algorithms`, `Networking`, `Frontend`, `Databases`, `Backend & Scaling`, `Debugging`, `Design & Testing`, `Security`, `Linux & Delivery`, `Agentic AI`)
- **ป้ายบอกความจำเป็น:** แยกทุกบทเป็น **`ต้องรู้`** / **`ไว้สัมภาษณ์`** / **`รู้เสริม`** พร้อมคำอธิบาย 1 บรรทัดว่า *"รู้ไปทำไม"*
- **รูปแบบ Guided Story:** กด **`ถัดไป →`** ปุ่มเดียว ภาพบนเวที ตัวเลข HUD การ์ดโน้ตลอย (`StoryNoteCard`) รายการ `รอบนี้เปลี่ยนอะไร` และเช็กลิสต์ `สิ่งที่จะได้เรียนรู้` เปลี่ยนตามกันอัตโนมัติ
- **Glossary อินไลน์ (`GlossaryText`):** กดที่คำศัพท์ที่มีเส้นประเพื่อดูคำแปลภาษาคนได้ทันที
- **Dual Theme สบายตา:** **Dark Mode** (`#0e1015`) และ **Foggy Slate Light Mode** (`#d8dee6`)
- **100% Static-First + Local-First:** Astro 5 + React 19 (`client:visible`) + Tailwind v4 + Nanostores (`localStorage` + Backup/Restore JSON)

---

## คำสั่งที่ใช้บ่อย

```bash
npm run dev        # เปิดเซิร์ฟเวอร์พัฒนาที่ http://localhost:4321
npm run check      # astro check + tsc --noEmit + verify-graph + Vitest
npm run build      # สร้างไฟล์ static ใน dist/
npm run test:e2e   # รัน Playwright E2E
```

---

## เอกสารโปรเจกต์

ดูเอกสารมาตรฐานและ Roadmap ทั้งหมดได้ที่ [docs/00-INDEX.md](./docs/00-INDEX.md)
