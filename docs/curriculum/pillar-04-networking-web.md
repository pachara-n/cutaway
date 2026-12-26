# Pillar 04 — Networking & The Web End-to-End (`networking-web`)

> **ทำไมเสานี้สำคัญ:** คำถามคลาสสิกที่สุดของการสัมภาษณ์สายเว็บคือ *"พิมพ์ URL แล้วกด Enter เกิดอะไรขึ้น?"* และในงานจริง บั๊กจำนวนมากไม่ได้พังในโค้ดเรา แต่มันติดที่ DNS, TLS, CORS, Cookie หรือ Timeout ระหว่างทาง ถ้าไล่เส้นทางเน็ตเวิร์กได้ครบทั้งเส้น คุณจะแก้ปัญหาได้ไวกว่าคนอื่นหลายเท่า

**จำนวนบท:** 7 บท (`v1 Core` 5 บท · `v2 Expansion` 2 บท) · **Layer:** Web & Storage Core · **สีประจำเสา:** Flow Blue (`flow`)

---

## 1. `p04-request-lifecycle-e2e` — พิมพ์ URL แล้วกด Enter เกิดอะไรขึ้นตั้งแต่ต้นจนหน้าเว็บขึ้น
- **Short Title:** `URL to Pixels Flow` · **Tier:** `v1` (Phase 1 ★) · **Lab Archetype:** B
- **English Title:** End-to-End Request Lifecycle (URL to Pixels)
- **กับดักตอนสัมภาษณ์:** โดนถามคำถามอมตะ *"พิมพ์ URL แล้วเกิดอะไรขึ้น?"* → คำตอบผิวๆ มักตอบแค่ *"เบราว์เซอร์ยิงไปเซิร์ฟเวอร์แล้วได้ HTML กลับมา"* ข้าม DNS, TCP, TLS, Reverse Proxy, Backend, DB และ Browser Rendering ไปหมด
- **ภาพในหัวที่ต้องได้:** การเปิดเว็บ 1 ครั้งคือการวิ่งผลัดข้าม 7 สถานี: (1) เช็ก Cache & ถาม **DNS** หา IP (2) จับมือเปิดท่อ **TCP** (3) ตกลงกุญแจเข้ารหัส **TLS** (4) ส่ง **HTTP Request** ผ่าน CDN/Reverse Proxy เข้า App Server (5) App Server คุย Cache/Database แล้วส่ง **HTTP Response** กลับ (6) เบราว์เซอร์แกะ HTML/CSS/JS แล้ววาดพิกเซลบนจอ — ถ้ารู้หน้าที่ของแต่ละสถานี เวลาเว็บพังเราจะชี้จุดได้ทันทีว่าติดตรงไหน
- **Skill Map:** Prerequisites: `[]` · Related: `p05-browser-rendering-pipeline`, `p08-systematic-bug-triage`, `p08-reading-stack-traces-waterfalls`
- **ไอเดีย Bespoke Lab:** **7-Station Forward Packet Cutaway (Phase 1 Flagship!)** — แผนภาพเส้นทาง Request 7 สถานี (`DNS → TCP → TLS → Edge/CDN → App → DB → Render`) กดสเต็ปทีละสถานีเห็นแพ็กเก็ตและข้อมูลจริงที่ส่งในแต่ละขั้น + **4 Fault Injectors** ("DNS ล่ม", "Cert หมดอายุ", "API คืน 502", "DB ช้า") ให้ดูอาการที่หน้าจอผู้ใช้และ Network Tab ต่างกันชัดเจน *(แยกบทบาทชัดเจนจาก `p08` ที่เป็นการสืบย้อนกลับแบบ Binary Search)*
- **ไอเดีย Branching Scenario:** ผู้ใช้แจ้งว่า *"เปิดเว็บไม่ขึ้น หมุนค้างแล้วขึ้นหน้า Error"* — ให้ไล่แยกอาการจาก Error Code (`ERR_NAME_NOT_RESOLVED` vs `ERR_CONNECTION_TIMED_OUT` vs `502 Bad Gateway`) เพื่อชี้ชั้นที่พังใน 10 วินาที
- **มุมมองยุค Agentic AI:** AI ช่วยเขียน Endpoint ให้ได้ แต่เวลา Deploy ขึ้นจริงแล้วเว็บเรียกหากันไม่เจอ (ติด DNS/TLS/Proxy/CORS) ต้องอาศัยความเข้าใจ Request Lifecycle ทั้งเส้นถึงจะสั่ง AI หรือแก้เองได้ตรงจุด
- **Rubric Checkpoints:**
  1. ไล่ลำดับสถานีหลักได้ครบไม่ข้ามขั้น (DNS → TCP → TLS → HTTP/Proxy → Server/DB → Browser Render)
  2. แยกอาการ Error ตามสถานีได้ (DNS fail vs TLS error vs 5xx จากเซิร์ฟเวอร์)
  3. บอกได้ว่า Cache ซ่อนอยู่ตรงไหนบ้างตลอดเส้นทาง (Browser, DNS, CDN, App Cache)
  4. เล่าภาพรวมก่อนแล้วค่อยเจาะลึกลงแต่ละสถานีตามที่คนสัมภาษณ์ถามต่อได้

