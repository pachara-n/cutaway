# Pillar 11 — Linux, Containers & Delivery (`linux-containers-delivery`)

> **ทำไมเสานี้สำคัญ:** โค้ดไม่ได้อยู่แค่ในเครื่องเรา สุดท้ายมันต้องไปรันใน Linux Container หลัง Reverse Proxy และผ่าน CI/CD ขึ้น Production ถ้าเข้าใจ Process/Signals, การเช็กสุขภาพเครื่องใน Terminal, Docker Layers, Reverse Proxy และ Zero-Downtime Deployment คุณจะคุยกับ DevOps รู้เรื่องและไม่แพนิกเวลาต้องเปิดดูเครื่องจริง

**จำนวนบท:** 7 บท (`v1 Core` 3 บท · `v2 Expansion` 4 บท) · **Layer:** Delivery & AI · **สีประจำเสา:** Trade-off Amber (`warn`)

---

## 1. `p11-linux-processes-signals-ports` — Linux พื้นฐาน: Processes, SIGTERM/SIGKILL และ Ports
- **Short Title:** `Linux & Signals` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** Linux Essentials: Processes, Signals, Ports, Permissions & Graceful Shutdown
- **กับดักตอนสัมภาษณ์:** โดนถาม *"เวลา Deploy เวอร์ชันใหม่ ระบบปิดแอปตัวเก่าแบบไม่ตัดสายลูกค้ากลางคันได้ยังไง?"* หรือ *"ทำไมรันใน Container แล้วขึ้น `EADDRINUSE` หรือเรียกจากข้างนอกไม่ได้?"* → คำตอบผิวๆ ไม่รู้จักความต่างของ **`SIGTERM`** กับ **`SIGKILL`**, ไม่รู้จัก `0.0.0.0` vs `127.0.0.1` และมักเข้าใจผิดว่า Exit Code `137` แปลว่า OOM เสมอไป
- **ภาพในหัวที่ต้องได้:**
  - **Signals & Graceful Shutdown:** ก่อนปิดเครื่อง/Container ระบบจะส่ง **`SIGTERM`** เตือนก่อนเพื่อให้แอปทำ **Graceful Shutdown** (ปิดรับ Request ใหม่ → รอ Request ที่ค้างอยู่จบ → ปิด DB Pool → ออกสวยๆ) ถ้าดื้อไม่ยอมปิดเกินเวลา (เช่น 30 วิ) OS ถึงยิง **`SIGKILL` (`kill -9`)** ตัดไฟทันที — **Exit Code `137` คือ `128 + 9 (SIGKILL)`** ซึ่งอาจเกิดจาก **OOM Killer** หรือจาก `docker stop` หมดเวลาก็ได้ ต้องเช็ก `dmesg` / `OOMKilled: true` เพื่อยืนยัน!
  - **Ports & Binding:** 1 Port บน 1 Interface มีเจ้าของได้แค่ Process เดียว (`EADDRINUSE`) และ `127.0.0.1` (เข้าได้เฉพาะในเครื่อง/Container นั้น) ต่างจาก `0.0.0.0` (เปิดรับการเชื่อมต่อจากภายนอกได้)
  - **Permissions & Non-Root:** รันแอปด้วย User ธรรมดา ไม่ใช้ `root` ตามหลัก Least Privilege
