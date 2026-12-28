import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function corsNodes(opts?: {
  bColor?: DioramaNodeSpec['color'];
  bSub?: string;
  bBadge?: string;
  bBadgeTone?: DioramaNodeSpec['badgeTone'];
  bFault?: boolean;
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midBadgeTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  sColor?: DioramaNodeSpec['color'];
  sSub?: string;
  sBadge?: string;
  sBadgeTone?: DioramaNodeSpec['badgeTone'];
}): DioramaNodeSpec[] {
  return [
    {
      id: 'browser',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts?.bColor ?? 'blue',
      label: 'Browser',
      sublabel: opts?.bSub ?? 'app.shop.com',
      badge: opts?.bBadge,
      badgeTone: opts?.bBadgeTone,
      fault: opts?.bFault,
      visible: true,
    },
    {
      id: 'gate',
      x: 375,
      y: 255,
      kind: opts?.midKind ?? 'shield',
      color: opts?.midColor ?? 'amber',
      label: opts?.midLabel ?? 'ด่านเบราว์เซอร์',
      sublabel: opts?.midSub,
      badge: opts?.midBadge,
      badgeTone: opts?.midBadgeTone,
      fault: opts?.midFault,
      highlight: opts?.midHighlight,
      visible: true,
    },
    {
      id: 'api',
      x: 625,
      y: 255,
      kind: 'server',
      color: opts?.sColor ?? 'blue',
      label: 'API Server',
      sublabel: opts?.sSub ?? 'api.shop.com',
      badge: opts?.sBadge,
      badgeTone: opts?.sBadgeTone,
      visible: true,
    },
  ];
}

