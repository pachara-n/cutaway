# Pillar 10 — Security Fundamentals (`security`)

> **ทำไมเสานี้สำคัญ:** ช่องโหว่ความปลอดภัยส่วนใหญ่ไม่ได้เกิดจากแฮกเกอร์ใช้เวทมนตร์ แต่เกิดจากพื้นฐานที่หลุดไปแค่ 1–2 บรรทัด เช่น ต่อสตริง SQL ตรงๆ, ลืมเช็กว่าลูกค้าเป็นเจ้าของออเดอร์นี้จริงไหม (IDOR), หรือจำสลับ Encoding กับ Encryption เสานี้จะผ่าให้เห็นวิธีที่แฮกเกอร์เจาะจริงเพื่อให้คุณปิดประตูได้ถูกบาน

**จำนวนบท:** 6 บท (`v1 Core` 4 บท · `v2 Expansion` 2 บท) · **Layer:** Production Systems · **สีประจำเสา:** Fault Rose (`fault`)

---

## 1. `p10-hashing-encryption-encoding` — Encoding, Hashing และ Encryption: 3 คำที่ห้ามจำสลับกัน
- **Short Title:** `Crypto Basics` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** A
- **English Title:** Cryptography Basics: Encoding vs Hashing vs Encryption, Salt & Work Factor
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เก็บ Password ลง Database ยังไง? ทำไมไม่ใช้ Base64, AES หรือ SHA-256 เปล่าๆ?"* → คำตอบผิวๆ ใช้คำว่า "เข้ารหัส Password" ปนกันหมด และมักเข้าใจผิดว่า **Salt** คือสิ่งที่ทำให้ GPU Brute-force 1 รหัสช้าลง (จริงๆ **Work Factor / Memory-Hardness** ต่างหากที่ทำให้ช้า ส่วน **Salt** กัน Rainbow Table และกัน Hash ซ้ำข้ามผู้ใช้!)
- **ภาพในหัวที่ต้องได้:** แยก 3 คำนี้ให้ขาด:
  - **Encoding (Base64, URL Encode):** แปลงหน้าตาให้ส่งผ่านระบบง่าย **ไม่มีความลับ** ใครก็แปลงกลับได้ใน 1 วิ (JWT Payload คือ Base64!)
  - **Encryption (AES, RSA/ECC):** ล็อกด้วยกุญแจเพื่อ **ถอดกลับได้** เมื่อมีกุญแจ — ใช้กับข้อมูลที่ระบบต้องอ่านกลับมาใช้
  - **Hashing (ทางเดียว ย้อนกลับไม่ได้!):** บดข้อมูลเป็นลายนิ้วมือความยาวคงที่ — สำหรับ **Password** ต้องใช้ 2 เกราะคู่กันเสมอ: **(1) Unique Salt ต่อคน** (กัน Rainbow Table และไม่ให้สองคนที่ตั้งรหัสเหมือนกันได้ Hash เดียวกัน) + **(2) Slow Memory-Hard Hash (`Argon2id` / `bcrypt`)** (หน่วงให้ GPU เดาได้แค่ไม่กี่สิบครั้งต่อวิ แทนพันล้านครั้งต่อวิของ SHA-256!)
