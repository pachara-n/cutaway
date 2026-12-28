import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts: {
  uLabel?: string;
  uSub?: string;
  uBadge?: string;
  uTone?: DioramaNodeSpec['badgeTone'];
  uColor?: DioramaNodeSpec['color'];
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  dbColor?: DioramaNodeSpec['color'];
  dbLabel?: string;
  dbSub?: string;
  dbBadge?: string;
  dbTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
  dbDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'user',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts.uColor ?? 'blue',
      label: opts.uLabel ?? 'ผู้ใช้ #42 (ล็อกอินแล้ว)',
      sublabel: opts.uSub,
      badge: opts.uBadge,
      badgeTone: opts.uTone,
      visible: true,
    },
    {
      id: 'api',
      x: 370,
      y: 255,
      kind: opts.midKind ?? 'server',
      color: opts.midColor ?? 'amber',
      label: opts.midLabel ?? 'API Server',
      sublabel: opts.midSub,
      badge: opts.midBadge,
      badgeTone: opts.midTone,
      fault: opts.midFault,
      highlight: opts.midHighlight,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts.dbColor ?? 'blue',
      label: opts.dbLabel ?? 'Database',
      sublabel: opts.dbSub,
      badge: opts.dbBadge,
      badgeTone: opts.dbTone,
      fault: opts.dbFault,
      dimmed: opts.dbDimmed,
      visible: true,
    },
  ];
}