---

## 2. `p04-tcp-vs-udp` — TCP 3-Way Handshake, Retransmission กับ UDP: ชัวร์ vs ไว
- **Short Title:** `TCP vs UDP` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** B
- **English Title:** Transport Layer: TCP Handshake, Reliability & UDP Trade-offs
- **กับดักตอนสัมภาษณ์:** โดนถาม *"TCP กับ UDP ต่างกันยังไง?"* → คำตอบผิวๆ ท่องแค่ *"TCP ช้าแต่ชัวร์ UDP เร็วแต่หายได้"* แต่เล่า 3-Way Handshake, การตรวจแพ็กเก็ตหาย/เรียงลำดับ และสาเหตุที่วิดีโอคอลหรือเกมเลือก UDP ไม่ออก
- **ภาพในหัวที่ต้องได้:** ข้อมูลในเน็ตถูกหั่นเป็นชิ้นเล็กๆ (**Packets**) ที่หล่นหายหรือถึงสลับลำดับได้ **TCP** แก้ด้วยการจับมือกันก่อน (`SYN → SYN-ACK → ACK` = 1 RTT), แปะเลขลำดับ, รอใบตอบรับ (`ACK`) และส่งซ้ำถ้าหาย แถมคุมความเร็วไม่ให้เน็ตตัน (Congestion Control) — แต่ถ้าชิ้นที่ 2 หาย ชิ้นที่ 3, 4, 5 ต้องยืนรอ (Head-of-Line Blocking) ส่วน **UDP** ยิงออกไปเลยไม่ต้องรอจับมือหรือส่งซ้ำ เหมาะกับงาน Real-time ที่เสียงเมื่อ 1 วินาทีก่อนไม่มีค่าแล้ว (และเป็นฐานของ QUIC / HTTP/3!)
- **Skill Map:** Prerequisites: `p04-request-lifecycle-e2e` · Related: `p11-container-networking-volumes`
- **ไอเดีย Bespoke Lab:** **Packet Loss Highway (TCP vs UDP)** — ส่ง 6 แพ็กเก็ตข้ามท่อเน็ตเวิร์กพร้อมปุ่ม **"ทำแพ็กเก็ต #2 หล่นกลางทาง"** — ฝั่ง TCP เห็นตัวรับหยุดรอ, ส่งซ้ำ, แล้วส่งต่อให้แอปครบเรียงสวย (แต่ Latency พุ่ง) ส่วนฝั่ง UDP เห็น #3–#6 ไหลผ่านไปต่อทันที (สะดุด 1 เฟรมแต่ไม่ดีเลย์ค้าง)
- **ไอเดีย Branching Scenario:** ออกแบบระบบแชทข้อความ vs ระบบคุยเสียง (Voice Call) — ให้เลือก Transport ที่เหมาะและอธิบายว่าทำไมการส่งเสียงซ้ำตอนแพ็กเก็ตหายถึงยิ่งทำให้คุยไม่รู้เรื่อง
- **มุมมองยุค Agentic AI:** การเข้าใจต้นทุน RTT ของ TCP Handshake ทำให้มองออกทันทีว่าทำไมการเปิด Connection ใหม่ทุก Request (ไม่ใช้ Keep-Alive / Connection Pool) ถึงช้ามากเวลาคุยข้ามทวีป
- **Rubric Checkpoints:**
  1. อธิบาย TCP 3-Way Handshake (`SYN`, `SYN-ACK`, `ACK`) และต้นทุน 1 RTT ได้
  2. อธิบายกลไกที่ทำให้ TCP ส่งข้อมูลถึงครบไม่ตกหล่น (Sequence Numbers, ACK, Retransmission, Flow/Congestion Control)
  3. อธิบายปัญหา Head-of-Line Blocking และเหตุผลที่ Streaming/Gaming เลือก UDP
  4. เชื่อมโยงได้ว่าการนำ Connection กลับมาใช้ซ้ำ (Keep-Alive / Pool) ช่วยประหยัดเวลา Handshake มหาศาล