- **Skill Map:** Prerequisites: `p01-process-vs-thread` · Related: `p01-garbage-collection`, `p08-incident-response-mitigation`
- **ไอเดีย Bespoke Lab:** **Graceful Shutdown vs `SIGKILL` Cutaway** — แอปกำลังรัน 3 Requests จ่ายเงิน กดส่ง **`SIGKILL`** เห็นสายหลุดขึ้น `502` และข้อมูลค้างกลางอากาศ เทียบกับส่ง **`SIGTERM` + Graceful Shutdown** เห็นประตูหน้าร้านปิดรับคนใหม่ ปล่อย 3 คนข้างในจ่ายจบ ปิด DB Pool แล้วค่อยดับอย่างนุ่มนวล!
- **ไอเดีย Branching Scenario:** รันแอปใน Docker แล้วเรียกจากข้างนอกไม่ได้ทั้งที่ Log บอก `Listening on port 3000` — ให้วิเคราะห์ความต่างของ `127.0.0.1:3000` vs `0.0.0.0:3000` และเช็ก Port Binding
- **มุมมองยุค Agentic AI:** แอปเซิร์ฟเวอร์ที่ AI เจนให้เกือบทั้งหมด **ไม่เขียน `SIGTERM` Graceful Shutdown** และมักเผลอผูกพอร์ตไว้แค่ `localhost` ทำให้ Deploy ขึ้น Container แล้วเข้าไม่ได้หรือลูกค้าโดนตัดสายทุกครั้งที่ Deploy
- **Rubric Checkpoints:**
  1. แยก `SIGTERM` (ดักจับเพื่อปิดอย่างสุภาพได้) กับ `SIGKILL` (ตัดไฟทันที ดักไม่ได้) และเล่าลำดับ Graceful Shutdown ได้ครบ
  2. แยก `127.0.0.1` (Loopback) กับ `0.0.0.0` (All Interfaces) และอาการ `EADDRINUSE` ได้
  3. อธิบายสิทธิ์ไฟล์ Linux (`user/group/other`, `rwx`) และเหตุผลที่ไม่รันแอปเป็น `root`
  4. อธิบายความหมายของ Exit Code `137` (`128 + 9`, SIGKILL — อาจเป็น OOM หรือ Stop Timeout ต้องเช็ก `OOMKilled`/`dmesg` ยืนยัน)

---

## 2. `p11-vm-vs-containers-docker` — VM กับ Container ต่างกันยังไง และ Docker Image Layers
- **Short Title:** `Docker & Layers` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** A
- **English Title:** Virtualization vs Containers, Docker Layers & Multi-Stage Builds
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Docker Container ต่างจาก VM ยังไง? แล้วทำไมแก้โค้ด 1 บรรทัด Dockerfile ถึง Build ใหม่หมดทุกครั้ง?"* → คำตอบผิวๆ ตอบแค่ *"Container เบากว่า VM"* แต่ไม่รู้ว่ามัน **แชร์ Host Linux Kernel** ผ่าน Namespaces/cgroups และไม่เข้าใจ **Layer Cache** กับ **Multi-Stage Build**
- **ภาพในหัวที่ต้องได้:**
  - **VM:** จำลองเครื่องทั้งเครื่องพร้อม **Guest OS Kernel แยกทุกตัว** → แยกขาดสูงแต่หนักและบูตช้า
  - **Container:** จริงๆ คือ **Linux Process ธรรมดา** ที่ถูกขังกรงบน Kernel เดียวกันด้วย **Namespaces** (แยก PID, Network, Filesystem) + **cgroups** (จำกัด CPU/RAM) → บูตในเสี้ยววินาที *(โน้ต: บน macOS และ Windows, Docker Desktop รัน Linux VM น้ำหนักเบาซ่อนอยู่ข้างใต้ 1 ชั้นก่อนรัน Container!)*
  - **Image Layers & Build Cache:** ทุกคำสั่งใน `Dockerfile` คือ 1 ชั้น (Read-Only Layer) ถ้าวาง `COPY . .` ไว้ก่อนลงแพ็กเกจ แก้โค้ด 1 บรรทัด Cache ชั้นลงแพ็กเกจพังหมด! ต้องก๊อปปี้ `lockfile` ลงแพ็กเกจก่อนค่อย `COPY . .`, ใช้ `.dockerignore`, และใช้ **Multi-Stage Build** ตัดเครื่องมือ Build ทิ้งให้ Image เล็กและปลอดภัย