export function renderIdorStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'idor_leak': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ผู้ใช้ 42 เปลี่ยน URL เป็น invoices/43 แล้วเซิร์ฟเวอร์คืนบิลของคนอื่นออกมา',
        nodes: baseNodes({
          uSub: 'GET /invoices/43',
          uBadge: 'แก้เลข 42 → 43',
          uTone: 'amber',
          midColor: 'rose',
          midSub: 'เช็กแค่ล็อกอินแล้ว',
          midBadge: 'ไม่เช็กเจ้าของ!',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'บิลของ User #43',
          dbBadge: '200 OK · ข้อมูลรั่ว!',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'มี JWT ถูกต้อง',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'findById(43)',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'OWASP TOP 10', value: 'อันดับ #1', tone: 'fault', icon: 'alert' },
          { label: 'AUTHN (ตัวตน)', value: 'ผ่าน (User 42)', tone: 'hit', icon: 'users' },
          { label: 'AUTHZ (สิทธิ์)', value: 'ไม่ได้เช็ก!', tone: 'fault', icon: 'shield' },
          { label: 'HTTP STATUS', value: '200 OK (รั่ว!)', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'idor-brief',
          icon: 'flag',
          title: 'IDOR เกิดได้ทุกเมธอด',
          rows: [
            { label: 'GET /invoices/43', value: 'แอบอ่านของคนอื่น', accent: 'rose' },
            { label: 'PATCH / DELETE', value: 'แก้/ลบของคนอื่นได้', accent: 'rose' },
          ],
          footnote: 'ลืมเช็ก Ownership แม้แต่จุดเดียวก็หลุดได้',
        },
      };
    }

    case 'authn_vs_authz': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบ Authentication กับ Authorization เพื่อไม่ให้สับสนระหว่างเข้าตึกกับเปิดห้อง',
        nodes: [
          {
            id: 'authn',
            x: 155,
            y: 255,
            kind: 'key',
            color: 'blue',
            label: 'AuthN (ตัวตน)',
            sublabel: 'คุณเป็นใคร?',
            badge: 'JWT / Session ผ่าน',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'authz',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'rose',
            label: 'AuthZ (สิทธิ์)',
            sublabel: 'เปิดห้องนี้ได้ไหม?',
            badge: 'มักลืมเช็กจุดนี้!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'res',
            x: 605,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'ข้อมูล (Object)',
            sublabel: 'invoice #43',
            badge: 'owner_id = 43',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'n-z',
            from: { x: 215, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ผ่านด่านแรก',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'z-r',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ต้องเทียบเจ้าของ!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'AUTHN', value: 'รู้ว่าคือ User #42', tone: 'hit', icon: 'users' },
          { label: 'AUTHZ', value: 'เช็กสิทธิ์ทุก Object', tone: 'warn', icon: 'shield' },
          { label: 'เปรียบเทียบ', value: 'บัตรตึก vs กุญแจห้อง', tone: 'flow', icon: 'zap' },
          { label: 'ชื่อเรียกสากล', value: 'BOLA / IDOR', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'authn-card',
          icon: 'pulse',
          title: 'จำให้ขึ้นใจ',
          rows: [
            { label: 'AuthN ผ่าน', value: 'แค่มีบัตรเข้าตึก', accent: 'teal' },
            { label: 'AuthZ ผ่าน', value: 'มีสิทธิ์ไขห้อง #43', accent: 'amber' },
          ],
          footnote: 'requireAuth อย่างเดียวไม่เคยกัน IDOR ได้',
        },
      };
    }

    case 'hide_ui': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ซ่อนปุ่ม Admin บน React ข้ามได้ง่ายๆ ด้วยคำสั่ง curl ยิงตรงเข้า API',
        nodes: baseNodes({
          uLabel: 'แฮกเกอร์ (curl)',
          uSub: 'DELETE /users/99',
          uBadge: 'ข้ามหน้าเว็บ!',
          uTone: 'fault',
          uColor: 'rose',
          midColor: 'rose',
          midLabel: 'API ไม่เช็ก role',
          midSub: 'เชื่อว่าหน้าบ้านซ่อนปุ่ม',
          midBadge: 'ไม่มี AuthZ!',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'ลบผู้ใช้ #99 สำเร็จ!',
          dbBadge: 'พังยกแผง',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ยิง API ตรงๆ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'สั่งลบทันที',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'UI (REACT)', value: 'ซ่อนปุ่มไว้', tone: 'warn', icon: 'users' },
          { label: 'CURL DIRECT', value: 'ข้าม UI ได้ทันที', tone: 'fault', icon: 'zap' },
          { label: 'SERVER CHECK', value: 'ไม่มี!', tone: 'fault', icon: 'shield' },
          { label: 'ผลลัพธ์', value: 'ลบข้อมูลคนอื่นได้', tone: 'fault', icon: 'alert' },
        ],
        codeSnippet: {
          language: 'bash',
          caption: 'ซ่อนปุ่มหน้าเว็บกันได้แค่สายตา — แฮกเกอร์ยิง API ตรงได้ในบรรทัดเดียว',
          code: `curl -X DELETE https://api.example.com/users/99 \\
  -H "Authorization: Bearer <user42_token>"`,
        },
      };
    }

    case 'uuid_myth': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เปลี่ยนเป็น UUID ช่วยแค่ลดการเดาเรียงเลข แต่พอหลุดใน Log หรือ URL ก็เปิดดูได้ทันที',
        nodes: baseNodes({
          uSub: 'ได้ UUID จากลิงก์แชร์',
          uBadge: 'f47ac10b-58cc...',
          uTone: 'amber',
          midColor: 'amber',
          midSub: 'หวังพึ่งความยาว UUID',
          midBadge: 'Obscurity ≠ Safe',
          midTone: 'amber',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'ยังคืนข้อมูลคนอื่น!',
          dbBadge: 'รั่วเมื่อ ID หลุด',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'UUID หลุดได้',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.1 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ไม่เช็กเจ้าของ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'UUID', value: 'เดายากขึ้นเท่านั้น', tone: 'warn', icon: 'zap' },
          { label: 'ช่องทางหลุด', value: 'Log / URL / Share', tone: 'fault', icon: 'alert' },
          { label: 'แทน AUTHZ ได้?', value: 'ไม่ได้เด็ดขาด', tone: 'fault', icon: 'shield' },
          { label: 'วิธีใช้ถูก', value: 'ใช้คู่กัน', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'uuid-card',
          icon: 'flag',
          title: 'Security by Obscurity',
          rows: [
            { label: 'UUID ช่วยอะไร', value: 'กันไล่เดา 1, 2, 3', accent: 'amber' },
            { label: 'UUID กันไม่ได้', value: 'พอหลุดก็เปิดดูได้ทันที', accent: 'rose' },
          ],
          footnote: 'ใช้ UUID ร่วมกับ Ownership Check ได้ แต่ห้ามใช้แทนกัน',
        },
      };
    }

    case 'scoped_query': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ดึง userId จาก Session มาผูกเป็น Scoped Query ใน Database กัน IDOR ขาด 100%',
        nodes: baseNodes({
          uSub: 'GET /invoices/43',
          uBadge: 'session.userId = 42',
          uTone: 'teal',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Scoped Query AuthZ',
          midSub: 'WHERE id=$1 AND owner=$2',
          midBadge: 'Deny by Default',
          midTone: 'teal',
          midHighlight: true,
          dbColor: 'emerald',
          dbSub: 'owner 43 ≠ 42 → 0 แถว',
          dbBadge: '404 Not Found!',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ใช้ userId จาก Session',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ผูก owner_id ใน SQL',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'USERID มาจาก', value: 'Session เท่านั้น', tone: 'hit', icon: 'users' },
          { label: 'SQL QUERY', value: 'ผูก owner_id', tone: 'hit', icon: 'db' },
          { label: 'ผลลัพธ์', value: '404 / 403', tone: 'hit', icon: 'shield' },
          { label: 'กัน IDOR', value: 'ปิดขาด 100%', tone: 'hit', icon: 'zap' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ดึง userId จาก Session ที่ยืนยันแล้วเท่านั้น และผูก owner_id ในระดับ Query',
          code: `const invoice = await db.invoices.findFirst({
  where: { id: req.params.id, ownerId: req.session.userId },
});
if (!invoice) return res.status(404).json({ error: 'not_found' });`,
        },
      };
    }

    case 'mass_assignment': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Mass Assignment โยน req.body ทั้งก้อนเข้า ORM ทำให้ผู้ใช้แอบยัด role admin ได้',
        nodes: baseNodes({
          uLabel: 'ผู้ใช้ทั่วไป (DevTools)',
          uSub: '{ name, role:"admin" }',
          uBadge: 'แอบยัด role!',
          uTone: 'fault',
          uColor: 'rose',
          midColor: 'rose',
          midLabel: 'update(id, req.body)',
          midSub: 'โยนทั้งก้อนเข้า ORM',
          midBadge: 'Mass Assignment',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'users.role = "admin"!',
          dbBadge: 'ยกระดับสิทธิ์สำเร็จ',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เติมฟิลด์ลับมา',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'บันทึกทับ role!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ช่องโหว่', value: 'Mass Assign', tone: 'fault', icon: 'alert' },
          { label: 'INPUT', value: '...req.body ตรงๆ', tone: 'fault', icon: 'zap' },
          { label: 'ฟิลด์อันตราย', value: 'role / credits', tone: 'fault', icon: 'db' },
          { label: 'ผลลัพธ์', value: 'กลายเป็น Admin!', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'mass-note',
          icon: 'bolt',
          title: 'ห้ามใช้ Blocklist',
          rows: [
            { label: 'delete body.role', value: 'ลืม credits/isAdmin', accent: 'rose' },
            { label: 'DTO Allowlist', value: 'เลือกเฉพาะที่ยอมให้แก้', accent: 'teal' },
          ],
          footnote: 'ถ้าอนาคตเพิ่มคอลัมน์ลับใหม่ Allowlist จะปลอดภัยเสมอ',
        },
      };
    }

    case 'dto_allowlist': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ DTO Allowlist เช่น Zod เลือกเฉพาะฟิลด์ที่ผู้ใช้แก้ได้จริงก่อนบันทึกลง DB',
        nodes: baseNodes({
          uLabel: 'ผู้ใช้ส่ง payload',
          uSub: '{ name, role:"admin" }',
          uBadge: 'มี role แฝงมา',
          uTone: 'amber',
          midKind: 'shield',
          midColor: 'violet',
          midLabel: 'DTO Allowlist (Zod)',
          midSub: 'รับเฉพาะ name, bio',
          midBadge: 'ตัด role ทิ้ง!',
          midTone: 'violet',
          midHighlight: true,
          dbColor: 'emerald',
          dbSub: 'อัปเดตแค่ name/bio',
          dbBadge: 'role ยังเป็น user',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ส่งเฉพาะฟิลด์ที่อนุญาต',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ALLOWLIST', value: 'Zod / DTO', tone: 'hit', icon: 'shield' },
          { label: 'ฟิลด์ที่รับ', value: 'name, bio เท่านั้น', tone: 'hit', icon: 'zap' },
          { label: 'ฟิลด์ ROLE', value: 'ถูกตัดทิ้ง', tone: 'hit', icon: 'alert' },
          { label: 'ความปลอดภัย', value: 'ปิด Mass Assign', tone: 'hit', icon: 'db' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'คัดรับเฉพาะฟิลด์ที่อนุญาตด้วย Schema Allowlist — ไม่กระจาย ...req.body ลง DB',
          code: `const updateProfileDto = z.object({
  displayName: z.string().min(1).max(60),
  bio: z.string().max(200).optional(),
});
const data = updateProfileDto.parse(req.body); // role / credits หลุดไม่ได้
await db.users.update({ where: { id: req.session.userId }, data });`,
        },
      };
    }

    case 'neg_test': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เขียน Negative AuthZ Test ใน CI ให้ User A ลองเปิดของ User B แล้วต้องได้ 403 หรือ 404',
        nodes: baseNodes({
          uLabel: 'CI Test (User A)',
          uSub: 'ลอง GET/PATCH ของ B',
          uBadge: 'Negative Test',
          uTone: 'teal',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Server AuthZ',
          midSub: 'ตรวจ ownerId + Allowlist',
          midBadge: 'บังคับ 403/404',
          midTone: 'teal',
          midHighlight: true,
          dbColor: 'emerald',
          dbLabel: 'ข้อมูล User B',
          dbSub: 'ปลอดภัยในทุก PR',
          dbBadge: 'CI เขียว ✅',
          dbTone: 'teal',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'u-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ยิงทดสอบข้ามบัญชี',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: 'ไม่แตะของ B',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TEST TYPE', value: 'Negative AuthZ', tone: 'hit', icon: 'shield' },
          { label: 'USER A → B', value: 'ต้องได้ 403/404', tone: 'hit', icon: 'zap' },
          { label: 'MASS ASSIGN', value: 'role ยังเป็น user', tone: 'hit', icon: 'db' },
          { label: 'CI GATE', value: 'กันหลุดซ้ำ', tone: 'hit', icon: 'clock' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'Negative AuthZ Test: ยืนยันใน CI ว่า User A เข้าถึงของ User B ไม่ได้จริง',
          code: `test('User A cannot read or delete User B invoice', async () => {
  const res = await request(app)
    .get(\`/invoices/\${invoiceB.id}\`)
    .set('Authorization', \`Bearer \${tokenA}\`);
  expect([403, 404]).toContain(res.status);
});`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปเกราะป้องกัน IDOR และ Mass Assignment ฝั่งเซิร์ฟเวอร์',
        nodes: [
          {
            id: 'scoped',
            x: 155,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Scoped Query',
            sublabel: 'ownerId จาก Session',
            badge: 'กัน IDOR',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'dto',
            x: 375,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: 'DTO Allowlist',
            sublabel: 'ไม่รับ ...req.body',
            badge: 'กัน Mass Assign',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'ci',
            x: 595,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Negative Test',
            sublabel: 'A → B = 403/404',
            badge: 'กันหลุดใน CI',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-d',
            from: { x: 215, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'd-c',
            from: { x: 435, y: 255 },
            to: { x: 535, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'IDOR', value: 'Scoped Query', tone: 'hit', icon: 'db' },
          { label: 'OBSCURITY', value: 'UI/UUID ไม่พอ', tone: 'warn', icon: 'alert' },
          { label: 'MASS ASSIGN', value: 'DTO Allowlist', tone: 'hit', icon: 'shield' },
          { label: 'VERIFICATION', value: 'Negative Test', tone: 'hit', icon: 'zap' },
        ],
      };
    }
  }
}