---

## 3. `p04-tls-https-handshake` — HTTPS & TLS 1.3: คุยแบบเข้ารหัสได้ยังไงทั้งที่ไม่เคยเจอกัน
- **Short Title:** `HTTPS & TLS 1.3` · **Tier:** `v1` (Phase 2) · **Lab Archetype:** B
- **English Title:** HTTPS, TLS 1.3 Handshake (ECDHE), Forward Secrecy & CA Trust
- **กับดักตอนสัมภาษณ์:** โดนถาม *"HTTPS ทำงานยังไง?"* → คำตอบผิวๆ ตอบแค่ *"มันเข้ารหัสข้อมูล"* หรือเล่าแบบ TLS 1.2 เก่าว่าเอา Public Key มาเข้ารหัส Session Key ส่งกลับ ซึ่ง **TLS 1.3 ตัด RSA Key Transport ทิ้งไปแล้ว** เพราะขาด Forward Secrecy!
- **ภาพในหัวที่ต้องได้:** **TLS 1.3** แยก 3 หน้าที่ออกจากกันอย่างชัดเจนและจบภายใน **1-RTT หลังจบ TCP Handshake** (รวม 2-RTT เว้นแต่ใช้ QUIC หรือ 0-RTT):
  1. **ยืนยันตัวตน (Authentication):** เซิร์ฟเวอร์ส่งใบรับรอง Certificate ที่เซ็นรับรองตามสาย **CA (Chain of Trust)** และใช้ Private Key เซ็นรับรองข้อความ Handshake เพื่อพิสูจน์ว่าตัวจริง
  2. **สร้าง Session Key ร่วมกัน (Key Exchange ด้วย ECDHE):** ทั้งสองฝั่งใช้ **Ephemeral Diffie-Hellman (ECDHE)** สร้างกุญแจชั่วคราวแล้วคำนวณได้ Shared Session Key เหมือนกันโดย **ไม่เคยส่งกุญแจข้ามเน็ตเลย** — ต่อให้ Private Key ของเว็บหลุดในอนาคต แฮกเกอร์ที่เคยดักเก็บทราฟฟิกเก่าไว้ก็ถอดรหัสย้อนหลังไม่ได้ (**Perfect Forward Secrecy**)
  3. **ส่งข้อมูลจริง (Symmetric Encryption):** ใช้ Session Key ที่ได้มาเข้ารหัสข้อมูลจริงด้วย AES-GCM / ChaCha20 เพราะเร็วกว่า Asymmetric มหาศาล
- **Skill Map:** Prerequisites: `p04-tcp-vs-udp`, `p10-hashing-encryption-encoding` · Related: `p11-reverse-proxy-cdn-edge`
- **ไอเดีย Bespoke Lab:** **TLS 1.3 Handshake & Forward Secrecy Inspector** — แสดง 3 ฝ่าย (`Browser`, `Hacker ดักกลางทาง`, `Server`) กดสเต็ป TLS 1.3 เห็นการแลก ECDHE Key Share, การตรวจลายเซ็น CA Chain, การสลับไปใช้ Symmetric Session Key และปุ่มทดสอบ **"แฮกเกอร์ขโมย Private Key ของเซิร์ฟเวอร์ในอีก 1 ปีข้างหน้า!"** เทียบ RSA Key Transport เก่า (ทราฟฟิกเก่าแตกหมด!) vs TLS 1.3 ECDHE (ยังปลอดภัย!)
- **ไอเดีย Branching Scenario:** ลูกค้าเข้าเว็บไม่ได้ขึ้น `NET::ERR_CERT_DATE_INVALID` หรือแอปหลังบ้านฟ้อง SSL Verification Error ตอนต่อ API คู่ค้า — ให้เลือกลำดับแก้ที่ปลอดภัย (ห้ามปิดการตรวจ TLS ด้วย `rejectUnauthorized: false` บน Prod!)
- **มุมมองยุค Agentic AI:** เวลาติด SSL Error ในเครื่อง Dev AI ชอบแนะนำให้ปิดการตรวจ Certificate (`verify=False` / `NODE_TLS_REJECT_UNAUTHORIZED=0`) ซึ่งถ้าหลุดขึ้น Prod จะทำลายความปลอดภัยของ HTTPS ทั้งหมด
- **Rubric Checkpoints:**
  1. อธิบาย 3 บทบาทใน TLS 1.3 ได้แม่น: CA/Signature ยืนยันตัวตน + **ECDHE** แลก Session Key + Symmetric เข้ารหัสข้อมูลจริง
  2. อธิบาย **Perfect Forward Secrecy (PFS)** และเหตุผลที่ TLS 1.3 ตัด RSA Key Transport ทิ้ง
  3. ระบุจำนวน Round-trip ได้ถูกต้อง (TCP 1-RTT + TLS 1.3 1-RTT = 2-RTT ก่อนส่ง HTTP Request แรก)
  4. แยกความรับประกัน 3 ด้านของ HTTPS ได้ (Confidentiality, Integrity, Authentication)