- **Skill Map:** Prerequisites: `p01-process-vs-thread`, `p11-linux-processes-signals-ports` · Related: `[]`
- **ไอเดีย Bespoke Lab:** **Dockerfile Layer Cake & Cache Invalidation Lab** — ซ้อนชั้น Image เป็นเค้กสีๆ ลากสลับลำดับ `COPY lockfile` / `RUN install` / `COPY src` แล้วกด **"แก้โค้ด 1 บรรทัดแล้ว Rebuild"** เห็นชั้นที่ Cache Hit สีเขียว vs ชั้นที่ Rebuild ใหม่สีส้มพร้อมเวลาลดจาก `90s → 3s` + เทียบขนาด Image Single-Stage vs Multi-Stage!
- **ไอเดีย Branching Scenario:** CI ใช้เวลา Build Docker Image รอบละ 8 นาทีและ Image ใหญ่ 1.4 GB — ให้แก้ลำดับ Layer Cache, เติม `.dockerignore` (กันก๊อปปี้ `node_modules`/`.git`), และเปลี่ยนเป็น Multi-Stage Build
- **มุมมองยุค Agentic AI:** Dockerfile ที่ AI เจนให้เร็วๆ มักลืม `.dockerignore`, รันเป็น `root`, ไม่ทำ Multi-Stage และใช้ tag `:latest` ที่วันดีคืนดี Build พังเอง
- **Rubric Checkpoints:**
  1. เทียบ VM (Guest OS แยก + Hypervisor) กับ Container (แชร์ Host Linux Kernel + Namespaces + cgroups — พร้อมโน้ต macOS/Windows ใช้ Linux VM ข้างใต้) ได้ชัด
  2. แยก Image (พิมพ์เขียว Read-Only) กับ Container (อินสแตนซ์ที่รัน + Writable Layer) ได้
  3. อธิบาย Layer Caching และกฎเรียงคำสั่ง Dockerfile (ของที่เปลี่ยนบ่อยไว้ล่างสุด)
  4. อธิบายประโยชน์ของ Multi-Stage Build, `.dockerignore`, Pinned Base Image และ Non-Root User

---

## 3. `p11-cicd-and-release-strategies` — CI/CD และ Zero-Downtime Deploy (Rolling, Blue-Green, Canary)
- **Short Title:** `CI/CD & Releases` · **Tier:** `v1` (Phase 4) · **Lab Archetype:** B
- **English Title:** CI/CD Pipelines & Zero-Downtime Deployment Strategies
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Rolling, Blue-Green กับ Canary ต่างกันยังไง? ปล่อยโค้ดยังไงไม่ให้เว็บดับ?"* → คำตอบผิวๆ จำชื่อได้ลางๆ แต่แยก Trade-off ไม่ออกและลืมเรื่องความเข้ากันได้ระหว่างโค้ดเก่ากับ DB Schema ช่วงรอยต่อ
- **ภาพในหัวที่ต้องได้:**
  - **CI:** ทุก PR/Merge รันอัตโนมัติ `Lint → Type Check → Tests → Security Scan → Build Immutable Artifact` (**Build ครั้งเดียวเอา Artifact เดิมไป Deploy ตั้งแต่ Staging ยัน Prod**)
  - **3 ท่า Zero-Downtime Deployment:**
    - **Rolling Update:** สลับเครื่องทีละตัว (ประหยัดเครื่องสุด แต่ช่วงกลางมี v1 กับ v2 รันพร้อมกัน → API และ DB Schema ต้องเข้ากันได้สองเวอร์ชัน!)
    - **Blue-Green:** ตั้งชุดใหม่คู่ขนานทั้งชุด เทสชัวร์แล้วสลับ Load Balancer ปุ๊บเดียว (Rollback ไวใน 1 วิ แต่เปลืองเครื่อง 2 เท่าช่วงปล่อย)
    - **Canary Release:** ปล่อยทราฟฟิกแค่ 5% → 25% → 100% พร้อมจับตากราฟ Error/Latency ถ้าพังกระทบแค่ส่วนน้อย