- **Skill Map:** Prerequisites: `[]` · Related: `p04-tls-https-handshake`, `p07-authn-authz-oauth-jwt`
- **ไอเดีย Bespoke Lab:** **3-Machine Crypto Workbench & 2-Switch Attacker Lab** — ส่วนแรกป้อนรหัสเข้า `Base64`, `AES-256`, `Argon2id` ดูว่าตัวไหนถอดกลับได้บ้าง ส่วนที่สองแยก **2 สวิตช์อิสระ (`Salt: On/Off` และ `Algo: SHA-256 / Argon2id`)** เพื่อพิสูจน์ให้เห็นกับตาว่า `Salt` ปิดประตู Rainbow Table + Duplicate Hash ส่วน `Argon2id Work Factor` ปิดประตู GPU Brute-Force! *(ไม่ผสม 2 ตัวแปรเข้าปุ่มเดียว!)*
- **ไอเดีย Branching Scenario:** พบฐานข้อมูลเก่าเก็บรหัสผ่านด้วย `MD5` ไม่มี Salt และอยากย้ายไป `Argon2id` โดยไม่บังคับลูกค้าทุกคนรีเซ็ตรหัสพร้อมกัน — ให้วางแผนหุ้ม MD5 เดิมด้วย Argon2id ทันที + Lazy Re-hash ตอนล็อกอิน
- **มุมมองยุค Agentic AI:** AI บางครั้งยังเจน `crypto.createHash('sha256')` เก็บรหัสผ่าน หรือลืมใช้ **Constant-Time Comparison** ตอนเทียบ Token/HMAC จนเปิดช่อง Timing Attack
- **Rubric Checkpoints:**
  1. แยกหน้าที่และวิธีใช้ของ Encoding (ไม่ลับ), Encryption (สองทาง ใช้กุญแจถอด) และ Hashing (ทางเดียว ย้อนไม่ได้) ได้เป๊ะ
  2. แยกบทบาทของ **Unique Salt** (กัน Rainbow Table & Hash ซ้ำข้ามคน) กับ **Slow/Memory-Hard Hash (`Argon2id`/`bcrypt`)** (กัน GPU Brute-Force) ได้ชัดเจน
  3. อธิบาย Symmetric vs Asymmetric Encryption และรู้จัก **HMAC** (Hash + Secret Key ยืนยันความถูกต้องไม่ถูกแก้กลางทาง) ได้
  4. รู้จัก Constant-Time Comparison เพื่อกัน Timing Attack

---

## 2. `p10-injection-sql-nosql-command` — SQL, NoSQL & Command Injection: ทำไมข้อมูลกลายเป็นคำสั่ง
- **Short Title:** `Injection Attacks` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** C
- **English Title:** Injection Attacks: SQLi, NoSQLi, Command Injection & Parameterization
- **กับดักตอนสัมภาษณ์:** โดนถาม *"SQL Injection เกิดจากอะไร และแก้ยังไง?"* → คำตอบผิวๆ ตอบว่า *"กรองคำว่า `DROP TABLE` หรือลบ `'` ทิ้ง"* (Blacklist ที่แฮกเกอร์หลบง่ายมาก) และคิดว่าใช้ NoSQL (MongoDB) แล้วไม่โดน Injection แน่นอน
- **ภาพในหัวที่ต้องได้:** แก่นแท้ของ Injection ทุกชนิดคือ **"การเอาข้อมูลจากผู้ใช้ (Data) ไปปะติดรวมกับคำสั่งของระบบ (Code)"** จนตัวแปลคำสั่งแยกไม่ออก:
  - **SQLi:** ต่อสตริง Input เข้า SQL → กันเด็ดขาดด้วย **Parameterized Query / Prepared Statement** เพราะฐานข้อมูลคอมไพล์โครงสร้างคำสั่งแยกไว้ก่อน แล้วส่ง Input ตามไปเป็นแค่ค่าข้อมูลล้วนๆ ไม่มีวันกลายเป็นคำสั่งได้
  - **NoSQLi:** ส่ง JSON Object เช่น `{ "password": { "$ne": "" } }` เข้า Query โดยตรงถ้าไม่เช็กชนิดข้อมูลว่าเป็น String
  - **Command Injection:** เอาชื่อไฟล์ไปต่อใน Shell (`exec("convert " + filename)`) แล้วโดนแทรก `; rm -rf /` → แก้ด้วยการส่ง Arguments เป็น Array โดยไม่ผ่าน Shell
