import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts: {
  leftKind?: DioramaNodeSpec['kind'];
  leftColor?: DioramaNodeSpec['color'];
  leftLabel?: string;
  leftSub?: string;
  leftBadge?: string;
  leftTone?: DioramaNodeSpec['badgeTone'];
  leftFault?: boolean;
  leftSlots?: string[];
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  rightKind?: DioramaNodeSpec['kind'];
  rightColor?: DioramaNodeSpec['color'];
  rightLabel?: string;
  rightSub?: string;
  rightBadge?: string;
  rightTone?: DioramaNodeSpec['badgeTone'];
  rightFault?: boolean;
  rightDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'left',
      x: 130,
      y: 255,
      kind: opts.leftKind ?? 'doc',
      color: opts.leftColor ?? 'rose',
      label: opts.leftLabel ?? 'ข้อความผู้ใช้',
      sublabel: opts.leftSub,
      badge: opts.leftBadge,
      badgeTone: opts.leftTone,
      fault: opts.leftFault,
      metaSlots: opts.leftSlots,
      visible: true,
    },
    {
      id: 'mid',
      x: 370,
      y: 255,
      kind: opts.midKind ?? 'laptop',
      color: opts.midColor ?? 'amber',
      label: opts.midLabel ?? 'เบราว์เซอร์เหยื่อ',
      sublabel: opts.midSub,
      badge: opts.midBadge,
      badgeTone: opts.midTone,
      fault: opts.midFault,
      highlight: opts.midHighlight,
      visible: true,
    },
    {
      id: 'right',
      x: 625,
      y: 255,
      kind: opts.rightKind ?? 'server',
      color: opts.rightColor ?? 'rose',
      label: opts.rightLabel ?? 'เซิร์ฟเวอร์',
      sublabel: opts.rightSub,
      badge: opts.rightBadge,
      badgeTone: opts.rightTone,
      fault: opts.rightFault,
      dimmed: opts.rightDimmed,
      visible: true,
    },
  ];
}