- **Skill Map:** Prerequisites: `p09-testing-strategy-pyramid`, `p11-vm-vs-containers-docker` · Related: `p06-zero-downtime-migrations`, `p08-incident-response-mitigation`, `p12-deterministic-guardrails`
- **ไอเดีย Bespoke Lab:** **Deployment Control Tower (Rolling vs Blue-Green vs Canary)** — ชุดเซิร์ฟเวอร์ 4 เครื่องรับทราฟฟิกสด กดปล่อย `v2` (มีปุ่มแกล้ง *"ซ่อนบั๊ก 500 ไว้ใน v2"*) เทียบทั้ง 3 ท่าดูจำนวนผู้ใช้ที่โดนผลกระทบ, จำนวนเครื่องที่ใช้ และความเร็วในการ Rollback กลับ `v1`!
- **ไอเดีย Branching Scenario:** ทีมจะปล่อยระบบคิดเงินเวอร์ชันใหม่ที่เสี่ยงสูงและอยากเทสกับลูกค้าจริงเพียงกลุ่มเล็กก่อน — ให้เลือก Canary Release คู่กับ Automated Rollback Trigger บน Error Rate
- **มุมมองยุค Agentic AI:** ในยุคที่ใช้ AI ปั่นโค้ดเร็วขึ้นมาก CI Pipeline ที่เข้มแข็ง + Canary + Rollback ไว คือระบบเบรกที่ทำให้ความเร็วไม่กลายเป็นการชนกำแพง
- **Rubric Checkpoints:**
  1. แยก CI กับ CD (Continuous Delivery vs Continuous Deployment) และหลัก "Build Once, Deploy Everywhere" ได้
  2. เทียบ Rolling, Blue-Green และ Canary ในแง่ Blast Radius, ต้นทุนเครื่อง และความเร็วในการ Rollback ได้
  3. อธิบายเงื่อนไขสำคัญของ Zero-Downtime (Graceful Shutdown + Health Checks + Backward-Compatible Schema/API)
  4. อธิบายเหตุผลที่ไม่ควรเข้าไปแก้โค้ดตรงๆ บนเครื่อง Production ด้วยมือ (Configuration Drift)

---

## 4. `p11-pipes-logs-shell-diagnostics` — อ่าน Log และเช็กสุขภาพเซิร์ฟเวอร์ด้วย Unix Pipes
- **Short Title:** `Shell Diagnostics` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** C
- **English Title:** Shell Diagnostics: Streams, Unix Pipes & Server Health Triage
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ถ้าเซิร์ฟเวอร์เขียน Log ไม่ได้หรือ API ช้าแล้วมีแค่ Terminal จะเช็กสุขภาพเครื่องยังไง?"* → คำตอบผิวๆ นึกออกแค่ `ls` กับ `cd` ไม่รู้วิธีเช็ก Disk (`df -h`), RAM (`free`), Process (`ps/top`), Port (`ss/lsof`) หรือกรอง Log แสนบรรทัดด้วย Pipe
- **ภาพในหัวที่ต้องได้:** Linux ต่อเครื่องมือเล็กๆ เข้าด้วยกันผ่าน **Unix Pipes (`|`)**: แอปยุคใหม่พ่น Log ออก `stdout`/`stderr` (ให้ระบบกลางจัดการหมุนไฟล์ไม่ให้ดิสก์เต็ม) แล้วเวลาเกิดเหตุบนเครื่อง เราเช็กสุขภาพ 4 ทิศ (**USE Method**): ดิสก์เต็มหรือ Inode เต็ม (`df -h`, `df -i`), แรม/CPU (`free`, `top`), พอร์ตและเน็ตเวิร์ก (`ss`, `curl -v`), และต่อท่อกรอง Log หา `500` หรือ IP ที่ยิงถล่มด้วย `grep | awk | sort | uniq -c`
- **Skill Map:** Prerequisites: `p11-linux-processes-signals-ports`, `p08-three-pillars-observability` · Related: `[]`
- **ไอเดีย Bespoke Lab:** **Preset Command-Chip Pipeline Builder** — ไม่ต้องเขียน bash parser ทั้งตัว แต่ให้ผู้ใช้ลาก/คลิกต่อบล็อกคำสั่งจริง (`cat access.log` → `grep "500"` → `awk IP` → `sort` → `uniq -c`) รันกรองชุดข้อมูล Log จริง 200 บรรทัดทีละขั้นเห็นผลลัพธ์หดลงจนเจอ IP ตัวการ! พร้อมแผงปุ่มตรวจสุขภาพเครื่อง (`df -h`, `df -i`, `free -m`, `ss -tulpn`, `curl -I`) ที่จำลองเคสดิสก์/Inode เต็มจริง
- **ไอเดีย Branching Scenario:** Database หยุดเขียนขึ้น `No space left on device` ทั้งที่ไฟล์ข้อมูลมีแค่ 40% ของดิสก์ — ให้ไล่เช็กทั้ง Disk Space (`df -h`), โฟลเดอร์ Log บวม (`du -sh`) และ Inode เต็ม (`df -i`)
- **มุมมองยุค Agentic AI:** เข้าใจ `stdout/stderr` และ Unix Pipes ทำให้คุณอ่านคำสั่ง Shell ที่ AI เสนอออกทันทีว่าปลอดภัย (Read-only diagnostic) หรืออันตราย (กำลังจะลบไฟล์/ฆ่า Process ผิดตัว)
- **Rubric Checkpoints:**
  1. แยก `stdin`, `stdout` และ `stderr` และอธิบายเหตุผลที่แอปใน Container ส่ง Log ออก `stdout/stderr` ได้
  2. รู้ชุดตรวจสุขภาพเครื่อง 4 ด้าน (CPU, RAM/Swap, Disk Space/Inodes, Listening Ports & Network)
  3. ใช้แนวคิด Unix Pipes (`|`) กรองและสรุป Log ขนาดใหญ่ได้คล่อง
  4. ใช้ `curl -v` เช็ก DNS/TLS/HTTP Headers/Status จากฝั่งเซิร์ฟเวอร์เพื่อแยกปัญหา Network ออกจาก Browser ได้