- **Skill Map:** Prerequisites: `p06-db-paradigms-storage` · Related: `p12-auditing-ai-generated-code`
- **ไอเดีย Bespoke Lab:** **Code vs Data Separation Cutaway** — วาง 2 กล่องคู่กัน: (1) *String Concatenation* พิมพ์ `' OR '1'='1` เห็นสีตัวอักษรเปลี่ยนจาก Data สีฟ้าเป็น SQL Keyword สีแดงเปลี่ยนโครงสร้าง AST ทันที! (2) *Parameterized Query* พิมพ์ประโยคเดิมเป๊ะแต่ถูกล็อกอยู่ในกล่อง Data สีเขียวตลอดกาล + แท็บที่ 2 ทดลองยิง `{ "$ne": null }` ใส่ NoSQL Login!
- **ไอเดีย Branching Scenario:** ฟีเจอร์ค้นหาให้ผู้ใช้เลือกชื่อคอลัมน์ `ORDER BY` ได้เอง (ซึ่ง Parameterized Query ใช้กับชื่อคอลัมน์ไม่ได้!) — ให้แก้ด้วย **Strict Allowlist Mapping** แทนการต่อสตริงตรงๆ
- **มุมมองยุค Agentic AI:** เวลาสั่ง AI เขียน Dynamic Sort หรือรัน CLI (`ffmpeg`/`git`) AI มักแอบใช้ String Interpolation (`ORDER BY ${sort}` หรือ `exec(\`cmd ${input}\`)`) เปิดประตู Injection ทันที
- **Rubric Checkpoints:**
  1. อธิบายรากเหง้าของ Injection ได้ ("Code กับ Data ปนกันจน Parser แยกไม่ออก")
  2. อธิบายได้ว่าทำไม **Parameterized Query** กัน SQLi ได้เด็ดขาดกว่าการทำ Blacklist/Escape สตริงเอง
  3. อธิบายวิธีเกิดและป้องกัน **NoSQL Injection** (ตรวจ Strict Schema/Type ห้ามรับ Object แปลกปลอม) และ **Command Injection** (ใช้ Argument Array ไม่ผ่าน Shell)
  4. จัดการเคสที่ใช้ Parameter ไม่ได้ (เช่น ชื่อคอลัมน์ `ORDER BY`) ด้วย **Allowlist** เสมอ

---

## 3. `p10-xss-and-csrf` — XSS และ CSRF: ขโมยสิทธิ์ผ่านเบราว์เซอร์ยังไงและกันยังไง
- **Short Title:** `XSS & CSRF` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Browser-Side Attacks: XSS, CSRF & Defense-in-Depth (CSP, SameSite)
- **กับดักตอนสัมภาษณ์:** โดนถาม *"XSS กับ CSRF ต่างกันยังไง? แล้วตั้ง `SameSite=Lax` อย่างเดียวกัน CSRF ได้ 100% ไหม?"* → คำตอบผิวๆ จำ XSS กับ CSRF สลับกันตลอด และไม่รู้ข้อจำกัดของ `SameSite=Lax` (ที่เช็กแค่ระดับ **Site `eTLD+1`** ไม่ใช่ **Origin** — ถ้า Subdomain โดนยึดยังยิง Cookie ข้ามมาได้!)
- **ภาพในหัวที่ต้องได้:** แยกสองตัวนี้ให้ขาดในประโยคเดียว:
  - **XSS (แฮกเกอร์แอบฝัง JS มารันบนเว็บเรา):** หลอกเบราว์เซอร์เหยื่อให้รันสคริปต์ร้ายใน Origin เว็บเราจนขโมย `localStorage` หรือสั่งกดแทนเหยื่อได้หมด → **วิธีกัน:** Context-Aware Output Escaping, หลีกเลี่ยง `innerHTML` ดิบ (ถ้าต้องรับ HTML ต้องกรองด้วย Sanitizer Allowlist), ใส่ **CSP (Content Security Policy — รวมถึง `frame-ancestors` กัน Clickjacking!)** และเก็บ Session Cookie เป็น `HttpOnly`
  - **CSRF (แฮกเกอร์แอบยืมมือเบราว์เซอร์เหยื่อยิงคำขอข้ามเว็บ):** เหยื่อล็อกอินค้างไว้แล้วเข้าเว็บโจร เว็บโจรสั่ง `<form>` ยิงคำขอไปเว็บธนาคารซึ่งเบราว์เซอร์ **แนบ Cookie ไปให้โดยอัตโนมัติ!** (และจำไว้ว่า CORS ไม่กัน Simple Request!) → **วิธีกัน:** **`SameSite=Lax/Strict`** + **Anti-CSRF Token** (หรือ Custom Header + Strict CORS) + ห้ามใช้ `GET` เปลี่ยนแปลงข้อมูล (เพราะ `SameSite=Lax` ยังแนบ Cookie ให้ Top-level `GET` navigation!)
