# Cutaway

เว็บอ่านพื้นฐานวิศวกรรมซอฟต์แวร์ภาษาไทย เล่าด้วยภาพ 2.5D ทีละขั้น สำหรับนักพัฒนาที่เพิ่งเริ่มงาน

- **Learn** 52 บทใน 13 หมวด แต่ละบทมีราว 12 ขั้น ภาพ ข้อความ และตัวเลขเปลี่ยนไปพร้อมกัน
- **Practice** 39 ชุด มี 4 แบบ คือ แก้ให้หาย หาจุดผิด ไล่ทีละขั้น และถามตอบ เลือกผิดก็เห็นผลในภาพ
- **Cheatsheet** 13 หน้า หมวดละหนึ่งหน้า พิมพ์ลงกระดาษได้

ไม่มี backend และไม่มีบัญชีผู้ใช้ ความคืบหน้าอยู่ใน `localStorage` ของเบราว์เซอร์

## เริ่มใช้งาน

```bash
npm install
npm run dev              # http://localhost:4321
npm run check            # types, เนื้อหา และ unit tests
npm run build            # ไฟล์ static ใน dist/
npm run test:e2e         # ต้อง build ก่อน
```

## เนื้อหาอยู่ที่ไหน

| ส่วน | ไฟล์ |
|---|---|
| ข้อความของบท | `src/content/lessons/pXX/<slug>.yaml` |
| ภาพของบท | `src/stories/<slug>.ts` |
| ชุดฝึก | `src/practice/pXX.ts` |
| ใบสรุป | `src/cheatsheets/pXX.ts` |
| ตัววาดภาพ | `src/stage/` |

วิธีเขียนบทใหม่อยู่ใน [docs/12-stage-authoring.md](docs/12-stage-authoring.md)

```bash
npm run verify:content -- p02                               # ตรวจเฉพาะหมวด
npx tsx scripts/shoot.tsx p02-big-o-intuition out.png light  # ดูทุกภาพของบทในแผ่นเดียว
npx tsx scripts/og.tsx                                       # วาดรูปแชร์ใหม่
```

## ก่อนเผยแพร่

ตั้งตัวแปร `SITE_URL` เป็นโดเมนจริงตอน build ค่าเริ่มต้น `https://cutaway.example` เป็นค่าชั่วคราว

## ที่มา

แนวทางเล่าเรื่องด้วยภาพได้แรงบันดาลใจจาก [Designed to Scale](https://designed-to-scale.vercel.app/) โดย Dilum Sanjaya เนื้อหาและภาพทำขึ้นใหม่ทั้งหมด