---

## 5. `p11-container-networking-volumes` — Container Networking, Port Mapping และ Volumes
- **Short Title:** `Container Net & Vol.` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** Container Networking, Internal DNS & Persistent Volumes
- **กับดักตอนสัมภาษณ์:** โดนถาม *"ทำไมแอปใน Container ต่อ `localhost:5432` แล้วหา Database Container อีกตัวไม่เจอ? แล้วทำไมข้อมูลหายหมดตอนสร้าง Container ใหม่?"* → คำตอบผิวๆ งงว่า `localhost` ใน Container หมายถึงตัวมันเองไม่ใช่เครื่องโฮสต์ และลืมว่า Writable Layer เป็นของชั่วคราว
- **ภาพในหัวที่ต้องได้:**
  - **Container Networking:** แต่ละ Container มี Network Namespace แยกของตัวเอง ดังนั้น `localhost` ข้างใน Container A คือตัว A เอง! เวลา 2 Containers อยู่ใน User-Defined Bridge Network เดียวกัน มันคุยกันด้วย **ชื่อ Service (Internal DNS)** เช่น `db:5432` ส่วนการให้คนข้างนอกเข้าถึงต้องตั้ง **Port Mapping (`HostPort:ContainerPort`)** (และไม่ควรเปิดพอร์ต DB ออกสู่ภายนอกบน Prod!)
  - **Ephemeral vs Volumes:** Container ถูกออกแบบให้ฆ่าทิ้งสร้างใหม่ได้เสมอ ถ้าอยากเก็บข้อมูลถาวรต้องเชื่อม **Volume** แยกออกมาเก็บไว้นอก Container!
- **Skill Map:** Prerequisites: `p11-vm-vs-containers-docker`, `p04-tcp-vs-udp` · Related: `[]`
- **ไอเดีย Bespoke Lab:** **Container Bridge & Volume Survival Lab** — 2 กล่อง (`App` + `DB`) ใน Bridge Network ลองเปลี่ยน Connection String จาก `localhost:5432` (เส้นชนกำแพงสีแดง!) เป็น `db:5432` (เส้นสีเขียวผ่าน Internal DNS!) แล้วกด **"ลบและสร้าง DB Container ใหม่"** เทียบ *ไม่ติด Volume (ข้อมูลหายเกลี้ยง!)* vs *ติด Named Volume (ข้อมูลอยู่ครบ!)*
- **ไอเดีย Branching Scenario:** รัน Compose บน Dev แล้วพอร์ต 5432 ชนกับ Postgres บนเครื่องโฮสต์ แถมพอ `down` แล้ว `up` ข้อมูลเทสหายหมด — ให้ปรับ Port Mapping (`5433:5432`) และผูก Named Volume (พร้อมรู้ความต่างของ `down` vs `down -v`)
- **มุมมองยุค Agentic AI:** `docker-compose.yml` ที่ AI เจนมักลืมแยก Network หรือเผลอเปิดพอร์ตของ DB/Redis สู่ `0.0.0.0` ของเครื่อง Production โดยไม่จำเป็น
- **Rubric Checkpoints:**
  1. อธิบายได้ว่าทำไม `localhost` ใน Container ชี้หาตัวเอง และ Container คุยข้ามกล่องผ่าน Internal DNS ด้วยชื่อ Service
  2. แยก `HostPort:ContainerPort` และเหตุผลที่ไม่ควรเปิดพอร์ต DB ออกสาธารณะบน Prod ได้
  3. อธิบายความชั่วคราวของ Container Filesystem (Ephemeral) และความต่างระหว่าง Named Volume กับ Bind Mount
  4. ยึดหลัก Stateless App Container + Externalized State (Volume / Managed DB / Object Storage)