- **Skill Map:** Prerequisites: `p04-cors-cookies-sessions-tokens` · Related: `p07-authn-authz-oauth-jwt`
- **ไอเดีย Bespoke Lab:** **Browser Attack Theater (XSS vs CSRF + SameSite Caveat)** — แสดง 2 แท็บ (`your-bank.app` กับ `evil-promo.site`) จำลอง: (1) XSS `<img onerror=...>` ดูด `localStorage` แล้วโดนสกัดเมื่อเปิด Escaping + CSP + `HttpOnly` (2) CSRF `<form>` ยิงข้ามเว็บเห็น Cookie ถูกแนบอัตโนมัติ แล้วทดสอบข้อจำกัด **`SameSite=Lax` บน Subdomain ที่โดนยึด + Top-level `GET`** เพื่อเห็นความจำเป็นของ Defense-in-Depth (CSRF Token + ไม่ใช้ GET แก้ข้อมูล)
- **ไอเดีย Branching Scenario:** เว็บมีฟีเจอร์แสดง Rich Text ที่ผู้ใช้พิมพ์เองและเปิด `dangerouslySetInnerHTML` — ให้วางเกราะหลายชั้น (Sanitizer Allowlist + CSP Header + ย้าย Auth Token ออกจาก `localStorage` ไป `HttpOnly` Cookie)
- **มุมมองยุค Agentic AI:** AI ชอบใช้ `innerHTML` / `dangerouslySetInnerHTML` เพื่อความไว และชอบเก็บ JWT ใน `localStorage` โดยไม่เตือนผลกระทบเมื่อเกิด XSS
- **Rubric Checkpoints:**
  1. แยก XSS (ฝังสคริปต์รันในเว็บเรา) กับ CSRF (แอบยิงคำขอข้ามเว็บอาศัย Cookie อัตโนมัติ) ได้ไม่สลับ
  2. อธิบาย 3 ชนิดของ XSS (Stored, Reflected, DOM-based) และแนวทางป้องกัน (Escaping, Sanitize, CSP, `HttpOnly`)
  3. อธิบาย CSRF, วิธีป้องกัน (`SameSite` + CSRF Token + ไม่ใช้ `GET` แก้ State) และข้อจำกัดของ `SameSite=Lax` (เช็ก Site ไม่ใช่ Origin + ยอม Top-level `GET`)
  4. ยึดหลัก **Defense-in-Depth** (ไม่พึ่งด่านป้องกันแค่ชั้นเดียว)

---