export function renderCorsStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'origin_def':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Origin ประกอบด้วย Scheme, Host และ Port ต่างกันนิดเดียวก็ถือเป็นคนละ Origin',
          nodes: [
            {
              id: 'app',
              x: 210,
              y: 235,
              kind: 'laptop',
              color: 'teal',
              label: 'app.shop.com',
              sublabel: 'https :443',
              badge: 'Origin A',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'api',
              x: 530,
              y: 235,
              kind: 'server',
              color: 'amber',
              label: 'api.shop.com',
              sublabel: 'https :443',
              badge: 'Origin B',
              badgeTone: 'amber',
              visible: true,
            },
          ],
          links: [
            {
              id: 'a-b',
              from: { x: 272, y: 235 },
              to: { x: 468, y: 235 },
              visible: true,
              color: 'amber',
              dashed: true,
              label: 'คนละ Host = คนละ Origin!',
              labelTone: 'amber',
              packet: { mode: 'none' },
            },
          ],
        },
        hud: [
          { label: 'Scheme', value: 'https', tone: 'flow', icon: 'shield' },
          { label: 'Host', value: 'ต่างกัน!', tone: 'warn', icon: 'alert' },
          { label: 'Port', value: '443', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'cors-origin',
          icon: 'flag',
          title: 'Origin = 3 ส่วนนี้',
          rows: [
            { label: '1. Scheme', value: 'http vs https', accent: 'amber' },
            { label: '2. Host', value: 'app vs api', accent: 'amber' },
            { label: '3. Port', value: ':3000 vs :8080', accent: 'amber' },
          ],
          footnote: 'ต่างแค่ส่วนเดียว ก็นับเป็น Cross-Origin ทันที',
        },
      };

    case 'sop_block':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Same-Origin Policy เป็นกลไกฝั่งเบราว์เซอร์ที่บล็อกไม่ให้ JS อ่านคำตอบข้าม Origin',
          nodes: corsNodes({
            bColor: 'rose',
            bBadge: 'JS อ่านไม่ได้!',
            bBadgeTone: 'fault',
            bFault: true,
            midColor: 'rose',
            midLabel: 'SOP Gate',
            midSub: 'เบราว์เซอร์เป็นคนบล็อก',
            midBadge: 'CORS Error',
            midBadgeTone: 'fault',
            midFault: true,
            sColor: 'blue',
            sBadge: '200 OK',
            sBadgeTone: 'teal',
          }),
          links: [
            {
              id: 'b-g',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'rose',
              dashed: true,
              fault: true,
              label: 'ถูกซ่อนไว้!',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'teal',
              label: 'ตอบ 200 OK ปกติ',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'คนบล็อก', value: 'Browser', tone: 'fault', icon: 'shield' },
          { label: 'Server ตอบ', value: '200 OK', tone: 'hit', icon: 'db' },
          { label: 'JS อ่านได้', value: 'ไม่ได้!', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'cors-sop',
          icon: 'shield',
          title: 'เข้าใจผิดยอดฮิต',
          rows: [
            { label: 'CORS ไม่ใช่', value: 'Firewall ฝั่ง Server', accent: 'rose' },
            { label: 'curl / Postman', value: 'ยิงทะลุได้ปกติ!', accent: 'amber' },
          ],
          footnote: 'ห้ามใช้ CORS แทนการตรวจ Auth บน Server',
        },
      };

    case 'simple_req':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Simple Request วิ่งไปทำงานถึง Server แล้ว เบราว์เซอร์แค่ซ่อนคำตอบไว้',
          nodes: corsNodes({
            bColor: 'amber',
            midColor: 'amber',
            midLabel: 'ซ่อน Response',
            midSub: 'หลังคำขอถึง Server แล้ว',
            midBadge: 'Simple Req',
            midBadgeTone: 'amber',
            sColor: 'rose',
            sBadge: 'ทำงานไปแล้ว!',
            sBadgeTone: 'fault',
          }),
          links: [
            {
              id: 'b-s',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'amber',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'rose',
              label: 'วิ่งถึง Server แล้ว!',
              labelTone: 'fault',
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'Preflight', value: 'ไม่มี', tone: 'warn', icon: 'zap' },
          { label: 'Server', value: 'รันไปแล้ว!', tone: 'fault', icon: 'alert' },
          { label: 'Response', value: 'ถูกบังไว้', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'cors-simple',
          icon: 'flag',
          title: 'ติด CORS ≠ ไปไม่ถึง!',
          rows: [
            { label: 'Simple GET / Form POST', value: 'ยิงถึง Server เลย', accent: 'amber' },
            { label: 'เบราว์เซอร์แค่', value: 'ไม่ให้ JS อ่านผล', accent: 'teal' },
          ],
          footnote: 'ถ้า API ไม่มี CSRF Token ข้อมูลอาจถูกแก้ไปแล้ว',
        },
      };

    case 'preflight':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'คำขอ JSON หรือที่มี Authorization Header จะยิง OPTIONS Preflight ถามสิทธิ์ก่อน',
          nodes: corsNodes({
            bColor: 'teal',
            midColor: 'amber',
            midLabel: 'OPTIONS Preflight',
            midSub: 'ขออนุญาตก่อนส่งจริง',
            midBadge: '204 OK',
            midBadgeTone: 'teal',
            midHighlight: true,
            sColor: 'teal',
            sBadge: 'Allow Header',
            sBadgeTone: 'teal',
          }),
          links: [
            {
              id: 'b-g',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'amber',
              label: '1. OPTIONS',
              labelTone: 'amber',
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'teal',
              label: '2. POST JSON จริง',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'รอบที่ 1', value: 'OPTIONS 204', tone: 'warn', icon: 'clock' },
          { label: 'รอบที่ 2', value: 'POST จริง', tone: 'hit', icon: 'zap' },
          { label: 'Trigger', value: 'JSON / Auth', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'cors-pre',
          icon: 'bolt',
          title: 'อะไรทำให้เกิด OPTIONS?',
          rows: [
            { label: 'Content-Type', value: 'application/json', accent: 'amber' },
            { label: 'Custom Header', value: 'Authorization', accent: 'amber' },
            { label: 'Method', value: 'PUT / DELETE / PATCH', accent: 'amber' },
          ],
        },
      };

    case 'preflight_cache':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แคชผล OPTIONS ด้วย Access-Control-Max-Age และใส่ Vary: Origin กัน CDN ตอบผิดโดเมน',
          nodes: [
            ...corsNodes({
              bColor: 'teal',
              midColor: 'emerald',
              midLabel: 'Max-Age Cache',
              midSub: 'ไม่ต้องถาม OPTIONS ซ้ำ',
              midBadge: 'ลด 1 RTT',
              midBadgeTone: 'teal',
              midHighlight: true,
              sColor: 'emerald',
            }),
            {
              id: 'vary',
              x: 375,
              y: 68,
              kind: 'bucket',
              color: 'violet',
              label: 'Vary: Origin',
              sublabel: 'แยกแคช CDN ตามโดเมน',
              badge: 'สำคัญมาก!',
              badgeTone: 'violet',
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-g',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.2 },
            },
            {
              id: 'g-v',
              from: { x: 375, y: 202 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'violet',
              dashed: true,
              label: 'กันแคชชนกัน',
              labelTone: 'violet',
              packet: { mode: 'none' },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.2 },
            },
          ],
        },
        hud: [
          { label: 'Max-Age', value: '600 วิ', tone: 'hit', icon: 'clock' },
          { label: 'CDN Safe', value: 'Vary: Origin', tone: 'hit', icon: 'shield' },
          { label: 'ดีเลย์', value: 'ลด 1 RTT', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'cors-vary',
          icon: 'clock',
          title: '2 Header เสริมที่ต้องมี',
          rows: [
            { label: 'Access-Control-Max-Age', value: 'แคชผล OPTIONS', accent: 'teal' },
            { label: 'Vary: Origin', value: 'กัน CDN ตอบผิดเว็บ', accent: 'violet' },
          ],
          footnote: 'ถ้าลืม Vary: Origin CDN อาจคืน Header ผิดโดเมน',
        },
      };

    case 'cookie_store':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Cookie ถูกเบราว์เซอร์แนบไปให้ Server อัตโนมัติ จึงต้องป้องกันทั้ง XSS และ CSRF',
          nodes: corsNodes({
            bColor: 'amber',
            midKind: 'key',
            midColor: 'amber',
            midLabel: 'Cookie Jar',
            midSub: 'ส่งแนบไปอัตโนมัติ',
            midBadge: 'sid=abc...',
            midBadgeTone: 'amber',
            sColor: 'blue',
          }),
          links: [
            {
              id: 'b-g',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'amber',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'amber',
              label: 'Cookie: sid=abc',
              labelTone: 'amber',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'ส่งแนบ', value: 'อัตโนมัติ', tone: 'warn', icon: 'zap' },
          { label: 'ความเสี่ยง 1', value: 'XSS ขโมย', tone: 'fault', icon: 'alert' },
          { label: 'ความเสี่ยง 2', value: 'CSRF แอบยิง', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'cookie-risk',
          icon: 'flag',
          title: 'Cookie ไม่มีธงป้องกัน',
          rows: [
            { label: 'สคริปต์แฝง (XSS)', value: 'อ่าน document.cookie', accent: 'rose' },
            { label: 'เว็บอื่น (CSRF)', value: 'หลอกยิงพร้อมคุกกี้', accent: 'amber' },
          ],
          footnote: 'เราจึงต้องล็อก 3 ธงเหล็กให้ครบเสมอ',
        },
      };

    case 'cookie_flags':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ตั้งธง HttpOnly, Secure และ SameSite=Lax บน Session Cookie ให้ครบ 3 ตัว',
          nodes: [
            {
              id: 'httponly',
              x: 165,
              y: 235,
              kind: 'shield',
              color: 'emerald',
              label: 'HttpOnly',
              sublabel: 'JS อ่านไม่ได้',
              badge: 'กัน XSS',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
            {
              id: 'secure',
              x: 380,
              y: 235,
              kind: 'key',
              color: 'teal',
              label: 'Secure',
              sublabel: 'เฉพาะ HTTPS',
              badge: 'กันดักฟัง',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
            {
              id: 'samesite',
              x: 595,
              y: 235,
              kind: 'shield',
              color: 'blue',
              label: 'SameSite=Lax',
              sublabel: 'คุมส่งข้ามเว็บ',
              badge: 'กัน CSRF',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [],
        },
        hud: [
          { label: 'HttpOnly', value: 'กัน XSS', tone: 'hit', icon: 'shield' },
          { label: 'Secure', value: 'HTTPS เท่านั้น', tone: 'hit', icon: 'zap' },
          { label: 'SameSite', value: 'Lax / Strict', tone: 'hit', icon: 'shield' },
        ],
        codeSnippet: {
          language: 'http',
          caption: 'Header Set-Cookie ที่ปลอดภัยสำหรับ Session Cookie',
          code: `Set-Cookie: sid=opaque_random_id;
  HttpOnly;
  Secure;
  SameSite=Lax;
  Path=/;
  Max-Age=86400`,
        },
      };

    case 'wildcard_bug':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'กับดักเปิด credentials: include คู่กับ Access-Control-Allow-Origin: * จะพังทันที',
          nodes: corsNodes({
            bColor: 'rose',
            bSub: "credentials: 'include'",
            bBadge: 'แนบ Cookie',
            bBadgeTone: 'amber',
            bFault: true,
            midColor: 'rose',
            midLabel: 'CORS Reject!',
            midSub: 'ห้าม * กับ Cookie',
            midBadge: 'ERROR',
            midBadgeTone: 'fault',
            midFault: true,
            sColor: 'rose',
            sBadge: 'ACAO: *',
            sBadgeTone: 'fault',
          }),
          links: [
            {
              id: 'b-g',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'rose',
              dashed: true,
              fault: true,
              label: 'บล็อกทันที!',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'rose',
              fault: true,
              label: 'Allow-Origin: *',
              labelTone: 'fault',
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'ACAO', value: '* (ห้าม!)', tone: 'fault', icon: 'alert' },
          { label: 'Cookie', value: 'include', tone: 'warn', icon: 'zap' },
          { label: 'ผลลัพธ์', value: 'CORS Error', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'cors-star-bug',
          icon: 'flag',
          title: 'ห้ามใช้ 2 ท่านี้เด็ดขาด',
          rows: [
            { label: 'ACAO: * + Cookie', value: 'เบราว์เซอร์บล็อก', accent: 'rose' },
            { label: 'origin: true (สะท้อนมั่ว)', value: 'โดนขโมยข้อมูล!', accent: 'rose' },
          ],
          footnote: 'AI ชอบแนะนำ origin: true ซึ่งอันตรายมาก',
        },
      };

    case 'allowlist_fix':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ตรวจ Origin กับ Allowlist แล้วตอบชื่อ Origin จริงคู่ Allow-Credentials: true และ Vary: Origin',
          nodes: corsNodes({
            bColor: 'emerald',
            bSub: 'app.shop.com',
            bBadge: 'ผ่านฉลุย!',
            bBadgeTone: 'teal',
            midColor: 'emerald',
            midLabel: 'Allowlist Check',
            midSub: 'ตรงรายชื่อที่อนุญาต',
            midBadge: 'ปลอดภัย 100%',
            midBadgeTone: 'teal',
            midHighlight: true,
            sColor: 'emerald',
            sBadge: 'Vary: Origin',
            sBadgeTone: 'teal',
          }),
          links: [
            {
              id: 'b-g',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
            },
            {
              id: 'g-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              label: 'Allow-Credentials: true',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'Allowlist', value: 'ตรงเป๊ะ', tone: 'hit', icon: 'shield' },
          { label: 'Credentials', value: 'true', tone: 'hit', icon: 'zap' },
          { label: 'CDN', value: 'Vary: Origin', tone: 'hit', icon: 'db' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ตรวจ Allowlist ก่อนสะท้อน Origin เสมอ พร้อมตั้ง Vary: Origin',
          code: `const ALLOW = new Set(['https://app.shop.com']);
const origin = req.headers.origin;
if (origin && ALLOW.has(origin)) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Vary', 'Origin');
}`,
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป CORS, Same-Origin Policy และ Session Cookie Flags',
          nodes: corsNodes({
            bColor: 'teal',
            midColor: 'emerald',
            midLabel: 'SOP + CORS + 3 Flags',
            midSub: 'ปลอดภัยครบวงจร',
            midBadge: 'พร้อมใช้จริง',
            midBadgeTone: 'teal',
            midHighlight: true,
            sColor: 'emerald',
          }),
          links: [
            { id: 'b-g', from: { x: 185, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'teal', packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 } },
            { id: 'g-s', from: { x: 438, y: 255 }, to: { x: 565, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'CORS', value: 'Allowlist', tone: 'hit', icon: 'shield' },
          { label: 'CDN', value: 'Vary: Origin', tone: 'hit', icon: 'db' },
          { label: 'Cookie', value: '3 ธงครบ', tone: 'hit', icon: 'zap' },
        ],
      };
  }
}
