import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type CorsCookieMode =
  | 'sop_block'
  | 'cors_preflight'
  | 'cookie_flags'
  | 'wildcard_cred_bug';

export interface CorsCookieParams {
  mode: CorsCookieMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx: number;
}

export function simulateCorsCookies({ mode, toggleOn }: CorsCookieParams): StudioSimOutput {
  const withCreds = toggleOn || mode === 'wildcard_cred_bug';
  const isFault = mode === 'sop_block' || mode === 'wildcard_cred_bug';

  const cookieSlots =
    mode === 'cookie_flags'
      ? ['HttpOnly', 'Secure', 'SameSite']
      : mode === 'wildcard_cred_bug'
        ? ['ACAO: *', 'Cred: T', 'บล็อก!']
        : mode === 'cors_preflight'
          ? ['OPTIONS', '204 OK', 'POST ต่อ']
          : ['app.shop', '≠ api.', 'SOP กั้น'];

  const scene: StudioSimOutput['scene'] = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ 2.5 มิติแสดง Same-Origin Policy, CORS OPTIONS Preflight, ธง Cookie และบั๊ก Wildcard Credentials',
    nodes: [
      {
        id: 'browser-origin',
        x: 145,
        y: 220,
        kind: 'laptop',
        color: isFault ? 'rose' : 'teal',
        label: 'เว็บ app.shop.com',
        sublabel: withCreds ? 'ส่ง fetch(..., credentials: include)' : 'Origin ต้นทางของเบราว์เซอร์',
        badge: isFault ? 'JS อ่านผลไม่ได้!' : 'เบราว์เซอร์อนุญาต',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
      },
      {
        id: 'sop-shield',
        x: 405,
        y: 118,
        kind: 'shield',
        color: isFault ? 'rose' : mode === 'cors_preflight' ? 'amber' : 'emerald',
        label:
          mode === 'sop_block'
            ? 'Same-Origin Policy (SOP)'
            : mode === 'cors_preflight'
              ? 'ด่านตรวจ OPTIONS Preflight'
              : mode === 'cookie_flags'
                ? 'เกราะ Cookie Security'
                : 'CORS พัง: Wildcard + Cookie!',
        sublabel:
          mode === 'sop_block'
            ? 'คนละ Origin → เบราว์เซอร์ปิดกั้นไม่ให้ JS อ่านคำตอบ'
            : mode === 'cors_preflight'
              ? 'ถาม API ก่อนส่ง JSON / Authorization'
              : mode === 'cookie_flags'
                ? 'กัน XSS ขโมยคุกกี้ และกัน CSRF แอบยิงข้ามเว็บ'
                : 'ห้ามใช้ ACAO: * คู่กับ credentials: include',
        badge: isFault ? 'ถูกปฏิเสธ!' : mode === 'cors_preflight' ? '2 รอบ (OPTIONS+POST)' : 'ปลอดภัย',
        badgeTone: isFault ? 'fault' : mode === 'cors_preflight' ? 'amber' : 'teal',
        visible: true,
        fault: isFault,
        highlight: !isFault,
      },
      {
        id: 'api-server',
        x: 660,
        y: 220,
        kind: 'server',
        color: mode === 'wildcard_cred_bug' ? 'rose' : 'blue',
        label: 'API api.shop.com',
        sublabel:
          mode === 'sop_block'
            ? 'ไม่มี Header Access-Control-Allow-Origin'
            : mode === 'wildcard_cred_bug'
              ? 'ตอบ ACAO: * (ผิดกฎ Credentials!)'
              : 'ตอบ Allow-Origin ตรงโดเมนเป๊ะ',
        badge: mode === 'sop_block' ? 'API ตอบ 200 แต่ถูกบัง' : 'Origin: api.shop',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: mode === 'wildcard_cred_bug',
      },
      {
        id: 'cookie-vault',
        x: 405,
        y: 325,
        kind: mode === 'cookie_flags' ? 'key' : 'doc',
        color: mode === 'cookie_flags' ? 'emerald' : isFault ? 'rose' : 'violet',
        label: mode === 'cookie_flags' ? 'Set-Cookie ที่ตั้งธงครบ' : 'Header & Cookie Rules',
        sublabel:
          mode === 'cookie_flags'
            ? 'HttpOnly + Secure + SameSite=Lax'
            : mode === 'wildcard_cred_bug'
              ? 'ต้องระบุ Origin จริง + Allow-Credentials: true'
              : 'Origin = Scheme + Host + Port ต้องตรงทั้ง 3 ส่วน',
        badge: mode === 'cookie_flags' ? 'กัน XSS & CSRF' : 'กฎเบราว์เซอร์',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        scale: 0.9,
        metaSlots: cookieSlots,
      },
    ],
    links: [
      {
        id: 'br-to-shield',
        from: { x: 205, y: 196 },
        to: { x: 345, y: 138 },
        visible: true,
        color: isFault ? 'rose' : 'teal',
        label: mode === 'cors_preflight' ? '1. OPTIONS ถามก่อน' : 'fetch ข้าม Origin',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.3 },
      },
      {
        id: 'shield-to-api',
        from: { x: 465, y: 138 },
        to: { x: 600, y: 196 },
        visible: true,
        color: isFault ? 'rose' : mode === 'cors_preflight' ? 'amber' : 'blue',
        dashed: isFault,
        label:
          mode === 'sop_block'
            ? 'ไม่มี ACAO → ตัดผล!'
            : mode === 'wildcard_cred_bug'
              ? 'ACAO: * ใช้กับ Cookie ไม่ได้'
              : 'ผ่านด่าน CORS ฉลุย',
        labelTone: isFault ? 'fault' : 'amber',
        fault: isFault,
        packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#38bdf8' },
      },
    ],
  };

  if (mode === 'sop_block') {
    return {
      scene,
      hud: [
        { label: 'Origin', value: 'ต่างโดเมน', tone: 'warn' },
        { label: 'Preflight', value: 'ไม่ผ่าน CORS', tone: 'fault' },
        { label: 'JS อ่านผล', value: 'ถูก SOP บล็อก', tone: 'fault' },
        { label: 'คนบล็อกคือ', value: 'เบราว์เซอร์', tone: 'flow' },
      ],
      captionTh: 'Same-Origin Policy (SOP): แค่ Subdomain ต่างกัน (app.shop.com vs api.shop.com) ก็นับเป็นคนละ Origin แล้ว! เบราว์เซอร์จะบล็อกไม่ให้ JS อ่านคำตอบ (แต่ระวัง: Simple Request อาจวิ่งถึง Server แล้ว!)',
      codeSnippet: {
        language: 'http',
        caption: 'SOP เปรียบเทียบ 3 ส่วน: Scheme + Host + Port',
        code: `# Origin = <scheme>://<host>:<port>
https://app.shop.com:443  ≠  https://api.shop.com:443   (Host ต่าง)
http://localhost:3000     ≠  http://localhost:8080      (Port ต่าง)

# เบราว์เซอร์บล็อกเพราะ Response ขาด:
Access-Control-Allow-Origin: https://app.shop.com`,
      },
    };
  }

  if (mode === 'cors_preflight') {
    return {
      scene,
      hud: [
        { label: 'Origin', value: 'Allowlisted', tone: 'hit' },
        { label: 'Preflight', value: 'OPTIONS 204', tone: 'flow' },
        { label: 'JS อ่านผล', value: 'อนุญาตแล้ว', tone: 'hit' },
        { label: 'Cache ผล', value: 'Max-Age 600s', tone: 'hit' },
      ],
      captionTh: 'CORS Preflight: เมื่อส่ง Content-Type: application/json หรือแนบ Header Authorization เบราว์เซอร์จะยิงคำขอ OPTIONS ไปถาม API ก่อนเสมอ ถ้า API ตอบ Allow-Origin/Methods/Headers ตรงตามขอ ถึงจะส่งคำขอจริงตามไป!',
      codeSnippet: {
        language: 'http',
        caption: 'คำตอบ Preflight OPTIONS ที่ถูกต้องจาก API Server',
        code: `HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.shop.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 600
Vary: Origin`,
      },
    };
  }

  if (mode === 'cookie_flags') {
    return {
      scene,
      hud: [
        { label: 'HttpOnly', value: 'กัน XSS อ่าน', tone: 'hit' },
        { label: 'Secure', value: 'HTTPS เท่านั้น', tone: 'hit' },
        { label: 'SameSite', value: 'Lax (กัน CSRF)', tone: 'hit' },
        { label: 'เก็บ Token', value: 'ปลอดภัยกว่า LS', tone: 'hit' },
      ],
      captionTh: 'ธง 3 ตัวเหล็กของ Session Cookie: HttpOnly ปิดไม่ให้ JS อ่าน (กัน XSS ขโมยไปใช้ต่อ), Secure ส่งเฉพาะบน HTTPS, และ SameSite=Lax ไม่แนบ Cookie กับ POST จากเว็บแปลกหน้า (กัน CSRF)!',
      codeSnippet: {
        language: 'http',
        caption: 'Set-Cookie ที่ตั้งธงป้องกัน XSS และ CSRF ครบชุด',
        code: `Set-Cookie: sid=opaque_9f8a7c; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400

# HttpOnly  -> document.cookie มองไม่เห็น (กัน XSS ขโมย Token)
# Secure    -> ไม่ส่งผ่าน HTTP เปล่า
# SameSite  -> Lax กัน Cross-site POST (CSRF) แต่ยังคลิกลิงก์เข้าเว็บได้ปกติ`,
      },
    };
  }

  return {
    scene,
    hud: [
      { label: 'Allow-Origin', value: '* (ผิดกฎ!)', tone: 'fault' },
      { label: 'Credentials', value: 'include (เปิด)', tone: 'warn' },
      { label: 'JS อ่านผล', value: 'CORS Error!', tone: 'fault' },
      { label: 'วิธีแก้', value: 'ระบุ Origin จริง', tone: 'flow' },
    ],
    captionTh: 'บั๊ก CORS อันดับหนึ่งบน Production! เมื่อส่ง Cookie ข้ามโดเมน (credentials: include) เบราว์เซอร์ห้ามใช้ Access-Control-Allow-Origin: * เด็ดขาด ต้องตอบชื่อ Origin จริงจาก Allowlist พร้อม Access-Control-Allow-Credentials: true และ Vary: Origin!',
    codeSnippet: {
      language: 'http',
      caption: 'วิธีตั้ง CORS ให้ถูกต้องเมื่อต้องส่ง Cookie ข้าม Origin',
      code: `# ❌ ผิด! เบราว์เซอร์ปฏิเสธทันทีเมื่อแนบ Cookie:
# Access-Control-Allow-Origin: *
# Access-Control-Allow-Credentials: true

# ✅ ถูก: เช็ก Origin กับ Allowlist แล้วตอบชื่อโดเมนเป๊ะๆ + Vary: Origin
Access-Control-Allow-Origin: https://app.shop.com
Access-Control-Allow-Credentials: true
Vary: Origin`,
    },
  };
}