---

## 4. `p04-http-evolution` — HTTP/1.1 → HTTP/2 → HTTP/3: แก้คอขวด Head-of-Line ยังไง
- **Short Title:** `HTTP/1.1 to HTTP/3` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** HTTP Semantics & Evolution (HTTP/1.1, HTTP/2, HTTP/3)
- **กับดักตอนสัมภาษณ์:** โดนถาม *"HTTP/2 ดีกว่า HTTP/1.1 ยังไง แล้วทำไมต้องมี HTTP/3?"* → คำตอบผิวๆ ตอบแค่ *"ส่งพร้อมกันได้"* แต่ไม่รู้ว่าทำไม HTTP/2 ยังติดคอขวดที่ชั้น TCP จน HTTP/3 ต้องย้ายไปสร้างบน UDP (QUIC) และมักจำพลาดเรื่องความ Idempotent ของ `PATCH`
- **ภาพในหัวที่ต้องได้:** HTTP เป็นโปรโตคอล Stateless ที่มี Method (`GET/HEAD` = Safe & Idempotent, `PUT/DELETE` = Idempotent, `POST` = ไม่ Idempotent, **`PATCH` = ไม่การันตี Idempotent ขึ้นกับ payload**) และ Status Code ชัดเจน:
  - **HTTP/1.1:** 1 ท่อ TCP ส่งทีละคำขอ (ต้องเปิด 6 ท่อขนานกันเพื่อหลบคิว)
  - **HTTP/2:** ใช้ท่อ TCP เดียวหั่นคำขอเป็นเฟรมสลับวิ่งพร้อมกัน (**Multiplexing**) + บีบอัด Header — แต่ถ้าแพ็กเก็ต TCP หล่น 1 ชิ้น ทุก Stream ในท่อนั้นยังต้องหยุดรอพร้อมกัน (TCP Head-of-Line Blocking)
  - **HTTP/3 (QUIC บน UDP):** แยก Stream อิสระถึงระดับ Transport + รวม Transport/TLS Handshake ไวขึ้น + สลับ Wi-Fi ↔ 5G ได้โดย Connection ไม่หลุด!
- **Skill Map:** Prerequisites: `p04-tcp-vs-udp`, `p04-tls-https-handshake` · Related: `p05-rendering-modes-hydration`, `p07-api-design-idempotency`, `p12-agent-loop-tool-calling-mcp`
- **ไอเดีย Bespoke Lab:** **3-Lane HTTP Pipe Comparator** — โหลดไฟล์ 6 ชิ้นผ่าน 3 ท่อคู่ขนาน (`HTTP/1.1`, `HTTP/2`, `HTTP/3`) พร้อมปุ่ม **"จำลองเน็ตมือถือ 3% Packet Loss"** เห็นชัดว่าพอมี Packet Loss ท่อ HTTP/2 ค้างทั้งแผงในขณะที่ HTTP/3 ไหลต่อได้
- **ไอเดีย Branching Scenario:** ทีมกำลังเลือก HTTP Method และ Status Code ให้ API ชุดใหม่ — ให้แยก `PUT` vs `PATCH` (เคส `$inc` vs set ค่าตรง) และเลือก Status Code (`200/201/204/400/401/403/404/409/429/502/503`) ให้ตรงความหมาย
- **มุมมองยุค Agentic AI:** AI ชอบส่ง `HTTP 200 OK` กลับมาพร้อม `{ "success": false, "error": "Unauthorized" }` ซึ่งทำลายกลไกมาตรฐานของ HTTP Caching, Retry, Monitoring และ DevTools
- **Rubric Checkpoints:**
  1. แยก Safe vs Idempotent Methods (รวมข้อควรระวังของ `PATCH`) และกลุ่ม Status Code 2xx/3xx/4xx/5xx ได้
  2. เล่าวิวัฒนาการ HTTP/1.1 → HTTP/2 (Multiplexing บน 1 TCP) → HTTP/3 (QUIC บน UDP แก้ TCP HoL Blocking) ได้ชัด
  3. อธิบายเหตุผลที่ HTTP/3 เด่นเป็นพิเศษบนเน็ตมือถือ (Packet Loss + Connection Migration)
  4. เข้าใจว่าทำไมเทคนิคเก่าอย่าง Domain Sharding ในยุค HTTP/1.1 จึงไม่จำเป็นแล้วใน HTTP/2+

