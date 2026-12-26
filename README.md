# Cutaway — *Software Engineering, Cut Open.*

> แพลตฟอร์มการเรียนรู้แบบ **Interactive Editorial Lab** สำหรับ Junior Software Engineer (< 2 ปี) เพื่อเจาะลึกกลไกการทำงานจริงของ **Universal CS & SE Fundamentals ในยุค Agentic AI** — ไม่ผูกติด Stack, ไม่พึ่ง AI Chat และเล่าเข้าใจง่ายเหมือนมีรุ่นพี่นั่งวาดกระดานอธิบายให้ฟังตรงหน้า

---

## โจทย์ของโปรเจกต์นี้

ปัญหาของ Junior Dev ยุคนี้ไม่ใช่ "เขียนโค้ดไม่ได้" แต่คือพอโดนถามเจาะลึกในห้องสัมภาษณ์หรือเจอปัญหาหน้างานจริง เช่น *"Index ทำงานยังไง?"* หรือ *"Production พัง ไล่เช็กจากตรงไหนก่อน?"* เรากลับตอบได้แค่ผิวๆ ไม่สามารถอธิบายกลไกข้างในและไล่ครบทั้ง Flow ได้

**Cutaway** เกิดมาเพื่ออุดช่องว่างนี้โดยเฉพาะ ผ่าน 3 แกนหลัก:
1. **Bespoke Hand-Crafted Labs** — ผ่ากลไกให้เห็นกับตา กดปรับค่า กดสเต็ปทีละเฟรม แล้วดูเหตุและผลขยับจริงบนหน้าจอ
2. **Branching Scenario Simulator** — จำลองเคสแก้บั๊กหน้างานและคำถามสัมภาษณ์แบบไล่บี้ 3–4 ชั้น เลือกพลาดแล้วเห็นผลลัพธ์จริง
3. **Stepwise Rubric & Articulation** — ฝึกพูดอธิบายให้จบ Flow ด้วยตัวเอง แล้วค่อยเปิดเช็กทีละประเด็นพร้อมคำเทียบ **Junior vs Solid Mid** และ **Interview Phrasing (TH/EN)**

---

## ภาพรวมสถาปัตยกรรม (สั้นๆ)

- **โครงหลักสูตร:** 12 เสาหลัก Universal CS & SE Fundamentals — รวม **90 บทเรียน** (แบ่งเป็น **`v1 Core` 50 บท** ที่เรียนจบครบทั้ง 12 เสาโดยไม่มี Prerequisite ค้าง + **`v2 Expansion` 40 บท**)
- **รูปแบบเว็บ:** 100% Static-First + Local-First (ไม่พึ่ง Backend / ไม่ต้องล็อกอิน)
- **รูปแบบหน้าบทเรียน:** **Split-Screen Interactive Cutaway Studio (Concept 1)** — ด้านซ้าย 34% เล่าสั้นทีละสเต็ป + คอนโทรลฮาร์ดแวร์ ด้านขวา 66% เวที **3D WebGL Cutaway (Three.js โค้ดล้วน 0 ไฟล์รูป)** + ปุ่มสลับ `Cram Mode` สำหรับทวนด่วนก่อนสัมภาษณ์
- **Tech Stack:** Astro v5 (Content Layer + `<ClientRouter />`) + Vanilla `three` (WebGL Procedural 3D Cutaway Kit) + React Islands (`client:visible`) + Vanilla Nanostores (`localStorage` + Export/Import JSON) + MDX + Zod + Tailwind CSS v4 + Motion
- **สถานะปัจจุบัน:** เอกสาร Blueprint 25 ฉบับผ่านรอบ Scrutinize และปรับแก้ครบแล้ว พร้อมเดินหน้าสู่ Implementation Plan และ Phase 0 Walking Skeleton

---

## เริ่มอ่านเอกสาร Blueprint

เอกสารวางแผนทั้งหมด **25 ฉบับ** อยู่ในโฟลเดอร์ `docs/` — เริ่มเปิดอ่านจากสารบัญกลางได้เลย:

👉 **[docs/00-INDEX.md](./docs/00-INDEX.md)**