---

## 6. `p11-reverse-proxy-cdn-edge` — Reverse Proxy, TLS Termination และ CDN Edge
- **Short Title:** `Reverse Proxy & CDN` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** Edge Architecture: Reverse Proxies, TLS Termination & CDNs
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Reverse Proxy ต่างจาก Forward Proxy ยังไง? และทำไมต้องวาง Nginx/Cloudflare ไว้หน้า App Server?"* → คำตอบผิวๆ ตอบแค่ *"กระจายโหลด"* โดยไม่รู้เรื่อง **TLS Termination**, **CDN Edge Caching**, **DDoS Shield** และปัญหา **Client IP หาย (`X-Forwarded-For`)**
- **ภาพในหัวที่ต้องได้:**
  - **Forward Proxy** ยืนบังฝั่ง *Client* · **Reverse Proxy** ยืนบังหน้า *Server*
  - **5 หน้าที่หลักของ Reverse Proxy + CDN Edge:** (1) รับงาน **TLS Termination** ให้ App Server ข้างหลังเบาลง (2) แจกไฟล์ Static/Cache จาก **CDN Edge** ใกล้บ้านผู้ใช้ลดระยะทางข้ามทวีป (3) บีบอัด (Brotli/Gzip) และกัน DDoS (4) Route หลาย Service ใต้โดเมนเดียว (5) Load Balancing — **ข้อควรระวัง:** เพราะ Proxy เป็นคนต่อเข้า App ตรงๆ IP ที่ App เห็นจะกลายเป็น IP ของ Proxy! ต้องตั้ง `trust proxy` และอ่านจาก Header ที่เชื่อถือได้ (`X-Forwarded-For` / `CF-Connecting-IP`) ไม่งั้น Rate Limiter จะแบน Proxy จนเว็บล่มทั้งระบบ (และห้ามเชื่อ Header นี้ถ้าไม่มี Proxy ที่ไว้ใจได้อยู่หน้าบ้าน ไม่งั้นโดนปลอม IP!)
- **Skill Map:** Prerequisites: `p04-tls-https-handshake`, `p05-browser-caching-web-vitals`, `p07-load-balancing-scaling` · Related: `p04-dns-resolution`
- **ไอเดีย Bespoke Lab:** **Global Edge & Reverse Proxy Shield** — ผู้ใช้จากกรุงเทพฯ เรียกเซิร์ฟเวอร์สหรัฐฯ สลับเปิด-ปิด `CDN Edge` ดู RTT ลดจาก `260ms → 18ms` และกด **Fault Injector: "ลืมตั้ง Trust Proxy แล้วเปิด Rate Limit!"** ดูผู้ใช้ทุกคนถูกมองเป็น IP เดียวกันจนโดน `429` ยกเว็บ!
- **ไอเดีย Branching Scenario:** หลังเอาแอปไปวางหลัง CDN/Reverse Proxy แล้ว Rate Limiter แบนลูกค้าทุกคนพร้อมกัน และลิงก์ Redirect กลายเป็น `http://` แทน `https://` — ให้แก้ `trust proxy`, `X-Forwarded-For` และ `X-Forwarded-Proto`
- **มุมมองยุค Agentic AI:** บั๊กจาก Proxy Header (`X-Forwarded-*`) และ CDN Cache-Control มักโผล่เฉพาะตอนขึ้น Production ไม่เคยโผล่บน Localhost จึงต้องรู้กลไกนี้ไว้ล่วงหน้า
- **Rubric Checkpoints:**
  1. แยก Forward Proxy กับ Reverse Proxy ได้ชัดเจน
  2. อธิบาย 4–5 ประโยชน์หลักของ Reverse Proxy และ CDN Edge (TLS Termination, Edge Caching, Compression, Routing, Load Balancing, DDoS Shield)
  3. อธิบายปัญหา Client IP/Protocol หลัง Proxy (`X-Forwarded-For`, `X-Forwarded-Proto`) และความเสี่ยง IP Spoofing หากตั้ง `trust proxy` กว้างเกินไป
  4. เข้าใจหลัก Edge Cache Invalidation / Purge เมื่อเนื้อหาอัปเดต