---

## 5. `p04-cors-cookies-sessions-tokens` — CORS, Cookies และกลไกจำตัวตนบนเบราว์เซอร์
- **Short Title:** `CORS & Cookies` · **Tier:** `v1` (Phase 3) · **Lab Archetype:** B
- **English Title:** Browser Origin Model: Same-Origin Policy, CORS & Cookie Attributes
- **กับดักตอนสัมภาษณ์:** โดนถาม *"CORS error เกิดจากอะไร และ CORS ช่วยกัน CSRF ได้ไหม?"* → คำตอบผิวๆ คิดว่า CORS เป็นบั๊กที่แก้ด้วย `Access-Control-Allow-Origin: *` และเข้าใจผิดว่า **CORS บล็อกไม่ให้ Request ยิงไปถึงเซิร์ฟเวอร์เสมอ**
- **ภาพในหัวที่ต้องได้:** *(บทนี้เป็นเจ้าของหลักเรื่องกลไกเบราว์เซอร์ SOP/CORS/Cookie ส่วน Session vs JWT ลึกๆ อยู่ที่ `p07-authn-authz-oauth-jwt` และ XSS/CSRF อยู่ที่ `p10-xss-and-csrf`)*
  - **Same-Origin Policy & CORS:** เป็นยามของเบราว์เซอร์ (Postman ไม่มี!) จุดตายที่หลายคนพลาดคือ **Simple Request (เช่น `POST` form/text) ถูกเบราว์เซอร์ยิงไปรันบนเซิร์ฟเวอร์จริงแล้ว!** CORS แค่บล็อกไม่ให้ JS ฝั่งเว็บโจร "อ่านคำตอบ" เท่านั้น — นี่คือเหตุผลที่ **CORS ไม่ได้ป้องกัน CSRF สำหรับ Simple Requests** ส่วนคำขอที่ซับซ้อนกว่า (เช่น `PUT`, `Content-Type: application/json`, Custom Header) เบราว์เซอร์จะส่ง **`OPTIONS Preflight`** ไปถามเซิร์ฟเวอร์ก่อนยิงจริง
  - **Cookie Attributes:** `HttpOnly` (กัน JS อ่าน), `Secure` (ส่งเฉพาะ HTTPS), `SameSite=Lax/Strict/None` (คุมการแนบ Cookie ข้าม Site — โน้ตว่า `Lax` เช็กแค่ระดับ Site ไม่ใช่ Origin!)