## 4. `p10-broken-access-control-idor` — IDOR & Broken Access Control: เปลี่ยนเลข ID ก็เห็นของคนอื่น
- **Short Title:** `IDOR & Access Control` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Broken Access Control, IDOR, Mass Assignment & Server-Side AuthZ
- **กับดักตอนสัมภาษณ์:** โดนถาม *"IDOR คืออะไร และเปลี่ยน ID เป็น UUID พอที่จะป้องกันไหม?"* → คำตอบผิวๆ คิดว่า *"ใช้ UUID แล้วเดาไม่ได้ก็ปลอดภัยแล้ว"* หรือ *"หน้าบ้านซ่อนปุ่มลบไว้แล้ว"* — ผิดทั้งคู่!
- **ภาพในหัวที่ต้องได้:** **Broken Access Control (อันดับ 1 ของ OWASP Top 10)** เกิดเมื่อหลังบ้านเช็กแค่ว่าล็อกอินแล้ว (AuthN) แต่ลืมเช็กว่า **เป็นเจ้าของข้อมูลชิ้นนี้จริงไหม (AuthZ / Ownership)** เช่น แก้ `GET /api/invoices/1042` เป็น `1043` แล้วเห็นใบเสร็จคนอื่น การใช้ UUID แค่ทำให้เดายากขึ้นแต่ถ้า UUID หลุดในลิงก์หรือ Log ก็เข้าได้ทันที — ทางแก้แท้จริงคือ **บังคับเช็ก Ownership / Policy ฝั่ง Server ทุก Endpoint และทุก Query** (`WHERE id = $1 AND owner_id = $2`) และระวัง **Mass Assignment** (ส่ง `{ "role": "admin" }` แทรกใน `PATCH /me` → ต้อง Allowlist ฟิลด์ขาเข้าด้วย DTO/Schema เสมอ!)
- **Skill Map:** Prerequisites: `p07-authn-authz-oauth-jwt` · Related: `p12-auditing-ai-generated-code`
- **ไอเดีย Bespoke Lab:** **API Inspector: Catch IDOR & Mass Assignment** — หน้าต่างจำลอง HTTP Request ให้ผู้ใช้ลองแก้ `GET /orders/102 → 103` และลองแอบยัด `"role": "admin"` ใน `PATCH /me` แล้วกดดูโค้ดหลังบ้านเปิดเกราะ **Ownership Scope Query** + **Strict Field Allowlist**
- **ไอเดีย Branching Scenario:** หน้าบ้านซ่อนปุ่ม "อนุมัติเบิกเงิน" ไว้เฉพาะ Manager แล้ว แต่ตอน Pentest พนักงานทั่วไปยิง `POST /api/expenses/55/approve` ตรงๆ ผ่าน — ให้วาง Server-side Policy Middleware แบบ Deny by Default
- **มุมมองยุค Agentic AI:** **IDOR และ Mass Assignment คือช่องโหว่ Security ที่ AI เจนพลาดบ่อยที่สุด!** เพราะ AI ชอบเขียน `db.orders.findById(req.params.id)` แล้วคืนเลยโดยลืมผูก `req.user.id` หรือเอา `req.body` ยัดลง `update()` ทั้งก้อน
- **Rubric Checkpoints:**
  1. อธิบาย IDOR และความต่างระหว่างเช็ก AuthN กับเช็ก Ownership/AuthZ ได้ชัด
  2. อธิบายได้ว่าทำไมการซ่อนปุ่มหน้าบ้านหรือเปลี่ยนเป็น UUID อย่างเดียวไม่ถือเป็นการป้องกันที่แท้จริง
  3. อธิบายวิธีป้องกันฝั่ง Server (Deny by Default, Scoped Queries `AND owner_id = currentUser.id`, Policy Layer)
  4. อธิบาย **Mass Assignment** และป้องกันด้วยการ Allowlist ฟิลด์ขาเข้าด้วย Schema Validation เสมอ

---

