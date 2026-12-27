import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type IdorMode = 'idor_leak' | 'ui_or_uuid' | 'mass_assignment' | 'server_authz';

export interface IdorSimParams {
  mode: IdorMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx?: number;
}

export function simulateIdor({
  mode,
  toggleOn: ownershipCheckOn,
}: IdorSimParams): StudioSimOutput {
  switch (mode) {
    case 'idor_leak': {
      const blocked = ownershipCheckOn;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพช่องโหว่ IDOR ที่ผู้ใช้เปลี่ยนเลข ID ใน URL เพื่อเปิดดูบิลของคนอื่น',
          nodes: [
            {
              id: 'user',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'amber',
              label: 'ผู้ใช้ #42 (ล็อกอินแล้ว)',
              sublabel: 'แก้ URL เป็น /invoices/43',
              badge: 'AuthN ผ่าน',
              badgeTone: 'amber',
              visible: true,
            },
            {
              id: 'api',
              x: 405,
              y: 230,
              kind: blocked ? 'shield' : 'server',
              color: blocked ? 'teal' : 'rose',
              label: blocked ? 'API เช็ก Ownership' : 'API เช็กแค่ล็อกอิน',
              sublabel: blocked ? 'owner_id(43) !== user(42)' : 'WHERE id = 43 (ลืมเช็กเจ้าของ!)',
              badge: blocked ? '403 / 404 ปฏิเสธ!' : 'ข้าม AuthZ!',
              badgeTone: blocked ? 'teal' : 'fault',
              visible: true,
              fault: !blocked,
              highlight: blocked,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: blocked ? 'emerald' : 'rose',
              label: 'ตาราง Invoices',
              sublabel: blocked ? 'บิลของ #43 ปลอดภัย' : 'คืนบิลส่วนตัวของ #43!',
              badge: blocked ? 'ข้อมูลไม่รั่ว' : '200 OK รั่วทั้งฐาน!',
              badgeTone: blocked ? 'teal' : 'fault',
              visible: true,
              fault: !blocked,
            },
          ],
          links: [
            {
              id: 'u-to-a',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'amber',
              label: 'GET /invoices/43',
              labelTone: 'amber',
              packet: { mode: 'forward', outboundColor: '#fbbf24' },
            },
            {
              id: 'a-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: blocked ? 'teal' : 'rose',
              dashed: blocked,
              label: blocked ? 'บล็อกก่อนคืนข้อมูล' : 'ดึงบิลคนอื่นส่งกลับ!',
              labelTone: blocked ? 'teal' : 'fault',
              fault: !blocked,
              packet: { mode: blocked ? 'none' : 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' },
            },
          ],
          annotations: [
            {
              id: 'idor-note',
              x: 405,
              y: 92,
              text: blocked
                ? 'เปิดเช็ก Ownership แล้ว: แม้ผู้ใช้ #42 ล็อกอินถูก แต่ไม่ใช่เจ้าของบิล #43 จึงถูกปฏิเสธ!'
                : 'IDOR: รู้ว่าใครล็อกอิน (AuthN) แต่ลืมเช็กว่า "มีสิทธิ์ดูข้อมูลชิ้นนี้ไหม" (AuthZ)!',
              tone: blocked ? 'teal' : 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'AuthN', value: 'ผ่าน (#42)', tone: 'flow' },
          { label: 'AuthZ', value: blocked ? 'เช็กแล้ว' : 'ไม่ได้เช็ก!', tone: blocked ? 'hit' : 'fault' },
          { label: 'HTTP Status', value: blocked ? '403 / 404' : '200 OK', tone: blocked ? 'hit' : 'fault' },
          { label: 'ข้อมูลคนอื่น', value: blocked ? 'ปลอดภัย' : 'รั่วไหล!', tone: blocked ? 'hit' : 'fault' },
        ],
        captionTh: blocked
          ? 'เมื่อเพิ่มเงื่อนไขเช็ก Ownership ฝั่ง Server ต่อให้เปลี่ยนเลขเป็น 43, 44, 45 ระบบก็จะปฏิเสธทันที!'
          : 'IDOR (Insecure Direct Object Reference): ผู้ใช้แค่แก้เลข 42 เป็น 43 ใน URL ก็เปิดดูใบเสร็จของคนอื่นได้ เพราะ API ลืมตรวจเจ้าของ!',
        codeSnippet: {
          language: 'ts',
          caption: '❌ ช่องโหว่ IDOR: ดึงข้อมูลด้วย req.params.id โดยไม่เช็กว่าตรงกับ session.userId',
          code: `app.get('/invoices/:id', requireLogin, async (req, res) => {
  // ❌ เช็กแค่ว่าล็อกอินแล้ว แต่ไม่เช็กว่าบิลนี้เป็นของใคร!
  const inv = await db.invoices.findById(req.params.id);
  return res.json(inv);
});`,
        },
      };
    }

    case 'ui_or_uuid': {
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพแสดงว่าทำไมการซ่อนปุ่มหน้าบ้านหรือเปลี่ยนเป็น UUID ถึงยังกัน IDOR ไม่ได้',
          nodes: [
            {
              id: 'attacker',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'rose',
              label: 'แฮกเกอร์ใช้ curl / DevTools',
              sublabel: 'ไม่สนปุ่มที่ซ่อนบนหน้าเว็บ',
              badge: 'ข้าม UI ตรงเข้า API',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
            {
              id: 'obscurity',
              x: 405,
              y: 230,
              kind: 'doc',
              color: 'amber',
              label: 'ซ่อนปุ่ม + ใช้ UUID ยาวๆ',
              sublabel: 'หลุดได้จาก Log / Share URL',
              badge: 'ไม่ใช่อำนาจควบคุมสิทธิ์!',
              badgeTone: 'fault',
              metaSlots: ['UUIDv4', 'NO-AUTHZ'],
              visible: true,
              fault: true,
            },
            {
              id: 'api',
              x: 665,
              y: 230,
              kind: 'server',
              color: 'rose',
              label: 'API ที่ไม่เช็ก AuthZ',
              sublabel: 'ได้ UUID ถูกก็คืนข้อมูลเลย',
              badge: 'ยังโดนเจาะอยู่ดี!',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
          ],
          links: [
            {
              id: 'a-to-o',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'rose',
              label: 'ยิง API ตรง / เจอ UUID',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185' },
            },
            {
              id: 'o-to-s',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'rose',
              label: 'ไม่เช็กเจ้าของ → คืน 200',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' },
            },
          ],
          annotations: [
            {
              id: 'uuid-note',
              x: 405,
              y: 92,
              text: 'UUID ลดการเดาเรียงเลขได้จริง แต่ไม่ใช่การเช็กสิทธิ์! ถ้าลิงก์หลุดหรือผู้ใช้ยิง API ตรงก็รั่วทันที',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'ซ่อนปุ่ม UI', value: 'ข้ามด้วย curl', tone: 'fault' },
          { label: 'ใช้ UUID', value: 'แค่เดายาก', tone: 'warn' },
          { label: 'AuthZ จริง', value: 'ไม่มี!', tone: 'fault' },
          { label: 'สถานะ', value: 'ยังไม่ปลอดภัย', tone: 'fault' },
        ],
        captionTh:
          'Security by Obscurity ไม่พอ! ซ่อนปุ่มลบใน React แค่เปิด DevTools หรือยิง curl ก็ข้ามได้ ส่วน UUID แค่เดายากขึ้นแต่ถ้าหลุดใน Log/Referrer ก็เปิดดูได้ทันทีหากไม่เช็กสิทธิ์ฝั่ง Server!',
        codeSnippet: {
          language: 'bash',
          caption: '❌ แค่ซ่อนปุ่มในหน้าเว็บ แฮกเกอร์เปิดเทอร์มินัลยิง API ตรงข้ามหน้าบ้านได้ทันที',
          code: `# ซ่อนปุ่ม "ลบผู้ใช้" ใน React ไม่ช่วยอะไร ถ้าหลังบ้านไม่เช็ก role === 'admin'
curl -X DELETE https://api.example.com/users/9f1c-uuid \
  -H "Cookie: sid=normal_user_session"`,
        },
      };
    }

    case 'mass_assignment': {
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพช่องโหว่ Mass Assignment ที่ผู้โจมตียัดฟิลด์ role admin เข้าไปใน JSON อัปเดตโปรไฟล์',
          nodes: [
            {
              id: 'attacker',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'rose',
              label: 'ผู้ใช้แอบเติมฟิลด์ลับ',
              sublabel: '{"name":"A","role":"admin"}',
              badge: 'ยัด role: admin!',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
            {
              id: 'api',
              x: 405,
              y: 230,
              kind: 'doc',
              color: 'rose',
              label: 'PATCH /profile',
              sublabel: 'update(userId, req.body)',
              badge: 'ไม่ Allowlist ฟิลด์!',
              badgeTone: 'fault',
              metaSlots: ['...body', 'role=ADM'],
              visible: true,
              fault: true,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: 'rose',
              label: 'ตาราง Users',
              sublabel: 'อัปเดตคอลัมน์ role เป็น admin!',
              badge: 'ยกระดับสิทธิ์!',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
          ],
          links: [
            {
              id: 'a-to-p',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'rose',
              label: 'แนบฟิลด์ role/isPaid',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185' },
            },
            {
              id: 'p-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'rose',
              label: 'เขียนทับทั้งอ็อบเจกต์!',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185' },
            },
          ],
          annotations: [
            {
              id: 'mass-note',
              x: 405,
              y: 92,
              text: 'Mass Assignment: โยน req.body เข้า ORM/DB ตรงๆ ทำให้ผู้ใช้แก้ฟิลด์ต้องห้ามอย่าง role, balance, isAdmin ได้!',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'ช่องโหว่', value: 'Mass Assign', tone: 'fault' },
          { label: 'ฟิลด์ที่รับ', value: 'รับทุกคีย์!', tone: 'fault' },
          { label: 'สิทธิ์ผู้ใช้', value: 'user → admin!', tone: 'fault' },
          { label: 'วิธีแก้', value: 'DTO Allowlist', tone: 'hit' },
        ],
        captionTh:
          'Mass Assignment: หน้าเว็บมีช่องให้แก้แค่ชื่อกับรูป แต่หลังบ้านดันโยน req.body ทั้งก้อนเข้า ORM update() ผู้โจมตีจึงเติม "role":"admin" แล้วยึดสิทธิ์แอดมินได้ทันที!',
        codeSnippet: {
          language: 'ts',
          caption: '❌ อันตราย: โยน req.body เข้า ORM update โดยไม่คัดฟิลด์ที่อนุญาต',
          code: `// ❌ ผู้โจมตีส่ง { "name": "Som", "role": "admin", "credits": 999999 }
await db.users.update({
  where: { id: req.session.userId },
  data: req.body, // เขียนทับคอลัมน์ role และ credits ทันที!
});`,
        },
      };
    }

    case 'server_authz': {
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพการป้องกัน IDOR และ Mass Assignment ด้วย Server-Side Ownership Check และ DTO Allowlist',
          nodes: [
            {
              id: 'user',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'blue',
              label: 'คำขอจากผู้ใช้ #42',
              sublabel: 'Session เชื่อถือได้ฝั่ง Server',
              badge: 'ดึง ID จาก Session',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'shield',
              x: 405,
              y: 230,
              kind: 'shield',
              color: 'teal',
              label: 'Server AuthZ + Allowlist',
              sublabel: 'Scoped Query + คัดเฉพาะ name/bio',
              badge: 'Deny by Default',
              badgeTone: 'teal',
              visible: true,
              highlight: true,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: 'emerald',
              label: 'Database ปลอดภัย',
              sublabel: 'WHERE id=$1 AND owner_id=$2',
              badge: 'ปิดทั้ง IDOR & Mass',
              badgeTone: 'teal',
              visible: true,
            },
          ],
          links: [
            {
              id: 'u-to-s',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'blue',
              label: 'ตัดฟิลด์แปลกทิ้ง',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#38bdf8' },
            },
            {
              id: 's-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'teal',
              label: 'ผูก owner_id จาก Session',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
            },
          ],
          annotations: [
            {
              id: 'authz-note',
              x: 405,
              y: 92,
              text: 'กฎเหล็ก 2 ข้อ: 1) ผูก owner_id จาก Session ในทุก Query 2) คัดฟิลด์ด้วย DTO Allowlist (Zod.strict/pick)',
              tone: 'teal',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'แหล่ง userId', value: 'Session เท่านั้น', tone: 'hit' },
          { label: 'Scoped Query', value: 'owner_id = $2', tone: 'hit' },
          { label: 'Allowlist', value: 'name, avatar', tone: 'hit' },
          { label: 'AuthZ รวม', value: 'ปลอดภัย 100%', tone: 'hit' },
        ],
        captionTh:
          'Server-Side AuthZ ที่แน่นหนา: ดึง userId จาก Session ที่เซ็นกำกับแล้วเท่านั้น ผูกเงื่อนไข owner_id ใน Query ทุกตัว และใช้ DTO Allowlist คัดเฉพาะฟิลด์ที่ยอมให้แก้!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ ปิดขาดทั้ง IDOR (Scoped Query) และ Mass Assignment (Zod Allowlist)',
          code: `// 1) กัน IDOR: บังคับผูก owner_id จาก Session เสมอ
const inv = await db.invoices.findFirst({
  where: { id: req.params.id, ownerId: req.session.userId },
});
if (!inv) return res.status(404).json({ error: 'not_found' });

// 2) กัน Mass Assignment: คัดเฉพาะฟิลด์ที่อนุญาต (ตัด role/credits ทิ้งอัตโนมัติ)
const safePatch = z.object({ displayName: z.string().max(60) }).parse(req.body);
await db.users.update({ where: { id: req.session.userId }, data: safePatch });`,
        },
      };
    }
  }
}