- **Skill Map:** Prerequisites: `p04-http-evolution` · Related: `p07-authn-authz-oauth-jwt`, `p10-xss-and-csrf`
- **ไอเดีย Bespoke Lab:** **CORS Gatekeeper & Simple vs Preflight X-Ray** — จำลอง `app.example.com` ยิงไป `api.example.com` สลับระหว่าง `Simple POST` (เห็น Server รันแก้ไข DB สำเร็จไปแล้วแต่ Browser ขึ้นแดงตอนอ่าน Response!) กับ `JSON PUT` (เห็น `OPTIONS Preflight` ดักไว้ก่อนถึง Server!) + สลับ `credentials: include` กับ `*` เพื่อเห็นกฎห้ามใช้คู่กัน และลองสลับ Cookie Flags
- **ไอเดีย Branching Scenario:** เพื่อนทักมา *"ยิงล็อกอินใน Postman ผ่าน แต่ยิงจากหน้าเว็บติด CORS พอใส่ `Allow-Origin: *` กลับพังเรื่อง credentials!"* — ให้ตั้งค่า Explicit Origin + `Allow-Credentials: true` + `Vary: Origin` ให้ถูกต้อง
- **มุมมองยุค Agentic AI:** AI ชอบเปิด `origin: "*"` คู่กับ `credentials: true` (ผิดสเปกเบราว์เซอร์) หรือแนะนำให้เก็บ Token ใน `localStorage` แบบไม่เตือนเรื่อง XSS
- **Rubric Checkpoints:**
  1. อธิบาย Same-Origin Policy (Protocol + Host + Port) และเหตุผลที่ Postman ไม่ติด CORS แต่เบราว์เซอร์ติด
  2. แยก **Simple Request** (ยิงถึง Server จริงแล้ว บล็อกแค่อ่าน Response → ไม่กัน CSRF) กับ **Preflight (`OPTIONS`)** ได้เป๊ะ
  3. อธิบายเหตุผลที่ `Access-Control-Allow-Origin: *` ใช้คู่กับ `Allow-Credentials: true` ไม่ได้ (และต้องใส่ `Vary: Origin` เมื่อตอบ Dynamic Origin)
  4. อธิบายหน้าที่ของ `HttpOnly`, `Secure` และ `SameSite` บน Cookie ได้ถูกต้อง

---

## 6. `p04-dns-resolution` — DNS หา IP ของเว็บเจอได้ยังไง และทำไมย้ายเครื่องต้องลด TTL
- **Short Title:** `DNS & TTL Cache` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** B
- **English Title:** DNS Resolution Hierarchy, Record Types & TTL Caching
- **กับดักตอนสัมภาษณ์:** โดนถาม *"DNS ทำงานยังไง และทำไมย้ายเซิร์ฟเวอร์แล้วบางคนยังเข้าเครื่องเก่าอยู่?"* → คำตอบผิวๆ ตอบแค่ *"แปลงชื่อเว็บเป็น IP"* แต่อธิบายลำดับถามต่อ (Root → TLD → Authoritative) และแผนลด TTL ล่วงหน้าไม่ออก
- **ภาพในหัวที่ต้องได้:** DNS คือสมุดโทรศัพท์แบบลำดับชั้นที่พึ่ง **Cache หลายชั้น**: เครื่องเราเช็ก Browser/OS ก่อน → ถาม **Recursive Resolver** (`1.1.1.1` / ISP) → ถ้าไม่มีแคชมันจะไล่ถาม **Root → TLD (`.com`, `.app`) → Authoritative Nameserver** ของโดเมนนั้น แล้วจำคำตอบไว้ตามอายุ **TTL** — ดังนั้นก่อนย้ายเซิร์ฟเวอร์ต้องลด TTL ล่วงหน้า (เช่น จาก 24 ชม. เหลือ 60 วิ) ตั้งแต่ก่อนวันย้ายเพื่อให้แคชเก่าหมดอายุทัน!
- **Skill Map:** Prerequisites: `p04-request-lifecycle-e2e` · Related: `p11-reverse-proxy-cdn-edge`
- **ไอเดีย Bespoke Lab:** **DNS Lookup Relay & TTL Migration Lab** — พิมพ์ชื่อโดเมนดูแพ็กเก็ตวิ่งถาม `Browser → OS → Resolver → Root → TLD → Authoritative` พร้อมนาฬิกานับถอยหลัง TTL ลองกด **"ย้าย IP เซิร์ฟเวอร์"** ตอน TTL 3600s vs ลด TTL ล่วงหน้า 60s ดูผู้ใช้ 2 โซนเข้าเครื่องเก่าหรือเครื่องใหม่
- **ไอเดีย Branching Scenario:** ทีมกำลังย้ายโดเมนหลักคืนวันศุกร์โดย `A Record` ตั้ง TTL ไว้ 24 ชม. — ให้วางแผนลด TTL ล่วงหน้าอย่างน้อย 24 ชม. และเปิดทั้งเครื่องเก่า-ใหม่รับมือช่วงรอยต่อ
- **มุมมองยุค Agentic AI:** เวลาตั้งค่าโดเมนหรือ Email/Webhook คนมักก๊อปปี้ Record ที่ AI แนะนำไปวางโดยไม่เข้าใจความต่างของ `A`, `AAAA`, `CNAME`, `MX`, `TXT` และกฎห้ามวาง `CNAME` ชน Record อื่นที่ Root Domain
- **Rubric Checkpoints:**
  1. ไล่ลำดับการค้นหาได้ (Local Cache → Recursive Resolver → Root → TLD → Authoritative)
  2. แยก Record ที่ใช้บ่อย (`A/AAAA`, `CNAME`, `MX`, `TXT`) ได้
  3. อธิบายบทบาทของ TTL และแผนลด TTL ล่วงหน้าก่อนย้ายเซิร์ฟเวอร์ได้
  4. เข้าใจว่า DNS ส่วนใหญ่วิ่งบน UDP เพื่อความเร็ว (และใช้ TCP เมื่อคำตอบใหญ่หรือใช้ DoH/DoT)