## 5. `p10-ssrf-and-webhook-security` — SSRF และความปลอดภัยของ Webhook (HMAC Signature & Replay)
- **Short Title:** `SSRF & Webhooks` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** SSRF, Input Validation & Webhook Security (HMAC & Replay Protection)
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าให้ผู้ใช้ใส่ URL รูปโปรไฟล์แล้วเซิร์ฟเวอร์ไปดึงมาให้ มีความเสี่ยงอะไร?"* หรือ *"มั่นใจได้ยังไงว่า Webhook แจ้งโอนเงินเป็นของจริง?"* → คำตอบผิวๆ รับ URL มายิง `fetch()` ตรงๆ และรับ Webhook โดยเช็กแค่ JSON หน้าตาถูก
- **ภาพในหัวที่ต้องได้:**
  - **SSRF (Server-Side Request Forgery):** ถ้าเซิร์ฟเวอร์ยิง `fetch(userUrl)` ตามใจผู้ใช้ แฮกเกอร์ส่ง `http://127.0.0.1:6379` หรือ `http://169.254.169.254/latest/meta-data` (Cloud Metadata!) เพื่อหลอกให้เซิร์ฟเวอร์เราเจาะระบบภายในตัวเอง! → **วิธีกัน:** Allowlist โดเมน/โปรโตคอล, Resolve DNS แล้วบล็อก Private/Loopback IP, เช็กซ้ำทุก HTTP Redirect
  - **Webhook Security:** ตรวจ 3 ด่านทุกครั้ง: (1) ตรวจ **HMAC Signature** บน **Raw Request Body Bytes** ด้วย **Constant-Time Compare** (2) ตรวจ **Timestamp** กัน Replay Attack (เช่น เก่าเกิน 5 นาทีปฏิเสธ) (3) ทำให้ Idempotent กันยิงซ้ำ
- **Skill Map:** Prerequisites: `p04-http-evolution`, `p10-hashing-encryption-encoding` · Related: `p07-system-design-notification-feed`
- **ไอเดีย Bespoke Lab:** **SSRF Firewall & Webhook Verifier** — โหมด 1: ใส่ URL 4 แบบ (โดเมนปกติ, `localhost:5432`, Cloud Metadata IP, และ *URL ที่ 302 Redirect เข้า Private IP*) ดูเกราะป้องกัน SSRF ดักทีละชั้น โหมด 2: แก้ตัวเลขยอดเงินใน Webhook Payload แค่ 1 ตัวอักษร เห็น HMAC Signature เปลี่ยนทั้งแถวและโดนปฏิเสธทันที
- **ไอเดีย Branching Scenario:** Endpoint รับ Webhook จ่ายเงินเอา `JSON.stringify(req.body)` มาคำนวณ HMAC แล้วลายเซ็นไม่ตรงสักที มีคนเสนอให้ปิดการเช็กลายเซ็นไปก่อน — ให้แก้ด้วยการอ่าน Raw Body Bytes และห้ามปิดการตรวจเด็ดขาด
- **มุมมองยุค Agentic AI:** AI Agent ที่มี Tool `fetch_url` เสี่ยงโดน Prompt Injection หลอกให้เกิด **SSRF** สูงมาก การเข้าใจ SSRF ช่วยให้ออกแบบ Tool Sandbox ได้ปลอดภัย
- **Rubric Checkpoints:**
  1. อธิบายกลไก SSRF และอันตรายของ Internal Network / Cloud Metadata IP (`169.254.169.254`) ได้
  2. อธิบายวิธีป้องกัน SSRF (Allowlist, เช็ก Resolved IP บล็อก Private Ranges, ระวัง Redirect / DNS Rebinding)
  3. อธิบายการตรวจ Webhook ด้วย **HMAC บน Raw Body + Constant-Time Compare** และเช็ก Timestamp กัน Replay Attack
  4. ตรวจข้อมูลขาเข้าที่ขอบระบบทุกครั้งด้วย Strict Schema

---

