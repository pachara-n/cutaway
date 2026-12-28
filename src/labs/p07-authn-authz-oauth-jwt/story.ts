import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeBaseNodes(opts?: {
  userSublabel?: string;
  userBadge?: string;
  userBadgeTone?: DioramaNodeSpec['badgeTone'];
  apiColor?: DioramaNodeSpec['color'];
  apiLabel?: string;
  apiSublabel?: string;
  apiBadge?: string;
  apiBadgeTone?: DioramaNodeSpec['badgeTone'];
  apiFault?: boolean;
  dbColor?: DioramaNodeSpec['color'];
  dbLabel?: string;
  dbSublabel?: string;
  dbBadge?: string;
  dbBadgeTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
  dbDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'client',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'ผู้ใช้ / เบราว์เซอร์',
      sublabel: opts?.userSublabel ?? 'GET /orders/99',
      badge: opts?.userBadge,
      badgeTone: opts?.userBadgeTone,
      visible: true,
    },
    {
      id: 'api',
      x: 370,
      y: 255,
      kind: 'server',
      color: opts?.apiColor ?? 'blue',
      label: opts?.apiLabel ?? 'API Server',
      sublabel: opts?.apiSublabel,
      badge: opts?.apiBadge,
      badgeTone: opts?.apiBadgeTone,
      fault: opts?.apiFault,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.dbColor ?? 'blue',
      label: opts?.dbLabel ?? 'User DB',
      sublabel: opts?.dbSublabel,
      badge: opts?.dbBadge,
      badgeTone: opts?.dbBadgeTone,
      fault: opts?.dbFault,
      dimmed: opts?.dbDimmed,
      visible: true,
    },
  ];
}