---

## 7. `p04-rest-websocket-sse-grpc` — REST, WebSocket, SSE และ gRPC: เลือกท่าสื่อสารให้ตรงงาน
- **Short Title:** `REST, WS, SSE & gRPC` · **Tier:** `v2` (Phase 5) · **Lab Archetype:** B
- **English Title:** Communication Protocols: REST, WebSocket, SSE & gRPC
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำระบบแจ้งเตือนหรือสตรีมข้อความ AI ใช้ Polling, SSE หรือ WebSocket ดี?"* → คำตอบผิวๆ เหมาตอบ *"WebSocket หมดเลย"* โดยไม่คิดเรื่อง Stateful Connection ข้ามหลายเครื่องและไม่รู้จัก SSE ที่เรียบง่ายกว่ามากสำหรับข้อมูลไหลทางเดียว
- **ภาพในหัวที่ต้องได้:** เลือกให้ตรงทิศทางข้อมูล:
  - **REST:** Request-Response, Stateless, Cache ง่าย เหมาะกับ CRUD และ Public API
  - **SSE (Server-Sent Events):** วิ่งบน HTTP ธรรมดา ไหลทางเดียว `Server → Client` มี Reconnect ในตัว เหมาะสุดๆ กับ Live Feed, Notification และ **AI Token Streaming**
  - **WebSocket:** ท่อสองทางเต็มรูปแบบ (`Full-Duplex`) Overhead ต่ำ เหมาะกับแชทโต้ตอบไว/เกม/Co-editing แต่เซิร์ฟเวอร์กลายเป็น Stateful (ขยายหลายเครื่องต้องมี Redis Pub/Sub ช่วยกระจาย)
  - **gRPC:** วิ่งบน HTTP/2 + Binary Protobuf สัญญาเป๊ะ เร็วมาก เหมาะกับ Service คุยกันภายใน
- **Skill Map:** Prerequisites: `p04-http-evolution` · Related: `p07-load-balancing-scaling`, `p12-agent-loop-tool-calling-mcp`
- **ไอเดีย Bespoke Lab:** **4-Protocol Traffic Simulator** — จำลอง 4 งานจริง (แชทกลุ่ม, สตรีมข้อความ AI, อัปเดตสินค้า, Service คุยกันภายใน) สลับโปรโตคอลเทียบ Header Overhead, ทิศทางข้อมูล และภาระ Stateful Connection เมื่อขยายเป็น 3 เซิร์ฟเวอร์
- **ไอเดีย Branching Scenario:** ทีมกำลังทำฟีเจอร์สตรีมคำตอบ AI ทีละคำ + แจ้งเตือนสถานะออเดอร์ — ให้เทียบ Polling, SSE และ WebSocket เพื่อเลือกตัวที่ดูแลง่ายสุดใน Production
- **มุมมองยุค Agentic AI:** แอปยุค AI มี Streaming แทบทุกตัว การเข้าใจ SSE vs WebSocket (รวมถึงการจัดการ Cancel Stream และ Reconnect) จึงถูกถามบ่อยขึ้นมาก
- **Rubric Checkpoints:**
  1. เทียบทิศทางข้อมูลและ Overhead ของ REST/Polling, SSE, WebSocket และ gRPC ได้
  2. อธิบายเหตุผลที่ SSE เหมาะกับ Server-to-Client Streaming (Notification, AI Stream) มากกว่า WebSocket
  3. อธิบายความท้าทายของ WebSocket เมื่อมี App Server หลายเครื่อง (Stateful Connection ต้องใช้ Pub/Sub เชื่อม)
  4. เลือกโปรโตคอลให้ตรงโจทย์พร้อมอธิบาย Trade-off ได้ชัดเจน
