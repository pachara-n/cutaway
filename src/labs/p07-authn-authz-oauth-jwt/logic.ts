import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

export type AuthMode =
  | 'stateful_session'
  | 'jwt_revocation_gap'
  | 'refresh_rotation'
  | 'oauth_rbac_guard';

export interface AuthSimParams {
  mode: AuthMode;
  sliderValue: number; // Access Token TTL in minutes (5..60)
  toggleOn: boolean; // Toggle: บัญชีโดนแบน / ถูกขโมย Token
  stepIdx: number;
}

export function simulateAuthFlow({
  mode,
  sliderValue,
  toggleOn: isRevoked,
}: AuthSimParams): StudioSimOutput {
  const ttlMin = Math.max(5, Math.min(60, sliderValue || 15));

  if (mode === 'stateful_session') {
    const blocked = isRevoked;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพการทำงานของ Stateful Session และ Redis Store ที่ยกเลิกสิทธิ์ได้ทันที',
      nodes: [
        {
          id: 'client',
          x: 135,
          y: 230,
          kind: 'laptop',
          color: blocked ? 'rose' : 'blue',
          label: 'Browser / App',
          sublabel: 'Cookie: sid=9a8f',
          badge: blocked ? '401 โดนเตะออก!' : 'ส่ง Session ID',
          badgeTone: blocked ? 'fault' : 'neutral',
          visible: true,
          fault: blocked,
        },
        {
          id: 'api',
          x: 405,
          y: 230,
          kind: 'server',
          color: blocked ? 'amber' : 'teal',
          label: 'API Server',
          sublabel: 'เช็ก sid ทุกครั้ง',
          badge: blocked ? 'ไม่เจอ sid -> ปฏิเสธ' : 'ผ่าน AuthN',
          badgeTone: blocked ? 'amber' : 'teal',
          visible: true,
        },
        {
          id: 'redis',
          x: 665,
          y: 230,
          kind: 'database',
          color: blocked ? 'teal' : 'emerald',
          label: 'Session Store (Redis)',
          sublabel: blocked ? 'DEL sid:9a8f แล้ว' : 'sid:9a8f -> user_42',
          badge: blocked ? 'เพิกถอนทันที 0 วิ' : 'Lookup ~1ms',
          badgeTone: 'teal',
          metaSlots: blocked ? ['EMPTY'] : ['sid:9a8f', 'u:42'],
          visible: true,
          highlight: blocked,
        },
      ],
      links: [
        {
          id: 'c-to-api',
          from: { x: 198, y: 230 },
          to: { x: 342, y: 230 },
          visible: true,
          color: blocked ? 'rose' : 'blue',
          label: blocked ? '401 Unauthorized' : 'Cookie: HttpOnly',
          labelTone: blocked ? 'fault' : 'neutral',
          fault: blocked,
          packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: blocked ? '#fb7185' : '#2dd4bf' },
        },
        {
          id: 'api-to-redis',
          from: { x: 468, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: 'teal',
          label: blocked ? 'GET sid -> null' : 'GET sid (1ms)',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'ความไวการแบน', value: '0 วินาที', tone: 'hit' },
        { label: 'เช็ก Redis', value: 'ทุก Request', tone: 'warn' },
        { label: 'ช่องโหว่แบน', value: '0 นาที', tone: 'hit' },
        { label: 'สถานะตอนนี้', value: blocked ? 'บล็อกทันที!' : 'ล็อกอินปกติ', tone: blocked ? 'hit' : 'flow' },
      ],
      captionTh: blocked
        ? 'Stateful Session: แค่ลบ key ออกจาก Redis เครื่องเดียว คำขอที่แอบใช้ Session ID เดิมจะโดนดีด 401 ทันทีใน 0 วินาที!'
        : 'Stateful Session เก็บสถานะไว้ที่ Redis ฝั่งหลังบ้าน ทุกคำขอต้องแวะเช็ก 1 ms แต่ได้ความสามารถในการเตะผู้ใช้ออกทันทีเมื่อเกิดเหตุ',
      codeSnippet: {
        language: 'ts',
        caption: 'ลบ Session ใน Redis เพื่อเตะผู้ใช้ออกทันที (Instant Revocation)',
        code: `// เมื่อผู้ใช้กด Logout All หรือโดนแบนบัญชี
await redis.del(\`session:\${sessionId}\`);
// Request ถัดไปที่ส่ง Cookie เดิมมาจะไม่เจอ key และโดน 401 ทันที`,
      },
    };
  }

  if (mode === 'jwt_revocation_gap') {
    const leaked = isRevoked;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพจุดตายของ Stateless JWT ที่ยกเลิกก่อนหมดอายุไม่ได้',
      nodes: [
        {
          id: 'attacker',
          x: 135,
          y: 230,
          kind: 'laptop',
          color: leaked ? 'rose' : 'amber',
          label: leaked ? 'เครื่องโจร (ถือ JWT เดิม)' : 'Client (ถือ JWT)',
          sublabel: `exp: อีก ${ttlMin} นาที`,
          badge: leaked ? 'บัญชีโดนแบนแล้ว!' : 'Stateless Token',
          badgeTone: leaked ? 'fault' : 'amber',
          visible: true,
          fault: leaked,
        },
        {
          id: 'api',
          x: 415,
          y: 230,
          kind: 'key',
          color: leaked ? 'rose' : 'blue',
          label: 'API Server (ตรวจลายเซ็น)',
          sublabel: 'Verify Signature เท่านั้น',
          badge: leaked ? '200 OK (หลุดเข้าได้!)' : 'ไม่ต้องถาม DB',
          badgeTone: leaked ? 'fault' : 'neutral',
          metaSlots: [`TTL:${ttlMin}m`, 'SIG:OK'],
          visible: true,
          fault: leaked,
        },
        {
          id: 'db',
          x: 665,
          y: 230,
          kind: 'database',
          color: 'slate',
          label: 'User DB (ไม่ได้แวะถาม)',
          sublabel: leaked ? 'status = BANNED' : 'status = ACTIVE',
          badge: 'ไม่ถูกเรียกเช็ก',
          badgeTone: 'neutral',
          dimmed: true,
          visible: true,
        },
      ],
      links: [
        {
          id: 'c-to-api',
          from: { x: 198, y: 230 },
          to: { x: 352, y: 230 },
          visible: true,
          color: leaked ? 'rose' : 'amber',
          label: leaked ? `ยังผ่านได้อีก ${ttlMin} นาที!` : 'Bearer <JWT>',
          labelTone: leaked ? 'fault' : 'amber',
          fault: leaked,
          packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: leaked ? '#fb7185' : '#fbbf24' },
        },
        {
          id: 'api-to-db',
          from: { x: 478, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: 'slate',
          dashed: true,
          dimmed: true,
          label: 'ไม่แวะเช็ก DB',
          labelTone: 'neutral',
          packet: { mode: 'none' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'ความไวการแบน', value: `รอ ${ttlMin} นาที`, tone: leaked ? 'fault' : 'warn' },
        { label: 'เช็ก Redis', value: '0 ครั้ง', tone: 'flow' },
        { label: 'ช่องโหว่แบน', value: `${ttlMin} นาที`, tone: ttlMin > 15 ? 'fault' : 'warn' },
        { label: 'สถานะตอนนี้', value: leaked ? 'JWT ยังใช้ได้!' : 'Stateless ไว', tone: leaked ? 'fault' : 'warn' },
      ],
      captionTh: leaked
        ? `จุดตาย Stateless JWT: แม้สั่งแบนบัญชีใน DB แล้ว แต่เซิร์ฟเวอร์ตรวจแค่ลายเซ็นกับวันหมดอายุ โจรยังถือ JWT เดิมยิง API ผ่านฉลุยไปอีก ${ttlMin} นาที!`
        : `Stateless JWT เร็วเพราะไม่ต้องถาม Redis แต่แลกมากับการยกเลิกสิทธิ์กลางคันไม่ได้ ลองกดสวิตช์ "จำลองบัญชีโดนแบน" หรือเลื่อนอายุ Token ดู!`,
      codeSnippet: {
        language: 'ts',
        caption: 'กับดัก JWT อายุยาว — แค่ jwt.verify() ไม่รู้ว่าบัญชีโดนแบนไปแล้ว',
        code: `// อันตรายถ้าตั้ง expiresIn ยาว เช่น '7d' หรือ '30d'
const payload = jwt.verify(token, PUBLIC_KEY);
// ตรวจแค่ลายเซ็น + exp ไม่ได้รู้เลยว่า user ถูกแบนใน DB แล้ว!`,
      },
    };
  }

  if (mode === 'refresh_rotation') {
    const theftDetected = isRevoked;
    const shortTtl = Math.min(15, ttlMin);
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ Short-lived Access Token คู่กับ Refresh Token Rotation และ Reuse Detection',
      nodes: [
        {
          id: 'client',
          x: 130,
          y: 230,
          kind: 'laptop',
          color: theftDetected ? 'rose' : 'blue',
          label: theftDetected ? 'ส่ง Refresh ซ้ำ (Reuse!)' : 'Client App',
          sublabel: `Access ${shortTtl}m + Cookie`,
          badge: theftDetected ? 'ตรวจพบโจร!' : 'หมุน Token ทุกครั้ง',
          badgeTone: theftDetected ? 'fault' : 'teal',
          visible: true,
          fault: theftDetected,
        },
        {
          id: 'auth',
          x: 405,
          y: 165,
          kind: 'shield',
          color: theftDetected ? 'rose' : 'teal',
          label: 'Auth Server',
          sublabel: 'Refresh Rotation',
          badge: theftDetected ? 'สั่งล้างทั้ง Family!' : 'ออกคู่ Token ใหม่',
          badgeTone: theftDetected ? 'fault' : 'teal',
          metaSlots: theftDetected ? ['REUSE!', 'REVOKE'] : ['RT#2', 'OK'],
          visible: true,
          highlight: !theftDetected,
          fault: theftDetected,
        },
        {
          id: 'api',
          x: 405,
          y: 315,
          kind: 'server',
          color: 'blue',
          label: 'Resource API',
          sublabel: `รับ JWT สั้น (${shortTtl}m)`,
          badge: 'Stateless ไว',
          badgeTone: 'neutral',
          visible: true,
        },
        {
          id: 'family',
          x: 665,
          y: 230,
          kind: 'database',
          color: theftDetected ? 'amber' : 'emerald',
          label: 'Refresh Family DB',
          sublabel: theftDetected ? 'ยกเลิกทุกเครื่องแล้ว' : 'เก็บ Hash ของ RT ล่าสุด',
          badge: theftDetected ? 'Family Revoked' : '1-Time Use',
          badgeTone: theftDetected ? 'amber' : 'teal',
          metaSlots: theftDetected ? ['RT:DEAD'] : ['RT#1:X', 'RT#2:OK'],
          visible: true,
        },
      ],
      links: [
        {
          id: 'c-auth',
          from: { x: 192, y: 215 },
          to: { x: 342, y: 175 },
          visible: true,
          color: theftDetected ? 'rose' : 'teal',
          label: theftDetected ? 'RT#1 ใช้ซ้ำ!' : 'POST /refresh',
          labelTone: theftDetected ? 'fault' : 'teal',
          fault: theftDetected,
          packet: { mode: 'bounce', outboundColor: theftDetected ? '#fb7185' : '#2dd4bf', returnColor: '#38bdf8' },
        },
        {
          id: 'auth-db',
          from: { x: 468, y: 178 },
          to: { x: 602, y: 220 },
          visible: true,
          color: theftDetected ? 'rose' : 'emerald',
          label: theftDetected ? 'Revoke ทั้งสาย!' : 'หมุน RT#1 -> RT#2',
          labelTone: theftDetected ? 'fault' : 'teal',
          packet: { mode: 'forward', outboundColor: theftDetected ? '#fb7185' : '#34d399' },
        },
        {
          id: 'c-api',
          from: { x: 192, y: 250 },
          to: { x: 342, y: 305 },
          visible: true,
          color: 'blue',
          label: `Access JWT (${shortTtl}m)`,
          labelTone: 'neutral',
          dimmed: theftDetected,
          packet: { mode: theftDetected ? 'none' : 'forward', outboundColor: '#38bdf8' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'อายุ Access', value: `${shortTtl} นาที`, tone: 'hit' },
        { label: 'Refresh RT', value: 'ใช้ครั้งเดียว', tone: 'hit' },
        { label: 'กันขโมย RT', value: theftDetected ? 'จับได้แล้ว!' : 'Reuse Detect', tone: theftDetected ? 'warn' : 'hit' },
        { label: 'จุดสมดุล', value: 'ไว + คุมได้', tone: 'hit' },
      ],
      captionTh: theftDetected
        ? 'Refresh Token Reuse Detection: เมื่อโจรเอา Refresh Token เก่าที่ถูกใช้ไปแล้วมายิงซ้ำ ระบบรู้ทันทีว่าโดนขโมย จึงสั่งยกเลิกทั้ง Family บังคับล็อกอินใหม่!'
        : `ท่ามาตรฐานงานจริง: ตั้ง Access JWT ให้สั้น (${shortTtl} นาที) และเก็บ Refresh Token ใน HttpOnly Cookie แบบใช้แล้วทิ้ง (Rotate) เพื่อคุมช่องโหว่ให้แคบที่สุด`,
      codeSnippet: {
        language: 'ts',
        caption: 'Refresh Token Rotation + Reuse Detection',
        code: `const record = await db.refreshTokens.findByHash(sha256(rt));
if (record.usedAt) {
  // มีคนเอา RT เก่ามาใช้ซ้ำ! สงสัยโดนขโมย -> ล้างทั้ง family
  await db.refreshTokens.revokeFamily(record.familyId);
  throw new UnauthorizedError('TOKEN_REUSE_DETECTED');
}`,
      },
    };
  }

  // oauth_rbac_guard
  const isIdorAttempt = isRevoked;
  const scene: DioramaSceneSpec = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพแยก AuthN (OAuth2+PKCE/OIDC) ออกจาก AuthZ (RBAC และ Ownership Check)',
    nodes: [
      {
        id: 'app',
        x: 130,
        y: 230,
        kind: 'laptop',
        color: 'blue',
        label: 'SPA / Mobile App',
        sublabel: 'OAuth2 + PKCE',
        badge: 'GET /orders/999',
        badgeTone: 'neutral',
        visible: true,
      },
      {
        id: 'authn',
        x: 345,
        y: 165,
        kind: 'key',
        color: 'teal',
        label: '1. AuthN (OIDC)',
        sublabel: 'คุณคือใคร?',
        badge: 'ผ่าน: user_42',
        badgeTone: 'teal',
        metaSlots: ['sub:42', 'role:usr'],
        visible: true,
      },
      {
        id: 'authz',
        x: 525,
        y: 285,
        kind: 'shield',
        color: isIdorAttempt ? 'rose' : 'emerald',
        label: '2. AuthZ (RBAC + Owner)',
        sublabel: 'มีสิทธิ์แตะข้อมูลนี้ไหม?',
        badge: isIdorAttempt ? '403 ไม่ใช่เจ้าของ!' : '200 เจ้าของตัวจริง',
        badgeTone: isIdorAttempt ? 'fault' : 'teal',
        metaSlots: isIdorAttempt ? ['42!=99', '403!'] : ['42==42', 'ALLOW'],
        visible: true,
        fault: isIdorAttempt,
        highlight: !isIdorAttempt,
      },
      {
        id: 'db',
        x: 685,
        y: 205,
        kind: 'database',
        color: isIdorAttempt ? 'slate' : 'emerald',
        label: 'Orders DB',
        sublabel: isIdorAttempt ? 'owner_id = 99 (ปกป้องไว้)' : 'owner_id = 42',
        badge: isIdorAttempt ? 'ปลอดภัยจาก IDOR' : 'ส่งข้อมูลกลับ',
        badgeTone: 'teal',
        dimmed: isIdorAttempt,
        visible: true,
      },
    ],
    links: [
      {
        id: 'app-authn',
        from: { x: 192, y: 215 },
        to: { x: 282, y: 175 },
        visible: true,
        color: 'teal',
        label: 'AuthN: 401 ถ้าไม่รู้จัก',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf' },
      },
      {
        id: 'authn-authz',
        from: { x: 405, y: 185 },
        to: { x: 472, y: 258 },
        visible: true,
        color: isIdorAttempt ? 'rose' : 'amber',
        label: isIdorAttempt ? 'ขอ order ของ user_99' : 'ตรวจ owner_id',
        labelTone: isIdorAttempt ? 'fault' : 'amber',
        fault: isIdorAttempt,
        packet: { mode: 'forward', outboundColor: isIdorAttempt ? '#fb7185' : '#fbbf24' },
      },
      {
        id: 'authz-db',
        from: { x: 582, y: 268 },
        to: { x: 632, y: 230 },
        visible: true,
        color: isIdorAttempt ? 'slate' : 'emerald',
        dashed: isIdorAttempt,
        dimmed: isIdorAttempt,
        label: isIdorAttempt ? 'บล็อก 403' : 'WHERE owner_id=42',
        labelTone: isIdorAttempt ? 'fault' : 'teal',
        packet: { mode: isIdorAttempt ? 'none' : 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf' },
      },
    ],
  };

  return {
    scene,
    hud: [
      { label: 'ชั้น AuthN', value: 'ผ่าน (u:42)', tone: 'hit' },
      { label: 'ชั้น AuthZ', value: isIdorAttempt ? '403 ปฏิเสธ' : '200 อนุญาต', tone: isIdorAttempt ? 'warn' : 'hit' },
      { label: 'รหัส HTTP', value: isIdorAttempt ? '403 Forbidden' : '200 OK', tone: isIdorAttempt ? 'warn' : 'hit' },
      { label: 'กัน IDOR', value: 'ตรวจ Owner', tone: 'hit' },
    ],
    captionTh: isIdorAttempt
      ? 'AuthN ผ่านไม่ได้แปลว่า AuthZ ผ่าน! user_42 ล็อกอินถูกจริง (ไม่โดน 401) แต่แอบขอใบเสร็จของ user_99 จึงต้องโดนชั้น Ownership Check ดีด 403 Forbidden ทันที!'
      : 'OAuth2 + PKCE กับ OIDC ตอบคำถาม AuthN (คุณคือใคร) ส่วน RBAC + Ownership Check ตอบคำถาม AuthZ (คุณมีสิทธิ์ดูออเดอร์นี้ไหม) — ต้องตรวจทั้งคู่ทุก Endpoint',
    codeSnippet: {
      language: 'ts',
      caption: 'แยก 401 (AuthN) กับ 403 (AuthZ) และบังคับเช็ก Ownership จาก Token เสมอ',
      code: `// 1) AuthN: req.user มาจาก Session/JWT ที่ตรวจลายเซ็นแล้ว (ไม่ใช่ req.body.userId!)
const order = await db.orders.findUnique({ where: { id: req.params.id } });
// 2) AuthZ: ตรวจ Role หรือ Ownership ทุกครั้งกัน IDOR
if (order.ownerId !== req.user.id && req.user.role !== 'admin') {
  return res.status(403).json({ error: 'FORBIDDEN' });
}`,
    },
  };
}