export function renderAuthStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'authn_vs_authz': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แยกด่าน AuthN (ยืนยันตัวตน 401) ออกจากด่าน AuthZ (ตรวจสิทธิ์ 403)',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'user_42',
            apiColor: 'teal',
            apiLabel: 'ด่าน 1: AuthN',
            apiSublabel: 'คุณคือใคร?',
            apiBadge: 'พลาด → 401',
            apiBadgeTone: 'amber',
            dbColor: 'violet',
            dbLabel: 'ด่าน 2: AuthZ',
            dbSublabel: 'เปิดไฟล์นี้ได้ไหม?',
            dbBadge: 'พลาด → 403',
            dbBadgeTone: 'fault',
          }),
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            label: 'แนบบัตรยืนยัน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            label: 'ผ่านแล้วตรวจสิทธิ์',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#fb7185', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'AUTHN', value: 'คุณคือใคร', tone: 'flow', icon: 'users' },
          { label: 'AUTHN พลาด', value: '401', tone: 'warn', icon: 'alert' },
          { label: 'AUTHZ', value: 'มีสิทธิ์ไหม', tone: 'flow', icon: 'shield' },
          { label: 'AUTHZ พลาด', value: '403', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'authn-authz-diff',
          icon: 'shield',
          title: 'อย่าจำสลับ 401 กับ 403',
          rows: [
            { label: '401 Unauthorized', value: 'ยังไม่รู้ว่าเป็นใคร', accent: 'amber' },
            { label: '403 Forbidden', value: 'รู้แล้ว แต่ห้ามเข้า!', accent: 'rose' },
          ],
          footnote: 'ล็อกอินผ่าน (AuthN) ไม่ได้แปลว่าเปิดดูของทุกคนได้ (AuthZ)',
        },
      };
    }

    case 'stateful_session': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Stateful Session เก็บสถานะใน Redis ทำให้ลบ Session แล้วเตะออกได้ทันที 0 วินาที',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'HttpOnly Cookie: sid',
            userBadge: 'โดนเตะทันที!',
            userBadgeTone: 'teal',
            apiColor: 'teal',
            apiSublabel: 'ถาม Redis ทุกคำขอ',
            dbColor: 'emerald',
            dbDimmed: true,
          }),
          {
            id: 'redis',
            x: 370,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'Redis Sessions',
            sublabel: 'DEL sid_8841',
            badge: 'Revoke 0 วินาที!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Cookie: sid_8841',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-redis',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'ไม่เจอ → ตอบ 401',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รูปแบบ', value: 'Session', tone: 'hit', icon: 'db' },
          { label: 'REVOCATION', value: '0 วินาที!', tone: 'hit', icon: 'shield' },
          { label: 'เช็ก REDIS', value: '~1 ms', tone: 'flow', icon: 'clock' },
          { label: 'COOKIE', value: 'HttpOnly', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'session-pros',
          icon: 'shield',
          title: 'ข้อดีใหญ่ของ Session',
          rows: [
            { label: 'กด Logout / แบนบัญชี', value: 'DEL key ใน Redis', accent: 'teal' },
            { label: 'คำขอถัดไป', value: 'โดน 401 ทันที!', accent: 'teal' },
          ],
          footnote: 'ทุกเครื่องที่ใช้ Session นั้นจะหลุดพร้อมกันใน 0 วินาที',
        },
      };
    }

    case 'session_cost': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Session มีต้นทุนคือแวะถาม Redis ราว 1 มิลลิวินาทีในทุกคำขอ',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'Cookie: sid_8841',
            apiColor: 'teal',
            apiSublabel: 'Lookup Redis ~1 ms',
            dbColor: 'emerald',
            dbDimmed: true,
          }),
          {
            id: 'redis',
            x: 370,
            y: 68,
            kind: 'bucket',
            color: 'amber',
            label: 'Redis Sessions',
            sublabel: 'อ่าน ~1 ms/req',
            badge: 'ต้องดูแล Redis',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-redis',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: 'ถามทุกครั้ง (+1 ms)',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 1.2 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เวลาเพิ่ม', value: '+1 ms', tone: 'warn', icon: 'clock' },
          { label: 'ที่เก็บกลาง', value: 'Redis', tone: 'flow', icon: 'db' },
          { label: 'ควบคุมสิทธิ์', value: '100%', tone: 'hit', icon: 'shield' },
          { label: 'เหมาะกับ', value: 'เว็บส่วนใหญ่', tone: 'hit', icon: 'users' },
        ],
        noteCard: {
          id: 'session-tradeoff',
          icon: 'clock',
          title: 'ข้อแลกเปลี่ยนที่คุ้มค่า',
          rows: [
            { label: 'ข้อเสีย', value: 'แวะเช็ก Redis +1 ms', accent: 'amber' },
            { label: 'ข้อดี', value: 'สั่ง Logout ทุกเครื่องได้ทันที', accent: 'teal' },
          ],
          footnote: 'ถ้าไม่ได้ทำระบบข้ามหลายโดเมน Session มักง่ายและปลอดภัยกว่า',
        },
      };
    }

    case 'stateless_jwt': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Stateless JWT ฝังข้อมูลและลายเซ็นไว้ในตัว ทำให้ API ตรวจได้โดยไม่ถาม DB',
        nodes: makeBaseNodes({
          userSublabel: 'Authorization: Bearer ...',
          userBadge: 'ถือ JWT เอง',
          userBadgeTone: 'teal',
          apiColor: 'teal',
          apiSublabel: 'ตรวจลายเซ็น + exp',
          apiBadge: 'ไม่ถาม DB',
          apiBadgeTone: 'teal',
          dbColor: 'slate',
          dbSublabel: 'ไม่ได้ใช้งาน',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'JWT (ลายเซ็นดิจิทัล)',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เช็ก DB', value: '0 ครั้ง', tone: 'hit', icon: 'db' },
          { label: 'VERIFY TIME', value: '< 0.1 ms', tone: 'hit', icon: 'zap' },
          { label: 'รูปแบบ', value: 'Stateless', tone: 'flow', icon: 'shield' },
          { label: 'REVOCATION', value: 'ระวัง!', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'jwt-parts',
          icon: 'bolt',
          title: 'JWT ข้างในมีอะไร',
          rows: [
            { label: 'Header + Payload', value: 'sub, role, exp (อ่านได้!)', accent: 'amber' },
            { label: 'Signature', value: 'กันแอบแก้ข้อมูล', accent: 'teal' },
          ],
          footnote: 'JWT ไม่ได้เข้ารหัสลับ แค่ลงลายเซ็น — ห้ามใส่รหัสผ่านข้างใน',
        },
        codeSnippet: {
          language: 'json',
          caption: 'Payload ใน JWT ถูกแค่ Base64 ไม่ได้เข้ารหัส ใครก็ถอดอ่านได้',
          code: `{
  "sub": "user_42",
  "role": "member",
  "iat": 1735390000,
  "exp": 1735390900
}`,
        },
      };
    }

    case 'jwt_revocation_gap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตาย Stateless JWT เมื่อแบนบัญชีใน DB แล้ว โจรที่ถือ JWT เดิมยังยิง API ผ่านจนกว่าจะหมดอายุ',
        nodes: makeBaseNodes({
          userSublabel: 'โจร / พนักงานลาออก',
          userBadge: 'ยังใช้ JWT เดิม!',
          userBadgeTone: 'fault',
          apiColor: 'rose',
          apiSublabel: 'ตรวจแค่ลายเซ็น',
          apiBadge: 'หลุด 200 OK!',
          apiBadgeTone: 'fault',
          apiFault: true,
          dbColor: 'emerald',
          dbSublabel: 'isBanned = true',
          dbBadge: 'แบนแล้ว!',
          dbBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ผ่านฉลุย 200 OK!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: 'ไม่ได้ถาม DB',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สถานะใน DB', value: 'ถูกแบน!', tone: 'warn', icon: 'db' },
          { label: 'API ตอบโจร', value: '200 OK!', tone: 'fault', icon: 'alert' },
          { label: 'ถ้า TTL = 7 วัน', value: 'รั่ว 7 วัน', tone: 'fault', icon: 'clock' },
          { label: 'REVOCATION', value: 'ทำไม่ได้', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'jwt-gap-alert',
          icon: 'flag',
          title: 'จุดตาย Stateless JWT',
          rows: [
            { label: 'ลบที่เบราว์เซอร์เรา', value: 'สำเนาของโจรไม่หาย', accent: 'rose' },
            { label: 'แบนใน Database', value: 'API ไม่รู้เพราะไม่ถาม DB', accent: 'rose' },
          ],
          footnote: 'JWT ยิ่งอายุยาว (เช่น 30 วัน) หน้าต่างความเสียหายยิ่งกว้าง',
        },
      };
    }

    case 'refresh_rotation': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Access JWT อายุสั้น 5–15 นาที คู่กับ Refresh Token Rotation ใน HttpOnly Cookie',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'Access 15m + Cookie',
            apiColor: 'teal',
            apiSublabel: 'ตรวจ Access สั้น',
            dbColor: 'emerald',
            dbLabel: 'Refresh Store',
            dbSublabel: 'หมุนใบใหม่ทุกครั้ง',
            dbBadge: '1-Time Use',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'cookie-key',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'teal',
            label: 'Access JWT',
            sublabel: 'หมดอายุใน 5–15 นาที',
            badge: 'แผลแคบลง',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Access + Refresh',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-key',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            label: 'TTL ≤ 15 นาที',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Rotate R1 → R2',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ACCESS TTL', value: '5–15 นาที', tone: 'hit', icon: 'clock' },
          { label: 'REFRESH', value: 'HttpOnly', tone: 'hit', icon: 'shield' },
          { label: 'ROTATION', value: 'ใช้ครั้งเดียว', tone: 'hit', icon: 'zap' },
          { label: 'STORAGE', value: 'ไม่ใช้ localStorage', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'two-token-design',
          icon: 'shield',
          title: 'แบ่ง 2 ใบให้ลงตัว',
          rows: [
            { label: 'Access JWT', value: '5–15 นาที ยิง API เร็ว', accent: 'teal' },
            { label: 'Refresh Token', value: 'HttpOnly Cookie + Rotate', accent: 'teal' },
          ],
          footnote: 'ต่ออายุทีไร เปลี่ยน Refresh ใบใหม่และทิ้งใบเก่าทันที',
        },
        codeSnippet: {
          language: 'http',
          caption: 'เก็บ Refresh Token ใน Cookie ที่ JS อ่านไม่ได้ กัน XSS ขโมย',
          code: `Set-Cookie: refresh_token=rt_v2_9f8a...;
  HttpOnly; Secure; SameSite=Lax; Path=/auth/refresh; Max-Age=604800`,
        },
      };
    }

    case 'reuse_detection': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อมีการเอา Refresh Token ใบเก่ามาใช้ซ้ำ ระบบตรวจพบ Reuse และล้างทั้ง Family ทันที',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'ส่ง R1 ที่ถูกใช้ไปแล้ว!',
            userBadge: 'สงสัยโดนขโมย!',
            userBadgeTone: 'fault',
            apiColor: 'amber',
            apiBadge: 'Revoke Family',
            apiBadgeTone: 'fault',
            dbColor: 'rose',
            dbLabel: 'Refresh Store',
            dbSublabel: 'R1 ถูกใช้ไปแล้ว!',
            dbBadge: 'ล้าง R1, R2 ทั้งสาย!',
            dbBadgeTone: 'fault',
            dbFault: true,
          }),
          {
            id: 'shield',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'rose',
            label: 'Reuse Detection',
            sublabel: 'บังคับล็อกอินใหม่',
            badge: 'ตัดไฟต้นลม',
            badgeTone: 'fault',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ใช้ R1 ซ้ำ → 401',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'api-shield',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'rose',
            label: 'แจ้งเตือนโดนขโมย',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'DELETE family_id',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เหตุการณ์', value: 'Reuse R1!', tone: 'fault', icon: 'alert' },
          { label: 'การตอบสนอง', value: 'ล้างทั้งสาย', tone: 'hit', icon: 'shield' },
          { label: 'สถานะผู้ใช้', value: 'Login ใหม่', tone: 'warn', icon: 'users' },
          { label: 'โจร', value: 'โดนตัดออก', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'reuse-logic',
          icon: 'bolt',
          title: 'ทำไมใบเก่าโผล่มาแปลว่าโดนขโมย',
          rows: [
            { label: 'เจ้าของจริงหมุนแล้ว', value: 'R1 → R2', accent: 'teal' },
            { label: 'มีคนยื่น R1 มาอีกรอบ', value: 'ล้าง R1+R2 ทั้ง Family!', accent: 'rose' },
          ],
          footnote: 'บังคับทั้งคู่ล็อกอินใหม่ ปลอดภัยทันทีเมื่อ Token รั่ว',
        },
      };
    }

    case 'oauth_oidc': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'OAuth2 (+PKCE) ใช้ขอสิทธิ์เข้าถึงทรัพยากร ส่วน OIDC ต่อยอดเพื่อยืนยันตัวตนด้วย ID Token',
        nodes: makeBaseNodes({
          userSublabel: 'แอป / มือถือ (PKCE)',
          apiColor: 'violet',
          apiLabel: 'OAuth2 Server',
          apiSublabel: 'Access Token (สิทธิ์)',
          apiBadge: 'Authorization',
          apiBadgeTone: 'violet',
          dbColor: 'teal',
          dbLabel: 'OIDC Layer',
          dbSublabel: 'ID Token (ตัวตน)',
          dbBadge: 'Authentication',
          dbBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            label: 'Auth Code + PKCE',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'คืน Access + ID Token',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'OAUTH2', value: 'ขอสิทธิ์', tone: 'flow', icon: 'shield' },
          { label: 'OIDC', value: 'ยืนยันตัวตน', tone: 'hit', icon: 'users' },
          { label: 'SPA/MOBILE', value: 'ใช้ +PKCE', tone: 'hit', icon: 'zap' },
          { label: 'TOKENS', value: 'Access ≠ ID', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'oauth-vs-oidc',
          icon: 'flag',
          title: 'แยกไม่ให้จำสลับ',
          rows: [
            { label: 'OAuth2 (Access Token)', value: 'ขอสิทธิ์อ่าน Google Drive', accent: 'violet' },
            { label: 'OIDC (ID Token)', value: 'ปุ่ม "Login with Google"', accent: 'teal' },
          ],
          footnote: 'แอปมือถือ/SPA ต้องใช้ Authorization Code + PKCE เสมอ',
        },
      };
    }

    case 'rbac_ownership': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตรวจ RBAC และ Ownership Check ทุก Endpoint เพื่อกันช่องโหว่ IDOR',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'user_42 ขอ order_99',
            userBadge: 'ของ user_99!',
            userBadgeTone: 'fault',
            apiColor: 'teal',
            apiSublabel: '42 ≠ 99 → บล็อก!',
            apiBadge: '403 Forbidden',
            apiBadgeTone: 'fault',
            dbColor: 'emerald',
            dbLabel: 'Orders DB',
            dbSublabel: 'ownerId = user_99',
            dbBadge: 'ปลอดภัย',
            dbBadgeTone: 'teal',
            dbDimmed: true,
          }),
          {
            id: 'guard',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'RBAC + Owner',
            sublabel: 'order.ownerId === req.user.id',
            badge: 'กัน IDOR',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: '403 Forbidden',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'api-guard',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'เช็กเจ้าของจริง',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#fb7185', speed: 0.9 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'AUTHN', value: 'ผ่าน (user_42)', tone: 'hit', icon: 'users' },
          { label: 'OWNERSHIP', value: '42 ≠ 99!', tone: 'fault', icon: 'alert' },
          { label: 'RESPONSE', value: '403', tone: 'hit', icon: 'shield' },
          { label: 'IDOR', value: 'ถูกบล็อก', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'idor-defense',
          icon: 'shield',
          title: 'กติกาเหล็กกัน IDOR',
          rows: [
            { label: 'userId ที่เชื่อได้', value: 'แกะจาก Session/Token', accent: 'teal' },
            { label: 'ห้ามเชื่อ', value: 'userId ใน request body', accent: 'rose' },
          ],
          footnote: 'ล็อกอินผ่านแล้วยังต้องตรวจ Role + Ownership ทุก Route',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ตรวจ Ownership จากผู้ใช้ใน Token ไม่ใช่จาก Body หรือ Query',
          code: `const order = await db.orders.findUnique({ where: { id: orderId } });
if (!order) return res.status(404).end();
if (order.ownerId !== req.user.id && req.user.role !== 'admin') {
  return res.status(403).json({ code: 'FORBIDDEN' }); // กัน IDOR
}`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุประบบยืนยันตัวตนและตรวจสิทธิ์ที่ปลอดภัยครบทุกด่าน',
        nodes: [
          ...makeBaseNodes({
            apiColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'RBAC + Ownership',
            dbBadge: 'ปลอดภัยครบ',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'shield',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'AuthN + AuthZ',
            sublabel: 'Session / Short JWT',
            badge: 'Revoke ได้',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'api-shield',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'api-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SESSION', value: '0 วิ Revoke', tone: 'hit', icon: 'shield' },
          { label: 'ACCESS JWT', value: '5–15 นาที', tone: 'hit', icon: 'clock' },
          { label: 'REFRESH', value: 'Rotate', tone: 'hit', icon: 'zap' },
          { label: 'AUTHZ', value: '403 กัน IDOR', tone: 'hit', icon: 'users' },
        ],
      };
    }
  }
}
