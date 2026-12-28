import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function pairNodes(opts?: {
  bColor?: DioramaNodeSpec['color'];
  bSub?: string;
  bBadge?: string;
  bBadgeTone?: DioramaNodeSpec['badgeTone'];
  bFault?: boolean;
  sColor?: DioramaNodeSpec['color'];
  sLabel?: string;
  sSub?: string;
  sBadge?: string;
  sBadgeTone?: DioramaNodeSpec['badgeTone'];
  sFault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'browser',
      x: 140,
      y: 255,
      kind: 'laptop',
      color: opts?.bColor ?? 'blue',
      label: 'Browser',
      sublabel: opts?.bSub ?? 'ผู้ใช้',
      badge: opts?.bBadge,
      badgeTone: opts?.bBadgeTone,
      fault: opts?.bFault,
      visible: true,
    },
    {
      id: 'server',
      x: 615,
      y: 255,
      kind: 'server',
      color: opts?.sColor ?? 'blue',
      label: opts?.sLabel ?? 'Web Server',
      sublabel: opts?.sSub ?? 'shop.example',
      badge: opts?.sBadge,
      badgeTone: opts?.sBadgeTone,
      fault: opts?.sFault,
      visible: true,
    },
  ];
}

export function renderTlsStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'http_plain':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP เปล่าส่งรหัสผ่านเป็นข้อความธรรมดาบน Wi-Fi ดักอ่านได้ทันที',
          nodes: [
            ...pairNodes({
              bColor: 'rose',
              bBadge: 'ไม่ปลอดภัย!',
              bBadgeTone: 'fault',
              bFault: true,
              sColor: 'rose',
              sFault: true,
            }),
            {
              id: 'spy',
              x: 375,
              y: 68,
              kind: 'laptop',
              color: 'rose',
              label: 'คนดักฟังบน Wi-Fi',
              sublabel: 'อ่านได้ทุกตัวอักษร',
              badge: 'MITM!',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'rose',
              fault: true,
              label: 'password=1234 (ข้อความเปล่า)',
              labelTone: 'fault',
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
            },
            {
              id: 'mid-spy',
              from: { x: 375, y: 240 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'rose',
              dashed: true,
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'เข้ารหัส', value: 'ไม่มี', tone: 'fault', icon: 'alert' },
          { label: 'ยืนยันตัวตน', value: 'ไม่มี', tone: 'fault', icon: 'shield' },
          { label: 'ความเสี่ยง', value: 'สูงมาก', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'tls-plain',
          icon: 'flag',
          title: 'ข้อมูลที่หลุดบน HTTP',
          rows: [
            { label: 'รหัสผ่าน / Cookie', value: 'อ่านออกหมด', accent: 'rose' },
            { label: 'แก้ข้อมูลกลางทาง', value: 'ทำได้ทันที', accent: 'rose' },
          ],
          footnote: 'Wi-Fi สาธารณะเห็นทุกคำขอถ้าไม่มี HTTPS',
        },
      };

    case 'two_jobs':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTPS ต้องทำ 2 หน้าที่หลัก คือยืนยันตัวตนและเข้ารหัสข้อมูล',
          nodes: [
            ...pairNodes({ bColor: 'amber', sColor: 'blue' }),
            {
              id: 'shield-id',
              x: 270,
              y: 120,
              kind: 'shield',
              color: 'amber',
              label: '1. ยืนยันตัวตน',
              sublabel: 'นี่คือร้านตัวจริง?',
              badge: 'CA',
              badgeTone: 'amber',
              visible: true,
            },
            {
              id: 'key-enc',
              x: 490,
              y: 120,
              kind: 'key',
              color: 'teal',
              label: '2. เข้ารหัสลับ',
              sublabel: 'คนกลางอ่านไม่ออก',
              badge: 'ECDHE + AES',
              badgeTone: 'teal',
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'amber',
              dashed: true,
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'ด่าน 1', value: 'ยืนยันตัวตน', tone: 'warn', icon: 'shield' },
          { label: 'ด่าน 2', value: 'เข้ารหัสลับ', tone: 'hit', icon: 'zap' },
          { label: 'TLS 1.3', value: '1 RTT', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'tls-2jobs',
          icon: 'shield',
          title: 'เข้ารหัสอย่างเดียวไม่พอ',
          rows: [
            { label: 'ไม่มี CA', value: 'อาจเข้ารหัสคุยกับโจร', accent: 'rose' },
            { label: 'ไม่มี Encryption', value: 'โดนแอบอ่านข้อมูล', accent: 'amber' },
          ],
          footnote: 'TLS 1.3 จึงทำทั้ง 2 อย่างครบในชุดเดียว',
        },
      };

    case 'ca_cert':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ตรวจใบรับรองดิจิทัลจาก CA เพื่อยืนยันว่าเซิร์ฟเวอร์คือร้านตัวจริง',
          nodes: [
            ...pairNodes({
              bColor: 'teal',
              bBadge: 'ตรวจลายเซ็นผ่าน',
              bBadgeTone: 'teal',
              sColor: 'blue',
              sBadge: 'ยื่นใบรับรอง',
              sBadgeTone: 'amber',
            }),
            {
              id: 'ca',
              x: 375,
              y: 68,
              kind: 'shield',
              color: 'amber',
              label: 'CA (ผู้ออกใบรับรอง)',
              sublabel: 'เบราว์เซอร์รู้จักอยู่แล้ว',
              badge: 'ลายเซ็นแท้!',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-ca',
              from: { x: 185, y: 218 },
              to: { x: 315, y: 112 },
              visible: true,
              color: 'amber',
              dashed: true,
              label: 'เช็ก Trust Chain',
              labelTone: 'amber',
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 0.9 },
            },
            {
              id: 's-b',
              from: { x: 556, y: 255 },
              to: { x: 198, y: 255 },
              visible: true,
              color: 'teal',
              label: 'ส่งใบรับรอง shop.example',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'ตัวตน', value: 'เชื่อถือได้', tone: 'hit', icon: 'shield' },
          { label: 'ผู้รับรอง', value: 'Root CA', tone: 'flow', icon: 'db' },
          { label: 'RTT', value: '1 RTT', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'tls-ca',
          icon: 'shield',
          title: 'เบราว์เซอร์ตรวจ 3 ข้อ',
          rows: [
            { label: '1. ลายเซ็น CA', value: 'ต้องน่าเชื่อถือ', accent: 'teal' },
            { label: '2. ชื่อโดเมน', value: 'ตรงกับ shop.example', accent: 'teal' },
            { label: '3. วันหมดอายุ', value: 'ยังไม่หมด', accent: 'teal' },
          ],
        },
      };

    case 'mitm_blocked':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เมื่อใบรับรองปลอมหรือหมดอายุ เบราว์เซอร์ตัดสายและขึ้นหน้าเตือนสีแดงทันที',
          nodes: [
            ...pairNodes({
              bColor: 'rose',
              bBadge: 'ตัดสายทันที!',
              bBadgeTone: 'fault',
              bFault: true,
              sColor: 'rose',
              sLabel: 'เว็บปลอม (MITM)',
              sSub: 'ใบรับรองไม่ตรง',
              sBadge: 'บล็อกแล้ว',
              sBadgeTone: 'fault',
              sFault: true,
            }),
            {
              id: 'ca',
              x: 375,
              y: 68,
              kind: 'shield',
              color: 'rose',
              label: 'CA ตรวจไม่ผ่าน!',
              sublabel: 'ลายเซ็นปลอม / หมดอายุ',
              badge: 'SSL Error',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-ca',
              from: { x: 185, y: 218 },
              to: { x: 315, y: 112 },
              visible: true,
              color: 'rose',
              dashed: true,
              fault: true,
              label: 'ไม่ตรง!',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'rose',
              dashed: true,
              fault: true,
              label: 'ปฏิเสธการเชื่อมต่อ',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
          ],
        },
        hud: [
          { label: 'สถานะ', value: 'SSL Error', tone: 'fault', icon: 'alert' },
          { label: 'ตัวตน', value: 'ปลอม/หมดอายุ', tone: 'fault', icon: 'shield' },
          { label: 'ข้อมูล', value: 'ยังไม่ถูกส่ง', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'tls-mitm',
          icon: 'flag',
          title: 'ทำไมขึ้นหน้าแดงเตือน?',
          rows: [
            { label: 'อาจเป็นใบรับรองหมดอายุ', value: 'ต่ออายุอัตโนมัติ', accent: 'amber' },
            { label: 'หรือโดนปลอมตัว MITM', value: 'ห้ามกดข้ามเด็ดขาด', accent: 'rose' },
          ],
          footnote: 'เบราว์เซอร์ตัดสายก่อนส่งรหัสผ่านออกไป',
        },
      };

    case 'why_hybrid':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Asymmetric ช้ากว่า Symmetric AES นับพันเท่า จึงต้องใช้แบบผสม (Hybrid)',
          nodes: [
            {
              id: 'asym',
              x: 225,
              y: 235,
              kind: 'key',
              color: 'violet',
              label: 'Asymmetric (ECDHE)',
              sublabel: 'แลกกุญแจปลอดภัย',
              badge: 'ช้ากว่า ~1,000x',
              badgeTone: 'violet',
              visible: true,
            },
            {
              id: 'sym',
              x: 525,
              y: 235,
              kind: 'cpu',
              color: 'emerald',
              label: 'Symmetric (AES-GCM)',
              sublabel: 'ส่งไฟล์/วิดีโอจริง',
              badge: 'เร็วมาก!',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'a-s',
              from: { x: 288, y: 235 },
              to: { x: 462, y: 235 },
              visible: true,
              color: 'teal',
              label: 'ใช้คู่กัน = Hybrid',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'เปิดสาย', value: 'ECDHE', tone: 'flow', icon: 'shield' },
          { label: 'ส่งข้อมูล', value: 'AES-GCM', tone: 'hit', icon: 'zap' },
          { label: 'ความเร็ว', value: 'ไวขึ้น 1000x', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'tls-hybrid',
          icon: 'bolt',
          title: 'ทำไมไม่ใช้แบบเดียว?',
          rows: [
            { label: 'Asymmetric ล้วน', value: 'CPU ไหม้ ช้ามาก', accent: 'rose' },
            { label: 'Hybrid (ECDHE+AES)', value: 'ปลอดภัยและไวสุด', accent: 'teal' },
          ],
          footnote: 'ใช้กุญแจคู่แค่ตอนเปิดสาย แล้วส่งจริงด้วย AES',
        },
      };

    case 'ecdhe_key':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ECDHE แลกชิ้นส่วนสาธารณะใน 1-RTT เพื่อคำนวณกุญแจลับเดียวกันโดยคนกลางเดาไม่ได้',
          nodes: [
            ...pairNodes({
              bColor: 'violet',
              bBadge: 'ได้กุญแจ K',
              bBadgeTone: 'violet',
              sColor: 'violet',
              sBadge: 'ได้กุญแจ K',
              sBadgeTone: 'violet',
            }),
            {
              id: 'ecdhe',
              x: 375,
              y: 68,
              kind: 'key',
              color: 'violet',
              label: 'ECDHE 1-RTT',
              sublabel: 'แลก Key Share สาธารณะ',
              badge: 'ได้ K เดียวกัน!',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'violet',
              label: 'ClientHello + Key Share (1-RTT)',
              labelTone: 'violet',
              packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
            },
            {
              id: 'mid-e',
              from: { x: 375, y: 240 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'violet',
              dashed: true,
              packet: { mode: 'none' },
            },
          ],
        },
        hud: [
          { label: 'รอบทักทาย', value: '1 RTT', tone: 'hit', icon: 'clock' },
          { label: 'อัลกอริทึม', value: 'ECDHE', tone: 'flow', icon: 'shield' },
          { label: 'คนกลาง', value: 'คำนวณไม่ได้', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'tls-ecdhe',
          icon: 'clock',
          title: 'จุดเด่น TLS 1.3',
          rows: [
            { label: 'TLS 1.2', value: 'ทักทาย 2 RTT', accent: 'amber' },
            { label: 'TLS 1.3', value: 'ลดเหลือ 1 RTT', accent: 'teal' },
          ],
          footnote: 'ส่ง Key Share ไปตั้งแต่คำทักทายแรกเลย',
        },
      };

    case 'forward_sec':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Perfect Forward Secrecy สร้างกุญแจชั่วคราวใช้แล้วทิ้งทุกเซสชัน',
          nodes: [
            ...pairNodes({
              bColor: 'teal',
              bSub: 'กุญแจชั่วคราว',
              sColor: 'teal',
              sSub: 'ลบทิ้งหลังคุยจบ',
            }),
            {
              id: 'pfs',
              x: 375,
              y: 68,
              kind: 'shield',
              color: 'emerald',
              label: 'Forward Secrecy',
              sublabel: 'กุญแจใช้แล้วทิ้ง',
              badge: 'ถอดย้อนหลังไม่ได้',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'emerald',
              label: 'Session #1 → K1 (ลบ!) · #2 → K2',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'PFS', value: 'เปิดอยู่', tone: 'hit', icon: 'shield' },
          { label: 'อายุกุญแจ', value: '1 เซสชัน', tone: 'flow', icon: 'clock' },
          { label: 'ย้อนหลัง', value: 'ปลอดภัย', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'tls-pfs',
          icon: 'shield',
          title: 'Perfect Forward Secrecy',
          rows: [
            { label: 'Private Key หลุดปีหน้า', value: 'กระทบแค่อนาคต', accent: 'amber' },
            { label: 'ทราฟฟิกที่อัดไว้เมื่อวาน', value: 'ถอดไม่ได้!', accent: 'teal' },
          ],
          footnote: 'กุญแจชั่วคราว (Ephemeral) ถูกลบไปตั้งแต่จบสาย',
        },
      };

    case 'aes_stream':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เข้ารหัสหน้าเว็บ รูปภาพ และ API ทั้งหมดด้วย Symmetric AES-GCM ที่เร็วมาก',
          nodes: [
            ...pairNodes({
              bColor: 'emerald',
              bBadge: '🔒 เข้ารหัสแล้ว',
              bBadgeTone: 'teal',
              sColor: 'emerald',
              sBadge: 'AES-GCM',
              sBadgeTone: 'teal',
            }),
            {
              id: 'aes',
              x: 375,
              y: 68,
              kind: 'cpu',
              color: 'emerald',
              label: 'AES-GCM Stream',
              sublabel: 'เร็ว + ตรวจการแก้ไขได้',
              badge: 'Encrypted 100%',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'emerald',
              label: '0x9f3a... (อ่านไม่ออก)',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.4 },
            },
          ],
        },
        hud: [
          { label: 'เข้ารหัส', value: 'AES-GCM', tone: 'hit', icon: 'shield' },
          { label: 'โหลด CPU', value: 'ต่ำมาก', tone: 'hit', icon: 'cpu' },
          { label: 'ความเร็ว', value: 'ระดับ GB/s', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'tls-aes',
          icon: 'bolt',
          title: 'ส่งข้อมูลจริงด้วย AES',
          rows: [
            { label: 'ความลับ', value: 'คนกลางเห็นแค่ขยะ', accent: 'teal' },
            { label: 'ความถูกต้อง', value: 'แก้กลางทางตรวจเจอทันที', accent: 'teal' },
          ],
          footnote: 'CPU สมัยใหม่มีคำสั่งเร่งความเร็ว AES ในฮาร์ดแวร์',
        },
      };

    case 'never_disable':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ห้ามปิดการตรวจ SSL Certificate ด้วย rejectUnauthorized: false บน Production',
          nodes: [
            ...pairNodes({
              bColor: 'rose',
              bBadge: 'ปิดตรวจใบรับรอง!',
              bBadgeTone: 'fault',
              bFault: true,
              sColor: 'rose',
              sLabel: 'เว็บปลอม (MITM)',
              sSub: 'หลอกได้ 100%',
              sFault: true,
            }),
            {
              id: 'warn-box',
              x: 375,
              y: 68,
              kind: 'shield',
              color: 'rose',
              label: 'rejectUnauthorized',
              sublabel: 'ห้ามตั้งเป็น false!',
              badge: 'เปิดช่องโหว่',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'rose',
              fault: true,
              label: 'คุยกับโจรแบบเข้ารหัส!',
              labelTone: 'fault',
              packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.1 },
            },
          ],
        },
        hud: [
          { label: 'ความเสี่ยง', value: 'MITM 100%', tone: 'fault', icon: 'alert' },
          { label: 'CA Check', value: 'ถูกปิด!', tone: 'fault', icon: 'shield' },
          { label: 'แก้ไข', value: 'ต่ออายุ Cert', tone: 'hit', icon: 'clock' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ห้ามปิดการตรวจ SSL Certificate บน Production — ให้แก้ที่ใบรับรองแทน',
          code: `// ❌ อันตรายมาก! เปิดทางให้เว็บปลอม (MITM) 100%
// process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// ✅ แก้ให้ถูก: ปล่อยเปิดไว้ และตั้งต่ออายุ Cert อัตโนมัติ (Let's Encrypt / ACM)
await fetch('https://api.shop.example/orders');`,
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป 3 ชั้นของ HTTPS และ TLS 1.3',
          nodes: [
            ...pairNodes({
              bColor: 'teal',
              bBadge: '🔒 TLS 1.3',
              bBadgeTone: 'teal',
              sColor: 'emerald',
              sBadge: 'ปลอดภัยครบ',
              sBadgeTone: 'teal',
            }),
            {
              id: 'ca',
              x: 265,
              y: 90,
              kind: 'shield',
              color: 'amber',
              label: '1. CA',
              sublabel: 'ยืนยันตัวตน',
              visible: true,
            },
            {
              id: 'ecdhe',
              x: 495,
              y: 90,
              kind: 'key',
              color: 'violet',
              label: '2. ECDHE',
              sublabel: 'Forward Secrecy',
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-s',
              from: { x: 198, y: 255 },
              to: { x: 556, y: 255 },
              visible: true,
              color: 'emerald',
              label: '3. Symmetric AES-GCM',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'รอบทักทาย', value: '1 RTT', tone: 'hit', icon: 'clock' },
          { label: 'ตัวตน', value: 'CA Check', tone: 'hit', icon: 'shield' },
          { label: 'PFS', value: 'ECDHE', tone: 'hit', icon: 'zap' },
        ],
      };
  }
}
