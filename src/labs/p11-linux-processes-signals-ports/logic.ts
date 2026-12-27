import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type LinuxMode = 'sigkill_crash' | 'graceful_sigterm' | 'bind_loopback' | 'port_conflict';

export interface LinuxSimParams {
  mode: LinuxMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx?: number;
}

export function simulateLinux({
  mode,
  sliderValue,
  toggleOn: bindAllInterfaces,
}: LinuxSimParams): StudioSimOutput {
  const graceSec = Math.max(0, Math.min(30, sliderValue ?? 15));

  switch (mode) {
    case 'sigkill_crash': {
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ SIGKILL และ OOM Killer ที่ตัดการทำงานโปรเซสทันทีด้วย Exit Code 137 ทำให้คำขอขาดกลางคัน',
          nodes: [
            {
              id: 'kernel',
              x: 130,
              y: 230,
              kind: 'cpu',
              color: 'rose',
              label: 'Linux Kernel / OOM',
              sublabel: 'ส่ง SIGKILL (Signal 9)',
              badge: 'ดักจับไม่ได้!',
              badgeTone: 'fault',
              metaSlots: ['KILL -9', 'OOM'],
              visible: true,
              fault: true,
            },
            {
              id: 'app',
              x: 405,
              y: 230,
              kind: 'server',
              color: 'rose',
              label: 'App Process (PID 42)',
              sublabel: 'ดับทันที! 128 + 9 = 137',
              badge: 'Exit Code 137',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: 'amber',
              label: 'คำขอ + DB Connection',
              sublabel: '502 Bad Gateway / ค้างครึ่งทาง',
              badge: 'งานขาดกลางคัน!',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
          ],
          links: [
            {
              id: 'k-to-a',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'rose',
              label: 'SIGKILL (-9) ชักปลั๊ก',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185' },
            },
            {
              id: 'a-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'rose',
              dashed: true,
              label: 'ไม่ทันปิด Socket / Flush',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'none' },
            },
          ],
          annotations: [
            {
              id: 'exit137-note',
              x: 405,
              y: 92,
              text: 'Exit Code 137 = 128 + 9 (SIGKILL) มักเกิดจาก RAM ทะลุลิมิต (OOMKilled) หรือ Grace Period หมดเวลา!',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'สัญญาณ OS', value: 'SIGKILL (9)', tone: 'fault' },
          { label: 'Exit Code', value: '137 (128+9)', tone: 'fault' },
          { label: 'งานค้าง', value: 'หลุด 502!', tone: 'fault' },
          { label: 'ดักจับในโค้ด', value: 'ทำไม่ได้!', tone: 'fault' },
        ],
        captionTh:
          'SIGKILL (-9) เหมือนดึงปลั๊กไฟออกดื้อๆ: โค้ดไม่สามารถดักจับเพื่อเคลียร์งานได้ หากเห็น Exit Code 137 บน Docker/K8s แปลว่าโดน SIGKILL (บ่อยสุดคือ OOMKilled กิน RAM เกิน)!',
        codeSnippet: {
          language: 'bash',
          caption: 'เช็กสาเหตุ Exit Code 137 บน Docker/Linux (128 + Signal 9 = 137)',
          code: `# ดูว่า Container ตายเพราะ OOMKilled หรือไม่
docker inspect my-api --format='OOM={{.State.OOMKilled}} Exit={{.State.ExitCode}}'
# ผลลัพธ์ยอดฮิต: OOM=true Exit=137`,
        },
      };
    }

    case 'graceful_sigterm': {
      const drainedCleanly = graceSec >= 10;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Graceful Shutdown เมื่อรับ SIGTERM ปิดรับงานใหม่ เคลียร์งานค้าง ปิด DB แล้วออกด้วย Exit 0',
          nodes: [
            {
              id: 'orch',
              x: 130,
              y: 230,
              kind: 'tower',
              color: 'blue',
              label: 'Docker / K8s',
              sublabel: `ส่ง SIGTERM (รอ ${graceSec} วิ)`,
              badge: 'เตือนก่อนปิด',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'app',
              x: 405,
              y: 230,
              kind: 'shield',
              color: drainedCleanly ? 'teal' : 'rose',
              label: 'App ดัก SIGTERM',
              sublabel: drainedCleanly ? 'หยุดรับใหม่ → เคลียร์งานค้าง' : 'Grace สั้นไป → โดน SIGKILL!',
              badge: drainedCleanly ? 'Exit Code 0' : 'โดน 137 ซ้ำ!',
              badgeTone: drainedCleanly ? 'teal' : 'fault',
              visible: true,
              highlight: drainedCleanly,
              fault: !drainedCleanly,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: drainedCleanly ? 'emerald' : 'amber',
              label: 'DB Pool & Clients',
              sublabel: drainedCleanly ? 'ตอบ 200 ครบ + ปิด Pool สวย' : 'งาน 10 วิยังไม่จบ โดนตัด!',
              badge: drainedCleanly ? 'Zero 502!' : 'หลุดกลางคัน',
              badgeTone: drainedCleanly ? 'teal' : 'fault',
              visible: true,
              fault: !drainedCleanly,
            },
          ],
          links: [
            {
              id: 'o-to-a',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'blue',
              label: 'SIGTERM (15)',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#38bdf8' },
            },
            {
              id: 'a-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: drainedCleanly ? 'teal' : 'rose',
              label: drainedCleanly ? 'Drain → db.close()' : 'หมดเวลาก่อนเคลียร์จบ',
              labelTone: drainedCleanly ? 'teal' : 'fault',
              fault: !drainedCleanly,
              packet: { mode: drainedCleanly ? 'bounce' : 'none', outboundColor: '#2dd4bf', returnColor: '#34d399' },
            },
          ],
          annotations: [
            {
              id: 'grace-note',
              x: 405,
              y: 92,
              text: drainedCleanly
                ? 'ลำดับทอง: 1) รับ SIGTERM 2) ปิดรับงานใหม่ 3) รอคำขอเก่าจบ 4) ปิด DB Pool 5) Exit 0'
                : 'Grace Period สั้นเกินไป (<10 วิ)! พอครบเวลา Orchestrator จะส่ง SIGKILL (137) มาฆ่าทิ้งทันที',
              tone: drainedCleanly ? 'teal' : 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'สัญญาณ OS', value: 'SIGTERM (15)', tone: 'flow' },
          { label: 'Grace Period', value: `${graceSec} วินาที`, tone: drainedCleanly ? 'hit' : 'fault' },
          { label: 'Exit Code', value: drainedCleanly ? '0 (สวย!)' : '137 (โดนฆ่า)', tone: drainedCleanly ? 'hit' : 'fault' },
          { label: 'เจอ 502', value: drainedCleanly ? '0 ราย' : 'หลายราย!', tone: drainedCleanly ? 'hit' : 'fault' },
        ],
        captionTh: drainedCleanly
          ? 'Graceful Shutdown: แอปดักจับ SIGTERM เพื่อหยุดรับคำขอใหม่ รอคำขอที่กำลังทำอยู่ตอบกลับให้จบ ปิด DB Connection แล้วปิดตัวด้วย Exit 0 ไม่มีใครเจอ 502!'
          : 'ลองเลื่อน Grace Period ขึ้นเป็น >= 10 วินาที: ถ้าเวลารอน้อยกว่างานที่ค้างอยู่ ระบบจะส่ง SIGKILL มาตัดปลั๊กอยู่ดี!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ ลำดับ Graceful Shutdown ที่ถูกต้องเมื่อรับ SIGTERM (Node.js)',
          code: `process.on('SIGTERM', async () => {
  server.close(async () => {     // 1) หยุดรับคำขอใหม่ + รอคำขอเดิมจบ
    await dbPool.end();          // 2) ปิด DB Connection Pool ให้เรียบร้อย
    process.exit(0);             // 3) ออกอย่างสะอาดด้วย Exit Code 0
  });
});`,
        },
      };
    }

    case 'bind_loopback': {
      const reachable = bindAllInterfaces;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพเปรียบเทียบการ Bind 127.0.0.1 ที่เข้าจากภายนอกไม่ได้ กับ 0.0.0.0 ที่เปิดรับทราฟฟิกจากภายนอกได้',
          nodes: [
            {
              id: 'lb',
              x: 130,
              y: 230,
              kind: 'tower',
              color: 'blue',
              label: 'Host / Load Balancer',
              sublabel: 'ส่งทราฟฟิกเข้า Container:3000',
              badge: reachable ? 'เชื่อมต่อได้!' : 'Connection Refused',
              badgeTone: reachable ? 'teal' : 'fault',
              visible: true,
            },
            {
              id: 'nic',
              x: 405,
              y: 230,
              kind: reachable ? 'shield' : 'doc',
              color: reachable ? 'teal' : 'rose',
              label: reachable ? 'Bind 0.0.0.0:3000' : 'Bind 127.0.0.1:3000',
              sublabel: reachable ? 'ฟังทุก Network Interface' : 'ฟังเฉพาะ Loopback ภายใน!',
              badge: reachable ? 'รับจากภายนอกได้' : 'ปิดประตูใส่โลกนอก!',
              badgeTone: reachable ? 'teal' : 'fault',
              metaSlots: reachable ? ['0.0.0.0', ':3000'] : ['127.0.0.1', 'LOCAL'],
              visible: true,
              fault: !reachable,
              highlight: reachable,
            },
            {
              id: 'app',
              x: 665,
              y: 230,
              kind: 'server',
              color: reachable ? 'emerald' : 'slate',
              label: 'Web Server ใน Container',
              sublabel: reachable ? 'ตอบ 200 OK ปกติ' : 'รันอยู่แต่ไม่มีใครเข้าถึง!',
              badge: reachable ? 'ออนไลน์' : 'เงียบสนิท',
              badgeTone: reachable ? 'teal' : 'neutral',
              visible: true,
              dimmed: !reachable,
            },
          ],
          links: [
            {
              id: 'l-to-n',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: reachable ? 'teal' : 'rose',
              dashed: !reachable,
              label: reachable ? 'ผ่าน eth0 ได้' : 'ชนกำแพง Loopback',
              labelTone: reachable ? 'teal' : 'fault',
              fault: !reachable,
              packet: { mode: reachable ? 'bounce' : 'none', outboundColor: '#38bdf8', returnColor: '#2dd4bf' },
            },
            {
              id: 'n-to-a',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: reachable ? 'emerald' : 'slate',
              label: reachable ? 'ส่งเข้า App' : 'เข้าได้แค่ในตัวมันเอง',
              labelTone: reachable ? 'teal' : 'neutral',
              dimmed: !reachable,
              packet: { mode: reachable ? 'bounce' : 'none', outboundColor: '#2dd4bf', returnColor: '#34d399' },
            },
          ],
          annotations: [
            {
              id: 'bind-note',
              x: 405,
              y: 92,
              text: reachable
                ? '0.0.0.0 = ฟังทุกอินเทอร์เฟซ (รวม eth0) ทำให้ Docker Port Map และ Load Balancer เข้าถึงได้'
                : '127.0.0.1 = คุยได้แค่ภายใน Container ตัวเอง แม้แอปไม่ Error แต่ข้างนอกจะขึ้น Connection Refused!',
              tone: reachable ? 'teal' : 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'Bind Address', value: reachable ? '0.0.0.0' : '127.0.0.1', tone: reachable ? 'hit' : 'fault' },
          { label: 'Port', value: '3000', tone: 'flow' },
          { label: 'เข้าจากนอก', value: reachable ? '200 OK' : 'Refused!', tone: reachable ? 'hit' : 'fault' },
          { label: 'เหมาะกับ', value: reachable ? 'Container/Prod' : 'Local เท่านั้น', tone: reachable ? 'hit' : 'warn' },
        ],
        captionTh: reachable
          ? 'Bind 0.0.0.0:3000 เปิดฟังทุก Network Interface ทำให้ Host, Docker -p 3000:3000 และ Load Balancer เชื่อมต่อเข้ามาได้!'
          : 'บั๊กยอดฮิตตอนขึ้น Docker: แอปรันขึ้นปกติไม่มี Error แต่ Bind ไว้ที่ 127.0.0.1 (localhost) ทำให้โลกภายนอกเข้าไม่ได้เลย ลองกดสลับสวิตช์ Bind ด้านล่าง!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ ใน Container / Production ให้ Bind 0.0.0.0 แทน 127.0.0.1',
          code: `// ❌ เข้าได้เฉพาะภายใน Container เดียวกัน
// app.listen(3000, '127.0.0.1');

// ✅ ฟังทุก Interface (eth0 + lo) เพื่อรับทราฟฟิกจาก Docker/LB
app.listen(3000, '0.0.0.0');`,
        },
      };
    }

    case 'port_conflict': {
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพปัญหาพอร์ตชน EADDRINUSE และสิทธิ์ไฟล์/พอร์ตต่ำกว่า 1024 บน Linux',
          nodes: [
            {
              id: 'old',
              x: 130,
              y: 230,
              kind: 'server',
              color: 'amber',
              label: 'โปรเซสเก่า (PID 118)',
              sublabel: 'ยังจองพอร์ต :3000 ค้างอยู่',
              badge: 'LISTEN :3000',
              badgeTone: 'amber',
              visible: true,
            },
            {
              id: 'new',
              x: 405,
              y: 230,
              kind: 'cpu',
              color: 'rose',
              label: 'โปรเซสใหม่เปิดทับ',
              sublabel: 'EADDRINUSE / EACCES',
              badge: 'เปิดไม่ขึ้น!',
              badgeTone: 'fault',
              metaSlots: [':3000 X', 'PORT 80'],
              visible: true,
              fault: true,
            },
            {
              id: 'tools',
              x: 665,
              y: 230,
              kind: 'shield',
              color: 'teal',
              label: 'คำสั่งตรวจ + สิทธิ์ปลอดภัย',
              sublabel: 'ss -tulpn / chmod 600 / non-root',
              badge: 'หา PID & แก้ถูกจุด',
              badgeTone: 'teal',
              visible: true,
              highlight: true,
            },
          ],
          links: [
            {
              id: 'o-to-n',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'rose',
              label: '1 พอร์ต = 1 โปรเซส',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185' },
            },
            {
              id: 'n-to-t',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'teal',
              label: 'ตรวจด้วย ss -tulpn',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#2dd4bf' },
            },
          ],
          annotations: [
            {
              id: 'perm-note',
              x: 405,
              y: 92,
              text: 'พอร์ต <1024 ต้องใช้สิทธิ์พิเศษ (จึงมักรันแอปที่ 3000/8080 หลัง Nginx) และไฟล์ลับตั้ง chmod 600 ห้าม chmod 777!',
              tone: 'teal',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'พอร์ตชนกัน', value: 'EADDRINUSE', tone: 'fault' },
          { label: 'เช็กพอร์ต', value: 'ss -tulpn', tone: 'hit' },
          { label: 'Non-Root', value: '>= 1024', tone: 'hit' },
          { label: 'ไฟล์ความลับ', value: 'chmod 600', tone: 'hit' },
        ],
        captionTh:
          'เจอ EADDRINUSE ใช้ ss -tulpn (หรือ lsof -i :3000) หา PID ที่จองพอร์ตอยู่ ส่วนพอร์ตต่ำกว่า 1024 ให้รันแอป non-root บนพอร์ต 3000/8080 หลัง Reverse Proxy และห้ามแก้ปัญหาสิทธิ์ด้วย chmod 777!',
        codeSnippet: {
          language: 'bash',
          caption: '✅ คำสั่งประจำตัวบน Linux: เช็กใครยึดพอร์ต + ตั้งสิทธิ์ไฟล์ลับให้ปลอดภัย',
          code: `# 1) ดูว่า PID ไหนกำลังเปิดฟังพอร์ต 3000 อยู่
ss -tulpn | grep :3000   # หรือ lsof -i :3000

# 2) ตั้งสิทธิ์ไฟล์กุญแจ/ความลับให้เจ้าของอ่านเขียนได้คนเดียว (ห้าม chmod 777!)
chmod 600 .env.production`,
        },
      };
    }
  }
}