## 6. `p10-secrets-and-supply-chain` — จัดการ Secrets, Key Rotation และความเสี่ยงจาก Dependencies
- **Short Title:** `Secrets & Supply Chain` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** Secret Management, Zero-Downtime Key Rotation & Supply Chain Hygiene
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าเผลอ Commit API Key ขึ้น Git ไปแล้ว แค่ลบใน Commit ถัดไปพอไหม?"* → คำตอบผิวๆ ตอบว่า *"ลบแล้ว Push ทับก็น่าจะหายแล้ว"* โดยลืมว่า **ประวัติ Git เก่ายังเก็บคีย์นั้นไว้ตลอดกาล** และบอตสแกน GitHub ดูดคีย์ไปใช้ในไม่กี่วินาที!
- **ภาพในหัวที่ต้องได้:**
  - **Secrets Hygiene:** ห้าม Hardcode คีย์ในโค้ดหรือ Commit `.env` ลง Git, อย่าใส่ Secret ใน Frontend Bundle (ทุกอย่างที่ส่งไปเบราว์เซอร์ถือเป็นของสาธารณะ), และถ้า Secret หลุดขึ้น Repo แล้ว **ถือว่าถูกขโมยไปแล้ว — ต้องสั่งยกเลิกคีย์เก่าแล้วหมุนออกคีย์ใหม่ทันที (Revoke & Rotate)** แค่ลบไฟล์หรือ Force Push ไม่พอ!
  - **Least Privilege & Zero-Downtime Key Rotation:** ให้สิทธิ์คีย์น้อยที่สุดที่จำเป็น และหมุนคีย์แบบ Dual-Key Overlap (รับได้ทั้งคีย์เก่าและใหม่ชั่วคราว → สลับ Client → ถอดคีย์เก่า) เพื่อไม่ให้เว็บดับ
  - **Supply Chain:** ล็อกเวอร์ชันด้วย Lockfile, ตรวจ Audit ช่องโหว่ และระวัง Typosquatting / **Slopsquatting** (ชื่อแพ็กเกจที่ AI ชอบหลอนขึ้นมาเองแล้วแฮกเกอร์แอบไปจดดักไว้!)
- **Skill Map:** Prerequisites: `p10-hashing-encryption-encoding` · Related: `p11-config-env-feature-flags`
- **ไอเดีย Bespoke Lab:** **Leaked Secret History & Zero-Downtime Key Rotation** — จำลองเผลอ Commit คีย์ขึ้น Git แล้วกดเปิด `git log -p` เห็นคีย์ยังอยู่ครบแม้ลบใน Commit ใหม่! ตามด้วยโหมด **Dual-Key Rotation** เทียบ *สลับคีย์ทีเดียว* (Request กลางอากาศพัง 401!) vs *Dual-Key Overlap Window* (0 errors!)
- **ไอเดีย Branching Scenario:** ตรวจพบ `PUBLIC_STRIPE_SECRET_KEY` หลุดไปใน Frontend Bundle บน Prod — ให้ไล่ลำดับรับมือ (ยกเลิกและหมุนคีย์ใหม่ทันที → เช็ก Audit Log → ย้ายไปหลังบ้าน → ใส่ Secret Scanner ใน Pre-commit/CI)
- **มุมมองยุค Agentic AI:** แพ็กเกจที่ AI หลอนชื่อขึ้นมาเอง (**Slopsquatting**) เป็นช่องทางโจมตี Supply Chain ยุคใหม่ ต้องเช็กชื่อแพ็กเกจและยอดดาวน์โหลดจริงก่อนติดตั้งเสมอ
- **Rubric Checkpoints:**
  1. อธิบายได้ว่าทำไมการลบ Secret ใน Commit ใหม่ไม่ช่วย และขั้นตอนแรกที่ต้องทำทันทีคือ **ยกเลิกคีย์เก่าแล้วหมุนออกคีย์ใหม่ (Revoke & Rotate)**
  2. แยก Public Config (ฝั่ง Client) กับ Private Secret (ฝั่ง Server เท่านั้น) ได้ขาด
  3. อธิบายหลัก **Least Privilege** และ **Zero-Downtime Key Rotation (Dual-Key Overlap)** ได้
  4. รู้จักความเสี่ยง Supply Chain (Lockfiles, Vulnerability Audits, Typosquatting / AI Slopsquatting)