export function renderXssCsrfStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'xss_attack': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'XSS ฝังสคริปต์ลงในเว็บเราจนเบราว์เซอร์เหยื่อรันโค้ดแฮกเกอร์',
        nodes: baseNodes({
          leftLabel: 'คอมเมนต์ฝัง JS',
          leftSub: '<script>...</script>',
          leftBadge: 'innerHTML ดิบ',
          leftTone: 'fault',
          leftFault: true,
          leftSlots: ['<script>', 'RUN()'],
          midColor: 'rose',
          midSub: 'เชื่อใจเว็บเรา → รันให้!',
          midBadge: 'XSS ทำงาน!',
          midTone: 'fault',
          midFault: true,
          rightLabel: 'เว็บแฮกเกอร์',
          rightSub: 'รอรับข้อมูลเหยื่อ',
          rightBadge: 'ได้สิทธิ์เต็ม',
          rightTone: 'fault',
          rightFault: true,
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ไม่ Escape HTML',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ส่งข้อมูลออก',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รูปแบบ', value: 'XSS', tone: 'fault', icon: 'alert' },
          { label: 'ฝั่งถูกหลอก', value: 'เบราว์เซอร์เหยื่อ', tone: 'fault', icon: 'users' },
          { label: 'สิทธิ์รัน', value: 'Origin เว็บเรา', tone: 'fault', icon: 'zap' },
          { label: 'ผลลัพธ์', value: 'ยึดบัญชีได้', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'xss-core',
          icon: 'flag',
          title: 'XSS คืออะไร',
          rows: [
            { label: 'เหยื่อเชื่อใจ', value: 'เว็บของเรา', accent: 'amber' },
            { label: 'เว็บเราพลาด', value: 'รันสคริปต์แฮกเกอร์', accent: 'rose' },
          ],
          footnote: 'รันด้วยสิทธิ์เดียวกับหน้าเว็บของเราทุกอย่าง',
        },
      };
    }

    case 'xss_storage': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เก็บ JWT ใน localStorage ทำให้สคริปต์ XSS ขโมย Token ออกไปได้ทันที',
        nodes: baseNodes({
          leftLabel: 'สคริปต์ XSS',
          leftSub: 'localStorage.getItem',
          leftBadge: 'อ่านได้ทันที!',
          leftTone: 'fault',
          leftFault: true,
          midColor: 'rose',
          midSub: 'เก็บ JWT ใน Storage',
          midBadge: 'Token หลุด!',
          midTone: 'fault',
          midFault: true,
          rightLabel: 'เซิร์ฟเวอร์แฮกเกอร์',
          rightSub: 'evil.io?t=eyJ...',
          rightBadge: 'สวมรอยเหยื่อ!',
          rightTone: 'fault',
          rightFault: true,
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'JS แตะได้หมด',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ดูด JWT ออกไป',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LOCALSTORAGE', value: 'JS อ่านได้หมด', tone: 'fault', icon: 'alert' },
          { label: 'JWT TOKEN', value: 'โดนขโมย!', tone: 'fault', icon: 'zap' },
          { label: 'อายุเซสชัน', value: 'สวมรอยได้ยาว', tone: 'fault', icon: 'clock' },
          { label: 'ทางแก้ที่ดี', value: 'HttpOnly Cookie', tone: 'hit', icon: 'shield' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ถ้าเก็บ JWT ใน localStorage แค่มีช่อง XSS จุดเดียวก็โดนดูดทันที',
          code: `// ❌ อันตราย: สคริปต์ใดๆ บนหน้าเว็บอ่าน localStorage ได้หมด
localStorage.setItem('token', jwt);
commentBox.innerHTML = userComment; // ถ้ามี <img onerror=...> Token หลุดทันที`,
        },
      };
    }

    case 'xss_escape': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ด่านแรกกัน XSS คือ Output Escaping หรือ DOMPurify เพื่อแสดงเป็นตัวอักษรธรรมดา',
        nodes: baseNodes({
          leftColor: 'amber',
          leftLabel: 'ข้อความมี <script>',
          leftSub: 'แปลงเป็น &lt;script&gt;',
          leftBadge: 'Escape แล้ว',
          leftTone: 'teal',
          leftSlots: ['&lt;scr', 'TEXT'],
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Auto-Escape / Sanitize',
          midSub: 'textContent / DOMPurify',
          midBadge: 'ด่านที่ 1',
          midTone: 'teal',
          midHighlight: true,
          rightKind: 'laptop',
          rightColor: 'emerald',
          rightLabel: 'เบราว์เซอร์เหยื่อ',
          rightSub: 'โชว์เป็นข้อความปกติ',
          rightBadge: 'ไม่รันสคริปต์!',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'กรองแท็ก/JS',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ตัวอักษรล้วน',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ชั้นที่ 1', value: 'Escape', tone: 'hit', icon: 'shield' },
          { label: 'RICH HTML', value: 'DOMPurify', tone: 'hit', icon: 'zap' },
          { label: 'ผลลัพธ์', value: 'ไม่รัน JS', tone: 'hit', icon: 'db' },
          { label: 'ข้อควรระวัง', value: 'href=javascript:', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'escape-note',
          icon: 'shield',
          title: 'จุดเสี่ยงยอดฮิต',
          rows: [
            { label: 'React', value: 'dangerouslySetInnerHTML', accent: 'rose' },
            { label: 'DOM / Vue', value: 'innerHTML / v-html', accent: 'rose' },
          ],
          footnote: 'ถ้าต้องแสดง HTML จริงๆ ต้องผ่าน DOMPurify เสมอ',
        },
      };
    }

    case 'xss_csp': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ด่านสองตั้ง Strict CSP บอกเบราว์เซอร์ให้บล็อก inline script แปลกปลอม',
        nodes: baseNodes({
          leftColor: 'amber',
          leftLabel: 'สคริปต์หลุดรอด',
          leftSub: 'inline script เถื่อน',
          leftBadge: 'ไม่มี nonce',
          leftTone: 'amber',
          midKind: 'shield',
          midColor: 'violet',
          midLabel: 'Strict CSP Header',
          midSub: "script-src 'nonce-...'",
          midBadge: 'ด่านที่ 2',
          midTone: 'violet',
          midHighlight: true,
          rightKind: 'laptop',
          rightColor: 'emerald',
          rightLabel: 'เบราว์เซอร์บล็อก',
          rightSub: 'ปฏิเสธรันสคริปต์',
          rightBadge: 'ปลอดภัยอีกชั้น',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            label: 'ไม่มี nonce → บล็อก',
            labelTone: 'violet',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ชั้นที่ 2', value: 'Strict CSP', tone: 'hit', icon: 'shield' },
          { label: 'INLINE SCRIPT', value: 'ถูกบล็อก', tone: 'hit', icon: 'zap' },
          { label: 'หลักการ', value: 'Defense-in-Depth', tone: 'flow', icon: 'cpu' },
          { label: 'แหล่งสคริปต์', value: "เฉพาะ 'self'+nonce", tone: 'hit', icon: 'db' },
        ],
        codeSnippet: {
          language: 'http',
          caption: 'ตัวอย่าง Header CSP ที่จำกัดให้รันเฉพาะสคริปต์ที่เว็บเราอนุญาต',
          code: `Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-rAnd0m'; object-src 'none'`,
        },
      };
    }

    case 'httponly_cookie': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ด่านสามเก็บ Session ใน HttpOnly Cookie ทำให้ JavaScript อ่านค่าไม่ได้',
        nodes: baseNodes({
          leftColor: 'amber',
          leftLabel: 'document.cookie',
          leftSub: 'พยายามอ่าน Session',
          leftBadge: 'JS เข้าถึงไม่ได้!',
          leftTone: 'teal',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'HttpOnly + Secure',
          midSub: 'ซ่อนจาก JavaScript',
          midBadge: 'ด่านที่ 3',
          midTone: 'teal',
          midHighlight: true,
          rightKind: 'database',
          rightColor: 'emerald',
          rightLabel: 'Cookie Jar',
          rightSub: 'ส่งเฉพาะ HTTPS',
          rightBadge: 'ลดแผล XSS',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'อ่านไม่ออก',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ล็อกไว้ในกล่อง',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ชั้นที่ 3', value: 'HttpOnly', tone: 'hit', icon: 'shield' },
          { label: 'JS อ่าน COOKIE', value: 'ไม่ได้!', tone: 'hit', icon: 'zap' },
          { label: 'SECURE FLAG', value: 'เฉพาะ HTTPS', tone: 'hit', icon: 'db' },
          { label: 'กัน CSRF ไหม', value: 'ยังไม่ได้!', tone: 'warn', icon: 'alert' },
        ],
        codeSnippet: {
          language: 'http',
          caption: 'เก็บ Session ใน Cookie พร้อมธง HttpOnly และ Secure แทน localStorage',
          code: `Set-Cookie: sid=xyz; HttpOnly; Secure; SameSite=Lax; Path=/`,
        },
      };
    }

    case 'csrf_attack': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'CSRF เว็บปลอมสั่งเบราว์เซอร์เหยื่อยิง POST มาเว็บธนาคารพร้อมแนบ Cookie อัตโนมัติ',
        nodes: baseNodes({
          leftLabel: 'เว็บปลอม evil.com',
          leftSub: 'ซ่อนฟอร์ม POST',
          leftBadge: 'ยิงข้าม Origin',
          leftTone: 'fault',
          leftFault: true,
          leftSlots: ['<form>', 'POST'],
          midColor: 'amber',
          midSub: 'แนบ Cookie ให้อัตโนมัติ!',
          midBadge: 'Auto-Send Cookie',
          midTone: 'fault',
          midFault: true,
          rightLabel: 'เว็บธนาคารของเรา',
          rightSub: 'เห็น Cookie → โอนเงิน!',
          rightBadge: 'หลงเชื่อคำขอปลอม',
          rightTone: 'fault',
          rightFault: true,
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'POST /transfer',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '+ Cookie อัตโนมัติ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รูปแบบ', value: 'CSRF', tone: 'fault', icon: 'alert' },
          { label: 'ฝั่งถูกหลอก', value: 'เซิร์ฟเวอร์เรา', tone: 'fault', icon: 'db' },
          { label: 'แนบ COOKIE', value: 'อัตโนมัติ!', tone: 'fault', icon: 'zap' },
          { label: 'ผลลัพธ์', value: 'แอบโอนเงินได้', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'csrf-core',
          icon: 'flag',
          title: 'CSRF ต่างจาก XSS',
          rows: [
            { label: 'XSS', value: 'หลอกเบราว์เซอร์เหยื่อ', accent: 'amber' },
            { label: 'CSRF', value: 'หลอกเซิร์ฟเวอร์เรา', accent: 'rose' },
          ],
          footnote: 'แฮกเกอร์ไม่ต้องฝังโค้ดในเว็บเราเลย',
        },
      };
    }

    case 'httponly_limit': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'HttpOnly กัน JS อ่าน Cookie เท่านั้น แต่กันเบราว์เซอร์แนบ Cookie อัตโนมัติใน CSRF ไม่ได้',
        nodes: baseNodes({
          leftLabel: 'evil.com',
          leftSub: 'ไม่ต้องอ่าน Cookie',
          leftBadge: 'แค่สั่ง POST',
          leftTone: 'amber',
          midColor: 'rose',
          midSub: 'HttpOnly เปิดอยู่!',
          midBadge: 'แต่ยังส่ง Cookie!',
          midTone: 'fault',
          midFault: true,
          rightLabel: 'เว็บเรา',
          rightSub: 'ยังโดน CSRF!',
          rightBadge: 'HttpOnly กันไม่ได้',
          rightTone: 'fault',
          rightFault: true,
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.2 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'แนบ Cookie ทะลุ!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'HTTPONLY', value: 'กัน JS อ่านเท่านั้น', tone: 'warn', icon: 'shield' },
          { label: 'กัน XSS', value: 'ช่วยลดแผล', tone: 'hit', icon: 'zap' },
          { label: 'กัน CSRF', value: 'ไม่ได้เลย!', tone: 'fault', icon: 'alert' },
          { label: 'XSS + CSRF', value: 'XSS ข้าม CSRF ได้', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'httponly-myth',
          icon: 'bolt',
          title: 'กับดักสัมภาษณ์',
          rows: [
            { label: 'HttpOnly', value: 'ห้าม JS อ่าน Cookie', accent: 'teal' },
            { label: 'CSRF', value: 'เบราว์เซอร์แนบให้เอง', accent: 'rose' },
          ],
          footnote: 'ถ้าเว็บยังมี XSS สคริปต์จะอ่าน CSRF Token มายิงแทนได้',
        },
      };
    }

    case 'samesite': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'SameSite=Lax หรือ Strict สั่งเบราว์เซอร์ไม่ให้แนบ Cookie เมื่อเว็บอื่นยิง POST ข้ามมา',
        nodes: baseNodes({
          leftColor: 'amber',
          leftLabel: 'evil.com',
          leftSub: 'ยิง POST ข้ามเว็บ',
          leftBadge: 'ข้าม Origin',
          leftTone: 'amber',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'SameSite=Lax',
          midSub: 'หยุดส่ง Cookie ข้ามเว็บ',
          midBadge: 'ไม่แนบ Cookie!',
          midTone: 'teal',
          midHighlight: true,
          rightColor: 'emerald',
          rightLabel: 'เว็บของเรา',
          rightSub: 'ไม่มี Cookie → ปฏิเสธ',
          rightBadge: 'ปลอดภัยขึ้นมาก',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            label: 'ตัด Cookie ทิ้ง',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SAMESITE', value: 'Lax / Strict', tone: 'hit', icon: 'shield' },
          { label: 'POST ข้ามเว็บ', value: 'ไม่แนบ Cookie', tone: 'hit', icon: 'zap' },
          { label: 'GET เปลี่ยนข้อมูล', value: 'ห้ามเด็ดขาด!', tone: 'warn', icon: 'alert' },
          { label: 'ด่านต่อไป', value: 'CSRF Token', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'samesite-note',
          icon: 'shield',
          title: 'Lax vs Strict',
          rows: [
            { label: 'SameSite=Lax', value: 'เปิดลิงก์เข้าเว็บได้', accent: 'teal' },
            { label: 'SameSite=Strict', value: 'เข้มสุด ไม่ส่งข้ามเลย', accent: 'violet' },
          ],
          footnote: 'ห้ามใช้ HTTP GET ไปแก้ไขหรือลบข้อมูลเด็ดขาด',
        },
      };
    }

    case 'csrf_token': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เสริม Anti-CSRF Token และตรวจ Origin Header เพื่อให้เซิร์ฟเวอร์ปฏิเสธคำขอปลอมด้วย 403',
        nodes: baseNodes({
          leftColor: 'amber',
          leftLabel: 'evil.com',
          leftSub: 'ไม่มี x-csrf-token',
          leftBadge: 'อ่านข้าม Origin ไม่ได้',
          leftTone: 'amber',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Origin + CSRF Token',
          midSub: 'ตรวจฝั่งเซิร์ฟเวอร์',
          midBadge: '403 Blocked!',
          midTone: 'teal',
          midHighlight: true,
          rightColor: 'emerald',
          rightLabel: 'เว็บของเรา',
          rightSub: 'ยอดเงินปลอดภัย 100%',
          rightBadge: 'กัน CSRF ขาด',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: 'ปฏิเสธ 403',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CSRF TOKEN', value: 'ตรวจตรงกัน', tone: 'hit', icon: 'shield' },
          { label: 'ORIGIN CHECK', value: 'ตรงเว็บเรา', tone: 'hit', icon: 'zap' },
          { label: 'คำขอปลอม', value: 'ตอบ 403', tone: 'hit', icon: 'alert' },
          { label: 'สถานะ', value: 'ปลอดภัยครบ', tone: 'hit', icon: 'db' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ตรวจทั้ง Origin Header และ Anti-CSRF Token สำหรับทุกคำขอที่เปลี่ยนข้อมูล',
          code: `if (req.headers.origin !== 'https://app.example.com') {
  return res.status(403).end();
}
if (!timingSafeEqual(req.headers['x-csrf-token'], session.csrfToken)) {
  return res.status(403).json({ error: 'invalid_csrf_token' });
}`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปเกราะ Defense-in-Depth ป้องกัน XSS และ CSRF ครบทุกชั้น',
        nodes: [
          {
            id: 'xss',
            x: 155,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'กัน XSS (3 ชั้น)',
            sublabel: 'Escape · CSP · HttpOnly',
            badge: 'หลอกเบราว์เซอร์',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'csrf',
            x: 595,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: 'กัน CSRF (2 ชั้น)',
            sublabel: 'SameSite · Token+Origin',
            badge: 'หลอกเซิร์ฟเวอร์',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'browser',
            x: 375,
            y: 255,
            kind: 'laptop',
            color: 'emerald',
            label: 'เบราว์เซอร์ปลอดภัย',
            sublabel: 'ไม่มี localStorage JWT',
            badge: 'ครบทุกด่าน',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'x-b',
            from: { x: 215, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'none' },
          },
          {
            id: 'b-c',
            from: { x: 435, y: 255 },
            to: { x: 535, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'XSS', value: 'Escape + CSP', tone: 'hit', icon: 'shield' },
          { label: 'SESSION', value: 'HttpOnly Cookie', tone: 'hit', icon: 'db' },
          { label: 'CSRF', value: 'SameSite + Token', tone: 'hit', icon: 'zap' },
          { label: 'GET METHOD', value: 'ห้ามแก้ข้อมูล', tone: 'warn', icon: 'alert' },
        ],
      };
    }
  }
}