---

## 7. `p11-config-env-feature-flags` — 12-Factor Config, แยก Env และ Feature Flag Kill Switch
- **Short Title:** `Config & Flags` · **Tier:** `v2` (Phase 6) · **Lab Archetype:** B
- **English Title:** Environment Separation, 12-Factor Config & Feature Flags
- **กับดักตอนสัมภาษณ์:** โดนถาม *"Deploy กับ Release ต่างกันยังไง? และ Feature Flag มีข้อเสียระยะยาวอะไร?"* → คำตอบผิวๆ คิดว่า Deploy แปลว่าลูกค้าต้องเห็นฟีเจอร์ทันที และไม่รู้จัก **Flag Debt**
- **ภาพในหัวที่ต้องได้:**
  - **12-Factor Config:** โค้ด/Artifact เดียวกันทุก Environment (`Dev / Staging / Prod`) เปลี่ยนเฉพาะ **Env Config** — พร้อมตรวจค่า Env ให้ครบตั้งแต่เริ่มรันแอป (**Fail Fast** ถ้าลืมใส่คีย์สำคัญให้พังทันทีตอน Boot อย่าปล่อยไปพังตอนลูกค้ากดจ่ายเงิน!)
  - **แยก Deploy ออกจาก Release (Feature Flags):** เอาโค้ดขึ้น Prod แบบปิดสวิตช์ไว้ก่อน (`Deploy`) แล้วค่อยเปิดให้ทีมภายใน → 5% → 100% (`Release`) ถ้าพังกดปิดสวิตช์ (**Kill Switch**) ใน 3 วิโดยไม่ต้องรอ Build ใหม่ — แต่ต้องมีวินัย **ลบ Flag เก่าทิ้งเมื่อเปิด 100% นิ่งแล้ว** ไม่งั้นโค้ดจะเต็มไปด้วย `if (flag)` และเคสเทสที่แตกแขนง (Flag Debt)
- **Skill Map:** Prerequisites: `p10-secrets-and-supply-chain`, `p11-cicd-and-release-strategies` · Related: `p08-incident-response-mitigation`
- **ไอเดีย Bespoke Lab:** **Fail-Fast Boot Check & Progressive Rollout Console** — โหมด 1: ลืมตั้ง `PAYMENT_API_KEY` เทียบ *ไม่ตรวจตอน Boot (รันขึ้นเขียวแล้วไป 500 ตอนลูกค้าจ่ายเงิน)* กับ *Fail-Fast Schema Check ตอน Boot* โหมด 2: เลื่อนแถบ Rollout (`0% → Internal → 10% → 100%`) แล้วกด **Kill Switch** ดับเหตุฉุกเฉินใน 1 คลิก
- **ไอเดีย Branching Scenario:** ฟีเจอร์ใหญ่ใช้เวลาทำ 3 สัปดาห์ ถ้าดอง Branch ไว้จะเจอ Merge Conflict มหาศาล — ให้เลือก Trunk-Based Development คู่กับ Feature Flag ที่ปิดไว้บน Prod
- **มุมมองยุค Agentic AI:** แอปที่ใช้ AI สามารถใช้ Feature Flag สลับ Prompt Version / Model Provider หรือทำ Kill Switch ปิดฟีเจอร์ AI กลับไปใช้ Fallback ปกติได้ทันทีเมื่อ Model ปลายทางล่ม
- **Rubric Checkpoints:**
  1. อธิบายหลัก 12-Factor Config และแนวคิด **Fail-Fast Env Validation** ตอนเริ่มรันแอปได้
  2. แยก **Deploy** (เอาโค้ดไปวางบน Prod) กับ **Release** (เปิดให้ผู้ใช้ใช้งานจริง) ได้ชัด
  3. อธิบายประโยชน์ของ Feature Flag (Progressive Rollout, Kill Switch, Trunk-Based Dev) ได้
  4. รู้ทันข้อเสียระยะยาวของ Feature Flag (Flag Debt และเคสเทสที่แตกแขนง) พร้อมวางแผนลบ Flag เก่าทิ้งเสมอ
